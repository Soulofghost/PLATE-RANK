import React, { useEffect, useState } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../lib/productAnalysis.ts';
import type { PacketOcrDraft } from '../types/index.ts';
import { BottomSheet, Button, Input, Select, Textarea } from './ui/Primitives.tsx';

interface Props {
  open: boolean;
  onClose: () => void;
  draft: PacketOcrDraft | null;
  existingProductId?: number;
  frontImageDataUrl?: string | null;
  nutritionImageDataUrl?: string | null;
  ingredientImageDataUrl?: string | null;
  saving?: boolean;
  onConfirm: (payload: Record<string, unknown>) => Promise<void>;
}

export function PacketScanReviewSheet({
  open,
  onClose,
  draft,
  existingProductId,
  frontImageDataUrl,
  nutritionImageDataUrl,
  ingredientImageDataUrl,
  saving = false,
  onConfirm,
}: Props) {
  const [productName, setProductName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [flavour, setFlavour] = useState('');
  const [variant, setVariant] = useState('');
  const [barcode, setBarcode] = useState('');
  const [netQty, setNetQty] = useState('');
  const [qtyUnit, setQtyUnit] = useState('g');
  const [servingSize, setServingSize] = useState('');
  const [servingUnit, setServingUnit] = useState('g');
  const [servingLabel, setServingLabel] = useState('');
  const [servingsPerPack, setServingsPerPack] = useState('');
  const [vegStatus, setVegStatus] = useState<'vegetarian' | 'non_vegetarian' | 'vegan' | 'unknown'>('unknown');

  const [kcal100, setKcal100] = useState('');
  const [p100, setP100] = useState('');
  const [c100, setC100] = useState('');
  const [sug100, setSug100] = useState('');
  const [addedSug100, setAddedSug100] = useState('');
  const [fib100, setFib100] = useState('');
  const [f100, setF100] = useState('');
  const [sat100, setSat100] = useState('');
  const [trans100, setTrans100] = useState('');
  const [sod100, setSod100] = useState('');

  const [kcalSrv, setKcalSrv] = useState('');
  const [pSrv, setPSrv] = useState('');
  const [cSrv, setCSrv] = useState('');
  const [sugSrv, setSugSrv] = useState('');
  const [fSrv, setFSrv] = useState('');

  const [ingredientsText, setIngredientsText] = useState('');
  const [allergensText, setAllergensText] = useState('');
  const [tracesText, setTracesText] = useState('');
  const [fssai, setFssai] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [country, setCountry] = useState('');
  const [mrp, setMrp] = useState('');
  const [batch, setBatch] = useState('');
  const [bestBefore, setBestBefore] = useState('');
  const [storage, setStorage] = useState('');

  const toStr = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  const parseOptNum = (s: string): number | null => {
    const trimmed = s.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  useEffect(() => {
    if (!open || !draft) return;
    setProductName(draft.productName ?? '');
    setBrand(draft.brand ?? '');
    setCategory(draft.category ?? '');
    setFlavour(draft.flavour ?? '');
    setVariant(draft.variant ?? '');
    setBarcode(draft.barcode ?? '');
    setNetQty(toStr(draft.netQuantity));
    setQtyUnit(draft.quantityUnit ?? 'g');
    setServingSize(toStr(draft.servingSize));
    setServingUnit(draft.servingSizeUnit ?? 'g');
    setServingLabel(draft.servingSizeLabel ?? '');
    setServingsPerPack(toStr(draft.servingsPerPack));
    setVegStatus(draft.vegStatus ?? 'unknown');

    const n100 = draft.nutritionPer100gJson ?? {};
    setKcal100(toStr(n100.kcal));
    setP100(toStr(n100.protein_g));
    setC100(toStr(n100.carbs_g));
    setSug100(toStr(n100.sugars_g));
    setAddedSug100(toStr(n100.added_sugars_g));
    setFib100(toStr(n100.fiber_g));
    setF100(toStr(n100.fat_g));
    setSat100(toStr(n100.sat_fat_g));
    setTrans100(toStr(n100.trans_fat_g));
    setSod100(toStr(n100.sodium_mg));

    const nsrv = draft.nutritionPerServingJson ?? {};
    setKcalSrv(toStr(nsrv.kcal));
    setPSrv(toStr(nsrv.protein_g));
    setCSrv(toStr(nsrv.carbs_g));
    setSugSrv(toStr(nsrv.sugars_g));
    setFSrv(toStr(nsrv.fat_g));

    setIngredientsText(draft.ingredientsText ?? '');
    setAllergensText((draft.allergensJson ?? []).join(', '));
    setTracesText((draft.tracesJson ?? []).join(', '));
    setFssai(draft.fssaiLicenseNumber ?? '');
    setManufacturer(draft.manufacturer ?? draft.brandOwner ?? '');
    setCountry(draft.countryOfOrigin ?? '');
    setMrp(toStr(draft.mrp));
    setBatch(draft.batchNumber ?? '');
    setBestBefore(draft.bestBeforeDate ?? draft.expiryDate ?? '');
    setStorage(draft.storageInstructions ?? '');
  }, [open, draft]);

  if (!draft) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim()) return;
    await onConfirm({
      existingProductId,
      barcode: barcode.trim() || null,
      productName: productName.trim(),
      brand: brand.trim() || null,
      category: category.trim() || null,
      flavour: flavour.trim() || null,
      variant: variant.trim() || null,
      netQuantity: parseOptNum(netQty),
      quantityUnit: qtyUnit || null,
      servingSize: parseOptNum(servingSize),
      servingSizeUnit: servingUnit || 'g',
      servingSizeLabel: servingLabel.trim() || null,
      servingsPerPack: parseOptNum(servingsPerPack),
      nutritionPer100gJson: {
        kcal: parseOptNum(kcal100),
        protein_g: parseOptNum(p100),
        carbs_g: parseOptNum(c100),
        sugars_g: parseOptNum(sug100),
        added_sugars_g: parseOptNum(addedSug100),
        fiber_g: parseOptNum(fib100),
        fat_g: parseOptNum(f100),
        sat_fat_g: parseOptNum(sat100),
        trans_fat_g: parseOptNum(trans100),
        sodium_mg: parseOptNum(sod100),
      },
      nutritionPerServingJson: {
        kcal: parseOptNum(kcalSrv),
        protein_g: parseOptNum(pSrv),
        carbs_g: parseOptNum(cSrv),
        sugars_g: parseOptNum(sugSrv),
        fat_g: parseOptNum(fSrv),
      },
      ingredientsText: ingredientsText.trim() || null,
      allergensJson: allergensText
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      tracesJson: tracesText
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      vegStatus,
      fssaiLicenseNumber: fssai.trim() || null,
      manufacturer: manufacturer.trim() || null,
      countryOfOrigin: country.trim() || null,
      mrp: parseOptNum(mrp),
      batchNumber: batch.trim() || null,
      bestBeforeDate: bestBefore.trim() || null,
      storageInstructions: storage.trim() || null,
      frontImageDataUrl: frontImageDataUrl ?? null,
      nutritionImageDataUrl: nutritionImageDataUrl ?? null,
      ingredientImageDataUrl: ingredientImageDataUrl ?? null,
      userCorrectionsJson: { reviewedAt: new Date().toISOString() },
    });
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Review extracted packet label"
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-ink-muted">
            Leave unreadable fields blank rather than guessing.
          </span>
          <Button type="submit" form="packet-review-form" loading={saving} disabled={!productName.trim()}>
            <ShieldCheck className="h-4 w-4" /> Confirm & save
          </Button>
        </div>
      }
    >
      <form id="packet-review-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {draft.blurOrMissingWarnings && draft.blurOrMissingWarnings.length > 0 && (
          <div className="rounded-control border border-accent-amber/40 bg-accent-amber/10 p-3 flex items-start gap-2.5 text-xs text-accent-amber">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Some packet details were unclear or missing:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                {draft.blurOrMissingWarnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Product name *" required value={productName} onChange={(e) => setProductName(e.target.value)} />
          <Input label="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
          <Input label="Flavour" value={flavour} onChange={(e) => setFlavour(e.target.value)} />
          <Input label="Variant" value={variant} onChange={(e) => setVariant(e.target.value)} />
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Select category</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Input label="Barcode / GTIN" value={barcode} onChange={(e) => setBarcode(e.target.value)} />
          <Select label="Veg / non-veg symbol" value={vegStatus} onChange={(e) => setVegStatus(e.target.value as typeof vegStatus)}>
            <option value="unknown">Unknown / not visible</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="non_vegetarian">Non-vegetarian</option>
          </Select>
          <Input label="Net quantity" type="number" step="0.1" min="0" value={netQty} onChange={(e) => setNetQty(e.target.value)} />
          <Select label="Quantity unit" value={qtyUnit} onChange={(e) => setQtyUnit(e.target.value)}>
            {['g', 'ml', 'kg', 'l', 'tabs', 'pieces'].map((u) => <option key={u} value={u}>{u}</option>)}
          </Select>
          <Input label="Serving size" type="number" step="0.1" min="0" value={servingSize} onChange={(e) => setServingSize(e.target.value)} />
          <Select label="Serving unit" value={servingUnit} onChange={(e) => setServingUnit(e.target.value)}>
            {['g', 'ml', 'scoop', 'tablet', 'piece', 'sachet'].map((u) => <option key={u} value={u}>{u}</option>)}
          </Select>
          <Input label="Servings per pack" type="number" step="0.1" min="0" value={servingsPerPack} onChange={(e) => setServingsPerPack(e.target.value)} />
        </div>

        <div className="pt-2 border-t border-border-subtle space-y-2.5">
          <h3 className="text-xs font-semibold text-ink-secondary">Nutrition per 100g / 100ml</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <Input label="kcal" type="number" step="0.1" min="0" value={kcal100} onChange={(e) => setKcal100(e.target.value)} />
            <Input label="Protein (g)" type="number" step="0.1" min="0" value={p100} onChange={(e) => setP100(e.target.value)} />
            <Input label="Carbs (g)" type="number" step="0.1" min="0" value={c100} onChange={(e) => setC100(e.target.value)} />
            <Input label="Sugars (g)" type="number" step="0.1" min="0" value={sug100} onChange={(e) => setSug100(e.target.value)} />
            <Input label="Added sug" type="number" step="0.1" min="0" value={addedSug100} onChange={(e) => setAddedSug100(e.target.value)} />
            <Input label="Fiber (g)" type="number" step="0.1" min="0" value={fib100} onChange={(e) => setFib100(e.target.value)} />
            <Input label="Fat (g)" type="number" step="0.1" min="0" value={f100} onChange={(e) => setF100(e.target.value)} />
            <Input label="Sat fat" type="number" step="0.1" min="0" value={sat100} onChange={(e) => setSat100(e.target.value)} />
            <Input label="Trans fat" type="number" step="0.1" min="0" value={trans100} onChange={(e) => setTrans100(e.target.value)} />
            <Input label="Sodium mg" type="number" step="1" min="0" value={sod100} onChange={(e) => setSod100(e.target.value)} />
          </div>
        </div>

        <div className="pt-2 border-t border-border-subtle space-y-2.5">
          <h3 className="text-xs font-semibold text-ink-secondary">Nutrition per serving (if printed)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <Input label="kcal" type="number" step="0.1" min="0" value={kcalSrv} onChange={(e) => setKcalSrv(e.target.value)} />
            <Input label="Protein (g)" type="number" step="0.1" min="0" value={pSrv} onChange={(e) => setPSrv(e.target.value)} />
            <Input label="Carbs (g)" type="number" step="0.1" min="0" value={cSrv} onChange={(e) => setCSrv(e.target.value)} />
            <Input label="Sugars (g)" type="number" step="0.1" min="0" value={sugSrv} onChange={(e) => setSugSrv(e.target.value)} />
            <Input label="Fat (g)" type="number" step="0.1" min="0" value={fSrv} onChange={(e) => setFSrv(e.target.value)} />
          </div>
        </div>

        <div className="pt-2 border-t border-border-subtle space-y-3">
          <Textarea
            label="Ingredients (exact label order)"
            rows={3}
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Declared allergens (comma-separated)" value={allergensText} onChange={(e) => setAllergensText(e.target.value)} />
            <Input label="May contain / traces" value={tracesText} onChange={(e) => setTracesText(e.target.value)} />
          </div>
        </div>

        <div className="pt-2 border-t border-border-subtle space-y-3">
          <h3 className="text-xs font-semibold text-ink-secondary">Indian packet & manufacturer details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="FSSAI License No." value={fssai} onChange={(e) => setFssai(e.target.value)} />
            <Input label="Manufacturer / brand owner" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} />
            <Input label="Country of origin" value={country} onChange={(e) => setCountry(e.target.value)} />
            <Input label="MRP (₹)" type="number" step="0.01" min="0" value={mrp} onChange={(e) => setMrp(e.target.value)} />
            <Input label="Batch / lot number" value={batch} onChange={(e) => setBatch(e.target.value)} />
            <Input label="Best before / expiry" value={bestBefore} onChange={(e) => setBestBefore(e.target.value)} />
          </div>
          <Input label="Storage instructions" value={storage} onChange={(e) => setStorage(e.target.value)} />
        </div>
      </form>
    </BottomSheet>
  );
}
