import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Globe, Plus, ScanBarcode, Search, Sparkles, Star, Trash2, Utensils } from 'lucide-react';
import {
  buildGoalContext,
  cachedFoodToEditableItem,
  createCustomFood,
  deleteCustomFood,
  deleteRecipe,
  fetchMyProducts,
  saveMealLog,
  saveRecipe,
  searchFoods,
  fetchSavedRecipes,
  seedStarterFoods,
} from '../services/api.ts';
import { todayIsoDate } from '../lib/nutrition.ts';
import { safeRandomId } from '../lib/id.ts';
import { userProductToTemplateIngredient } from '../lib/personalization.ts';
import { useDebounce } from '../hooks/useDebounce.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import type { CachedFood, EditableFoodItem, MealTemplateIngredient, MealType, RecipeIngredient, SavedRecipe, UserProductRecord } from '../types/index.ts';
import {
  Button,
  Card,
  EmptyState,
  Input,
  SegmentedControl,
  Select,
  Skeleton,
} from '../components/ui/Primitives.tsx';
import { MealConfirmSheet } from '../components/MealConfirmSheet.tsx';
import { MealBuilderSheet } from '../components/MealBuilderSheet.tsx';

type LogTab = 'search' | 'recipes';

const MEAL_SLOTS: Array<{ value: MealType; label: string }> = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
  { value: 'pre_workout', label: 'Pre-workout' },
  { value: 'post_workout', label: 'Post-workout' },
];

