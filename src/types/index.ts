export type GoalType =
  | 'cut'
  | 'lean_bulk'
  | 'recomp'
  | 'maintenance'
  | 'high_protein'
  | 'low_carb';

export type MealType =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack'
  | 'pre_workout'
  | 'post_workout';

export type PlateGrade = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type FoodSource = 'openfoodfacts' | 'usda' | 'ifct' | 'custom' | 'ai' | 'manual';

export type HouseholdUnit =
  | 'katori'
  | 'cup'
  | 'piece'
  | 'bowl'
  | 'tbsp'
  | 'tsp'
  | 'scoop'
  | 'g'
  | 'ml';

export interface Micronutrients {
  potassium_mg?: number;
  calcium_mg?: number;
  iron_mg?: number;
  vitamin_c_mg?: number;
}

export interface Profile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  goalType: GoalType;
  lowCarbCeilingG: number | null;
  heightCm: number | null;
  age: number | null;
  sex: 'male' | 'female' | null;
  activityLevel: number;
  kcalTarget: number;
  proteinGTarget: number;
  carbsGTarget: number;
  fatGTarget: number;
  fiberGTarget: number;
  restDayKcalTarget: number;
  restDayCarbsGTarget: number;
  waterMlTarget: number;
  supplementChecklist: string[];
  allergiesJson?: string[];
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EditableFoodItem {
  id: string;
  name: string;
  localName?: string | null;
  householdUnit: HouseholdUnit;
  householdQty: number;
  estimatedGrams: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  sugarG: number;
  fatG: number;
  satFatG: number;
  sodiumMg: number;
  potassiumMg: number;
  calciumMg: number;
  ironMg: number;
  vitaminCMg: number;
  isWholeFood: boolean;
  confidence: ConfidenceLevel;
  notes?: string;
  source: FoodSource;
}

export interface NutritionTotals {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  netCarbsG: number;
  sugarG: number;
  fatG: number;
  satFatG: number;
  sodiumMg: number;
  potassiumMg: number;
  calciumMg: number;
  ironMg: number;
  vitaminCMg: number;
  totalGrams: number;
}

export interface ScoreComponent {
  score: number;
  max: number;
  reasons: string[];
}

export interface PlateScoreBreakdown {
  proteinEfficiency: ScoreComponent;
  calorieDensityGoalFit: ScoreComponent;
  carbFiberSugarQuality: ScoreComponent;
  fatQualityHiddenFats: ScoreComponent;
  wholeFoodMicronutrients: ScoreComponent;
}

export interface PlateScoreResult {
  score: number;
  grade: PlateGrade;
  breakdown: PlateScoreBreakdown;
  totals: NutritionTotals;
}

export interface AiSwapSuggestion {
  replace: string;
  with: string;
  reason: string;
}

export interface AiPlateAnalysis {
  mealTitle: string;
  detectedCuisine: string;
  likelyHiddenOilOrSugar: boolean;
  hiddenFatNote: string;
  items: EditableFoodItem[];
  swaps: AiSwapSuggestion[];
  modelUsed?: string;
}

export interface MealLogItemRecord {
  id: number;
  mealLogId: number;
  userId: number;
  foodName: string;
  localName: string | null;
  householdUnit: string;
  householdQty: number;
  estimatedGrams: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  sugarG: number;
  fatG: number;
  satFatG: number;
  sodiumMg: number;
  microsJson: Micronutrients;
  confidence: ConfidenceLevel;
  isWholeFood: boolean;
  source: string;
  createdAt: string;
}

export interface MealLogRecord {
  id: number;
  userId: number;
  mealTitle: string;
  mealType: MealType;
  loggedAt: string;
  mealDate: string;
  imageDataUrl: string | null;
  isRestaurantCooked: boolean;
  oilGheeAdjustmentTbsp: number;
  totalKcal: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFiberG: number;
  totalNetCarbsG: number;
  totalSugarG: number;
  totalFatG: number;
  totalSatFatG: number;
  totalSodiumMg: number;
  totalPotassiumMg: number;
  totalCalciumMg: number;
  totalIronMg: number;
  totalVitaminCMg: number;
  plateScore: number;
  plateGrade: PlateGrade;
  scoreBreakdownJson: PlateScoreBreakdown;
  aiSwapsJson: AiSwapSuggestion[];
  modelUsed: string | null;
  notes: string | null;
  createdAt: string;
  items?: MealLogItemRecord[];
}

