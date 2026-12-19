import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeCalorieOverage,
  buildPersonalInsights,
  buildStreaksOverview,
  detectPrepProfile,
  evaluateDailyStreakState,
  parseMealsCsv,
  parseWeightsCsv,
  sumTemplateIngredients,
  templateIngredientsToEditableItems,
  userProductToTemplateIngredient,
} from './personalization.ts';
import type {
  DailyStreakRecord,
  MealLogRecord,
  UserProductRecord,
} from '../types/index.ts';

function makeMeal(overrides: Partial<MealLogRecord> = {}): MealLogRecord {
  return {
    id: 1,
    userId: 1,
    mealTitle: 'Sample Meal',
    mealType: 'lunch',
    mealDate: '2026-12-10',
    loggedAt: '2026-12-10T12:00:00Z',
    imageDataUrl: null,
    totalKcal: 600,
    totalProteinG: 40,
    totalCarbsG: 60,
    totalFiberG: 8,
    totalNetCarbsG: 52,
    totalSugarG: 4,
    totalFatG: 18,
    totalSatFatG: 4,
    totalSodiumMg: 450,
    totalPotassiumMg: 500,
    totalCalciumMg: 120,
    totalIronMg: 3,
    totalVitaminCMg: 15,
    plateScore: 82,
    plateGrade: 'A',
    scoreBreakdownJson: {
      proteinEfficiency: { score: 20, max: 25, reasons: [] },
      calorieDensityGoalFit: { score: 18, max: 20, reasons: [] },
      carbFiberSugarQuality: { score: 16, max: 20, reasons: [] },
      fatQualityHiddenFats: { score: 14, max: 20, reasons: [] },
      wholeFoodMicronutrients: { score: 14, max: 15, reasons: [] },
    },
    isRestaurantCooked: false,
    oilGheeAdjustmentTbsp: 0,
    aiSwapsJson: [],
    notes: null,
    modelUsed: null,
    createdAt: '2026-12-10T12:00:00Z',
    items: [],
    ...overrides,
  };
}

