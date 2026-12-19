import { calculateMacroKcal, offsetIsoDate } from './nutrition.ts';
import type {
  CompletionCriteria,
  DailyCheckin,
  DailyStreakRecord,
  EditableFoodItem,
  MealLogRecord,
  MealTemplateIngredient,
  MealType,
  OverageAnalysis,
  PersonalInsightReport,
  RecommendationSettings,
  StreakMilestone,
  StreaksOverview,
  StreakSummary,
  StreakType,
  UserProductCategory,
  UserProductRecord,
} from '../types/index.ts';

export const USER_PRODUCT_CATEGORIES: UserProductCategory[] = [
  'Protein',
  'Dairy',
  'Grains',
  'Nut butters',
  'Supplements',
  'Snacks',
  'Drinks',
  'Other',
];

export const DEFAULT_COMPLETION_CRITERIA: CompletionCriteria = {
  minMeals: 2,
  minKcal: 600,
  requireProteinTargetPct: 0,
  requireWaterTarget: false,
};

export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 90, 180, 365] as const;

const round1 = (n: number) => Math.round(n * 10) / 10;

// ---------------- PREPARATION & CONTEXTUAL ADD-ON DEFINITIONS ----------------
export interface PrepLiquidOption {
  id: string;
  label: string;
  matchCategory?: UserProductCategory[];
  matchKeywords?: string[];
  zeroCalorie?: boolean;
  defaultQty?: number;
  defaultUnit?: 'ml' | 'g';
  fallbackPer100g?: MealTemplateIngredient['per100g'];
}

export interface PrepToppingOption {
  id: string;
  label: string;
  matchCategory?: UserProductCategory[];
  matchKeywords?: string[];
  defaultQty: number;
  unit: 'g' | 'ml';
  fallbackPer100g: MealTemplateIngredient['per100g'];
}

export interface FoodPrepProfile {
  key: string;
  title: string;
  pattern: RegExp;
  question: string;
  liquids: PrepLiquidOption[];
  toppings: PrepToppingOption[];
}

const ZERO_PER_100G: MealTemplateIngredient['per100g'] = {
  kcal: 0,
  proteinG: 0,
  carbsG: 0,
  fiberG: 0,
  sugarG: 0,
  fatG: 0,
  satFatG: 0,
  sodiumMg: 0,
  potassiumMg: 0,
  calciumMg: 0,
  ironMg: 0,
  vitaminCMg: 0,
  isWholeFood: true,
};

