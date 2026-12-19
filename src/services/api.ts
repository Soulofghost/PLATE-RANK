import { authFetch } from '../lib/firebase.ts';
import { safeRandomId } from '../lib/id.ts';
import type {
  AiPlateAnalysis,
  AiSwapSuggestion,
  CachedFood,
  DailyCheckin,
  EditableFoodItem,
  HistoryCalendarDay,
  MealLogRecord,
  MealTemplateIngredient,
  MealTemplateRecord,
  MealType,
  OverageAnalysis,
  PackagedProduct,
  PacketOcrDraft,
  PersonalInsightReport,
  ProductScanRecord,
  ProductSourceRecord,
  Profile,
  RecipeIngredient,
  SavedRecipe,
  StreaksOverview,
  UserGoalContext,
  UserPreferencesRecord,
  UserProductRecord,
} from '../types/index.ts';
import type { AdaptiveTdeeResult } from '../lib/intelligence.ts';

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchProfile(): Promise<Profile> {
  const res = await authFetch('/api/profile');
  const data = await parseJson<{ profile: Profile }>(res);
  return data.profile;
}

export async function updateProfile(patch: Partial<Profile>): Promise<Profile> {
  const res = await authFetch('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ profile: Profile }>(res);
  return data.profile;
}

export async function analyzePlatePhoto(params: {
  imageBase64: string;
  mimeType: 'image/jpeg' | 'image/webp' | 'image/png';
  userGoalContext: UserGoalContext;
  mealType: MealType;
  hintText?: string;
}): Promise<AiPlateAnalysis> {
  const res = await authFetch('/api/analyze-plate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  const data = await parseJson<{
    mealTitle: string;
    detectedCuisine: string;
    likelyHiddenOilOrSugar: boolean;
    hiddenFatNote: string;
    items: Array<Record<string, unknown>>;
    swaps: AiSwapSuggestion[];
    modelUsed?: string;
  }>(res);

  const items: EditableFoodItem[] = (data.items ?? []).map((it, idx) => ({
    id: safeRandomId(`ai-${idx}`),
    name: String(it['name'] ?? 'Food item'),
    localName: it['localName'] ? String(it['localName']) : '',
    householdUnit: (it['householdUnit'] as EditableFoodItem['householdUnit']) ?? 'g',
    householdQty: Number(it['householdQty'] ?? 1),
    estimatedGrams: Number(it['estimatedGrams'] ?? 100),
    kcal: Number(it['kcal'] ?? 0),
    proteinG: Number(it['proteinG'] ?? 0),
    carbsG: Number(it['carbsG'] ?? 0),
    fiberG: Number(it['fiberG'] ?? 0),
    sugarG: Number(it['sugarG'] ?? 0),
    fatG: Number(it['fatG'] ?? 0),
    satFatG: Number(it['satFatG'] ?? 0),
    sodiumMg: Number(it['sodiumMg'] ?? 0),
    potassiumMg: Number(it['potassiumMg'] ?? 0),
    calciumMg: Number(it['calciumMg'] ?? 0),
    ironMg: Number(it['ironMg'] ?? 0),
    vitaminCMg: Number(it['vitaminCMg'] ?? 0),
    isWholeFood: Boolean(it['isWholeFood'] ?? true),
    confidence: (it['confidence'] as EditableFoodItem['confidence']) ?? 'medium',
    notes: String(it['notes'] ?? ''),
    source: 'ai',
  }));

  return {
    mealTitle: data.mealTitle,
    detectedCuisine: data.detectedCuisine,
    likelyHiddenOilOrSugar: data.likelyHiddenOilOrSugar,
    hiddenFatNote: data.hiddenFatNote,
    items,
    swaps: data.swaps ?? [],
    modelUsed: data.modelUsed,
  };
}

export async function searchFoods(
  query: string,
  includeOnline = false,
): Promise<{ foods: CachedFood[]; warnings: string[]; onlineFound?: number }> {
  const qs = new URLSearchParams();
  if (query.trim()) qs.set('q', query.trim());
  if (includeOnline) qs.set('online', 'true');
  const res = await authFetch(`/api/foods/search?${qs.toString()}`);
  return parseJson<{ foods: CachedFood[]; warnings: string[]; onlineFound?: number }>(res);
}

export async function lookupBarcode(
  barcode: string,
): Promise<{ found: boolean; food?: CachedFood; error?: string }> {
  const res = await authFetch('/api/foods/barcode', {
    method: 'POST',
    body: JSON.stringify({ barcode }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    found?: boolean;
    food?: CachedFood;
    error?: string;
  };
  if (!res.ok) {
    return { found: false, error: data.error || 'Barcode not found.' };
  }
  return { found: Boolean(data.found), food: data.food };
}

export async function createCustomFood(food: {
  name: string;
  localName?: string;
  servingSizeG: number;
  householdUnit: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  sugarG: number;
  fatG: number;
  satFatG: number;
  sodiumMg: number;
}): Promise<CachedFood> {
  const res = await authFetch('/api/foods/custom', {
    method: 'POST',
    body: JSON.stringify(food),
  });
  const data = await parseJson<{ food: CachedFood }>(res);
  return data.food;
}

export async function deleteCustomFood(foodId: number): Promise<void> {
  const res = await authFetch(`/api/foods/custom/${foodId}`, { method: 'DELETE' });
  await parseJson<{ ok: boolean }>(res);
}

export async function seedStarterFoods(): Promise<number> {
  const res = await authFetch('/api/seed-starters', { method: 'POST' });
  const data = await parseJson<{ seeded: number }>(res);
  return data.seeded;
}

export function cachedFoodToEditableItem(food: CachedFood, grams?: number): EditableFoodItem {
  const m = food.per100gMacrosJson ?? {};
  const micro = food.per100gMicrosJson ?? {};
  const servingG = grams ?? food.servingSizeG ?? 100;
  const effectiveScale =
    food.isRawEntry && food.cookedYieldFactor > 1
      ? servingG / 100 / food.cookedYieldFactor
      : servingG / 100;

  return {
    id: safeRandomId('food'),
    name: food.name,
    localName: food.localName,
    householdUnit: (food.householdUnit as EditableFoodItem['householdUnit']) || 'g',
    householdQty: Math.round((servingG / (food.servingSizeG || 100)) * 10) / 10 || 1,
    estimatedGrams: servingG,
    kcal: Math.round((m.kcal ?? 0) * effectiveScale),
    proteinG: Math.round((m.protein_g ?? 0) * effectiveScale * 10) / 10,
    carbsG: Math.round((m.carbs_g ?? 0) * effectiveScale * 10) / 10,
    fiberG: Math.round((m.fiber_g ?? 0) * effectiveScale * 10) / 10,
    sugarG: Math.round((m.sugar_g ?? 0) * effectiveScale * 10) / 10,
    fatG: Math.round((m.fat_g ?? 0) * effectiveScale * 10) / 10,
    satFatG: Math.round((m.sat_fat_g ?? 0) * effectiveScale * 10) / 10,
    sodiumMg: Math.round((m.sodium_mg ?? 0) * effectiveScale),
    potassiumMg: Math.round((micro.potassium_mg ?? 0) * effectiveScale),
    calciumMg: Math.round((micro.calcium_mg ?? 0) * effectiveScale),
    ironMg: Math.round((micro.iron_mg ?? 0) * effectiveScale * 10) / 10,
    vitaminCMg: Math.round((micro.vitamin_c_mg ?? 0) * effectiveScale * 10) / 10,
    isWholeFood: m.is_whole_food !== false && (food.novaGroup == null || food.novaGroup <= 2),
    confidence: food.isEstimatedBaseline ? 'medium' : 'high',
    notes:
      food.isRawEntry && food.cookedYieldFactor > 1
        ? `Adjusted with ${food.cookedYieldFactor}× cooked yield factor`
        : food.isEstimatedBaseline
          ? 'Estimated baseline nutrition'
          : undefined,
    source: food.source,
  };
}

export async function saveMealLog(params: {
  mealTitle: string;
  mealType: MealType;
  mealDate: string;
  items: EditableFoodItem[];
  isRestaurantCooked: boolean;
  oilGheeTbsp: number;
  imageDataUrl?: string | null;
  aiSwaps?: AiSwapSuggestion[];
  modelUsed?: string | null;
  notes?: string | null;
}): Promise<MealLogRecord> {
  const res = await authFetch('/api/meals', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  const data = await parseJson<{ meal: MealLogRecord }>(res);
  return data.meal;
}

export async function fetchMealsForDate(mealDate: string): Promise<MealLogRecord[]> {
  const res = await authFetch(`/api/meals?date=${encodeURIComponent(mealDate)}`);
  const data = await parseJson<{ meals: MealLogRecord[] }>(res);
  return data.meals;
}

export async function fetchMealsInRange(fromDate: string, toDate: string): Promise<MealLogRecord[]> {
  const res = await authFetch(
    `/api/meals?from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}`,
  );
  const data = await parseJson<{ meals: MealLogRecord[] }>(res);
  return data.meals;
}

export async function fetchAllMealsForExport(): Promise<MealLogRecord[]> {
  const res = await authFetch('/api/meals?export=true');
  const data = await parseJson<{ meals: MealLogRecord[] }>(res);
  return data.meals;
}

export async function updateMealLog(
  mealId: number,
  params: {
    mealTitle?: string;
    mealType?: MealType;
    mealDate?: string;
    loggedAt?: string;
    imageDataUrl?: string | null;
    items?: EditableFoodItem[];
    isRestaurantCooked?: boolean;
    oilGheeTbsp?: number;
    notes?: string | null;
  },
): Promise<MealLogRecord> {
  const res = await authFetch(`/api/meals/${mealId}`, {
    method: 'PATCH',
    body: JSON.stringify(params),
  });
  const data = await parseJson<{ meal: MealLogRecord }>(res);
  return data.meal;
}

export async function deleteMealLog(mealId: number): Promise<void> {
  const res = await authFetch(`/api/meals/${mealId}`, { method: 'DELETE' });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchDailyCheckin(date: string): Promise<DailyCheckin | null> {
  const res = await authFetch(`/api/checkins?date=${encodeURIComponent(date)}`);
  const data = await parseJson<{ checkin: DailyCheckin | null }>(res);
  return data.checkin;
}

export async function fetchCheckinsInRange(fromDate: string): Promise<DailyCheckin[]> {
  const res = await authFetch(`/api/checkins?from=${encodeURIComponent(fromDate)}`);
  const data = await parseJson<{ checkins: DailyCheckin[] }>(res);
  return data.checkins;
}

export async function upsertDailyCheckin(checkin: DailyCheckin): Promise<DailyCheckin> {
  const res = await authFetch('/api/checkins', {
    method: 'PUT',
    body: JSON.stringify(checkin),
  });
  const data = await parseJson<{ checkin: DailyCheckin }>(res);
  return data.checkin;
}

export async function fetchSavedRecipes(): Promise<SavedRecipe[]> {
  const res = await authFetch('/api/recipes');
  const data = await parseJson<{ recipes: SavedRecipe[] }>(res);
  return data.recipes;
}

export async function saveRecipe(recipe: {
  id?: number;
  name: string;
  servings: number;
  isFavorite: boolean;
  itemsJson: RecipeIngredient[];
}): Promise<SavedRecipe> {
  const res = await authFetch('/api/recipes', {
    method: 'POST',
    body: JSON.stringify(recipe),
  });
  const data = await parseJson<{ recipe: SavedRecipe }>(res);
  return data.recipe;
}

export async function deleteRecipe(id: number): Promise<void> {
  const res = await authFetch(`/api/recipes/${id}`, { method: 'DELETE' });
  await parseJson<{ ok: boolean }>(res);
}

export function buildGoalContext(profile: Profile, isTrainingDay: boolean): UserGoalContext {
  return {
    goalType: profile.goalType,
    kcalTarget: isTrainingDay ? profile.kcalTarget : profile.restDayKcalTarget,
    proteinGTarget: profile.proteinGTarget,
    carbsGTarget: isTrainingDay ? profile.carbsGTarget : profile.restDayCarbsGTarget,
    fatGTarget: profile.fatGTarget,
    fiberGTarget: profile.fiberGTarget,
    lowCarbCeilingG: profile.lowCarbCeilingG,
    isTrainingDay,
  };
}

// ---------------- PRODUCT INTELLIGENCE API ----------------
export async function searchProducts(params: {
  q?: string;
  category?: string;
  filter?: string;
  online?: boolean;
}): Promise<{
  products: PackagedProduct[];
  warnings: string[];
  onlineMatched?: number;
  onlineAdded?: number;
}> {
  const qs = new URLSearchParams();
  if (params.q?.trim()) qs.set('q', params.q.trim());
  if (params.category?.trim()) qs.set('category', params.category.trim());
  if (params.filter && params.filter !== 'all') qs.set('filter', params.filter);
  if (params.online) qs.set('online', 'true');
  const res = await authFetch(`/api/products/search?${qs.toString()}`);
  return parseJson<{
    products: PackagedProduct[];
    warnings: string[];
    onlineMatched?: number;
    onlineAdded?: number;
  }>(res);
}

export async function lookupProductBarcode(
  barcode: string,
): Promise<{ found: boolean; product?: PackagedProduct; error?: string }> {
  const res = await authFetch('/api/products/barcode', {
    method: 'POST',
    body: JSON.stringify({ barcode }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    found?: boolean;
    product?: PackagedProduct;
    error?: string;
  };
  if (!res.ok) {
    return { found: false, error: data.error || 'Product not found for this barcode.' };
  }
  return { found: Boolean(data.found), product: data.product };
}

export async function scanPacketPhotos(params: {
  images: Array<{
    slot: 'front' | 'nutrition' | 'ingredients' | 'regulatory';
    imageBase64: string;
    mimeType: 'image/jpeg' | 'image/webp' | 'image/png';
  }>;
  barcodeHint?: string;
}): Promise<{ draft: PacketOcrDraft; modelUsed?: string }> {
  const res = await authFetch('/api/products/scan-packet', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  return parseJson<{ draft: PacketOcrDraft; modelUsed?: string }>(res);
}

export async function confirmProductRecord(
  payload: Record<string, unknown>,
): Promise<PackagedProduct> {
  const res = await authFetch('/api/products/confirm', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ product: PackagedProduct }>(res);
  return data.product;
}

export async function researchProductOnline(productId: number): Promise<{
  summary: string;
  sources: Array<{ url: string; title: string }>;
  savedSources: ProductSourceRecord[];
  retrievedAt: string;
}> {
  const res = await authFetch(`/api/products/${productId}/research`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
  return parseJson(res);
}

export async function enrichProductDetails(productId: number): Promise<{
  product: PackagedProduct;
  summary: string;
  sources: Array<{ url: string; title: string }>;
  savedSources: ProductSourceRecord[];
  imagesAdded: number;
  fieldsUpdated: string[];
  sourcesChecked: string[];
  warnings: string[];
  retrievedAt: string;
}> {
  const res = await authFetch(`/api/products/${productId}/enrich`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
  return parseJson(res);
}

export async function fetchProductDetail(productId: number): Promise<PackagedProduct> {
  const res = await authFetch(`/api/products/${productId}`);
  const data = await parseJson<{ product: PackagedProduct }>(res);
  return data.product;
}

export async function seedCuratedProducts(): Promise<{
  inserted: number;
  skipped: number;
  total: number;
}> {
  const res = await authFetch('/api/products/seed-curated', { method: 'POST' });
  return parseJson<{ inserted: number; skipped: number; total: number }>(res);
}

export async function fetchFavoriteProducts(): Promise<PackagedProduct[]> {
  const res = await authFetch('/api/products/favorites');
  const data = await parseJson<{ products: PackagedProduct[] }>(res);
  return data.products;
}

export async function toggleFavoriteProduct(productId: number): Promise<boolean> {
  const res = await authFetch(`/api/products/${productId}/favorite`, { method: 'POST' });
  const data = await parseJson<{ isFavorite: boolean }>(res);
  return data.isFavorite;
}

export async function fetchProductScanHistory(): Promise<ProductScanRecord[]> {
  const res = await authFetch('/api/products/history');
  const data = await parseJson<{ scans: ProductScanRecord[] }>(res);
  return data.scans;
}

// ---------------- PERSONALIZATION, INVENTORY, TEMPLATES & STREAKS API ----------------
export async function fetchMyProducts(params?: {
  category?: string;
  includeArchived?: boolean;
}): Promise<UserProductRecord[]> {
  const qs = new URLSearchParams();
  if (params?.category && params.category !== 'All') qs.set('category', params.category);
  if (params?.includeArchived) qs.set('archived', 'true');
  const res = await authFetch(`/api/personal/products?${qs.toString()}`);
  const data = await parseJson<{ products: UserProductRecord[] }>(res);
  return data.products;
}

export async function addMyProduct(payload: Partial<UserProductRecord> & { customName: string }): Promise<UserProductRecord> {
  const res = await authFetch('/api/personal/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ product: UserProductRecord }>(res);
  return data.product;
}

export async function updateMyProduct(id: number, patch: Partial<UserProductRecord>): Promise<UserProductRecord> {
  const res = await authFetch(`/api/personal/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ product: UserProductRecord }>(res);
  return data.product;
}

export async function deleteMyProduct(id: number): Promise<void> {
  const res = await authFetch(`/api/personal/products/${id}`, { method: 'DELETE' });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchMealTemplates(): Promise<MealTemplateRecord[]> {
  const res = await authFetch('/api/personal/templates');
  const data = await parseJson<{ templates: MealTemplateRecord[] }>(res);
  return data.templates;
}

export async function saveMealTemplate(payload: {
  id?: number;
  name: string;
  mealType: MealType;
  ingredientsJson: MealTemplateIngredient[];
  instructions?: string | null;
  isFavorite?: boolean;
}): Promise<MealTemplateRecord> {
  const res = await authFetch('/api/personal/templates', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ template: MealTemplateRecord }>(res);
  return data.template;
}

export async function duplicateMealTemplate(id: number): Promise<MealTemplateRecord> {
  const res = await authFetch(`/api/personal/templates/${id}/duplicate`, { method: 'POST' });
  const data = await parseJson<{ template: MealTemplateRecord }>(res);
  return data.template;
}

export async function markMealTemplateUsed(id: number): Promise<void> {
  await authFetch(`/api/personal/templates/${id}/used`, { method: 'POST' }).catch(() => {});
}

export async function deleteMealTemplate(id: number): Promise<void> {
  const res = await authFetch(`/api/personal/templates/${id}`, { method: 'DELETE' });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchUserPreferences(): Promise<UserPreferencesRecord> {
  const res = await authFetch('/api/personal/preferences');
  const data = await parseJson<{ preferences: UserPreferencesRecord }>(res);
  return data.preferences;
}

export async function saveUserPreferences(payload: UserPreferencesRecord): Promise<UserPreferencesRecord> {
  const res = await authFetch('/api/personal/preferences', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ preferences: UserPreferencesRecord }>(res);
  return data.preferences;
}

export async function resetUserPreferences(): Promise<void> {
  const res = await authFetch('/api/personal/preferences/reset', { method: 'POST' });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchStreaksOverview(today: string): Promise<StreaksOverview> {
  const res = await authFetch(`/api/personal/streaks?today=${encodeURIComponent(today)}`);
  const data = await parseJson<{ overview: StreaksOverview }>(res);
  return data.overview;
}

export async function updateStreakDay(payload: {
  activityDate: string;
  appOpened?: boolean;
  isRestDay?: boolean;
  isPaused?: boolean;
  manuallyConfirmed?: boolean;
  today?: string;
}): Promise<StreaksOverview> {
  const res = await authFetch('/api/personal/streaks/day', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ overview: StreaksOverview }>(res);
  return data.overview;
}

export async function fetchHistoryCalendar(from: string, to: string): Promise<HistoryCalendarDay[]> {
  const res = await authFetch(`/api/personal/history/calendar?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  const data = await parseJson<{ days: HistoryCalendarDay[] }>(res);
  return data.days;
}

export async function fetchInsights(date: string): Promise<{ overage: OverageAnalysis; insights: PersonalInsightReport }> {
  const res = await authFetch(`/api/personal/insights?date=${encodeURIComponent(date)}`);
  return parseJson<{ overage: OverageAnalysis; insights: PersonalInsightReport }>(res);
}

export async function importMealsCsv(
  rows: Array<Record<string, unknown>>,
  skipDuplicates = true,
): Promise<{ imported: number; skipped: number }> {
  const res = await authFetch('/api/personal/import/meals', {
    method: 'POST',
    body: JSON.stringify({ rows, skipDuplicates }),
  });
  return parseJson<{ imported: number; skipped: number }>(res);
}

export async function importWeightsCsv(
  rows: Array<Record<string, unknown>>,
  skipDuplicates = true,
): Promise<{ imported: number; skipped: number }> {
  const res = await authFetch('/api/personal/import/weights', {
    method: 'POST',
    body: JSON.stringify({ rows, skipDuplicates }),
  });
  return parseJson<{ imported: number; skipped: number }>(res);
}

export interface DashboardPayload {
  date: string;
  meals: MealLogRecord[];
  checkin: DailyCheckin | null;
  streaks: StreaksOverview;
  overage: OverageAnalysis;
  insights: PersonalInsightReport;
  adaptiveTdee: AdaptiveTdeeResult;
  recentMeals: MealLogRecord[];
  templates: MealTemplateRecord[];
  myProducts: UserProductRecord[];
}

export async function fetchDashboard(date: string, today: string): Promise<DashboardPayload> {
  const qs = new URLSearchParams({ date, today });
  const res = await authFetch(`/api/personal/dashboard?${qs.toString()}`);
  return parseJson<DashboardPayload>(res);
}

export async function parseMealText(params: {
  text: string;
  mealType: MealType;
  userGoalContext?: UserGoalContext;
}): Promise<AiPlateAnalysis> {
  const res = await authFetch('/api/ai/parse-meal-text', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  const data = await parseJson<{
    mealTitle: string;
    detectedCuisine: string;
    likelyHiddenOilOrSugar: boolean;
    hiddenFatNote: string;
    items: Array<Record<string, unknown>>;
    swaps: AiSwapSuggestion[];
    modelUsed?: string;
  }>(res);

  const items: EditableFoodItem[] = (data.items ?? []).map((it, idx) => ({
    id: safeRandomId(`txt-${idx}`),
    name: String(it['name'] ?? 'Food item'),
    localName: it['localName'] ? String(it['localName']) : '',
    householdUnit: (it['householdUnit'] as EditableFoodItem['householdUnit']) ?? 'g',
    householdQty: Number(it['householdQty'] ?? 1),
    estimatedGrams: Number(it['estimatedGrams'] ?? 100),
    kcal: Number(it['kcal'] ?? 0),
    proteinG: Number(it['proteinG'] ?? 0),
    carbsG: Number(it['carbsG'] ?? 0),
    fiberG: Number(it['fiberG'] ?? 0),
    sugarG: Number(it['sugarG'] ?? 0),
    fatG: Number(it['fatG'] ?? 0),
    satFatG: Number(it['satFatG'] ?? 0),
    sodiumMg: Number(it['sodiumMg'] ?? 0),
    potassiumMg: Number(it['potassiumMg'] ?? 0),
    calciumMg: Number(it['calciumMg'] ?? 0),
    ironMg: Number(it['ironMg'] ?? 0),
    vitaminCMg: Number(it['vitaminCMg'] ?? 0),
    isWholeFood: Boolean(it['isWholeFood'] ?? true),
    confidence: (it['confidence'] as EditableFoodItem['confidence']) ?? 'medium',
    notes: String(it['notes'] ?? ''),
    source: 'ai',
  }));

  return {
    mealTitle: data.mealTitle,
    detectedCuisine: data.detectedCuisine,
    likelyHiddenOilOrSugar: data.likelyHiddenOilOrSugar,
    hiddenFatNote: data.hiddenFatNote,
    items,
    swaps: data.swaps ?? [],
    modelUsed: data.modelUsed,
  };
}

export async function exportAllAccountData(): Promise<Record<string, unknown>> {
  const res = await authFetch('/api/account/export');
  return parseJson<Record<string, unknown>>(res);
}

export async function deleteAccount(): Promise<void> {
  const res = await authFetch('/api/account', { method: 'DELETE' });
  await parseJson<{ ok: boolean }>(res);
}