function makeProduct(overrides: Partial<UserProductRecord> = {}): UserProductRecord {
  return {
    id: 1,
    userId: 1,
    productId: null,
    customName: 'Rolled Oats',
    brand: 'Quaker',
    flavour: null,
    barcode: null,
    imageUrl: null,
    source: 'manual',
    preferredServingQty: 50,
    preferredServingUnit: 'g',
    nutritionPer100gJson: {
      kcal: 380,
      protein_g: 13,
      carbs_g: 67,
      fiber_g: 10,
      fat_g: 7,
    },
    category: 'Grains',
    personalNotes: null,
    isFavorite: false,
    isActive: true,
    quantityRemaining: '500g',
    expiryDate: null,
    purchaseDate: null,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

test('evaluateDailyStreakState distinguishes app open, food logged, completed day, protein & water', () => {
  // App opened only should never count as foodLogged or nutritionCompleted
  const openOnly = evaluateDailyStreakState({
    date: '2026-12-10',
    mealsForDay: [],
    checkin: null,
    existingRecord: { appOpened: true },
    proteinTarget: 140,
    waterTarget: 3000,
  });
  assert.equal(openOnly.appOpened, true);
  assert.equal(openOnly.foodLogged, false);
  assert.equal(openOnly.nutritionCompleted, false);
  assert.equal(openOnly.completionStatus, 'none');

  // Single small meal -> foodLogged true, nutritionCompleted false (partial)
  const partial = evaluateDailyStreakState({
    date: '2026-12-10',
    mealsForDay: [makeMeal({ totalKcal: 350, totalProteinG: 20 })],
    checkin: {
      checkinDate: '2026-12-10',
      weightKg: null,
      waterMl: 1200,
      isTrainingDay: true,
      steps: null,
      supplementsTakenJson: [],
      notes: null,
    },
    proteinTarget: 140,
    waterTarget: 3000,
  });
  assert.equal(partial.foodLogged, true);
  assert.equal(partial.nutritionCompleted, false);
  assert.equal(partial.completionStatus, 'partial');
  assert.equal(partial.proteinTargetMet, false);
  assert.equal(partial.waterTargetMet, false);

  // Two meals hitting protein and water targets -> complete
  const complete = evaluateDailyStreakState({
    date: '2026-12-10',
    mealsForDay: [
      makeMeal({ id: 1, totalKcal: 700, totalProteinG: 65 }),
      makeMeal({ id: 2, totalKcal: 750, totalProteinG: 60 }),
    ],
    checkin: {
      checkinDate: '2026-12-10',
      weightKg: 74,
      waterMl: 2800,
      isTrainingDay: true,
      steps: 8500,
      supplementsTakenJson: [],
      notes: null,
    },
    criteria: { minMeals: 2, minKcal: 1000, requireProteinTargetPct: 80, requireWaterTarget: true },
    proteinTarget: 140,
    waterTarget: 3000,
  });
  assert.equal(complete.nutritionCompleted, true);
  assert.equal(complete.proteinTargetMet, true);
  assert.equal(complete.waterTargetMet, true);
  assert.equal(complete.completionStatus, 'complete');

  // Rest day without meals protects streak
  const rest = evaluateDailyStreakState({
    date: '2026-12-11',
    mealsForDay: [],
    checkin: null,
    existingRecord: { isRestDay: true },
    proteinTarget: 140,
    waterTarget: 3000,
  });
  assert.equal(rest.isRestDay, true);
  assert.equal(rest.completionStatus, 'rest');
});

test('buildStreaksOverview preserves streak across rest/pause days and unlocks milestones', () => {
  const mk = (date: string, partial: Partial<DailyStreakRecord> = {}): DailyStreakRecord => ({
    activityDate: date,
    appOpened: true,
    foodLogged: true,
    nutritionCompleted: true,
    proteinTargetMet: true,
    waterTargetMet: true,
    isRestDay: false,
    isPaused: false,
    manuallyConfirmed: false,
    completionStatus: 'complete',
    ...partial,
  });

  const records: DailyStreakRecord[] = [
    mk('2026-12-08'),
    mk('2026-12-09'),
    mk('2026-12-10', { foodLogged: false, nutritionCompleted: false, isRestDay: true, completionStatus: 'rest' }),
    mk('2026-12-11'),
  ];

  const overview = buildStreaksOverview(records, '2026-12-11');
  const comp = overview.summaries.find((s) => s.streakType === 'nutrition_completed');
  assert.equal(comp?.currentStreak, 3);
  assert.equal(comp?.longestStreak, 3);
  assert.equal(overview.milestones.find((m) => m.days === 3)?.achieved, true);
  assert.equal(overview.milestones.find((m) => m.days === 7)?.achieved, false);
  // 3 completed out of 3 eligible days (rest day excluded)
  assert.equal(overview.weeklyCompletedDays, 3);
});

test('analyzeCalorieOverage explains actual logged contributors and enforces safe floor', () => {
  const dayMeals: MealLogRecord[] = [
    makeMeal({
      id: 1,
      mealTitle: 'Chicken Biryani',
      mealType: 'lunch',
      totalKcal: 1300,
      items: [
        {
          id: 1,
          mealLogId: 1,
          userId: 1,
          foodName: 'Chicken Biryani',
          localName: null,
          householdUnit: 'g',
          householdQty: 450,
          estimatedGrams: 450,
          kcal: 1100,
          proteinG: 42,
          carbsG: 140,
          fiberG: 4,
          sugarG: 3,
          fatG: 38,
          satFatG: 10,
          sodiumMg: 1200,
          microsJson: {},
          isWholeFood: true,
          confidence: 'medium',
          source: 'manual',
          createdAt: '2026-12-10T12:00:00Z',
        },
      ],
    }),
    makeMeal({
      id: 2,
      mealTitle: 'Evening Shake',
      mealType: 'snack',
      totalKcal: 1100,
      items: [
        {
          id: 2,
          mealLogId: 2,
          userId: 1,
          foodName: 'Peanut Butter Oats Shake',
          localName: null,
          householdUnit: 'g',
          householdQty: 300,
          estimatedGrams: 300,
          kcal: 1100,
          proteinG: 40,
          carbsG: 100,
          fiberG: 9,
          sugarG: 18,
          fatG: 50,
          satFatG: 9,
          sodiumMg: 250,
          microsJson: {},
          isWholeFood: true,
          confidence: 'high',
          source: 'manual',
          createdAt: '2026-12-10T17:00:00Z',
        },
      ],
    }),
  ];

  const analysis = analyzeCalorieOverage({
    dayMeals,
    weekMeals: [...dayMeals, makeMeal({ id: 3, mealDate: '2026-12-09', totalKcal: 1900 })],
    dailyTargetKcal: 1800,
    proteinTargetG: 140,
    targetDate: '2026-12-10',
  });

  assert.equal(analysis.isOver, true);
  assert.equal(analysis.excessKcal, 600);
  assert.match(analysis.explanation, /Chicken Biryani/);
  assert.match(analysis.explanation, /Peanut Butter Oats Shake/);
  // Optional gentle trim must never drop below max(1200, 90% of target)
  const gentleOption = analysis.nextDaysPlan[1];
  assert.ok(gentleOption);
  assert.ok(gentleOption.suggestedKcal >= Math.max(1200, Math.round(1800 * 0.9)));
  assert.ok(analysis.nextDaysPlan[0].suggestedKcal === 1800);
});

test('detectPrepProfile and Meal Builder calculations treat water as 0 kcal and recalculate accurately', () => {
  const profile = detectPrepProfile('My Quaker Oats Bowl');
  assert.equal(profile?.key, 'oatmeal');
  const waterOpt = profile?.liquids.find((l) => l.id === 'water');
  assert.equal(waterOpt?.zeroCalorie, true);
  assert.equal(waterOpt?.fallbackPer100g?.kcal, 0);

  const oats = makeProduct({ id: 1, customName: 'Rolled Oats', brand: 'Quaker', preferredServingQty: 50 });
  const pb = makeProduct({
    id: 2,
    customName: 'Peanut Butter',
    brand: 'Pintola',
    category: 'Nut butters',
    preferredServingQty: 15,
    nutritionPer100gJson: { kcal: 600, protein_g: 30, carbs_g: 20, fiber_g: 8, fat_g: 48 },
  });
  const ingOats = userProductToTemplateIngredient(oats, 50, 'Base');
  const ingPb = userProductToTemplateIngredient(pb, 15, 'Topping');
  const totals = sumTemplateIngredients([ingOats, ingPb]);
  assert.equal(totals.kcal, 190 + 90);
  assert.equal(totals.proteinG, 6.5 + 4.5);

  const editable = templateIngredientsToEditableItems([ingOats, ingPb], 'water');
  assert.equal(editable.length, 2);
  assert.equal(editable[0].kcal, 190);
});

test('buildPersonalInsights respects disabled setting and builds My Products oatmeal suggestion', () => {
  const products: UserProductRecord[] = [
    makeProduct({ id: 1, customName: 'Rolled Oats', category: 'Grains' }),
    makeProduct({
      id: 2,
      customName: 'Peanut Butter',
      category: 'Nut butters',
      nutritionPer100gJson: { kcal: 600, protein_g: 30, carbs_g: 20, fat_g: 48 },
    }),
    makeProduct({
      id: 3,
      customName: 'Whey Isolate',
      category: 'Protein',
      nutritionPer100gJson: { kcal: 380, protein_g: 85, carbs_g: 4, fat_g: 2 },
    }),
  ];

  const disabled = buildPersonalInsights({
    meals: [makeMeal()],
    userProducts: products,
    proteinTargetG: 140,
    fiberTargetG: 30,
    settings: { enabled: false },
  });
  assert.equal(disabled.suggestedMeals.length, 0);
  assert.equal(disabled.smartPrompts.length, 0);

  const enabled = buildPersonalInsights({
    meals: [makeMeal({ mealDate: '2026-12-08', totalProteinG: 50 }), makeMeal({ mealDate: '2026-12-09', totalProteinG: 60 }), makeMeal({ mealDate: '2026-12-10', totalProteinG: 70 })],
    userProducts: products,
    proteinTargetG: 140,
    fiberTargetG: 30,
    settings: { enabled: true, useMealHistory: true, useSavedProducts: true },
  });
  assert.ok(enabled.suggestedMeals.some((m) => /oatmeal/i.test(m.title)));
  assert.ok(enabled.frequentlyMissedNutrients.includes('Protein'));
});

test('parseMealsCsv and parseWeightsCsv validate dates and detect duplicates', () => {
  const mealCsv = [
    'date,meal_type,meal_title,kcal,protein_g,carbs_g,fat_g',
    '2026-12-01,breakfast,Idli Sambar,420,14,72,8',
    'bad-date,lunch,Broken Row,500,20,60,10',
    '2026-12-02,dinner,Fish Curry Rice,680,38,85,18',
  ].join('\n');
  const dupKey = '2026-12-01|breakfast|idli sambar|420';
  const parsedMeals = parseMealsCsv(mealCsv, new Set([dupKey]));
  assert.equal(parsedMeals.rows.length, 2);
  assert.equal(parsedMeals.errors.length, 1);
  assert.equal(parsedMeals.rows[0].isDuplicate, true);
  assert.equal(parsedMeals.rows[1].isDuplicate, false);

  const weightCsv = [
    'date,weight_kg,steps,notes',
    '2026-12-01,74.2,9100,Morning weigh-in',
    '2026-12-02,999,5000,Out of range',
  ].join('\n');
  const parsedWeights = parseWeightsCsv(weightCsv, new Set(['2026-12-01']));
  assert.equal(parsedWeights.rows.length, 1);
  assert.equal(parsedWeights.rows[0].isDuplicate, true);
  assert.equal(parsedWeights.errors.length, 1);
});