export const FOOD_PREP_PROFILES: FoodPrepProfile[] = [
  {
    key: 'oatmeal',
    title: 'Oatmeal',
    pattern: /\b(oats?|oatmeal|porridge|muesli)\b/i,
    question: 'How did you prepare your oats?',
    liquids: [
      { id: 'water', label: 'Water', zeroCalorie: true, defaultQty: 200, defaultUnit: 'ml', fallbackPer100g: ZERO_PER_100G },
      {
        id: 'milk',
        label: 'Milk',
        matchCategory: ['Dairy'],
        matchKeywords: ['milk', 'toned', 'dairy'],
        defaultQty: 200,
        defaultUnit: 'ml',
        fallbackPer100g: { kcal: 60, proteinG: 3.2, carbsG: 4.8, fiberG: 0, sugarG: 4.8, fatG: 3.1, satFatG: 1.9, sodiumMg: 44, potassiumMg: 140, calciumMg: 120, ironMg: 0, vitaminCMg: 0, isWholeFood: true },
      },
      {
        id: 'milk_water',
        label: 'Milk and water',
        matchCategory: ['Dairy'],
        matchKeywords: ['milk'],
        defaultQty: 100,
        defaultUnit: 'ml',
        fallbackPer100g: { kcal: 60, proteinG: 3.2, carbsG: 4.8, fiberG: 0, sugarG: 4.8, fatG: 3.1, satFatG: 1.9, sodiumMg: 44, potassiumMg: 140, calciumMg: 120, ironMg: 0, vitaminCMg: 0, isWholeFood: true },
      },
      {
        id: 'yogurt',
        label: 'Yogurt / curd',
        matchCategory: ['Dairy'],
        matchKeywords: ['yogurt', 'curd', 'dahi', 'greek'],
        defaultQty: 120,
        defaultUnit: 'g',
        fallbackPer100g: { kcal: 63, proteinG: 3.5, carbsG: 4.7, fiberG: 0, sugarG: 4.7, fatG: 3.3, satFatG: 2.1, sodiumMg: 46, potassiumMg: 155, calciumMg: 121, ironMg: 0, vitaminCMg: 0, isWholeFood: true },
      },
      { id: 'none', label: 'No additional liquid', zeroCalorie: true, defaultQty: 0, defaultUnit: 'ml', fallbackPer100g: ZERO_PER_100G },
    ],
    toppings: [
      { id: 'peanut_butter', label: 'Peanut butter', matchCategory: ['Nut butters'], matchKeywords: ['peanut', 'pb'], defaultQty: 15, unit: 'g', fallbackPer100g: { kcal: 588, proteinG: 25, carbsG: 20, fiberG: 6, sugarG: 9, fatG: 50, satFatG: 10, sodiumMg: 17, potassiumMg: 649, calciumMg: 49, ironMg: 1.9, vitaminCMg: 0, isWholeFood: true } },
      { id: 'banana', label: 'Banana', matchKeywords: ['banana'], defaultQty: 100, unit: 'g', fallbackPer100g: { kcal: 89, proteinG: 1.1, carbsG: 22.8, fiberG: 2.6, sugarG: 12.2, fatG: 0.3, satFatG: 0.1, sodiumMg: 1, potassiumMg: 358, calciumMg: 5, ironMg: 0.3, vitaminCMg: 8.7, isWholeFood: true } },
      { id: 'whey', label: 'Protein powder', matchCategory: ['Protein', 'Supplements'], matchKeywords: ['whey', 'protein', 'isolate'], defaultQty: 30, unit: 'g', fallbackPer100g: { kcal: 390, proteinG: 78, carbsG: 8, fiberG: 1, sugarG: 3, fatG: 5, satFatG: 2.5, sodiumMg: 220, potassiumMg: 300, calciumMg: 400, ironMg: 0.5, vitaminCMg: 0, isWholeFood: false } },
      { id: 'honey', label: 'Honey', matchKeywords: ['honey'], defaultQty: 10, unit: 'g', fallbackPer100g: { kcal: 304, proteinG: 0.3, carbsG: 82.4, fiberG: 0.2, sugarG: 82.1, fatG: 0, satFatG: 0, sodiumMg: 4, potassiumMg: 52, calciumMg: 6, ironMg: 0.4, vitaminCMg: 0.5, isWholeFood: true } },
      { id: 'sugar', label: 'Sugar', matchKeywords: ['sugar'], defaultQty: 10, unit: 'g', fallbackPer100g: { kcal: 387, proteinG: 0, carbsG: 100, fiberG: 0, sugarG: 100, fatG: 0, satFatG: 0, sodiumMg: 0, potassiumMg: 0, calciumMg: 0, ironMg: 0, vitaminCMg: 0, isWholeFood: false } },
      { id: 'chia', label: 'Chia seeds', matchKeywords: ['chia'], defaultQty: 10, unit: 'g', fallbackPer100g: { kcal: 486, proteinG: 16.5, carbsG: 42.1, fiberG: 34.4, sugarG: 0, fatG: 30.7, satFatG: 3.3, sodiumMg: 16, potassiumMg: 407, calciumMg: 631, ironMg: 7.7, vitaminCMg: 1.6, isWholeFood: true } },
      { id: 'almonds', label: 'Almonds', matchKeywords: ['almond'], defaultQty: 15, unit: 'g', fallbackPer100g: { kcal: 579, proteinG: 21.2, carbsG: 21.6, fiberG: 12.5, sugarG: 4.4, fatG: 49.9, satFatG: 3.8, sodiumMg: 1, potassiumMg: 733, calciumMg: 269, ironMg: 3.7, vitaminCMg: 0, isWholeFood: true } },
      { id: 'raisins', label: 'Raisins', matchKeywords: ['raisin'], defaultQty: 15, unit: 'g', fallbackPer100g: { kcal: 299, proteinG: 3.1, carbsG: 79.2, fiberG: 3.7, sugarG: 59.2, fatG: 0.5, satFatG: 0.1, sodiumMg: 11, potassiumMg: 749, calciumMg: 50, ironMg: 1.9, vitaminCMg: 2.3, isWholeFood: true } },
      { id: 'cocoa', label: 'Cocoa powder', matchKeywords: ['cocoa'], defaultQty: 5, unit: 'g', fallbackPer100g: { kcal: 228, proteinG: 19.6, carbsG: 57.9, fiberG: 37, sugarG: 1.8, fatG: 13.7, satFatG: 8.1, sodiumMg: 21, potassiumMg: 1524, calciumMg: 128, ironMg: 13.9, vitaminCMg: 0, isWholeFood: true } },
    ],
  },
  {
    key: 'protein_shake',
    title: 'Protein shake',
    pattern: /\b(whey|protein\s*shake|protein\s*powder|isolate|mass\s*gainer|casein)\b/i,
    question: 'What did you mix your protein shake with?',
    liquids: [
      { id: 'water', label: 'Water', zeroCalorie: true, defaultQty: 250, defaultUnit: 'ml', fallbackPer100g: ZERO_PER_100G },
      { id: 'milk', label: 'Milk', matchCategory: ['Dairy'], matchKeywords: ['milk'], defaultQty: 250, defaultUnit: 'ml', fallbackPer100g: { kcal: 60, proteinG: 3.2, carbsG: 4.8, fiberG: 0, sugarG: 4.8, fatG: 3.1, satFatG: 1.9, sodiumMg: 44, potassiumMg: 140, calciumMg: 120, ironMg: 0, vitaminCMg: 0, isWholeFood: true } },
      { id: 'yogurt', label: 'Yogurt / curd', matchCategory: ['Dairy'], matchKeywords: ['yogurt', 'curd'], defaultQty: 150, defaultUnit: 'g', fallbackPer100g: { kcal: 63, proteinG: 3.5, carbsG: 4.7, fiberG: 0, sugarG: 4.7, fatG: 3.3, satFatG: 2.1, sodiumMg: 46, potassiumMg: 155, calciumMg: 121, ironMg: 0, vitaminCMg: 0, isWholeFood: true } },
    ],
    toppings: [
      { id: 'banana', label: 'Banana', matchKeywords: ['banana'], defaultQty: 100, unit: 'g', fallbackPer100g: { kcal: 89, proteinG: 1.1, carbsG: 22.8, fiberG: 2.6, sugarG: 12.2, fatG: 0.3, satFatG: 0.1, sodiumMg: 1, potassiumMg: 358, calciumMg: 5, ironMg: 0.3, vitaminCMg: 8.7, isWholeFood: true } },
      { id: 'peanut_butter', label: 'Peanut butter', matchCategory: ['Nut butters'], matchKeywords: ['peanut'], defaultQty: 15, unit: 'g', fallbackPer100g: { kcal: 588, proteinG: 25, carbsG: 20, fiberG: 6, sugarG: 9, fatG: 50, satFatG: 10, sodiumMg: 17, potassiumMg: 649, calciumMg: 49, ironMg: 1.9, vitaminCMg: 0, isWholeFood: true } },
      { id: 'oats', label: 'Oats', matchCategory: ['Grains'], matchKeywords: ['oat'], defaultQty: 30, unit: 'g', fallbackPer100g: { kcal: 389, proteinG: 16.9, carbsG: 66.3, fiberG: 10.6, sugarG: 1, fatG: 6.9, satFatG: 1.2, sodiumMg: 2, potassiumMg: 429, calciumMg: 54, ironMg: 4.7, vitaminCMg: 0, isWholeFood: true } },
      { id: 'creatine', label: 'Creatine (0 kcal)', matchCategory: ['Supplements'], matchKeywords: ['creatine'], defaultQty: 5, unit: 'g', fallbackPer100g: ZERO_PER_100G },
    ],
  },
  {
    key: 'coffee',
    title: 'Coffee',
    pattern: /\b(coffee|espresso|latte|cappuccino|americano)\b/i,
    question: 'How did you take your coffee?',
    liquids: [
      { id: 'black', label: 'Black (water only)', zeroCalorie: true, defaultQty: 200, defaultUnit: 'ml', fallbackPer100g: ZERO_PER_100G },
      { id: 'milk', label: 'Milk', matchCategory: ['Dairy'], matchKeywords: ['milk'], defaultQty: 150, defaultUnit: 'ml', fallbackPer100g: { kcal: 60, proteinG: 3.2, carbsG: 4.8, fiberG: 0, sugarG: 4.8, fatG: 3.1, satFatG: 1.9, sodiumMg: 44, potassiumMg: 140, calciumMg: 120, ironMg: 0, vitaminCMg: 0, isWholeFood: true } },
    ],
    toppings: [
      { id: 'sugar', label: 'Sugar', matchKeywords: ['sugar'], defaultQty: 5, unit: 'g', fallbackPer100g: { kcal: 387, proteinG: 0, carbsG: 100, fiberG: 0, sugarG: 100, fatG: 0, satFatG: 0, sodiumMg: 0, potassiumMg: 0, calciumMg: 0, ironMg: 0, vitaminCMg: 0, isWholeFood: false } },
      { id: 'sweetener', label: 'Zero-cal sweetener', matchKeywords: ['stevia', 'sweetener'], defaultQty: 1, unit: 'g', fallbackPer100g: ZERO_PER_100G },
      { id: 'whey', label: 'Protein powder', matchCategory: ['Protein'], matchKeywords: ['whey'], defaultQty: 15, unit: 'g', fallbackPer100g: { kcal: 390, proteinG: 78, carbsG: 8, fiberG: 1, sugarG: 3, fatG: 5, satFatG: 2.5, sodiumMg: 220, potassiumMg: 300, calciumMg: 400, ironMg: 0.5, vitaminCMg: 0, isWholeFood: false } },
    ],
  },
  {
    key: 'cereal',
    title: 'Cereal',
    pattern: /\b(cereal|cornflakes|granola|bran|chocos)\b/i,
    question: 'What did you have with your cereal?',
    liquids: [
      { id: 'milk', label: 'Milk', matchCategory: ['Dairy'], matchKeywords: ['milk'], defaultQty: 200, defaultUnit: 'ml', fallbackPer100g: { kcal: 60, proteinG: 3.2, carbsG: 4.8, fiberG: 0, sugarG: 4.8, fatG: 3.1, satFatG: 1.9, sodiumMg: 44, potassiumMg: 140, calciumMg: 120, ironMg: 0, vitaminCMg: 0, isWholeFood: true } },
      { id: 'yogurt', label: 'Yogurt / curd', matchCategory: ['Dairy'], matchKeywords: ['yogurt', 'curd'], defaultQty: 120, defaultUnit: 'g', fallbackPer100g: { kcal: 63, proteinG: 3.5, carbsG: 4.7, fiberG: 0, sugarG: 4.7, fatG: 3.3, satFatG: 2.1, sodiumMg: 46, potassiumMg: 155, calciumMg: 121, ironMg: 0, vitaminCMg: 0, isWholeFood: true } },
      { id: 'none', label: 'Dry / no liquid', zeroCalorie: true, defaultQty: 0, defaultUnit: 'ml', fallbackPer100g: ZERO_PER_100G },
    ],
    toppings: [
      { id: 'banana', label: 'Banana', defaultQty: 100, unit: 'g', fallbackPer100g: { kcal: 89, proteinG: 1.1, carbsG: 22.8, fiberG: 2.6, sugarG: 12.2, fatG: 0.3, satFatG: 0.1, sodiumMg: 1, potassiumMg: 358, calciumMg: 5, ironMg: 0.3, vitaminCMg: 8.7, isWholeFood: true } },
      { id: 'almonds', label: 'Almonds', defaultQty: 15, unit: 'g', fallbackPer100g: { kcal: 579, proteinG: 21.2, carbsG: 21.6, fiberG: 12.5, sugarG: 4.4, fatG: 49.9, satFatG: 3.8, sodiumMg: 1, potassiumMg: 733, calciumMg: 269, ironMg: 3.7, vitaminCMg: 0, isWholeFood: true } },
      { id: 'honey', label: 'Honey', defaultQty: 10, unit: 'g', fallbackPer100g: { kcal: 304, proteinG: 0.3, carbsG: 82.4, fiberG: 0.2, sugarG: 82.1, fatG: 0, satFatG: 0, sodiumMg: 4, potassiumMg: 52, calciumMg: 6, ironMg: 0.4, vitaminCMg: 0.5, isWholeFood: true } },
    ],
  },
  {
    key: 'sandwich',
    title: 'Sandwich / Toast',
    pattern: /\b(sandwich|toast|bread)\b/i,
    question: 'Add spreads or fillings to your sandwich/toast?',
    liquids: [{ id: 'none', label: 'None / standard', zeroCalorie: true, defaultQty: 0, defaultUnit: 'g', fallbackPer100g: ZERO_PER_100G }],
    toppings: [
      { id: 'peanut_butter', label: 'Peanut butter', matchCategory: ['Nut butters'], matchKeywords: ['peanut'], defaultQty: 15, unit: 'g', fallbackPer100g: { kcal: 588, proteinG: 25, carbsG: 20, fiberG: 6, sugarG: 9, fatG: 50, satFatG: 10, sodiumMg: 17, potassiumMg: 649, calciumMg: 49, ironMg: 1.9, vitaminCMg: 0, isWholeFood: true } },
      { id: 'butter', label: 'Butter', matchCategory: ['Dairy'], matchKeywords: ['butter'], defaultQty: 10, unit: 'g', fallbackPer100g: { kcal: 717, proteinG: 0.9, carbsG: 0.1, fiberG: 0, sugarG: 0.1, fatG: 81, satFatG: 51, sodiumMg: 11, potassiumMg: 24, calciumMg: 24, ironMg: 0, vitaminCMg: 0, isWholeFood: true } },
      { id: 'cheese', label: 'Cheese slice', matchCategory: ['Dairy'], matchKeywords: ['cheese'], defaultQty: 20, unit: 'g', fallbackPer100g: { kcal: 330, proteinG: 20, carbsG: 3, fiberG: 0, sugarG: 2, fatG: 26, satFatG: 16, sodiumMg: 1000, potassiumMg: 100, calciumMg: 650, ironMg: 0.2, vitaminCMg: 0, isWholeFood: false } },
      { id: 'egg', label: 'Boiled / fried egg (1)', defaultQty: 50, unit: 'g', fallbackPer100g: { kcal: 155, proteinG: 12.6, carbsG: 1.1, fiberG: 0, sugarG: 1.1, fatG: 10.6, satFatG: 3.3, sodiumMg: 124, potassiumMg: 126, calciumMg: 50, ironMg: 1.2, vitaminCMg: 0, isWholeFood: true } },
      { id: 'veggies', label: 'Mixed vegetables', defaultQty: 60, unit: 'g', fallbackPer100g: { kcal: 25, proteinG: 1.2, carbsG: 4.5, fiberG: 2, sugarG: 2.2, fatG: 0.2, satFatG: 0, sodiumMg: 15, potassiumMg: 210, calciumMg: 25, ironMg: 0.6, vitaminCMg: 18, isWholeFood: true } },
    ],
  },
  {
    key: 'smoothie',
    title: 'Smoothie',
    pattern: /\b(smoothie|milkshake|shake)\b/i,
    question: 'Choose your smoothie base liquid:',
    liquids: [
      { id: 'milk', label: 'Milk', matchCategory: ['Dairy'], matchKeywords: ['milk'], defaultQty: 250, defaultUnit: 'ml', fallbackPer100g: { kcal: 60, proteinG: 3.2, carbsG: 4.8, fiberG: 0, sugarG: 4.8, fatG: 3.1, satFatG: 1.9, sodiumMg: 44, potassiumMg: 140, calciumMg: 120, ironMg: 0, vitaminCMg: 0, isWholeFood: true } },
      { id: 'water', label: 'Water', zeroCalorie: true, defaultQty: 250, defaultUnit: 'ml', fallbackPer100g: ZERO_PER_100G },
      { id: 'yogurt', label: 'Yogurt / curd', matchCategory: ['Dairy'], matchKeywords: ['yogurt', 'curd'], defaultQty: 150, defaultUnit: 'g', fallbackPer100g: { kcal: 63, proteinG: 3.5, carbsG: 4.7, fiberG: 0, sugarG: 4.7, fatG: 3.3, satFatG: 2.1, sodiumMg: 46, potassiumMg: 155, calciumMg: 121, ironMg: 0, vitaminCMg: 0, isWholeFood: true } },
    ],
    toppings: [
      { id: 'banana', label: 'Banana', defaultQty: 100, unit: 'g', fallbackPer100g: { kcal: 89, proteinG: 1.1, carbsG: 22.8, fiberG: 2.6, sugarG: 12.2, fatG: 0.3, satFatG: 0.1, sodiumMg: 1, potassiumMg: 358, calciumMg: 5, ironMg: 0.3, vitaminCMg: 8.7, isWholeFood: true } },
      { id: 'whey', label: 'Protein powder', matchCategory: ['Protein'], matchKeywords: ['whey', 'protein'], defaultQty: 30, unit: 'g', fallbackPer100g: { kcal: 390, proteinG: 78, carbsG: 8, fiberG: 1, sugarG: 3, fatG: 5, satFatG: 2.5, sodiumMg: 220, potassiumMg: 300, calciumMg: 400, ironMg: 0.5, vitaminCMg: 0, isWholeFood: false } },
      { id: 'peanut_butter', label: 'Peanut butter', matchCategory: ['Nut butters'], matchKeywords: ['peanut'], defaultQty: 15, unit: 'g', fallbackPer100g: { kcal: 588, proteinG: 25, carbsG: 20, fiberG: 6, sugarG: 9, fatG: 50, satFatG: 10, sodiumMg: 17, potassiumMg: 649, calciumMg: 49, ironMg: 1.9, vitaminCMg: 0, isWholeFood: true } },
      { id: 'chia', label: 'Chia seeds', defaultQty: 10, unit: 'g', fallbackPer100g: { kcal: 486, proteinG: 16.5, carbsG: 42.1, fiberG: 34.4, sugarG: 0, fatG: 30.7, satFatG: 3.3, sodiumMg: 16, potassiumMg: 407, calciumMg: 631, ironMg: 7.7, vitaminCMg: 1.6, isWholeFood: true } },
    ],
  },
];

