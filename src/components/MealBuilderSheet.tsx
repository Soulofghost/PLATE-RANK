import React, { useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, Check, Plus, Trash2 } from 'lucide-react';
import { todayIsoDate } from '../lib/nutrition.ts';
import {
  detectPrepProfile,
  matchSavedProducts,
  sumTemplateIngredients,
  templateIngredientsToEditableItems,
  userProductToTemplateIngredient,
} from '../lib/personalization.ts';
import { saveMealLog, saveMealTemplate, markMealTemplateUsed } from '../services/api.ts';
import { useToast } from '../contexts/ToastContext.tsx';
import type {
  MealTemplateIngredient,
  MealTemplateRecord,
  MealType,
  UserProductRecord,
} from '../types/index.ts';
import { BottomSheet, Button, Input, Select } from './ui/Primitives.tsx';

interface Props {
  open: boolean;
  onClose: () => void;
  userProducts: UserProductRecord[];
  initialMealType?: MealType;
  initialDate?: string;
  initialTitle?: string;
  initialIngredients?: MealTemplateIngredient[];
  initialTemplateId?: number | null;
  onLogged?: () => void;
  onTemplateSaved?: (t: MealTemplateRecord) => void;
}

const MEAL_SLOTS: Array<{ value: MealType; label: string }> = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
  { value: 'pre_workout', label: 'Pre-workout' },
  { value: 'post_workout', label: 'Post-workout' },
];