export default function LogPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialDateParam = searchParams.get('date');

  const [tab, setTab] = useState<LogTab>('search');
  const [logDate, setLogDate] = useState(
    initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam) ? initialDateParam : todayIsoDate(),
  );
  const [myProducts, setMyProducts] = useState<UserProductRecord[]>([]);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderInitialIngredients, setBuilderInitialIngredients] = useState<MealTemplateIngredient[]>([]);
  const [builderTitle, setBuilderTitle] = useState('My Oatmeal');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 280);
  const [foods, setFoods] = useState<CachedFood[]>([]);
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [searchingOnline, setSearchingOnline] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);

  // Plate draft for confirm sheet
  const [draftItems, setDraftItems] = useState<EditableFoodItem[]>([]);
  const [draftTitle, setDraftTitle] = useState('Logged Meal');
  const [draftType, setDraftType] = useState<MealType>('lunch');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Recipes & Custom food state
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);
  const [loadingRecipes, setLoadingRecipes] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customLocal, setCustomLocal] = useState('');
  const [customServingG, setCustomServingG] = useState(100);
  const [customUnit, setCustomUnit] = useState('katori');
  const [customKcal, setCustomKcal] = useState(150);
  const [customP, setCustomP] = useState(8);
  const [customC, setCustomC] = useState(18);
  const [customFib, setCustomFib] = useState(2);
  const [customF, setCustomF] = useState(5);
  const [creatingCustom, setCreatingCustom] = useState(false);

  // Quick recipe builder
  const [recipeName, setRecipeName] = useState('');
  const [recipeServings, setRecipeServings] = useState(2);
  const [recipeDraft, setRecipeDraft] = useState<RecipeIngredient[]>([]);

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

  const foodSearchSeqRef = useRef(0);

  const runLocalSearch = useCallback(async (q: string) => {
    const seq = ++foodSearchSeqRef.current;
    setLoadingFoods(true);
    setWarnings([]);
    try {
      const res = await searchFoods(q, false);
      if (seq !== foodSearchSeqRef.current) return;
      setFoods(res.foods ?? []);
    } catch (err) {
      if (seq !== foodSearchSeqRef.current) return;
      showToast(err instanceof Error ? err.message : 'Search failed', 'error');
    } finally {
      if (seq === foodSearchSeqRef.current) setLoadingFoods(false);
    }
  }, [showToast]);

  useEffect(() => {
    void runLocalSearch(debouncedQuery);
  }, [debouncedQuery, runLocalSearch]);

  useEffect(() => {
    void fetchMyProducts()
      .then(setMyProducts)
      .catch(() => {});
  }, []);

  const handleOnlineSearch = async () => {
    if (query.trim().length < 2) {
      showToast('Enter at least 2 characters to search online.', 'info');
      return;
    }
    const seq = ++foodSearchSeqRef.current;
    setSearchingOnline(true);
    setWarnings([]);
    try {
      const res = await searchFoods(query.trim(), true);
      if (seq !== foodSearchSeqRef.current) return;
      setFoods(res.foods ?? []);
      const nextWarnings = res.warnings ?? [];
      setWarnings(nextWarnings);
      const found = res.onlineFound ?? 0;
      if (found > 0) {
        showToast(`Added ${found} online food${found === 1 ? '' : 's'}.`, 'success');
      } else if (nextWarnings.length === 0) {
        showToast('No new online foods found for this search.', 'info');
      }
    } catch (err) {
      if (seq !== foodSearchSeqRef.current) return;
      showToast(err instanceof Error ? err.message : 'Online lookup failed', 'error');
    } finally {
      if (seq === foodSearchSeqRef.current) setSearchingOnline(false);
    }
  };

  const handleSeedStarters = async () => {
    try {
      const count = await seedStarterFoods();
      showToast(`Loaded ${count} Kerala & gym starter foods`, 'success');
      await runLocalSearch('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load starter foods', 'error');
    }
  };

  const loadRecipes = useCallback(async () => {
    setLoadingRecipes(true);
    try {
      const list = await fetchSavedRecipes();
      setRecipes(list);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load recipes', 'error');
    } finally {
      setLoadingRecipes(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (tab === 'recipes') void loadRecipes();
  }, [tab, loadRecipes]);

  const openWithFood = (food: CachedFood) => {
    const item = cachedFoodToEditableItem(food);
    setDraftItems((prev) => {
      const next = [...prev, item];
      if (next.length === 1) setDraftTitle(food.name.slice(0, 60));
      return next;
    });
    setSheetOpen(true);
  };

  const addFoodToRecipeDraft = (food: CachedFood) => {
    const m = food.per100gMacrosJson ?? {};
    const micro = food.per100gMicrosJson ?? {};
    setRecipeDraft((prev) => [
      ...prev,
      {
        foodId: food.id,
        name: food.name,
        grams: food.servingSizeG || 100,
        per100g: {
          kcal: Number(m.kcal ?? 0),
          proteinG: Number(m.protein_g ?? 0),
          carbsG: Number(m.carbs_g ?? 0),
          fiberG: Number(m.fiber_g ?? 0),
          sugarG: Number(m.sugar_g ?? 0),
          fatG: Number(m.fat_g ?? 0),
          satFatG: Number(m.sat_fat_g ?? 0),
          sodiumMg: Number(m.sodium_mg ?? 0),
          potassiumMg: Number(micro.potassium_mg ?? 0),
          calciumMg: Number(micro.calcium_mg ?? 0),
          ironMg: Number(micro.iron_mg ?? 0),
          vitaminCMg: Number(micro.vitamin_c_mg ?? 0),
          isWholeFood: m.is_whole_food !== false,
        },
      },
    ]);
    showToast(`Added ${food.name} to recipe draft`, 'info');
  };

  const handleCreateCustomFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    setCreatingCustom(true);
    try {
      const food = await createCustomFood({
        name: customName.trim(),
        localName: customLocal.trim() || undefined,
        servingSizeG: customServingG,
        householdUnit: customUnit,
        kcal: customKcal,
        proteinG: customP,
        carbsG: customC,
        fiberG: customFib,
        sugarG: 0,
        fatG: customF,
        satFatG: 0,
        sodiumMg: 0,
      });
      showToast(`Saved custom food: ${food.name}`, 'success');
      setCustomName('');
      setCustomLocal('');
      await runLocalSearch('');
      openWithFood(food);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create food', 'error');
    } finally {
      setCreatingCustom(false);
    }
  };

  const handleSaveRecipe = async () => {
    if (!recipeName.trim() || recipeDraft.length === 0) return;
    try {
      await saveRecipe({
        name: recipeName.trim(),
        servings: Math.max(0.5, recipeServings),
        isFavorite: false,
        itemsJson: recipeDraft,
      });
      showToast('Recipe saved', 'success');
      setRecipeName('');
      setRecipeDraft([]);
      await loadRecipes();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save recipe', 'error');
    }
  };

  const handleToggleFavoriteRecipe = async (r: SavedRecipe) => {
    try {
      await saveRecipe({
        id: r.id,
        name: r.name,
        servings: r.servings,
        isFavorite: !r.isFavorite,
        itemsJson: r.itemsJson,
      });
      await loadRecipes();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update favorite', 'error');
    }
  };

  const handleDeleteCustomFood = async (food: CachedFood) => {
    if (typeof food.id !== 'number') return;
    try {
      await deleteCustomFood(food.id);
      setFoods((prev) => prev.filter((item) => item.id !== food.id));
      showToast(`Deleted custom food: ${food.name}`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete custom food', 'error');
    }
  };

  const logRecipe = (r: SavedRecipe) => {
    const scale = 1 / Math.max(0.5, r.servings);
    const items: EditableFoodItem[] = (r.itemsJson ?? []).map((ing, idx) => {
      const g = Math.round(ing.grams * scale * 10) / 10;
      const factor = g / 100;
      const p = ing.per100g;
      return {
        id: safeRandomId(`rec-${idx}`),
        name: ing.name,
        householdUnit: 'g',
        householdQty: g,
        estimatedGrams: g,
        kcal: Math.round(p.kcal * factor),
        proteinG: Math.round(p.proteinG * factor * 10) / 10,
        carbsG: Math.round(p.carbsG * factor * 10) / 10,
        fiberG: Math.round(p.fiberG * factor * 10) / 10,
        sugarG: Math.round(p.sugarG * factor * 10) / 10,
        fatG: Math.round(p.fatG * factor * 10) / 10,
        satFatG: Math.round(p.satFatG * factor * 10) / 10,
        sodiumMg: Math.round(p.sodiumMg * factor),
        potassiumMg: Math.round(p.potassiumMg * factor),
        calciumMg: Math.round(p.calciumMg * factor),
        ironMg: Math.round(p.ironMg * factor * 10) / 10,
        vitaminCMg: Math.round(p.vitaminCMg * factor * 10) / 10,
        isWholeFood: p.isWholeFood,
        confidence: 'high',
        source: 'manual',
      };
    });
    setDraftTitle(`${r.name} (1 serving)`);
    setDraftItems(items);
    setSheetOpen(true);
  };

  const handleConfirmMeal = async (payload: {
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
        mealDate: logDate,
        items: payload.items,
        isRestaurantCooked: payload.isRestaurantCooked,
        oilGheeTbsp: payload.oilGheeTbsp,
        notes: payload.notes || null,
      });
      setSheetOpen(false);
      setDraftItems([]);
      showToast(`Meal logged for ${logDate}.`, 'success');
      navigate('/');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to log meal', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">Log food</h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Search regional staples, scan barcodes, or log saved recipes.
          </p>
        </div>
        {draftItems.length > 0 && (
          <Button size="sm" onClick={() => setSheetOpen(true)}>
            Review plate ({draftItems.length})
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          className="w-full sm:w-auto"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'search', label: 'Search' },
            { value: 'recipes', label: 'Recipes & custom' },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Input
            aria-label="Log date"
            type="date"
            value={logDate}
            onChange={(e) => setLogDate(e.target.value || todayIsoDate())}
            className="w-40"
          />
          <Select
            aria-label="Target meal slot"
            value={draftType}
            onChange={(e) => setDraftType(e.target.value as MealType)}
          >
            {MEAL_SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                Slot: {slot.label}
              </option>
            ))}
          </Select>
          <Link to={`/scan?mode=barcode&date=${encodeURIComponent(logDate)}`}>
            <Button size="sm" variant="secondary">
              <ScanBarcode className="h-3.5 w-3.5" /> Barcode
            </Button>
          </Link>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setBuilderTitle('My Oatmeal');
              setBuilderInitialIngredients([]);
              setBuilderOpen(true);
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-accent-lime" /> Build My Meal
          </Button>
        </div>
      </div>

      {myProducts.length > 0 && tab === 'search' && (
        <Card className="p-3.5 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            My Products (quick add)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {myProducts.slice(0, 8).map((up) => (
              <button
                key={up.id}
                type="button"
                onClick={() => {
                  setBuilderTitle(up.customName);
                  setBuilderInitialIngredients([userProductToTemplateIngredient(up)]);
                  setBuilderOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-control border border-border-subtle bg-bg px-2.5 py-1.5 text-xs text-ink-primary hover:border-accent-lime/60 transition-colors"
              >
                <Plus className="h-3 w-3 text-accent-lime" />
                <span>{up.brand ? `${up.brand} ${up.customName}` : up.customName}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      {tab === 'search' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1">
              <Input
                placeholder="Search dosa, matta rice, paneer, whey, oats..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search foods"
              />
            </div>
            <Button
              variant="secondary"
              loading={searchingOnline}
              onClick={() => void handleOnlineSearch()}
            >
              <Globe className="h-4 w-4" /> Search online
            </Button>
          </div>

          {warnings.length > 0 && (
            <p className="text-xs text-accent-amber">{warnings.join(' ')}</p>
          )}

          {loadingFoods ? (
            <div className="space-y-2">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : foods.length === 0 ? (
            <Card>
              <EmptyState
                icon={Search}
                title="No matching foods found"
                description="Load the 20 baseline Indian/Kerala starter foods, search online via Open Food Facts, or create a custom food."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button size="sm" onClick={() => void handleSeedStarters()}>
                      Load starter foods
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setTab('recipes')}>
                      Create custom
                    </Button>
                  </div>
                }
              />
            </Card>
          ) : (
            <Card className="divide-y divide-border-subtle">
              {foods.map((f) => {
                const m = f.per100gMacrosJson ?? {};
                return (
                  <div key={String(f.id)} className="px-4 py-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openWithFood(f)}
                      className="flex-1 min-w-0 text-left hover:opacity-90 transition-opacity"
                    >
                      <p className="text-sm font-medium text-ink-primary truncate">{f.name}</p>
                      <p className="text-xs text-ink-secondary font-mono tabular-nums mt-0.5 truncate">
                        {Math.round(Number(m.kcal ?? 0))} kcal · P{Number(m.protein_g ?? 0)} C{Number(m.carbs_g ?? 0)} F{Number(m.fat_g ?? 0)} /100g
                        {f.localName ? ` · ${f.localName}` : ''}
                        {f.isEstimatedBaseline ? ' · est. baseline' : ` · ${f.source}`}
                      </p>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {f.source === 'custom' && typeof f.id === 'number' && f.createdByUserId === profile?.id && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCustomFood(f)}
                          className="text-ink-muted hover:text-accent-coral p-1.5"
                          aria-label={`Delete custom food ${f.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => addFoodToRecipeDraft(f)} aria-label="Add to recipe">
                        + Recipe
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => openWithFood(f)}>
                        <Plus className="h-3.5 w-3.5" /> Add
                      </Button>
                    </div>
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      )}

      {tab === 'recipes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Saved Recipes */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-ink-primary">Saved recipes</h2>
            {loadingRecipes ? (
              <Skeleton className="h-28 w-full" />
            ) : recipes.length === 0 ? (
              <Card>
                <EmptyState
                  icon={Utensils}
                  title="No saved recipes"
                  description="Add ingredients from the Search tab using '+ Recipe' to build a reusable dish."
                />
              </Card>
            ) : (
              <Card className="divide-y divide-border-subtle">
                {recipes.map((r) => (
                  <div key={r.id} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink-primary truncate">{r.name}</p>
                      <p className="text-xs text-ink-muted font-mono tabular-nums">
                        {r.servings} servings · {r.itemsJson.length} items
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleFavoriteRecipe(r)}
                        className={`p-1.5 transition-colors ${
                          r.isFavorite ? 'text-accent-amber' : 'text-ink-muted hover:text-ink-primary'
                        }`}
                        aria-label={r.isFavorite ? `Unfavorite ${r.name}` : `Favorite ${r.name}`}
                      >
                        <Star className="h-4 w-4" fill={r.isFavorite ? 'currentColor' : 'none'} />
                      </button>
                      <Button size="sm" variant="secondary" onClick={() => logRecipe(r)}>
                        Log 1 srv
                      </Button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteRecipe(r.id);
                          await loadRecipes();
                        }}
                        className="text-ink-muted hover:text-accent-coral p-1.5"
                        aria-label={`Delete ${r.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </Card>
            )}

            {recipeDraft.length > 0 && (
              <Card className="p-4 space-y-3">
                <p className="text-xs font-semibold text-ink-secondary">
                  Recipe draft ({recipeDraft.length} items)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <Input label="Recipe name" placeholder="e.g. Post-workout oats" value={recipeName} onChange={(e) => setRecipeName(e.target.value)} />
                  </div>
                  <Input label="Servings" type="number" min="0.5" step="0.5" value={recipeServings} onChange={(e) => setRecipeServings(Number(e.target.value))} />
                </div>
                <ul className="text-xs text-ink-secondary space-y-1 divide-y divide-border-subtle">
                  {recipeDraft.map((ing, i) => (
                    <li key={i} className="py-1.5 flex items-center justify-between gap-2">
                      <span className="truncate">{ing.name}</span>
                      <span className="font-mono tabular-nums text-ink-muted shrink-0">{ing.grams}g</span>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setRecipeDraft([])}>Clear</Button>
                  <Button size="sm" className="flex-1" onClick={() => void handleSaveRecipe()} disabled={!recipeName.trim()}>
                    Save recipe
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Create Custom Food */}
          <Card className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-ink-primary">Create custom food (per 100g)</h2>
            <form onSubmit={handleCreateCustomFood} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input label="Food name" required placeholder="e.g. Home Beef Roast" value={customName} onChange={(e) => setCustomName(e.target.value)} />
                <Input label="Local name (optional)" placeholder="e.g. Beef Ularthiyathu" value={customLocal} onChange={(e) => setCustomLocal(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Default serving (g)" type="number" min="1" value={customServingG} onChange={(e) => setCustomServingG(Number(e.target.value))} />
                <Select label="Household unit" value={customUnit} onChange={(e) => setCustomUnit(e.target.value)}>
                  {['katori', 'cup', 'piece', 'bowl', 'tbsp', 'tsp', 'scoop', 'g', 'ml'].map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Input label="kcal / 100g" type="number" min="0" value={customKcal} onChange={(e) => setCustomKcal(Number(e.target.value))} />
                <Input label="Protein (g)" type="number" min="0" step="0.1" value={customP} onChange={(e) => setCustomP(Number(e.target.value))} />
                <Input label="Carbs (g)" type="number" min="0" step="0.1" value={customC} onChange={(e) => setCustomC(Number(e.target.value))} />
                <Input label="Fiber (g)" type="number" min="0" step="0.1" value={customFib} onChange={(e) => setCustomFib(Number(e.target.value))} />
                <Input label="Fat (g)" type="number" min="0" step="0.1" value={customF} onChange={(e) => setCustomF(Number(e.target.value))} />
              </div>
              <Button type="submit" loading={creatingCustom} className="w-full">
                Save & add to plate
              </Button>
            </form>
          </Card>
        </div>
      )}

      <MealConfirmSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        initialTitle={draftTitle}
        initialMealType={draftType}
        initialItems={draftItems}
        goalContext={goalContext}
        saving={saving}
        onConfirm={handleConfirmMeal}
      />

      <MealBuilderSheet
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        userProducts={myProducts}
        initialMealType={draftType}
        initialDate={logDate}
        initialTitle={builderTitle}
        initialIngredients={builderInitialIngredients}
        onLogged={() => navigate('/')}
      />
    </div>
  );
}
