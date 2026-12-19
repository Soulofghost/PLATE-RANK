import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { calculatePlateScore, scaleFoodItem } from '../lib/nutrition.ts';
import { safeRandomId } from '../lib/id.ts';
import type {
  AiSwapSuggestion,
  EditableFoodItem,
  HouseholdUnit,
  MealType,
  UserGoalContext,
} from '../types/index.ts';
import { BottomSheet, Button, Input, Select } from './ui/Primitives.tsx';
import { ScoreBadge, ScoreBreakdownPanel } from './ScoreBadge.tsx';

const UNITS: HouseholdUnit[] = ['katori', 'cup', 'piece', 'bowl', 'tbsp', 'tsp', 'scoop', 'g', 'ml'];
const MEAL_TYPES: Array<{ value: MealType; label: string }> = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
  { value: 'pre_workout', label: 'Pre-workout' },
  { value: 'post_workout', label: 'Post-workout' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  initialTitle: string;
  initialMealType: MealType;
  initialItems: EditableFoodItem[];
  goalContext: UserGoalContext;
  swaps?: AiSwapSuggestion[];
  hiddenFatNote?: string;
  previewDataUrl?: string | null;
  saving?: boolean;
  sheetTitle?: string;
  confirmLabel?: string;
  initialIsRestaurantCooked?: boolean;
  initialOilGheeTbsp?: number;
  initialNotes?: string;
  onConfirm: (payload: {
    mealTitle: string;
    mealType: MealType;
    items: EditableFoodItem[];
    isRestaurantCooked: boolean;
    oilGheeTbsp: number;
    notes: string;
  }) => Promise<void> | void;
}