export interface CachedFood {
  id: number | string;
  barcode: string | null;
  externalId: string | null;
  name: string;
  localName: string | null;
  brand: string | null;
  servingSizeG: number;
  householdUnit: HouseholdUnit | string | null;
  per100gMacrosJson: {
    kcal?: number;
    protein_g?: number;
    carbs_g?: number;
    fiber_g?: number;
    sugar_g?: number;
    fat_g?: number;
    sat_fat_g?: number;
    sodium_mg?: number;
    is_whole_food?: boolean;
  };
  per100gMicrosJson: Micronutrients;
  novaGroup: number | null;
  nutriscoreGrade: string | null;
  source: 'openfoodfacts' | 'usda' | 'ifct' | 'custom';
  isRawEntry: boolean;
  cookedYieldFactor: number;
  isEstimatedBaseline: boolean;
  createdByUserId: number | null;
  updatedAt: string;
}

export interface RecipeIngredient {
  foodId?: string | number;
  name: string;
  grams: number;
  per100g: {
    kcal: number;
    proteinG: number;
    carbsG: number;
    fiberG: number;
    sugarG: number;
    fatG: number;
    satFatG: number;
    sodiumMg: number;
    potassiumMg: number;
    calciumMg: number;
    ironMg: number;
    vitaminCMg: number;
    isWholeFood: boolean;
  };
}

export interface SavedRecipe {
  id: number;
  userId: number;
  name: string;
  servings: number;
  itemsJson: RecipeIngredient[];
  isFavorite: boolean;
  createdAt: string;
}

export interface DailyCheckin {
  id?: number;
  userId?: number;
  checkinDate: string;
  weightKg: number | null;
  waterMl: number;
  isTrainingDay: boolean;
  steps: number | null;
  supplementsTakenJson: string[];
  notes: string | null;
}

export interface UserGoalContext {
  goalType: GoalType;
  kcalTarget: number;
  proteinGTarget: number;
  carbsGTarget: number;
  fatGTarget: number;
  fiberGTarget: number;
  lowCarbCeilingG: number | null;
  isTrainingDay: boolean;
}

export type ProductVerificationStatus =
  | 'verified_packet'
  | 'confirmed_manufacturer'
  | 'structured_database'
  | 'secondary_source'
  | 'ocr_pending'
  | 'not_verified'
  | 'not_available';

export interface ProductNutritionMap {
  kcal?: number | null;
  kj?: number | null;
  protein_g?: number | null;
  carbs_g?: number | null;
  sugars_g?: number | null;
  added_sugars_g?: number | null;
  fiber_g?: number | null;
  fat_g?: number | null;
  sat_fat_g?: number | null;
  trans_fat_g?: number | null;
  mono_fat_g?: number | null;
  poly_fat_g?: number | null;
  cholesterol_mg?: number | null;
  sodium_mg?: number | null;
  salt_g?: number | null;
  calcium_mg?: number | null;
  iron_mg?: number | null;
  potassium_mg?: number | null;
  magnesium_mg?: number | null;
  zinc_mg?: number | null;
  phosphorus_mg?: number | null;
  vitamin_a_ug?: number | null;
  vitamin_c_mg?: number | null;
  vitamin_d_ug?: number | null;
  vitamin_e_mg?: number | null;
  vitamin_b1_mg?: number | null;
  vitamin_b2_mg?: number | null;
  vitamin_b3_mg?: number | null;
  vitamin_b6_mg?: number | null;
  vitamin_b12_ug?: number | null;
  folate_ug?: number | null;
  [key: string]: number | null | undefined;
}

export interface ProductIngredientInfo {
  name: string;
  purpose?: string;
  category?: string;
  note?: string;
}

export interface ProductAdditiveInfo {
  code: string;
  name: string;
  function: string;
  purpose: string;
  source: string;
}

export interface ProductSourceRecord {
  id: number;
  productId: number;
  sourceType: 'packet_ocr' | 'manufacturer' | 'openfoodfacts' | 'usda' | 'google_search' | string;
  sourceName: string;
  sourceUrl: string | null;
  retrievedAt: string;
  lastModifiedAt: string | null;
  sourceMetadataJson: Record<string, unknown>;
}

export interface ProductConflictRecord {
  field: string;
  label: string;
  existingValue: string | number | null;
  existingSource: string;
  incomingValue: string | number | null;
  incomingSource: string;
  detectedAt: string;
}

