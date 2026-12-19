import { z } from 'zod';

export const householdUnitSchema = z.enum([
  'katori',
  'cup',
  'piece',
  'bowl',
  'tbsp',
  'tsp',
  'scoop',
  'g',
  'ml',
]);

export const confidenceSchema = z.enum(['high', 'medium', 'low']);

export const mealTypeSchema = z.enum([
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'pre_workout',
  'post_workout',
]);

export const goalTypeSchema = z.enum([
  'cut',
  'lean_bulk',
  'recomp',
  'maintenance',
  'high_protein',
  'low_carb',
]);

export const aiFoodItemSchema = z.object({
  name: z.string().min(1).max(160),
  localName: z.string().max(160).default(''),
  householdUnit: householdUnitSchema.catch('g'),
  householdQty: z.number().min(0).max(50),
  estimatedGrams: z.number().min(0).max(3000),
  kcal: z.number().min(0).max(5000),
  proteinG: z.number().min(0).max(300),
  carbsG: z.number().min(0).max(500),
  fiberG: z.number().min(0).max(150),
  sugarG: z.number().min(0).max(300),
  fatG: z.number().min(0).max(300),
  satFatG: z.number().min(0).max(200),
  sodiumMg: z.number().min(0).max(15000),
  potassiumMg: z.number().min(0).max(10000),
  calciumMg: z.number().min(0).max(5000),
  ironMg: z.number().min(0).max(100),
  vitaminCMg: z.number().min(0).max(2000),
  isWholeFood: z.boolean(),
  confidence: confidenceSchema,
  notes: z.string().max(300).default(''),
});

export const aiSwapSchema = z.object({
  replace: z.string().min(1).max(160),
  with: z.string().min(1).max(160),
  reason: z.string().min(1).max(300),
});

export const aiPlateResponseSchema = z.object({
  mealTitle: z.string().min(1).max(140),
  detectedCuisine: z.string().min(1).max(80),
  likelyHiddenOilOrSugar: z.boolean(),
  hiddenFatNote: z.string().max(300).default(''),
  items: z.array(aiFoodItemSchema).min(1).max(25),
  swaps: z.array(aiSwapSchema).max(3),
});

export const analyzePlateRequestSchema = z.object({
  imageBase64: z.string().min(50),
  mimeType: z.enum(['image/jpeg', 'image/webp', 'image/png']),
  userGoalContext: z.object({
    goalType: goalTypeSchema,
    kcalTarget: z.number().min(800).max(8000),
    proteinGTarget: z.number().min(20).max(500),
    carbsGTarget: z.number().min(0).max(1000),
    fatGTarget: z.number().min(15).max(300),
    fiberGTarget: z.number().min(5).max(120),
    lowCarbCeilingG: z.number().min(0).max(250).nullable().optional(),
    isTrainingDay: z.boolean().optional(),
  }),
  mealType: mealTypeSchema,
  hintText: z.string().max(400).optional(),
});

export const onboardingProfileSchema = z.object({
  displayName: z.string().trim().min(1, 'Name is required').max(80),
  age: z.number().int().min(13).max(110),
  sex: z.enum(['male', 'female']),
  heightCm: z.number().min(100).max(250),
  currentWeightKg: z.number().min(25).max(350),
  activityLevel: z.number().min(1.2).max(1.9),
  goalType: goalTypeSchema,
  lowCarbCeilingG: z.number().int().min(0).max(250).nullable(),
  kcalTarget: z.number().int().min(800).max(8000),
  proteinGTarget: z.number().int().min(20).max(500),
  carbsGTarget: z.number().int().min(0).max(1000),
  fatGTarget: z.number().int().min(15).max(300),
  fiberGTarget: z.number().int().min(5).max(120),
  restDayKcalTarget: z.number().int().min(800).max(8000),
  restDayCarbsGTarget: z.number().int().min(0).max(1000),
  waterMlTarget: z.number().int().min(500).max(10000),
});

export function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export const isoDateSchema = z.string().refine(isValidIsoDate, 'Must be a valid YYYY-MM-DD date');

const safeImageDataUrlSchema = z
  .string()
  .max(650000)
  .regex(
    /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/,
    'Image must be a valid JPEG, WebP, or PNG data URL',
  );

const safeOptionalImageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => {
    if (!val) return true;
    if (/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(val)) return true;
    try {
      const u = new URL(val);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Image URL must use http(s) or a valid image data URL');

const mealItemInputSchema = aiFoodItemSchema.extend({
  id: z.string().optional(),
  source: z.string().max(40).default('manual'),
  productId: z.number().int().positive().nullable().optional(),
  foodCacheId: z.number().int().positive().nullable().optional(),
  ingredientType: z.enum(['product', 'food_cache', 'custom', 'ai', 'manual']).optional(),
  preparationMethod: z.string().max(120).nullable().optional(),
  actualQuantity: z.number().min(0).max(10000).nullable().optional(),
  actualUnit: z.string().max(30).nullable().optional(),
  sourceNutritionSnapshotJson: z.record(z.string(), z.unknown()).nullable().optional(),
});

export const createMealRequestSchema = z.object({
  mealTitle: z.string().trim().min(1).max(160),
  mealType: mealTypeSchema,
  mealDate: isoDateSchema,
  isRestaurantCooked: z.boolean().default(false),
  oilGheeTbsp: z.number().min(0).max(20).default(0),
  imageDataUrl: safeImageDataUrlSchema.nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  aiSwaps: z.array(aiSwapSchema).max(5).default([]),
  modelUsed: z.string().max(80).nullable().optional(),
  items: z.array(mealItemInputSchema).min(1).max(30),
});

export const updateMealRequestSchema = z.object({
  mealTitle: z.string().trim().min(1).max(160).optional(),
  mealType: mealTypeSchema.optional(),
  mealDate: isoDateSchema.optional(),
  loggedAt: z.string().datetime().optional(),
  imageDataUrl: safeImageDataUrlSchema.nullable().optional(),
  isRestaurantCooked: z.boolean().optional(),
  oilGheeTbsp: z.number().min(0).max(20).optional(),
  notes: z.string().max(500).nullable().optional(),
  items: z.array(mealItemInputSchema).min(1).max(30).optional(),
});

// ---------------- PRODUCT INTELLIGENCE SCHEMAS ----------------
const nullableNumberMap = z.record(z.string(), z.number().min(0).max(100000).nullable()).default({});

export const packetScanImageSchema = z.object({
  slot: z.enum(['front', 'nutrition', 'ingredients', 'regulatory']),
  imageBase64: z.string().min(50),
  mimeType: z.enum(['image/jpeg', 'image/webp', 'image/png']),
});

export const packetScanRequestSchema = z.object({
  images: z.array(packetScanImageSchema).min(1).max(4),
  barcodeHint: z.string().max(40).optional(),
});

export const confirmProductSchema = z.object({
  existingProductId: z.number().int().positive().optional(),
  barcode: z.string().trim().max(40).nullable().optional(),
  productName: z.string().trim().min(1).max(200),
  brand: z.string().trim().max(120).nullable().optional(),
  genericName: z.string().trim().max(120).nullable().optional(),
  category: z.string().trim().max(80).nullable().optional(),
  variant: z.string().trim().max(120).nullable().optional(),
  flavour: z.string().trim().max(120).nullable().optional(),
  netQuantity: z.number().min(0).max(100000).nullable().optional(),
  quantityUnit: z.string().trim().max(24).nullable().optional(),
  servingSize: z.number().min(0).max(5000).nullable().optional(),
  servingSizeUnit: z.string().trim().max(24).nullable().optional(),
  servingSizeLabel: z.string().trim().max(80).nullable().optional(),
  servingsPerPack: z.number().min(0).max(1000).nullable().optional(),
  nutritionPer100gJson: nullableNumberMap,
  nutritionPerServingJson: nullableNumberMap,
  ingredientsText: z.string().max(4000).nullable().optional(),
  allergensJson: z.array(z.string().max(80)).max(30).default([]),
  tracesJson: z.array(z.string().max(80)).max(30).default([]),
  labelsJson: z.array(z.string().max(80)).max(30).default([]),
  vegStatus: z.enum(['vegetarian', 'non_vegetarian', 'vegan', 'unknown']).default('unknown'),
  manufacturer: z.string().trim().max(200).nullable().optional(),
  brandOwner: z.string().trim().max(200).nullable().optional(),
  marketer: z.string().trim().max(200).nullable().optional(),
  importer: z.string().trim().max(200).nullable().optional(),
  manufacturerAddress: z.string().trim().max(400).nullable().optional(),
  countryOfOrigin: z.string().trim().max(100).nullable().optional(),
  fssaiLicenseNumber: z.string().trim().max(40).nullable().optional(),
  batchNumber: z.string().trim().max(60).nullable().optional(),
  manufacturingDate: z.string().trim().max(40).nullable().optional(),
  packagingDate: z.string().trim().max(40).nullable().optional(),
  bestBeforeDate: z.string().trim().max(60).nullable().optional(),
  expiryDate: z.string().trim().max(60).nullable().optional(),
  storageInstructions: z.string().trim().max(300).nullable().optional(),
  preparationInstructions: z.string().trim().max(400).nullable().optional(),
  customerCare: z.string().trim().max(200).nullable().optional(),
  mrp: z.number().min(0).max(100000).nullable().optional(),
  frontImageDataUrl: safeImageDataUrlSchema.nullable().optional(),
  nutritionImageDataUrl: safeImageDataUrlSchema.nullable().optional(),
  ingredientImageDataUrl: safeImageDataUrlSchema.nullable().optional(),
  userCorrectionsJson: z.record(z.string(), z.unknown()).optional(),
});

export const productResearchRequestSchema = z.object({
  query: z.string().trim().min(2).max(200).optional(),
  barcode: z.string().trim().max(40).optional(),
});

// ---------------- PERSONALIZATION, INVENTORY, TEMPLATES & STREAKS SCHEMAS ----------------
export const userProductCategorySchema = z.enum([
  'Protein',
  'Dairy',
  'Grains',
  'Nut butters',
  'Supplements',
  'Snacks',
  'Drinks',
  'Other',
]);

export const createUserProductSchema = z.object({
  productId: z.number().int().positive().nullable().optional(),
  customName: z.string().trim().min(1).max(200),
  brand: z.string().trim().max(120).nullable().optional(),
  flavour: z.string().trim().max(120).nullable().optional(),
  barcode: z.string().trim().max(40).nullable().optional(),
  imageUrl: safeOptionalImageUrlSchema.nullable().optional(),
  source: z.string().trim().max(40).default('manual'),
  preferredServingQty: z.number().positive().max(10000).default(100),
  preferredServingUnit: z.string().trim().min(1).max(24).default('g'),
  nutritionPer100gJson: nullableNumberMap,
  category: userProductCategorySchema.default('Other'),
  personalNotes: z.string().max(400).nullable().optional(),
  isFavorite: z.boolean().default(false),
  isActive: z.boolean().default(true),
  quantityRemaining: z.string().trim().max(60).nullable().optional(),
  expiryDate: z.string().trim().max(40).nullable().optional(),
  purchaseDate: z.string().trim().max(40).nullable().optional(),
});

export const updateUserProductSchema = createUserProductSchema.partial();

export const mealTemplateIngredientSchema = z.object({
  id: z.string().min(1).max(80),
  refType: z.enum(['product', 'user_product', 'food_cache', 'custom']),
  productId: z.number().int().positive().nullable().optional(),
  userProductId: z.number().int().positive().nullable().optional(),
  foodCacheId: z.number().int().positive().nullable().optional(),
  name: z.string().trim().min(1).max(160),
  brand: z.string().trim().max(120).nullable().optional(),
  quantity: z.number().min(0).max(10000),
  unit: z.string().trim().min(1).max(24),
  estimatedGrams: z.number().min(0).max(10000),
  preparationRole: z.string().max(60).nullable().optional(),
  per100g: z.object({
    kcal: z.number().min(0).max(1500),
    proteinG: z.number().min(0).max(100),
    carbsG: z.number().min(0).max(100),
    fiberG: z.number().min(0).max(100),
    sugarG: z.number().min(0).max(100),
    fatG: z.number().min(0).max(100),
    satFatG: z.number().min(0).max(100),
    sodiumMg: z.number().min(0).max(50000),
    potassiumMg: z.number().min(0).max(20000).default(0),
    calciumMg: z.number().min(0).max(10000).default(0),
    ironMg: z.number().min(0).max(500).default(0),
    vitaminCMg: z.number().min(0).max(5000).default(0),
    isWholeFood: z.boolean().default(true),
  }),
});

export const saveMealTemplateSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(120),
  mealType: mealTypeSchema.default('breakfast'),
  ingredientsJson: z.array(mealTemplateIngredientSchema).min(1).max(30),
  instructions: z.string().max(600).nullable().optional(),
  isFavorite: z.boolean().default(false),
});