export function MealConfirmSheet({
  open,
  onClose,
  initialTitle,
  initialMealType,
  initialItems,
  goalContext,
  swaps = [],
  hiddenFatNote = '',
  previewDataUrl,
  saving = false,
  sheetTitle = 'Review & confirm meal',
  confirmLabel = 'Save meal',
  initialIsRestaurantCooked = false,
  initialOilGheeTbsp = 0,
  initialNotes = '',
  onConfirm,
}: Props) {
  const [mealTitle, setMealTitle] = useState(initialTitle);
  const [mealType, setMealType] = useState<MealType>(initialMealType);
  const [items, setItems] = useState<EditableFoodItem[]>(initialItems);
  const [oilTbsp, setOilTbsp] = useState(initialOilGheeTbsp);
  const [isRestaurant, setIsRestaurant] = useState(initialIsRestaurantCooked);
  const [notes, setNotes] = useState(initialNotes);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showMicros, setShowMicros] = useState(false);

  useEffect(() => {
    if (open) {
      setMealTitle(initialTitle);
      setMealType(initialMealType);
      setItems(initialItems);
      setOilTbsp(initialOilGheeTbsp);
      setIsRestaurant(initialIsRestaurantCooked);
      setNotes(initialNotes);
    }
  }, [open, initialTitle, initialMealType, initialItems, initialOilGheeTbsp, initialIsRestaurantCooked, initialNotes]);

  const scoreResult = useMemo(
    () =>
      calculatePlateScore(items, goalContext, {
        oilGheeTbsp: oilTbsp,
        isRestaurantCooked: isRestaurant,
      }),
    [items, goalContext, oilTbsp, isRestaurant],
  );

  const updateItem = (id: string, patch: Partial<EditableFoodItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleGramsChange = (id: string, newGrams: number) => {
    setItems((prev) => prev.map((it) => (it.id === id ? scaleFoodItem(it, newGrams) : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const addBlankItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: safeRandomId('custom'),
        name: 'Added food item',
        householdUnit: 'katori',
        householdQty: 1,
        estimatedGrams: 100,
        kcal: 116,
        proteinG: 5,
        carbsG: 15,
        fiberG: 2,
        sugarG: 1,
        fatG: 4,
        satFatG: 1,
        sodiumMg: 150,
        potassiumMg: 120,
        calciumMg: 20,
        ironMg: 0.8,
        vitaminCMg: 2,
        isWholeFood: true,
        confidence: 'medium',
        source: 'manual',
      },
    ]);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={sheetTitle}
      footer={
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="text-base font-mono font-semibold tabular-nums text-ink-primary">
                {scoreResult.totals.kcal} kcal
              </span>
              <span className="text-ink-muted">·</span>
              <ScoreBadge score={scoreResult.score} grade={scoreResult.grade} size="sm" />
            </div>
            <p className="text-[11px] text-ink-secondary font-mono tabular-nums truncate mt-0.5">
              P {scoreResult.totals.proteinG}g · C {scoreResult.totals.carbsG}g · F {scoreResult.totals.fatG}g · Fib {scoreResult.totals.fiberG}g
            </p>
          </div>
          <Button
            loading={saving}
            disabled={items.length === 0 || !mealTitle.trim()}
            onClick={() =>
              onConfirm({
                mealTitle: mealTitle.trim(),
                mealType,
                items,
                isRestaurantCooked: isRestaurant,
                oilGheeTbsp: oilTbsp,
                notes,
              })
            }
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {previewDataUrl && (
          <img
            src={previewDataUrl}
            alt="Meal preview"
            referrerPolicy="no-referrer"
            className="w-full h-40 object-cover rounded-control border border-border-subtle"
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Input label="Meal title" value={mealTitle} onChange={(e) => setMealTitle(e.target.value)} />
          </div>
          <Select label="Meal slot" value={mealType} onChange={(e) => setMealType(e.target.value as MealType)}>
            {MEAL_TYPES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>
        </div>

        {hiddenFatNote && (
          <div className="rounded-control border border-accent-amber/30 bg-accent-amber/10 px-3.5 py-2.5 text-xs text-accent-amber leading-relaxed">
            Hidden oil or sugar note: {hiddenFatNote}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setOilTbsp((v) => Math.round((v + 0.33) * 100) / 100)}>
            +1 tsp oil/ghee
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setOilTbsp((v) => Math.round((v + 1) * 100) / 100)}>
            +1 tbsp oil/ghee
          </Button>
          <Button
            size="sm"
            variant={isRestaurant ? 'danger' : 'secondary'}
            onClick={() => setIsRestaurant((v) => !v)}
          >
            <UtensilsCrossed className="h-3.5 w-3.5" />
            {isRestaurant ? 'Restaurant-cooked' : 'Mark restaurant'}
          </Button>
          {oilTbsp > 0 && (
            <button
              type="button"
              onClick={() => setOilTbsp(0)}
              className="text-xs text-ink-muted hover:text-ink-primary underline ml-auto font-mono tabular-nums"
            >
              Reset +{oilTbsp} tbsp
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-ink-secondary">
              Food items ({items.length})
            </h3>
            <Button size="sm" variant="ghost" onClick={addBlankItem}>
              <Plus className="h-3.5 w-3.5" /> Add item
            </Button>
          </div>

          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            {items.map((item) => (
              <div key={item.id} className="py-3 space-y-2.5">
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <input
                      className="w-full bg-transparent text-sm font-medium text-ink-primary border-b border-transparent focus:border-accent-lime/50 pb-0.5"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      aria-label="Food name"
                    />
                    <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-ink-muted">
                      {item.localName && <span>{item.localName}</span>}
                      {item.localName && <span aria-hidden="true">·</span>}
                      <span
                        className={
                          item.confidence === 'high'
                            ? 'text-accent-emerald'
                            : item.confidence === 'medium'
                              ? 'text-accent-amber'
                              : 'text-accent-coral'
                        }
                      >
                        {item.confidence} confidence
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {item.kcal} kcal · P{item.proteinG} C{item.carbsG} F{item.fatG}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-ink-muted hover:text-accent-coral p-1.5 min-h-[36px] min-w-[36px] flex items-center justify-center"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Input
                    label="Qty"
                    type="number"
                    step="0.25"
                    min="0"
                    value={item.householdQty}
                    onChange={(e) => updateItem(item.id, { householdQty: Math.max(0, Number(e.target.value)) })}
                  />
                  <Select
                    label="Unit"
                    value={item.householdUnit}
                    onChange={(e) => updateItem(item.id, { householdUnit: e.target.value as HouseholdUnit })}
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="Grams"
                    type="number"
                    min="0"
                    step="5"
                    value={item.estimatedGrams}
                    onChange={(e) => handleGramsChange(item.id, Math.max(0, Number(e.target.value)))}
                  />
                </div>

                {item.source === 'manual' && (
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    <Input
                      label="P (g)"
                      type="number"
                      min="0"
                      step="0.5"
                      value={item.proteinG}
                      onChange={(e) => updateItem(item.id, { proteinG: Math.max(0, Number(e.target.value)) })}
                    />
                    <Input
                      label="C (g)"
                      type="number"
                      min="0"
                      step="0.5"
                      value={item.carbsG}
                      onChange={(e) => updateItem(item.id, { carbsG: Math.max(0, Number(e.target.value)) })}
                    />
                    <Input
                      label="F (g)"
                      type="number"
                      min="0"
                      step="0.5"
                      value={item.fatG}
                      onChange={(e) => updateItem(item.id, { fatG: Math.max(0, Number(e.target.value)) })}
                    />
                    <Input
                      label="Fib (g)"
                      type="number"
                      min="0"
                      step="0.5"
                      value={item.fiberG}
                      onChange={(e) => updateItem(item.id, { fiberG: Math.max(0, Number(e.target.value)) })}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border-b border-border-subtle">
          <button
            type="button"
            className="w-full flex items-center justify-between py-2.5 text-xs font-medium text-ink-primary"
            onClick={() => setShowBreakdown((v) => !v)}
          >
            <span className="flex items-center gap-2.5">
              Plate Score breakdown
              <ScoreBadge score={scoreResult.score} grade={scoreResult.grade} size="sm" />
            </span>
            {showBreakdown ? <ChevronUp className="h-4 w-4 text-ink-muted" /> : <ChevronDown className="h-4 w-4 text-ink-muted" />}
          </button>
          {showBreakdown && (
            <div className="pb-3.5 pt-1">
              <ScoreBreakdownPanel breakdown={scoreResult.breakdown} />
            </div>
          )}
        </div>

        <div className="border-b border-border-subtle">
          <button
            type="button"
            className="w-full flex items-center justify-between py-2.5 text-xs font-medium text-ink-primary"
            onClick={() => setShowMicros((v) => !v)}
          >
            <span>Micronutrients & sodium</span>
            {showMicros ? <ChevronUp className="h-4 w-4 text-ink-muted" /> : <ChevronDown className="h-4 w-4 text-ink-muted" />}
          </button>
          {showMicros && (
            <div className="pb-3.5 pt-1 grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs font-mono tabular-nums">
              <div><p className="text-ink-muted font-sans">Sodium</p><p className="text-ink-primary font-medium">{scoreResult.totals.sodiumMg} mg</p></div>
              <div><p className="text-ink-muted font-sans">Potassium</p><p className="text-ink-primary font-medium">{scoreResult.totals.potassiumMg} mg</p></div>
              <div><p className="text-ink-muted font-sans">Calcium</p><p className="text-ink-primary font-medium">{scoreResult.totals.calciumMg} mg</p></div>
              <div><p className="text-ink-muted font-sans">Iron</p><p className="text-ink-primary font-medium">{scoreResult.totals.ironMg} mg</p></div>
              <div><p className="text-ink-muted font-sans">Vit C</p><p className="text-ink-primary font-medium">{scoreResult.totals.vitaminCMg} mg</p></div>
            </div>
          )}
        </div>

        {swaps.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-semibold text-ink-secondary">Goal-aligned swaps</p>
            {swaps.map((s, i) => (
              <div key={i} className="text-xs pb-2 border-b border-border-subtle/50 last:border-b-0">
                <span className="text-ink-muted">{s.replace}</span>
                <span className="text-accent-lime mx-1.5">→</span>
                <span className="text-ink-primary font-medium">{s.with}</span>
                <p className="text-[11px] text-ink-secondary mt-0.5">{s.reason}</p>
              </div>
            ))}
          </div>
        )}

        <Input
          label="Notes (optional)"
          placeholder="e.g. Home-cooked with minimal coconut oil"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </BottomSheet>
  );
}