export function MealBuilderSheet({
  open,
  onClose,
  userProducts,
  initialMealType = 'breakfast',
  initialDate,
  initialTitle = '',
  initialIngredients = [],
  initialTemplateId = null,
  onLogged,
  onTemplateSaved,
}: Props) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(initialTitle || 'My Custom Meal');
  const [mealType, setMealType] = useState<MealType>(initialMealType);
  const [mealDate, setMealDate] = useState(initialDate ?? todayIsoDate());
  const [ingredients, setIngredients] = useState<MealTemplateIngredient[]>(initialIngredients);
  const [selectedLiquidId, setSelectedLiquidId] = useState<string>('');
  const [selectedSavedLiquidId, setSelectedSavedLiquidId] = useState<string>('');
  const [liquidQty, setLiquidQty] = useState('200');
  const [saving, setSaving] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customQty, setCustomQty] = useState('100');
  const [customKcal100, setCustomKcal100] = useState('100');
  const [customP100, setCustomP100] = useState('5');
  const [customC100, setCustomC100] = useState('15');
  const [customF100, setCustomF100] = useState('2');

  useEffect(() => {
    if (!open) return;
    setTitle(initialTitle || 'My Oatmeal');
    setMealType(initialMealType);
    setMealDate(initialDate ?? todayIsoDate());
    setIngredients(initialIngredients);
    setSelectedLiquidId('');
    setSelectedSavedLiquidId('');
    setLiquidQty('200');
  }, [open, initialTitle, initialMealType, initialDate, initialIngredients]);

  const activeProducts = useMemo(() => userProducts.filter((p) => p.isActive), [userProducts]);

  const prepProfile = useMemo(() => {
    const names = [title, ...ingredients.map((i) => i.name)].join(' ');
    return detectPrepProfile(names);
  }, [title, ingredients]);

  const totals = useMemo(() => sumTemplateIngredients(ingredients), [ingredients]);

  const addSavedProduct = (up: UserProductRecord) => {
    setIngredients((prev) => [...prev, userProductToTemplateIngredient(up)]);
  };

  const updateIngredientQty = (id: string, qty: number) => {
    const safe = Math.max(0, Number.isFinite(qty) ? qty : 0);
    setIngredients((prev) =>
      prev.map((ing) => (ing.id === id ? { ...ing, quantity: safe, estimatedGrams: safe } : ing)),
    );
  };

  const removeIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((ing) => ing.id !== id));
  };

  const applyLiquid = (liquidId: string) => {
    setSelectedLiquidId(liquidId);
    if (!prepProfile) return;
    const opt = prepProfile.liquids.find((l) => l.id === liquidId);
    if (!opt) return;
    // Remove previous liquid role item before applying new selection so water never leaves stale milk calories!
    const withoutPrevLiquid = ingredients.filter((i) => i.preparationRole !== 'liquid');
    if (opt.zeroCalorie || !opt.defaultQty || opt.defaultQty <= 0) {
      setIngredients(withoutPrevLiquid);
      if (opt.zeroCalorie && opt.id === 'water') {
        showToast('Prepared with water (0 kcal added).', 'info');
      }
      return;
    }

    const qty = Number(liquidQty) > 0 ? Number(liquidQty) : opt.defaultQty;
    setLiquidQty(String(qty));
    const matchedSaved = matchSavedProducts(activeProducts, opt.matchCategory, opt.matchKeywords);
    const chosenSaved = selectedSavedLiquidId
      ? matchedSaved.find((p) => String(p.id) === selectedSavedLiquidId)
      : matchedSaved[0];

    if (chosenSaved) {
      setSelectedSavedLiquidId(String(chosenSaved.id));
      setIngredients([
        ...withoutPrevLiquid,
        userProductToTemplateIngredient(chosenSaved, qty, 'liquid'),
      ]);
    } else if (opt.fallbackPer100g) {
      setIngredients([
        ...withoutPrevLiquid,
        {
          id: `liq-${opt.id}-${Date.now()}`,
          refType: 'custom',
          name: opt.label,
          quantity: qty,
          unit: opt.defaultUnit ?? 'ml',
          estimatedGrams: qty,
          preparationRole: 'liquid',
          per100g: opt.fallbackPer100g,
        },
      ]);
    }
  };

  const addTopping = (toppingId: string) => {
    if (!prepProfile) return;
    const t = prepProfile.toppings.find((x) => x.id === toppingId);
    if (!t) return;
    const matched = matchSavedProducts(activeProducts, t.matchCategory, t.matchKeywords);
    if (matched.length > 0) {
      setIngredients((prev) => [
        ...prev,
        userProductToTemplateIngredient(matched[0], t.defaultQty, 'topping'),
      ]);
      showToast(`Added your saved ${matched[0].customName}.`, 'info');
    } else {
      setIngredients((prev) => [
        ...prev,
        {
          id: `top-${t.id}-${Date.now()}`,
          refType: 'custom',
          name: `${t.label} (est.)`,
          quantity: t.defaultQty,
          unit: t.unit,
          estimatedGrams: t.defaultQty,
          preparationRole: 'topping',
          per100g: t.fallbackPer100g,
        },
      ]);
    }
  };

  const addCustomIngredient = () => {
    if (!customName.trim()) return;
    const qty = Math.max(1, Number(customQty) || 100);
    setIngredients((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        refType: 'custom',
        name: customName.trim(),
        quantity: qty,
        unit: 'g',
        estimatedGrams: qty,
        per100g: {
          kcal: Math.max(0, Number(customKcal100) || 0),
          proteinG: Math.max(0, Number(customP100) || 0),
          carbsG: Math.max(0, Number(customC100) || 0),
          fiberG: 0,
          sugarG: 0,
          fatG: Math.max(0, Number(customF100) || 0),
          satFatG: 0,
          sodiumMg: 0,
          potassiumMg: 0,
          calciumMg: 0,
          ironMg: 0,
          vitaminCMg: 0,
          isWholeFood: true,
        },
      },
    ]);
    setCustomName('');
  };

  const handleSaveAsTemplate = async () => {
    if (!title.trim() || ingredients.length === 0) return;
    setSavingTemplate(true);
    try {
      const saved = await saveMealTemplate({
        name: title.trim(),
        mealType,
        ingredientsJson: ingredients,
        isFavorite: false,
      });
      onTemplateSaved?.(saved);
      showToast(`Saved template "${saved.name}".`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save template.', 'error');
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleLogMeal = async () => {
    if (!title.trim() || ingredients.length === 0) return;
    setSaving(true);
    try {
      const prepLabel = selectedLiquidId ? `prepared with ${selectedLiquidId.replace('_', ' ')}` : null;
      const items = templateIngredientsToEditableItems(ingredients, prepLabel);
      await saveMealLog({
        mealTitle: title.trim(),
        mealType,
        mealDate,
        items,
        isRestaurantCooked: false,
        oilGheeTbsp: 0,
        notes: prepLabel ? `Built via Meal Builder (${prepLabel})` : 'Built via Meal Builder',
      });
      if (initialTemplateId) await markMealTemplateUsed(initialTemplateId);
      showToast(`Logged ${title.trim()} to ${mealDate}.`, 'success');
      onLogged?.();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to log meal.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const activeLiquidOpt = prepProfile?.liquids.find((l) => l.id === selectedLiquidId);
  const liquidMatches = activeLiquidOpt
    ? matchSavedProducts(activeProducts, activeLiquidOpt.matchCategory, activeLiquidOpt.matchKeywords)
    : [];

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Build My Meal"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono tabular-nums text-xs">
            <span className="text-accent-lime font-semibold">{totals.kcal} kcal</span>
            <span className="text-ink-secondary ml-2">
              P{totals.proteinG}g · C{totals.carbsG}g · F{totals.fatG}g
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              loading={savingTemplate}
              disabled={ingredients.length === 0 || !title.trim()}
              onClick={() => void handleSaveAsTemplate()}
            >
              <BookmarkPlus className="h-3.5 w-3.5" /> Save template
            </Button>
            <Button
              size="sm"
              loading={saving}
              disabled={ingredients.length === 0 || !title.trim()}
              onClick={() => void handleLogMeal()}
            >
              <Check className="h-3.5 w-3.5" /> Confirm & log
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Input label="Meal name" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. My Oatmeal" />
          <Select label="Meal slot" value={mealType} onChange={(e) => setMealType(e.target.value as MealType)}>
            {MEAL_SLOTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
          <Input label="Log date" type="date" value={mealDate} onChange={(e) => setMealDate(e.target.value)} />
        </div>

        {/* My Products Quick Picker */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink-secondary">
            My Products (tap to add your saved brands)
          </p>
          {activeProducts.length === 0 ? (
            <p className="text-[11px] text-ink-muted">
              No saved products yet. Add your whey, oats, milk, or peanut butter under Products → My Products.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {activeProducts.map((up) => (
                <button
                  key={up.id}
                  type="button"
                  onClick={() => addSavedProduct(up)}
                  className="inline-flex items-center gap-1 rounded-control border border-border-subtle bg-bg px-2.5 py-1.5 text-xs text-ink-primary hover:border-accent-lime/60 transition-colors"
                >
                  <Plus className="h-3 w-3 text-accent-lime" />
                  <span>{up.brand ? `${up.brand} ${up.customName}` : up.customName}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contextual Preparation Questions */}
        {prepProfile && (
          <div className="rounded-control border border-border-subtle bg-bg p-3.5 space-y-3">
            <div>
              <p className="text-xs font-semibold text-accent-lime">{prepProfile.question}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {prepProfile.liquids.map((liq) => (
                  <button
                    key={liq.id}
                    type="button"
                    onClick={() => applyLiquid(liq.id)}
                    className={`rounded-control border px-2.5 py-1.5 text-xs transition-colors ${
                      selectedLiquidId === liq.id
                        ? 'border-accent-lime bg-accent-lime/15 text-accent-lime font-medium'
                        : 'border-border-subtle bg-bg-surface text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {liq.label}
                  </button>
                ))}
              </div>
            </div>

            {activeLiquidOpt && !activeLiquidOpt.zeroCalorie && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {liquidMatches.length > 0 && (
                  <Select
                    label="Saved brand"
                    value={selectedSavedLiquidId}
                    onChange={(e) => {
                      setSelectedSavedLiquidId(e.target.value);
                      const chosen = liquidMatches.find((m) => String(m.id) === e.target.value);
                      if (chosen) {
                        const qty = Number(liquidQty) || activeLiquidOpt.defaultQty || 200;
                        setIngredients((prev) => [
                          ...prev.filter((i) => i.preparationRole !== 'liquid'),
                          userProductToTemplateIngredient(chosen, qty, 'liquid'),
                        ]);
                      }
                    }}
                  >
                    {liquidMatches.map((m) => (
                      <option key={m.id} value={String(m.id)}>
                        {m.brand ? `${m.brand} ${m.customName}` : m.customName}
                      </option>
                    ))}
                  </Select>
                )}
                <Input
                  label={`Quantity (${activeLiquidOpt.defaultUnit ?? 'ml'})`}
                  type="number"
                  min="0"
                  step="10"
                  value={liquidQty}
                  onChange={(e) => {
                    setLiquidQty(e.target.value);
                    const q = Number(e.target.value);
                    if (Number.isFinite(q) && q >= 0) {
                      setIngredients((prev) =>
                        prev.map((i) => (i.preparationRole === 'liquid' ? { ...i, quantity: q, estimatedGrams: q } : i)),
                      );
                    }
                  }}
                />
              </div>
            )}

            <div>
              <p className="text-[11px] font-medium text-ink-secondary mb-1.5">Optional add-ins (skip any you didn&apos;t use):</p>
              <div className="flex flex-wrap gap-1.5">
                {prepProfile.toppings.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => addTopping(t.id)}
                    className="inline-flex items-center gap-1 rounded-control border border-border-subtle bg-bg-surface px-2.5 py-1 text-[11px] text-ink-secondary hover:text-ink-primary hover:border-border-strong"
                  >
                    <Plus className="h-3 w-3" /> {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Current Ingredients Table */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink-secondary">
            Ingredients ({ingredients.length})
          </p>
          {ingredients.length === 0 ? (
            <p className="text-xs text-ink-muted py-3 border border-dashed border-border-subtle rounded-control text-center">
              Tap a saved product or add a custom ingredient below.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle rounded-control border border-border-subtle bg-bg">
              {ingredients.map((ing) => {
                const k = Math.round((ing.per100g.kcal * ing.estimatedGrams) / 100);
                const p = Math.round(((ing.per100g.proteinG * ing.estimatedGrams) / 100) * 10) / 10;
                return (
                  <div key={ing.id} className="p-2.5 flex items-center gap-2.5">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-ink-primary truncate">{ing.name}</p>
                      <p className="text-[11px] font-mono tabular-nums text-ink-muted">
                        {k} kcal · {p}g P {ing.preparationRole ? `· ${ing.preparationRole}` : ''}
                      </p>
                    </div>
                    <div className="w-20 shrink-0">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        aria-label={`Quantity for ${ing.name}`}
                        value={ing.quantity}
                        onChange={(e) => updateIngredientQty(ing.id, Number(e.target.value))}
                        className="w-full min-h-[34px] rounded-control border border-border-subtle bg-bg-elevated px-2 text-xs font-mono text-right text-ink-primary"
                      />
                    </div>
                    <span className="text-[11px] text-ink-muted w-6 shrink-0">{ing.unit}</span>
                    <button
                      type="button"
                      onClick={() => removeIngredient(ing.id)}
                      aria-label={`Remove ${ing.name}`}
                      className="p-1 text-ink-muted hover:text-accent-coral"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Custom Ingredient */}
        <div className="pt-2 border-t border-border-subtle space-y-2">
          <p className="text-xs font-medium text-ink-secondary">Add custom ingredient (per 100g)</p>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end">
            <div className="col-span-2">
              <Input placeholder="e.g. Banana" value={customName} onChange={(e) => setCustomName(e.target.value)} />
            </div>
            <Input label="Qty (g)" type="number" min="1" value={customQty} onChange={(e) => setCustomQty(e.target.value)} />
            <Input label="kcal/100" type="number" min="0" value={customKcal100} onChange={(e) => setCustomKcal100(e.target.value)} />
            <Input label="P/100" type="number" min="0" value={customP100} onChange={(e) => setCustomP100(e.target.value)} />
            <Button size="sm" variant="secondary" onClick={addCustomIngredient} disabled={!customName.trim()}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Input label="Carbs/100g" type="number" min="0" value={customC100} onChange={(e) => setCustomC100(e.target.value)} />
            <Input label="Fat/100g" type="number" min="0" value={customF100} onChange={(e) => setCustomF100(e.target.value)} />
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}