export interface PackagedProduct {
  id: number;
  barcode: string | null;
  productName: string;
  brand: string | null;
  genericName: string | null;
  category: string | null;
  variant: string | null;
  flavour: string | null;
  netQuantity: number | null;
  quantityUnit: string | null;
  servingSize: number | null;
  servingSizeUnit: string | null;
  servingSizeLabel: string | null;
  servingsPerPack: number | null;
  nutritionPer100gJson: ProductNutritionMap;
  nutritionPerServingJson: ProductNutritionMap;
  ingredientsText: string | null;
  ingredientsJson: ProductIngredientInfo[];
  allergensJson: string[];
  tracesJson: string[];
  additivesJson: ProductAdditiveInfo[];
  labelsJson: string[];
  packagingJson: Record<string, unknown>;
  manufacturer: string | null;
  brandOwner: string | null;
  marketer: string | null;
  importer: string | null;
  manufacturerAddress: string | null;
  countryOfOrigin: string | null;
  fssaiLicenseNumber: string | null;
  batchNumber: string | null;
  manufacturingDate: string | null;
  packagingDate: string | null;
  bestBeforeDate: string | null;
  expiryDate: string | null;
  storageInstructions: string | null;
  preparationInstructions: string | null;
  customerCare: string | null;
  mrp: number | null;
  description: string | null;
  vegStatus: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'unknown' | string | null;
  novaGroup: number | null;
  nutriscoreGrade: string | null;
  productImagesJson: string[];
  sourceMetadataJson: Record<string, unknown>;
  conflictsJson: ProductConflictRecord[];
  verificationStatus: ProductVerificationStatus | string;
  lastVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
  sources?: ProductSourceRecord[];
}

export interface ProductScanRecord {
  id: number;
  userId: number;
  productId: number | null;
  barcode: string | null;
  scanMethod: 'barcode' | 'packet_ocr' | 'search' | string;
  frontImageDataUrl: string | null;
  nutritionImageDataUrl: string | null;
  ingredientImageDataUrl: string | null;
  extractedTextJson: Record<string, unknown>;
  userCorrectionsJson: Record<string, unknown>;
  scannedAt: string;
  product?: PackagedProduct | null;
}

export interface PacketOcrDraft {
  barcode: string | null;
  productName: string;
  brand: string | null;
  category: string | null;
  variant: string | null;
  flavour: string | null;
  netQuantity: number | null;
  quantityUnit: string | null;
  servingSize: number | null;
  servingSizeUnit: string | null;
  servingSizeLabel: string | null;
  servingsPerPack: number | null;
  nutritionPer100gJson: ProductNutritionMap;
  nutritionPerServingJson: ProductNutritionMap;
  ingredientsText: string | null;
  allergensJson: string[];
  tracesJson: string[];
  additivesDetected: string[];
  vegStatus: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'unknown';
  manufacturer: string | null;
  brandOwner: string | null;
  marketer: string | null;
  importer: string | null;
  manufacturerAddress: string | null;
  countryOfOrigin: string | null;
  fssaiLicenseNumber: string | null;
  batchNumber: string | null;
  manufacturingDate: string | null;
  packagingDate: string | null;
  bestBeforeDate: string | null;
  expiryDate: string | null;
  storageInstructions: string | null;
  preparationInstructions: string | null;
  customerCare: string | null;
  mrp: number | null;
  blurOrMissingWarnings: string[];
  confidence: ConfidenceLevel;
}

export interface ProductAnalysisResult {
  proteinPer100Kcal: number | null;
  proteinPerServingG: number | null;
  kcalPerServing: number | null;
  goalFitLabel: 'Strong fit' | 'Moderate fit' | 'Occasional / caution' | 'Insufficient data';
  summary: string;
  highlights: string[];
  advantages: string[];
  considerations: string[];
  allergenWarnings: string[];
}

// ---------------- PERSONALIZATION, INVENTORY, TEMPLATES & STREAKS ----------------
export type UserProductCategory =
  | 'Protein'
  | 'Dairy'
  | 'Grains'
  | 'Nut butters'
  | 'Supplements'
  | 'Snacks'
  | 'Drinks'
  | 'Other';