export const userPreferencesUpdateSchema = z.object({
  dietaryPreferencesJson: z.record(z.string(), z.unknown()).default({}),
  allergiesJson: z.array(z.string().trim().min(1).max(40)).max(30).default([]),
  dislikedFoodsJson: z.array(z.string().trim().min(1).max(60)).max(50).default([]),
  preferredFoodsJson: z.array(z.string().trim().min(1).max(60)).max(50).default([]),
  preferredBrandsJson: z.array(z.string().trim().min(1).max(60)).max(50).default([]),
  budgetPreferencesJson: z.record(z.string(), z.unknown()).default({}),
  recommendationSettingsJson: z.record(z.string(), z.unknown()).default({}),
});

export const streakDayPatchSchema = z.object({
  activityDate: isoDateSchema,
  appOpened: z.boolean().optional(),
  isRestDay: z.boolean().optional(),
  isPaused: z.boolean().optional(),
  manuallyConfirmed: z.boolean().optional(),
});

export const csvImportMealsSchema = z.object({
  rows: z
    .array(
      z.object({
        date: isoDateSchema,
        mealType: mealTypeSchema,
        mealTitle: z.string().trim().min(1).max(160),
        kcal: z.number().min(0).max(10000),
        proteinG: z.number().min(0).max(500).default(0),
        carbsG: z.number().min(0).max(1000).default(0),
        fiberG: z.number().min(0).max(200).default(0),
        sugarG: z.number().min(0).max(500).default(0),
        fatG: z.number().min(0).max(500).default(0),
        satFatG: z.number().min(0).max(250).default(0),
        sodiumMg: z.number().min(0).max(20000).default(0),
        isRestaurantCooked: z.boolean().default(false),
        oilGheeTbsp: z.number().min(0).max(20).default(0),
      }),
    )
    .min(1)
    .max(500),
  skipDuplicates: z.boolean().default(true),
});

export const csvImportWeightsSchema = z.object({
  rows: z
    .array(
      z.object({
        date: isoDateSchema,
        weightKg: z.number().min(25).max(350),
        steps: z.number().int().min(0).max(150000).nullable().optional(),
        notes: z.string().max(300).nullable().optional(),
      }),
    )
    .min(1)
    .max(1000),
  skipDuplicates: z.boolean().default(true),
});