export function detectPrepProfile(foodName: string): FoodPrepProfile | null {
  return FOOD_PREP_PROFILES.find((p) => p.pattern.test(foodName)) ?? null;
}

export function matchSavedProducts(
  userProducts: UserProductRecord[],
  categories?: UserProductCategory[],
  keywords?: string[],
): UserProductRecord[] {
  return userProducts.filter((up) => {
    if (!up.isActive) return false;
    const catOk = categories?.length ? categories.includes(up.category as UserProductCategory) : false;
    const hay = `${up.customName} ${up.brand ?? ''} ${up.flavour ?? ''}`.toLowerCase();
    const kwOk = keywords?.length ? keywords.some((kw) => hay.includes(kw.toLowerCase())) : false;
    return catOk || kwOk;
  });
}

export function userProductToTemplateIngredient(
  up: UserProductRecord,
  overrideQty?: number,
  preparationRole?: string | null,
): MealTemplateIngredient {
  const n = up.nutritionPer100gJson ?? {};
  const qty = overrideQty && overrideQty > 0 ? overrideQty : up.preferredServingQty || 100;
  const p = Number(n.protein_g ?? 0);
  const c = Number(n.carbs_g ?? 0);
  const fib = Number(n.fiber_g ?? 0);
  const f = Number(n.fat_g ?? 0);
  const kcal = typeof n.kcal === 'number' && Number.isFinite(n.kcal) ? n.kcal : calculateMacroKcal(p, c, f, fib);
  return {
    id: `up-${up.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    refType: up.productId ? 'product' : 'user_product',
    productId: up.productId,
    userProductId: up.id,
    name: up.brand ? `${up.brand} ${up.customName}` : up.customName,
    brand: up.brand,
    quantity: qty,
    unit: up.preferredServingUnit || 'g',
    estimatedGrams: qty,
    preparationRole: preparationRole ?? null,
    per100g: {
      kcal,
      proteinG: p,
      carbsG: c,
      fiberG: fib,
      sugarG: Number(n.sugars_g ?? 0),
      fatG: f,
      satFatG: Number(n.sat_fat_g ?? 0),
      sodiumMg: Number(n.sodium_mg ?? 0),
      potassiumMg: Number(n.potassium_mg ?? 0),
      calciumMg: Number(n.calcium_mg ?? 0),
      ironMg: Number(n.iron_mg ?? 0),
      vitaminCMg: Number(n.vitamin_c_mg ?? 0),
      isWholeFood: true,
    },
  };
}

export function sumTemplateIngredients(ingredients: MealTemplateIngredient[]) {
  let kcal = 0;
  let proteinG = 0;
  let carbsG = 0;
  let fiberG = 0;
  let sugarG = 0;
  let fatG = 0;
  let satFatG = 0;
  let sodiumMg = 0;
  let potassiumMg = 0;
  let calciumMg = 0;
  let ironMg = 0;
  let vitaminCMg = 0;

  for (const ing of ingredients) {
    const scale = Math.max(0, ing.estimatedGrams) / 100;
    const p = ing.per100g;
    kcal += p.kcal * scale;
    proteinG += p.proteinG * scale;
    carbsG += p.carbsG * scale;
    fiberG += p.fiberG * scale;
    sugarG += p.sugarG * scale;
    fatG += p.fatG * scale;
    satFatG += p.satFatG * scale;
    sodiumMg += p.sodiumMg * scale;
    potassiumMg += p.potassiumMg * scale;
    calciumMg += p.calciumMg * scale;
    ironMg += p.ironMg * scale;
    vitaminCMg += p.vitaminCMg * scale;
  }

  return {
    kcal: Math.round(kcal),
    proteinG: round1(proteinG),
    carbsG: round1(carbsG),
    fiberG: round1(fiberG),
    sugarG: round1(sugarG),
    fatG: round1(fatG),
    satFatG: round1(satFatG),
    sodiumMg: Math.round(sodiumMg),
    potassiumMg: Math.round(potassiumMg),
    calciumMg: Math.round(calciumMg),
    ironMg: round1(ironMg),
    vitaminCMg: round1(vitaminCMg),
  };
}

export function templateIngredientsToEditableItems(
  ingredients: MealTemplateIngredient[],
  preparationMethod?: string | null,
): EditableFoodItem[] {
  return ingredients.map((ing) => {
    const scale = Math.max(0, ing.estimatedGrams) / 100;
    const p = ing.per100g;
    const proteinG = round1(p.proteinG * scale);
    const carbsG = round1(p.carbsG * scale);
    const fiberG = round1(p.fiberG * scale);
    const fatG = round1(p.fatG * scale);
    const kcal = Math.round(p.kcal * scale);
    const unit = (ing.unit === 'ml' ? 'ml' : 'g') as EditableFoodItem['householdUnit'];
    return {
      id: ing.id,
      name: ing.name,
      localName: ing.preparationRole ?? preparationMethod ?? ing.brand ?? null,
      householdUnit: unit,
      householdQty: ing.quantity,
      estimatedGrams: ing.estimatedGrams,
      kcal,
      proteinG,
      carbsG,
      fiberG,
      sugarG: round1(p.sugarG * scale),
      fatG,
      satFatG: round1(p.satFatG * scale),
      sodiumMg: Math.round(p.sodiumMg * scale),
      potassiumMg: Math.round(p.potassiumMg * scale),
      calciumMg: Math.round(p.calciumMg * scale),
      ironMg: round1(p.ironMg * scale),
      vitaminCMg: round1(p.vitaminCMg * scale),
      isWholeFood: Boolean(p.isWholeFood),
      confidence: ing.refType === 'product' || ing.refType === 'user_product' ? 'high' : 'medium',
      source: ing.refType === 'product' ? 'openfoodfacts' : 'manual',
    };
  });
}

// ---------------- STREAK & CONSISTENCY ENGINE ----------------
function computeSequenceStats(
  datesDesc: string[],
  predicate: (r: DailyStreakRecord) => boolean,
  isProtected: (r: DailyStreakRecord) => boolean,
  byDate: Map<string, DailyStreakRecord>,
  today: string,
): { currentStreak: number; longestStreak: number; totalCompletedDays: number; lastCompletedDate: string | null } {
  const completedDates = Array.from(byDate.values())
    .filter((r) => predicate(r))
    .map((r) => r.activityDate)
    .sort();
  const totalCompletedDays = completedDates.length;
  const lastCompletedDate = completedDates.length > 0 ? completedDates[completedDates.length - 1] : null;

  if (completedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalCompletedDays: 0, lastCompletedDate: null };
  }

  // Longest streak walking forward through all active dates
  const minDate = completedDates[0];
  let longest = 0;
  let running = 0;
  let cursor = minDate;
  let safety = 0;
  while (cursor <= today && safety < 2000) {
    const rec = byDate.get(cursor);
    if (rec && predicate(rec)) {
      running++;
      if (running > longest) longest = running;
    } else if (rec && isProtected(rec)) {
      // Rest or paused day protects streak without incrementing count
    } else {
      running = 0;
    }
    cursor = offsetIsoDate(cursor, 1);
    safety++;
  }

  // Current streak walking backward from today (allow today incomplete without breaking yesterday's live streak)
  let current = 0;
  let back = today;
  const todayRec = byDate.get(today);
  if (!todayRec || (!predicate(todayRec) && !isProtected(todayRec))) {
    back = offsetIsoDate(today, -1);
  }
  safety = 0;
  while (back >= minDate && safety < 2000) {
    const rec = byDate.get(back);
    if (rec && predicate(rec)) {
      current++;
    } else if (rec && isProtected(rec)) {
      // Preserved across rest/paused day
    } else {
      break;
    }
    back = offsetIsoDate(back, -1);
    safety++;
  }

  return { currentStreak: current, longestStreak: longest, totalCompletedDays, lastCompletedDate };
}

export function evaluateDailyStreakState(params: {
  date: string;
  mealsForDay: MealLogRecord[];
  checkin: DailyCheckin | null;
  existingRecord?: Partial<DailyStreakRecord> | null;
  criteria?: CompletionCriteria;
  proteinTarget: number;
  waterTarget: number;
  globalPauseMode?: boolean;
}): DailyStreakRecord {
  const criteria = params.criteria ?? DEFAULT_COMPLETION_CRITERIA;
  const mealCount = params.mealsForDay.length;
  const totalKcal = params.mealsForDay.reduce((s, m) => s + Number(m.totalKcal ?? 0), 0);
  const totalProtein = params.mealsForDay.reduce((s, m) => s + Number(m.totalProteinG ?? 0), 0);
  const waterMl = Number(params.checkin?.waterMl ?? 0);

  const foodLogged = mealCount > 0;
  const proteinTargetMet = params.proteinTarget > 0 ? totalProtein >= params.proteinTarget * 0.85 : false;
  const waterTargetMet = params.waterTarget > 0 ? waterMl >= params.waterTarget * 0.9 : false;

  const isRestDay = Boolean(params.existingRecord?.isRestDay);
  const isPaused = Boolean(params.existingRecord?.isPaused || params.globalPauseMode);
  const manuallyConfirmed = Boolean(params.existingRecord?.manuallyConfirmed);
  const appOpened = Boolean(params.existingRecord?.appOpened);

  const meetsMeals = mealCount >= criteria.minMeals;
  const meetsKcal = totalKcal >= criteria.minKcal;
  const meetsProtein =
    criteria.requireProteinTargetPct > 0
      ? totalProtein >= (params.proteinTarget * criteria.requireProteinTargetPct) / 100
      : true;
  const meetsWater = criteria.requireWaterTarget ? waterTargetMet : true;

  const nutritionCompleted =
    (foodLogged && meetsMeals && meetsKcal && meetsProtein && meetsWater) || (manuallyConfirmed && foodLogged);

  let completionStatus: DailyStreakRecord['completionStatus'] = 'none';
  if (isPaused) completionStatus = 'paused';
  else if (isRestDay && !nutritionCompleted) completionStatus = 'rest';
  else if (nutritionCompleted) completionStatus = 'complete';
  else if (foodLogged) completionStatus = 'partial';

  return {
    activityDate: params.date,
    appOpened,
    foodLogged,
    nutritionCompleted,
    proteinTargetMet,
    waterTargetMet,
    isRestDay,
    isPaused,
    manuallyConfirmed,
    completionStatus,
  };
}

export function buildStreaksOverview(
  records: DailyStreakRecord[],
  today: string,
): StreaksOverview {
  const byDate = new Map<string, DailyStreakRecord>();
  for (const r of records) {
    byDate.set(r.activityDate, r);
  }
  const datesDesc = Array.from(byDate.keys()).sort((a, b) => b.localeCompare(a));
  const isProtected = (r: DailyStreakRecord) => r.isRestDay || r.isPaused;

  const types: Array<{ type: StreakType; pred: (r: DailyStreakRecord) => boolean }> = [
    { type: 'food_logged', pred: (r) => r.foodLogged },
    { type: 'nutrition_completed', pred: (r) => r.nutritionCompleted },
    { type: 'protein_target', pred: (r) => r.proteinTargetMet },
    { type: 'water_target', pred: (r) => r.waterTargetMet },
  ];

  const summaries: StreakSummary[] = types.map(({ type, pred }) => {
    const stats = computeSequenceStats(datesDesc, pred, isProtected, byDate, today);
    return { streakType: type, ...stats };
  });

  // Weekly (last 7 days including today) and monthly (last 30 days including today)
  let weeklyCompleted = 0;
  let weeklyEligible = 0;
  for (let i = 0; i < 7; i++) {
    const d = offsetIsoDate(today, -i);
    const rec = byDate.get(d);
    if (rec?.isPaused || rec?.isRestDay) {
      if (rec.nutritionCompleted) {
        weeklyEligible++;
        weeklyCompleted++;
      }
      continue;
    }
    weeklyEligible++;
    if (rec?.nutritionCompleted) weeklyCompleted++;
  }

  let monthlyCompleted = 0;
  let monthlyEligible = 0;
  for (let i = 0; i < 30; i++) {
    const d = offsetIsoDate(today, -i);
    const rec = byDate.get(d);
    if (rec?.isPaused || rec?.isRestDay) {
      if (rec.nutritionCompleted) {
        monthlyEligible++;
        monthlyCompleted++;
      }
      continue;
    }
    monthlyEligible++;
    if (rec?.nutritionCompleted) monthlyCompleted++;
  }

  const completionSummary = summaries.find((s) => s.streakType === 'nutrition_completed');
  const bestForMilestones = Math.max(
    completionSummary?.longestStreak ?? 0,
    summaries.find((s) => s.streakType === 'food_logged')?.longestStreak ?? 0,
  );

  const milestones: StreakMilestone[] = STREAK_MILESTONES.map((days) => ({
    days,
    label: days === 365 ? '1 year' : `${days} days`,
    achieved: bestForMilestones >= days,
  }));

  const calendarDays = Array.from(byDate.values()).sort((a, b) => a.activityDate.localeCompare(b.activityDate));

  return {
    summaries,
    weeklyCompletionPct: weeklyEligible > 0 ? Math.round((weeklyCompleted / weeklyEligible) * 100) : 0,
    monthlyCompletionPct: monthlyEligible > 0 ? Math.round((monthlyCompleted / monthlyEligible) * 100) : 0,
    weeklyCompletedDays: weeklyCompleted,
    weeklyTrackedDays: weeklyEligible,
    monthlyCompletedDays: monthlyCompleted,
    monthlyTrackedDays: monthlyEligible,
    milestones,
    calendarDays,
  };
}

// ---------------- SMART CALORIE OVERAGE & RECOVERY ----------------
export function analyzeCalorieOverage(params: {
  dayMeals: MealLogRecord[];
  weekMeals: MealLogRecord[];
  dailyTargetKcal: number;
  proteinTargetG: number;
  targetDate: string;
}): OverageAnalysis {
  const actualKcal = Math.round(params.dayMeals.reduce((s, m) => s + Number(m.totalKcal ?? 0), 0));
  const proteinG = round1(params.dayMeals.reduce((s, m) => s + Number(m.totalProteinG ?? 0), 0));
  const carbsG = round1(params.dayMeals.reduce((s, m) => s + Number(m.totalCarbsG ?? 0), 0));
  const fatG = round1(params.dayMeals.reduce((s, m) => s + Number(m.totalFatG ?? 0), 0));
  const targetKcal = Math.max(800, Math.round(params.dailyTargetKcal));
  const excessKcal = Math.max(0, actualKcal - targetKcal);
  const isOver = excessKcal >= 25;

  const topMeals = [...params.dayMeals]
    .sort((a, b) => Number(b.totalKcal) - Number(a.totalKcal))
    .slice(0, 3)
    .map((m) => ({
      title: m.mealTitle,
      mealType: m.mealType,
      kcal: Math.round(Number(m.totalKcal)),
    }));

  const itemTotals = new Map<string, number>();
  for (const m of params.dayMeals) {
    if (m.items?.length) {
      for (const it of m.items) {
        const k = Number(it.kcal ?? 0);
        if (k > 0) itemTotals.set(it.foodName, (itemTotals.get(it.foodName) ?? 0) + k);
      }
    }
    const oilTbsp = Number(m.oilGheeAdjustmentTbsp ?? 0) + (m.isRestaurantCooked ? 1 : 0);
    if (oilTbsp > 0) {
      itemTotals.set('Cooking oil / ghee adjustments', (itemTotals.get('Cooking oil / ghee adjustments') ?? 0) + oilTbsp * 122);
    }
  }
  const topItems = Array.from(itemTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name, kcal]) => ({ name, kcal: Math.round(kcal) }));

  // Weekly context across up to 7 trailing days ending on targetDate
  const byDay = new Map<string, { kcal: number; protein: number }>();
  for (const m of params.weekMeals) {
    const prev = byDay.get(m.mealDate) ?? { kcal: 0, protein: 0 };
    byDay.set(m.mealDate, {
      kcal: prev.kcal + Number(m.totalKcal ?? 0),
      protein: prev.protein + Number(m.totalProteinG ?? 0),
    });
  }
  const dayVals = Array.from(byDay.values());
  const daysLogged = dayVals.length;
  const avgDailyKcal = daysLogged > 0 ? Math.round(dayVals.reduce((s, d) => s + d.kcal, 0) / daysLogged) : 0;
  const totalDeviationKcal = daysLogged > 0 ? Math.round(dayVals.reduce((s, d) => s + (d.kcal - targetKcal), 0)) : 0;
  const dailyVariationKcal =
    daysLogged > 1
      ? Math.round(Math.max(...dayVals.map((d) => d.kcal)) - Math.min(...dayVals.map((d) => d.kcal)))
      : 0;
  const proteinAdherentDays = dayVals.filter((d) => d.protein >= params.proteinTargetG * 0.85).length;
  const proteinAdherencePct = daysLogged > 0 ? Math.round((proteinAdherentDays / daysLogged) * 100) : 0;
  const alignedWithGoal = daysLogged === 0 ? true : Math.abs(avgDailyKcal - targetKcal) <= targetKcal * 0.1;

  const weeklySummary =
    daysLogged === 0
      ? 'Log more days this week to see weekly calorie balance.'
      : alignedWithGoal
        ? `Even with today included, your ${daysLogged}-day average (${avgDailyKcal} kcal) remains closely aligned with your ${targetKcal} kcal target.`
        : `Across ${daysLogged} logged day${daysLogged === 1 ? '' : 's'}, you averaged ${avgDailyKcal} kcal/day (${totalDeviationKcal >= 0 ? '+' : ''}${totalDeviationKcal} kcal cumulative vs target).`;

  let explanation = '';
  if (!isOver) {
    explanation = `You are at ${actualKcal} kcal of your ${targetKcal} kcal daily target (${Math.max(0, targetKcal - actualKcal)} kcal remaining).`;
  } else if (topItems.length >= 2) {
    explanation = `You exceeded your daily target by ${excessKcal} kcal. Most of the calories came from ${topItems[0].name} (${topItems[0].kcal} kcal) and ${topItems[1].name} (${topItems[1].kcal} kcal).`;
  } else if (topMeals.length > 0) {
    explanation = `You exceeded your daily target by ${excessKcal} kcal. Your highest-calorie meal was ${topMeals[0].title} (${topMeals[0].kcal} kcal).`;
  } else {
    explanation = `You exceeded your daily target by ${excessKcal} kcal.`;
  }

  const recommendations = isOver
    ? [
        'Return to your regular calorie target at your next meal — no extreme cuts needed.',
        'Build your next meal around lean protein, vegetables, and high fiber for fullness.',
        'Skip extra calorie-dense snacks if you are already satisfied.',
        'Keep up your normal water intake and planned training session.',
      ]
    : [
        'Keep protein distributed steadily across meals to hit your daily target comfortably.',
        'Pair carbs with fiber and lean protein for steady energy.',
      ];

  // Safe, sustainable "Plan Your Next Days" — never starves or drops below safe minimum (1,200 kcal floor or 90% of target max cut)
  const safeFloor = Math.max(1200, Math.round(targetKcal * 0.9));
  const dailyModestTrim =
    isOver && excessKcal > 0
      ? Math.min(Math.round(targetKcal * 0.1), Math.round(excessKcal / 4))
      : 0;
  const trimmedTarget = Math.max(safeFloor, targetKcal - dailyModestTrim);

  const nextDaysPlan = isOver
    ? [
        {
          dayOffset: 1,
          label: 'Return to normal (recommended)',
          suggestedKcal: targetKcal,
          note: 'One higher day has minimal long-term impact. Stay consistent with your regular target.',
        },
        {
          dayOffset: 2,
          label: 'Optional gentle balance (days 1–4)',
          suggestedKcal: trimmedTarget,
          note:
            dailyModestTrim > 0
              ? `Optional modest trim of ${targetKcal - trimmedTarget} kcal/day for 4 days while keeping safe nutritional minimums.`
              : 'Already close to target — no adjustment needed.',
        },
      ]
    : [];

  return {
    isOver,
    targetKcal,
    actualKcal,
    excessKcal,
    proteinG,
    carbsG,
    fatG,
    topMeals,
    topItems,
    explanation,
    supportiveMessage: isOver
      ? 'One day does not define your progress. Your weekly consistency matters more than a single meal.'
      : 'You are on track — steady habits build lasting results.',
    recommendations,
    weeklyContext: {
      daysLogged,
      avgDailyKcal,
      targetAvgKcal: targetKcal,
      totalDeviationKcal,
      dailyVariationKcal,
      proteinAdherencePct,
      alignedWithGoal,
      summary: weeklySummary,
    },
    nextDaysPlan,
  };
}

// ---------------- PERSONALIZED INSIGHTS & MY-PRODUCTS MEAL SUGGESTIONS ----------------
export function buildPersonalInsights(params: {
  meals: MealLogRecord[];
  userProducts: UserProductRecord[];
  proteinTargetG: number;
  fiberTargetG: number;
  settings?: RecommendationSettings;
}): PersonalInsightReport {
  const enabled = params.settings?.enabled !== false;
  const useHistory = params.settings?.useMealHistory !== false;
  const useProducts = params.settings?.useSavedProducts !== false;

  const empty: PersonalInsightReport = {
    topFoods: [],
    topProducts: [],
    avgBreakfastKcal: null,
    avgDailyProteinG: null,
    avgDailyKcal: null,
    topCalorieContributors: [],
    frequentlyMissedNutrients: [],
    smartPrompts: [],
    suggestedMeals: [],
  };
  if (!enabled) return empty;

  const foodStats = new Map<string, { count: number; totalKcal: number }>();
  const productStats = new Map<string, number>();
  const byDate = new Map<string, { kcal: number; protein: number; fiber: number; calcium: number; iron: number; vitC: number }>();
  const breakfastKcals: number[] = [];

  if (useHistory) {
    for (const m of params.meals) {
      const prevDay = byDate.get(m.mealDate) ?? { kcal: 0, protein: 0, fiber: 0, calcium: 0, iron: 0, vitC: 0 };
      byDate.set(m.mealDate, {
        kcal: prevDay.kcal + Number(m.totalKcal ?? 0),
        protein: prevDay.protein + Number(m.totalProteinG ?? 0),
        fiber: prevDay.fiber + Number(m.totalFiberG ?? 0),
        calcium: prevDay.calcium + Number(m.totalCalciumMg ?? 0),
        iron: prevDay.iron + Number(m.totalIronMg ?? 0),
        vitC: prevDay.vitC + Number(m.totalVitaminCMg ?? 0),
      });
      if (m.mealType === 'breakfast') breakfastKcals.push(Number(m.totalKcal ?? 0));
      for (const it of m.items ?? []) {
        const key = it.foodName.trim();
        const prev = foodStats.get(key) ?? { count: 0, totalKcal: 0 };
        foodStats.set(key, { count: prev.count + 1, totalKcal: prev.totalKcal + Number(it.kcal ?? 0) });
        if (it.source === 'openfoodfacts' || it.source === 'usda') {
          productStats.set(key, (productStats.get(key) ?? 0) + 1);
        }
      }
    }
  }

  const dayList = Array.from(byDate.values());
  const days = dayList.length;
  const avgDailyProteinG = days > 0 ? round1(dayList.reduce((s, d) => s + d.protein, 0) / days) : null;
  const avgDailyKcal = days > 0 ? Math.round(dayList.reduce((s, d) => s + d.kcal, 0) / days) : null;
  const avgBreakfastKcal =
    breakfastKcals.length > 0
      ? Math.round(breakfastKcals.reduce((a, b) => a + b, 0) / breakfastKcals.length)
      : null;

  const topFoods = Array.from(foodStats.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5)
    .map(([name, s]) => ({ name, count: s.count, avgKcal: Math.round(s.totalKcal / s.count) }));

  const topProducts = Array.from(productStats.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const topCalorieContributors = Array.from(foodStats.entries())
    .sort((a, b) => b[1].totalKcal - a[1].totalKcal)
    .slice(0, 5)
    .map(([name, s]) => ({ name, totalKcal: Math.round(s.totalKcal) }));

  const frequentlyMissedNutrients: string[] = [];
  if (days >= 3) {
    if ((avgDailyProteinG ?? 0) < params.proteinTargetG * 0.85) frequentlyMissedNutrients.push('Protein');
    const avgFiber = dayList.reduce((s, d) => s + d.fiber, 0) / days;
    if (avgFiber < params.fiberTargetG * 0.75) frequentlyMissedNutrients.push('Fiber');
    const avgCalc = dayList.reduce((s, d) => s + d.calcium, 0) / days;
    if (avgCalc > 0 && avgCalc < 600) frequentlyMissedNutrients.push('Calcium');
    const avgVitC = dayList.reduce((s, d) => s + d.vitC, 0) / days;
    if (avgVitC > 0 && avgVitC < 45) frequentlyMissedNutrients.push('Vitamin C');
  }

  const smartPrompts: string[] = [];
  if (days >= 3 && avgDailyProteinG !== null && avgDailyProteinG < params.proteinTargetG * 0.85) {
    smartPrompts.push(
      `Your average protein (${avgDailyProteinG}g/day) has been below your ${params.proteinTargetG}g target. Consider adding a saved protein-rich food to your next meal.`,
    );
  }
  if (useProducts) {
    const oats = matchSavedProducts(params.userProducts, ['Grains'], ['oat']);
    const pb = matchSavedProducts(params.userProducts, ['Nut butters'], ['peanut']);
    const whey = matchSavedProducts(params.userProducts, ['Protein'], ['whey', 'protein']);
    const milk = matchSavedProducts(params.userProducts, ['Dairy'], ['milk']);

    if (oats.length > 0 && pb.length > 0) {
      smartPrompts.push(
        `Your saved ${oats[0].customName} and ${pb[0].customName} are ready for a quick oatmeal build.`,
      );
    }

    const suggestedMeals: PersonalInsightReport['suggestedMeals'] = [];

    if (oats.length > 0) {
      const ings: MealTemplateIngredient[] = [userProductToTemplateIngredient(oats[0], 50, 'Base')];
      if (milk.length > 0) ings.push(userProductToTemplateIngredient(milk[0], 200, 'Liquid'));
      if (pb.length > 0) ings.push(userProductToTemplateIngredient(pb[0], 15, 'Topping'));
      if (whey.length > 0) ings.push(userProductToTemplateIngredient(whey[0], 30, 'Protein boost'));
      const totals = sumTemplateIngredients(ings);
      suggestedMeals.push({
        id: 'sug-oats-bowl',
        title: whey.length > 0 ? 'High-protein oatmeal' : 'Saved oatmeal bowl',
        mealType: 'breakfast',
        prepMinutes: 5,
        ingredients: ings,
        totalKcal: totals.kcal,
        totalProteinG: totals.proteinG,
        totalCarbsG: totals.carbsG,
        totalFatG: totals.fatG,
        totalFiberG: totals.fiberG,
        reason: 'Built strictly from items saved in My Products.',
      });
    }

    if (whey.length > 0) {
      const ings: MealTemplateIngredient[] = [userProductToTemplateIngredient(whey[0], 30, 'Protein')];
      if (milk.length > 0) ings.push(userProductToTemplateIngredient(milk[0], 250, 'Liquid'));
      if (pb.length > 0) ings.push(userProductToTemplateIngredient(pb[0], 15, 'Healthy fat'));
      const totals = sumTemplateIngredients(ings);
      suggestedMeals.push({
        id: 'sug-shake',
        title: milk.length > 0 ? 'Saved protein shake with milk' : 'Saved protein shake',
        mealType: 'post_workout',
        prepMinutes: 2,
        ingredients: ings,
        totalKcal: totals.kcal,
        totalProteinG: totals.proteinG,
        totalCarbsG: totals.carbsG,
        totalFatG: totals.fatG,
        totalFiberG: totals.fiberG,
        reason: 'Quick post-workout option using your saved products.',
      });
    }

    return {
      topFoods,
      topProducts,
      avgBreakfastKcal,
      avgDailyProteinG,
      avgDailyKcal,
      topCalorieContributors,
      frequentlyMissedNutrients,
      smartPrompts,
      suggestedMeals,
    };
  }

  return {
    topFoods,
    topProducts,
    avgBreakfastKcal,
    avgDailyProteinG,
    avgDailyKcal,
    topCalorieContributors,
    frequentlyMissedNutrients,
    smartPrompts,
    suggestedMeals: [],
  };
}

// ---------------- CSV PARSING & DUPLICATE DETECTION ----------------
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

const VALID_MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout'];

export interface ParsedMealCsvRow {
  date: string;
  mealType: MealType;
  mealTitle: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  sugarG: number;
  fatG: number;
  satFatG: number;
  sodiumMg: number;
  isRestaurantCooked: boolean;
  oilGheeTbsp: number;
  isDuplicate?: boolean;
}

export function parseMealsCsv(
  text: string,
  existingKeys: Set<string> = new Set(),
): { rows: ParsedMealCsvRow[]; errors: string[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { rows: [], errors: ['CSV must include a header row and at least one data row.'] };

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, '_'));
  const col = (...names: string[]) => headers.findIndex((h) => names.includes(h));

  const iDate = col('date', 'meal_date');
  const iType = col('meal_type', 'type', 'slot');
  const iTitle = col('meal_title', 'title', 'name', 'meal');
  const iKcal = col('kcal', 'calories', 'energy');
  if (iDate < 0 || iTitle < 0 || iKcal < 0) {
    return { rows: [], errors: ['Missing required columns: date, meal_title (or name), and kcal (or calories).'] };
  }

  const iP = col('protein_g', 'protein');
  const iC = col('carbs_g', 'carbs', 'carbohydrates');
  const iFib = col('fiber_g', 'fiber');
  const iSug = col('sugar_g', 'sugar', 'sugars');
  const iF = col('fat_g', 'fat');
  const iSat = col('sat_fat_g', 'saturated_fat');
  const iSod = col('sodium_mg', 'sodium');
  const iRest = col('restaurant_cooked');
  const iOil = col('oil_ghee_tbsp');

  const rows: ParsedMealCsvRow[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = parseCsvLine(lines[i]);
    const date = (vals[iDate] ?? '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.push(`Row ${i + 1}: invalid date "${vals[iDate] ?? ''}" (expected YYYY-MM-DD).`);
      continue;
    }
    const rawType = (vals[iType] ?? 'lunch').toLowerCase().replace(/[\s-]+/g, '_') as MealType;
    const mealType: MealType = VALID_MEAL_TYPES.includes(rawType) ? rawType : 'snack';
    const mealTitle = (vals[iTitle] ?? '').trim();
    const kcal = Number(vals[iKcal] ?? 0);
    if (!mealTitle || !Number.isFinite(kcal) || kcal < 0) {
      errors.push(`Row ${i + 1}: missing meal title or invalid calories.`);
      continue;
    }
    const dupKey = `${date}|${mealType}|${mealTitle.toLowerCase()}|${Math.round(kcal)}`;
    rows.push({
      date,
      mealType,
      mealTitle: mealTitle.slice(0, 160),
      kcal: Math.round(kcal),
      proteinG: Math.max(0, Number(vals[iP] ?? 0) || 0),
      carbsG: Math.max(0, Number(vals[iC] ?? 0) || 0),
      fiberG: Math.max(0, Number(vals[iFib] ?? 0) || 0),
      sugarG: Math.max(0, Number(vals[iSug] ?? 0) || 0),
      fatG: Math.max(0, Number(vals[iF] ?? 0) || 0),
      satFatG: Math.max(0, Number(vals[iSat] ?? 0) || 0),
      sodiumMg: Math.max(0, Number(vals[iSod] ?? 0) || 0),
      isRestaurantCooked: String(vals[iRest] ?? '').toLowerCase() === 'true',
      oilGheeTbsp: Math.max(0, Number(vals[iOil] ?? 0) || 0),
      isDuplicate: existingKeys.has(dupKey),
    });
  }

  return { rows, errors };
}

export interface ParsedWeightCsvRow {
  date: string;
  weightKg: number;
  steps: number | null;
  notes: string | null;
  isDuplicate?: boolean;
}

export function parseWeightsCsv(
  text: string,
  existingDates: Set<string> = new Set(),
): { rows: ParsedWeightCsvRow[]; errors: string[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { rows: [], errors: ['CSV must include a header row and at least one data row.'] };

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, '_'));
  const col = (...names: string[]) => headers.findIndex((h) => names.includes(h));

  const iDate = col('date', 'checkin_date');
  const iWeight = col('weight_kg', 'weight');
  if (iDate < 0 || iWeight < 0) {
    return { rows: [], errors: ['Missing required columns: date and weight_kg (or weight).'] };
  }
  const iSteps = col('steps');
  const iNotes = col('notes');

  const rows: ParsedWeightCsvRow[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = parseCsvLine(lines[i]);
    const date = (vals[iDate] ?? '').slice(0, 10);
    const weightKg = Number(vals[iWeight]);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(weightKg) || weightKg < 25 || weightKg > 350) {
      errors.push(`Row ${i + 1}: invalid date or weight.`);
      continue;
    }
    const stepsRaw = iSteps >= 0 ? Number(vals[iSteps]) : NaN;
    rows.push({
      date,
      weightKg: round1(weightKg),
      steps: Number.isFinite(stepsRaw) && stepsRaw >= 0 ? Math.round(stepsRaw) : null,
      notes: iNotes >= 0 && vals[iNotes] ? vals[iNotes].slice(0, 300) : null,
      isDuplicate: existingDates.has(date),
    });
  }

  return { rows, errors };
}