export interface UserProductRecord {
  id: number;
  userId: number;
  productId: number | null;
  customName: string;
  brand: string | null;
  flavour: string | null;
  barcode: string | null;
  imageUrl: string | null;
  source: string;
  preferredServingQty: number;
  preferredServingUnit: string;
  nutritionPer100gJson: ProductNutritionMap;
  category: UserProductCategory | string;
  personalNotes: string | null;
  isFavorite: boolean;
  isActive: boolean;
  quantityRemaining: string | null;
  expiryDate: string | null;
  purchaseDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MealTemplateIngredient {
  id: string;
  refType: 'product' | 'user_product' | 'food_cache' | 'custom';
  productId?: number | null;
  userProductId?: number | null;
  foodCacheId?: number | null;
  name: string;
  brand?: string | null;
  quantity: number;
  unit: string;
  estimatedGrams: number;
  preparationRole?: string | null;
  per100g: {
    kcal: number;
    proteinG: number;
    carbsG: number;
    fiberG: number;
    sugarG: number;
    fatG: number;
    satFatG: number;
    sodiumMg: number;
    potassiumMg: number;
    calciumMg: number;
    ironMg: number;
    vitaminCMg: number;
    isWholeFood: boolean;
  };
}

export interface MealTemplateRecord {
  id: number;
  userId: number;
  name: string;
  mealType: MealType;
  ingredientsJson: MealTemplateIngredient[];
  totalNutritionJson: Record<string, number>;
  instructions: string | null;
  isFavorite: boolean;
  lastUsedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CompletionCriteria {
  minMeals: number;
  minKcal: number;
  requireProteinTargetPct: number; // e.g., 0 = optional, 80 = 80% of target
  requireWaterTarget: boolean;
}

export interface DietaryPreferences {
  dietType?: 'any' | 'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian';
  lowCarbPreferred?: boolean;
  highProteinPreferred?: boolean;
  cookingAvailability?: 'minimal' | 'moderate' | 'full_kitchen';
  typicalMealTimes?: Partial<Record<MealType, string>>;
  preferredServingNotes?: string;
}

export interface BudgetPreferences {
  dailyBudgetInr?: number | null;
  preferBudgetFriendly?: boolean;
}

export interface RecommendationSettings {
  enabled?: boolean;
  useMealHistory?: boolean;
  useSavedProducts?: boolean;
  usePreferences?: boolean;
  completionCriteria?: CompletionCriteria;
  pauseMode?: boolean;
  timezone?: string;
}

export interface UserPreferencesRecord {
  id?: number;
  userId?: number;
  dietaryPreferencesJson: DietaryPreferences;
  allergiesJson: string[];
  dislikedFoodsJson: string[];
  preferredFoodsJson: string[];
  preferredBrandsJson: string[];
  budgetPreferencesJson: BudgetPreferences;
  recommendationSettingsJson: RecommendationSettings;
  createdAt?: string;
  updatedAt?: string;
}

export type StreakType = 'food_logged' | 'nutrition_completed' | 'protein_target' | 'water_target';

export interface DailyStreakRecord {
  id?: number;
  userId?: number;
  activityDate: string;
  appOpened: boolean;
  foodLogged: boolean;
  nutritionCompleted: boolean;
  proteinTargetMet: boolean;
  waterTargetMet: boolean;
  isRestDay: boolean;
  isPaused: boolean;
  manuallyConfirmed: boolean;
  completionStatus: 'complete' | 'partial' | 'rest' | 'paused' | 'none';
}

export interface StreakSummary {
  streakType: StreakType;
  currentStreak: number;
  longestStreak: number;
  totalCompletedDays: number;
  lastCompletedDate: string | null;
}

export interface StreakMilestone {
  days: number;
  label: string;
  achieved: boolean;
}

export interface StreaksOverview {
  summaries: StreakSummary[];
  weeklyCompletionPct: number;
  monthlyCompletionPct: number;
  weeklyCompletedDays: number;
  weeklyTrackedDays: number;
  monthlyCompletedDays: number;
  monthlyTrackedDays: number;
  milestones: StreakMilestone[];
  calendarDays: DailyStreakRecord[];
}

export interface HistoryCalendarDay {
  date: string;
  mealCount: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  avgPlateScore: number | null;
  weightKg: number | null;
  waterMl: number;
  status: 'complete' | 'partial' | 'rest' | 'paused' | 'none';
}

export interface OverageAnalysis {
  isOver: boolean;
  targetKcal: number;
  actualKcal: number;
  excessKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  topMeals: Array<{ title: string; mealType: string; kcal: number }>;
  topItems: Array<{ name: string; kcal: number }>;
  explanation: string;
  supportiveMessage: string;
  recommendations: string[];
  weeklyContext: {
    daysLogged: number;
    avgDailyKcal: number;
    targetAvgKcal: number;
    totalDeviationKcal: number;
    dailyVariationKcal: number;
    proteinAdherencePct: number;
    alignedWithGoal: boolean;
    summary: string;
  };
  nextDaysPlan: Array<{
    dayOffset: number;
    label: string;
    suggestedKcal: number;
    note: string;
  }>;
}

export interface PersonalInsightReport {
  topFoods: Array<{ name: string; count: number; avgKcal: number }>;
  topProducts: Array<{ name: string; count: number }>;
  avgBreakfastKcal: number | null;
  avgDailyProteinG: number | null;
  avgDailyKcal: number | null;
  topCalorieContributors: Array<{ name: string; totalKcal: number }>;
  frequentlyMissedNutrients: string[];
  smartPrompts: string[];
  suggestedMeals: Array<{
    id: string;
    title: string;
    mealType: MealType;
    prepMinutes: number;
    ingredients: MealTemplateIngredient[];
    totalKcal: number;
    totalProteinG: number;
    totalCarbsG: number;
    totalFatG: number;
    totalFiberG: number;
    reason: string;
  }>;
}

