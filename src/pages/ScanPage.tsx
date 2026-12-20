import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Camera, FileText, ImageUp, RotateCcw, ScanBarcode, Upload } from 'lucide-react';
import { compressMealImage, type CompressedImage } from '../lib/imageCompress.ts';
import { todayIsoDate } from '../lib/nutrition.ts';
import {
  analyzePlatePhoto,
  buildGoalContext,
  cachedFoodToEditableItem,
  confirmProductRecord,
  lookupBarcode,
  lookupProductBarcode,
  saveMealLog,
  scanPacketPhotos,
} from '../services/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import type {
  AiPlateAnalysis,
  EditableFoodItem,
  MealType,
  PacketOcrDraft,
} from '../types/index.ts';
import { Button, Card, Input, SegmentedControl, Select } from '../components/ui/Primitives.tsx';
import { MealConfirmSheet } from '../components/MealConfirmSheet.tsx';
import { BarcodeScanner } from '../components/BarcodeScanner.tsx';
import { PacketScanReviewSheet } from '../components/PacketScanReviewSheet.tsx';

type ScanMode = 'plate' | 'barcode' | 'packet';
type PhotoSlot = 'front' | 'nutrition' | 'ingredients' | 'regulatory';

const MEAL_TYPES: Array<{ value: MealType; label: string }> = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
  { value: 'pre_workout', label: 'Pre-workout' },
  { value: 'post_workout', label: 'Post-workout' },
];

const OCR_SLOTS: Array<{ slot: PhotoSlot; title: string }> = [
  { slot: 'front', title: 'Front of pack' },
  { slot: 'nutrition', title: 'Nutrition facts' },
  { slot: 'ingredients', title: 'Ingredients' },
  { slot: 'regulatory', title: 'FSSAI / back' },
];

export default function ScanPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialModeParam = searchParams.get('mode');
  const initialDateParam = searchParams.get('date');
  const [mode, setMode] = useState<ScanMode>(
    initialModeParam === 'barcode' || initialModeParam === 'packet' ? initialModeParam : 'plate',
  );

  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const ocrFileRefs = useRef<Partial<Record<PhotoSlot, HTMLInputElement | null>>>({});

  const [mealType, setMealType] = useState<MealType>('lunch');
  const [mealDate, setMealDate] = useState(
    initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam) ? initialDateParam : todayIsoDate(),
  );
  const [hintText, setHintText] = useState('');
  const [compressed, setCompressed] = useState<CompressedImage | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AiPlateAnalysis | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Unified Barcode state
  const [barcodeBusy, setBarcodeBusy] = useState(false);
  const [barcodeMiss, setBarcodeMiss] = useState<string | null>(null);

  // Packet OCR state
  const [ocrPhotos, setOcrPhotos] = useState<Partial<Record<PhotoSlot, CompressedImage>>>({});
  const [barcodeHint, setBarcodeHint] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrDraft, setOcrDraft] = useState<PacketOcrDraft | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confirmSaving, setConfirmSaving] = useState(false);

  const goalContext = useMemo(() => {
    if (!profile) {
      return {
        goalType: 'recomp' as const,
        kcalTarget: 2200,
        proteinGTarget: 150,
        carbsGTarget: 220,
        fatGTarget: 70,
        fiberGTarget: 30,
        lowCarbCeilingG: null,
        isTrainingDay: true,
      };
    }
    return buildGoalContext(profile, true);
  }, [profile]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setAnalysis(null);
    try {
      const c = await compressMealImage(file);
      setCompressed(c);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!compressed) return;
    setError(null);
    setAnalyzing(true);
    try {
      const res = await analyzePlatePhoto({
        imageBase64: compressed.base64,
        mimeType: compressed.mimeType,
        userGoalContext: goalContext,
        mealType,
        hintText: hintText.trim() || undefined,
      });
      setAnalysis(res);
      setSheetOpen(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Analysis failed. Please retry or log manually.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleConfirm = async (payload: {
    mealTitle: string;
    mealType: MealType;
    items: EditableFoodItem[];
    isRestaurantCooked: boolean;
    oilGheeTbsp: number;
    notes: string;
  }) => {
    setSaving(true);
    try {
      await saveMealLog({
        mealTitle: payload.mealTitle,
        mealType: payload.mealType,
        mealDate,
        items: payload.items,
        isRestaurantCooked: payload.isRestaurantCooked,
        oilGheeTbsp: payload.oilGheeTbsp,
        imageDataUrl: compressed?.thumbnailDataUrl || null,
        aiSwaps: analysis?.swaps ?? [],
        modelUsed: analysis?.modelUsed ?? null,
        notes: payload.notes || null,
      });
      setSheetOpen(false);
      showToast('Meal saved.', 'success');
      navigate('/');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save meal', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Single canonical barcode lookup: Product Intelligence first, then fallback to foods cache
  const handleBarcodeDetected = async (code: string) => {
    setBarcodeBusy(true);
    setBarcodeMiss(null);
    try {
      const prodRes = await lookupProductBarcode(code);
      if (prodRes.found && prodRes.product) {
        showToast(`Found ${prodRes.product.productName}.`, 'success');
        navigate(`/products/${prodRes.product.id}`);
        return;
      }
      const foodRes = await lookupBarcode(code);
      if (foodRes.found && foodRes.food) {
        const item = cachedFoodToEditableItem(foodRes.food);
        setAnalysis({
          mealTitle: foodRes.food.name,
          detectedCuisine: 'Packaged',
          likelyHiddenOilOrSugar: false,
          hiddenFatNote: '',
          items: [item],
          swaps: [],
        });
        setSheetOpen(true);
        return;
      }
      setBarcodeMiss(code);
      showToast('Barcode not found. Scan the packet label instead.', 'info');
    } catch {
      setBarcodeMiss(code);
      showToast('Barcode lookup failed. Try Packet OCR.', 'error');
    } finally {
      setBarcodeBusy(false);
    }
  };

  const handleSlotFile = async (slot: PhotoSlot, file: File | undefined) => {
    if (!file) return;
    setOcrError(null);
    try {
      const c = await compressMealImage(file);
      setOcrPhotos((prev) => ({ ...prev, [slot]: c }));
    } catch (err) {
      setOcrError(err instanceof Error ? err.message : 'Could not process photo.');
    }
  };

  const handleExtractPacket = async () => {
    const entries = (Object.entries(ocrPhotos) as Array<[PhotoSlot, CompressedImage]>).filter(
      ([, img]) => Boolean(img?.base64),
    );
    if (entries.length === 0) {
      setOcrError('Add at least one packet photo first.');
      return;
    }
    setOcrLoading(true);
    setOcrError(null);
    try {
      const res = await scanPacketPhotos({
        images: entries.map(([slot, img]) => ({
          slot,
          imageBase64: img.base64,
          mimeType: img.mimeType,
        })),
        barcodeHint: barcodeHint.trim() || undefined,
      });
      setOcrDraft(res.draft);
      setReviewOpen(true);
    } catch (err) {
      setOcrError(err instanceof Error ? err.message : 'Label extraction failed.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleConfirmPacket = async (payload: Record<string, unknown>) => {
    setConfirmSaving(true);
    try {
      const saved = await confirmProductRecord(payload);
      setReviewOpen(false);
      setOcrDraft(null);
      setOcrPhotos({});
      showToast('Verified product saved.', 'success');
      navigate(`/products/${saved.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save product.', 'error');
    } finally {
      setConfirmSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink-primary">Scan</h1>
        <p className="text-xs text-ink-secondary mt-0.5">
          One scanner for meal plates, product barcodes, and nutrition labels.
        </p>
      </div>

      <SegmentedControl<ScanMode>
        value={mode}
        onChange={setMode}
        options={[
          { value: 'plate', label: 'Plate AI' },
          { value: 'barcode', label: 'Barcode' },
          { value: 'packet', label: 'Packet OCR' },
        ]}
      />

      {mode === 'plate' && (
        <Card className="p-5 space-y-4">
          {!compressed ? (
            <div className="rounded-control border border-dashed border-border-strong bg-bg px-6 py-12 flex flex-col items-center text-center">
              <div className="h-12 w-12 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center text-accent-lime mb-3">
                <Camera className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-ink-primary">Snap your meal from above</p>
              <p className="text-xs text-ink-secondary mt-1 max-w-sm">
                Works for dosa, idli, puttu, matta rice, Kerala curries, thalis, and gym meal prep.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
                <Button onClick={() => cameraRef.current?.click()}>
                  <Camera className="h-4 w-4" /> Take photo
                </Button>
                <Button variant="secondary" onClick={() => uploadRef.current?.click()}>
                  <ImageUp className="h-4 w-4" /> Upload
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-control overflow-hidden border border-border-subtle bg-bg">
                <img
                  src={compressed.dataUrl}
                  alt="Selected meal"
                  referrerPolicy="no-referrer"
                  className="w-full max-h-80 object-cover"
                />
              </div>
              <div className="flex items-center justify-between text-xs text-ink-muted font-mono tabular-nums">
                <span>Compressed · {Math.round(compressed.byteSize / 1024)} KB</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setCompressed(null);
                    setAnalysis(null);
                    setError(null);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Retake
                </Button>
              </div>
            </div>
          )}

          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
          <input ref={uploadRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <Input
              label="Log date"
              type="date"
              value={mealDate}
              onChange={(e) => setMealDate(e.target.value || todayIsoDate())}
            />
            <Select label="Meal slot" value={mealType} onChange={(e) => setMealType(e.target.value as MealType)}>
              {MEAL_TYPES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </Select>
            <Input
              label="Optional hint"
              placeholder="e.g. 2 cups matta rice"
              value={hintText}
              onChange={(e) => setHintText(e.target.value)}
            />
          </div>

          {error && <p className="text-xs text-accent-coral leading-relaxed">{error}</p>}

          <Button className="w-full" disabled={!compressed} loading={analyzing} onClick={() => void handleAnalyze()}>
            Analyze plate
          </Button>
        </Card>
      )}

      {mode === 'barcode' && (
        <Card className="p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <ScanBarcode className="h-5 w-5 text-accent-lime shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Unified barcode scanner</h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                Checks your local cache, Open Food Facts India, and USDA Branded Foods in one scan.
              </p>
            </div>
          </div>

          <BarcodeScanner onDetected={(code) => void handleBarcodeDetected(code)} busy={barcodeBusy} />

          {barcodeMiss && (
            <div className="rounded-control border border-border-subtle bg-bg p-3.5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-secondary">
                No match for <span className="font-mono text-ink-primary">{barcodeMiss}</span>.
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setBarcodeHint(barcodeMiss);
                  setMode('packet');
                }}
              >
                <FileText className="h-3.5 w-3.5" /> Scan packet label
              </Button>
            </div>
          )}
        </Card>
      )}

      {mode === 'packet' && (
        <Card className="p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Packet nutrition &amp; label OCR</h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Snap 1–4 panels of any packet. You review every extracted field before saving.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {OCR_SLOTS.map(({ slot, title }) => {
              const photo = ocrPhotos[slot];
              return (
                <div key={slot} className="space-y-1.5">
                  {photo ? (
                    <button
                      type="button"
                      onClick={() => ocrFileRefs.current[slot]?.click()}
                      className="relative block w-full group rounded-control overflow-hidden border border-border-subtle"
                      aria-label={`Replace ${title} photo`}
                    >
                      <img
                        src={photo.dataUrl}
                        alt={title}
                        className="h-28 w-full object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-black/65 px-2 py-1 text-[10px] font-medium text-white text-center">
                        Tap to replace
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => ocrFileRefs.current[slot]?.click()}
                      className="h-24 w-full rounded-control border border-dashed border-border-subtle bg-bg hover:border-accent-lime/50 flex flex-col items-center justify-center gap-1 text-ink-muted hover:text-ink-primary transition-colors"
                    >
                      <Upload className="h-4 w-4" />
                      <span className="text-[11px] font-medium">{title}</span>
                    </button>
                  )}
                  <input
                    ref={(el) => {
                      ocrFileRefs.current[slot] = el;
                    }}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      void handleSlotFile(slot, f);
                    }}
                  />
                </div>
              );
            })}
          </div>
          <Input
            label="Optional barcode hint"
            placeholder="e.g. 8901234567890"
            value={barcodeHint}
            onChange={(e) => setBarcodeHint(e.target.value)}
            inputMode="numeric"
          />
          {ocrError && <p className="text-xs text-accent-coral">{ocrError}</p>}
          <Button
            className="w-full"
            loading={ocrLoading}
            disabled={Object.keys(ocrPhotos).length === 0}
            onClick={() => void handleExtractPacket()}
          >
            Extract label details
          </Button>
        </Card>
      )}

      {analysis && (
        <MealConfirmSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          sheetTitle="Review & score meal"
          confirmLabel="Save meal"
          initialTitle={analysis.mealTitle}
          initialMealType={mealType}
          initialItems={analysis.items}
          initialIsRestaurantCooked={analysis.likelyHiddenOilOrSugar}
          initialOilGheeTbsp={0}
          initialNotes={analysis.hiddenFatNote || ''}
          previewDataUrl={compressed?.thumbnailDataUrl ?? null}
          goalContext={goalContext}
          swaps={analysis.swaps}
          saving={saving}
          onConfirm={handleConfirm}
        />
      )}

      <PacketScanReviewSheet
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        draft={ocrDraft}
        frontImageDataUrl={ocrPhotos.front?.thumbnailDataUrl ?? null}
        nutritionImageDataUrl={ocrPhotos.nutrition?.thumbnailDataUrl ?? null}
        ingredientImageDataUrl={ocrPhotos.ingredients?.thumbnailDataUrl ?? null}
        saving={confirmSaving}
        onConfirm={handleConfirmPacket}
      />
    </div>
  );
}
