import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBMR,
  calculateMacroKcal,
  calculateNetCarbs,
  calculatePlateScore,
  calculateTDEE,
  computeAdherenceStreak,
  computeRollingWeightAverage,
  gradeFromScore,
  mealsToCsv,
  scaleFoodItem,
  suggestTargets,
} from './nutrition.ts';
import type { EditableFoodItem, MealLogRecord, UserGoalContext } from '../types/index.ts';

function makeFood(overrides: Partial<EditableFoodItem> = {}): EditableFoodItem {
  return {
    id: 'test-1',
    name: 'Grilled Chicken Breast',
    householdUnit: 'g',
    householdQty: 150,
    estimatedGrams: 150,
    kcal: 248,
    proteinG: 46.5,
    carbsG: 0,
    fiberG: 0,
    sugarG: 0,
    fatG: 5.4,
    satFatG: 1.5,
    sodiumMg: 120,
    potassiumMg: 380,
    calciumMg: 25,
    ironMg: 1.5,
    vitaminCMg: 0,
    isWholeFood: true,
    confidence: 'high',
    source: 'ifct',
    ...overrides,
  };
}

const cutGoal: UserGoalContext = {
  goalType: 'cut',
  kcalTarget: 2000,
  proteinGTarget: 160,
  carbsGTarget: 180,
  fatGTarget: 60,
  fiberGTarget: 30,
  lowCarbCeilingG: null,
  isTrainingDay: true,
};

test('Mifflin-St Jeor BMR and TDEE calculations', () => {
  const maleBmr = calculateBMR({ weightKg: 75, heightCm: 178, age: 27, sex: 'male' });
  assert.equal(maleBmr, Math.round(10 * 75 + 6.25 * 178 - 5 * 27 + 5));

  const femaleBmr = calculateBMR({ weightKg: 60, heightCm: 165, age: 25, sex: 'female' });
  assert.equal(femaleBmr, Math.round(10 * 60 + 6.25 * 165 - 5 * 25 - 161));

  assert.equal(calculateTDEE(maleBmr, 1.55), Math.round(maleBmr * 1.55));
});

test('suggestTargets adapts calories and macros per goal', () => {
  const cut = suggestTargets({
    weightKg: 80,
    heightCm: 180,
    age: 28,
    sex: 'male',
    activityLevel: 1.55,
    goalType: 'cut',
  });
  const bulk = suggestTargets({
    weightKg: 80,
    heightCm: 180,
    age: 28,
    sex: 'male',
    activityLevel: 1.55,
    goalType: 'lean_bulk',
  });
  const lowCarb = suggestTargets({
    weightKg: 80,
    heightCm: 180,
    age: 28,
    sex: 'male',
    activityLevel: 1.55,
    goalType: 'low_carb',
    lowCarbCeilingG: 20,
  });

  assert.ok(cut.kcalTarget < cut.tdee);
  assert.ok(bulk.kcalTarget > bulk.tdee);
  assert.ok(cut.proteinGTarget > bulk.proteinGTarget);
  assert.equal(lowCarb.carbsGTarget, 45);
  assert.ok(cut.restDayKcalTarget <= cut.kcalTarget);
});

test('calculateNetCarbs and calculateMacroKcal respect fiber', () => {
  assert.equal(calculateNetCarbs(35, 10), 25);
  assert.equal(calculateNetCarbs(5, 12), 0);
  // protein 30*4 = 120, digestible carbs (40-10)*4 = 120, fiber 10*2 = 20, fat 10*9 = 90 => 350
  assert.equal(calculateMacroKcal(30, 40, 10, 10), 350);
});

test('scaleFoodItem scales nutrients proportionally', () => {
  const base = makeFood({ estimatedGrams: 100, householdQty: 1, proteinG: 20, carbsG: 10, fiberG: 2, fatG: 5, sodiumMg: 200 });
  const doubled = scaleFoodItem(base, 200);
  assert.equal(doubled.estimatedGrams, 200);
  assert.equal(doubled.householdQty, 2);
  assert.equal(doubled.proteinG, 40);
  assert.equal(doubled.carbsG, 20);
  assert.equal(doubled.fiberG, 4);
  assert.equal(doubled.fatG, 10);
  assert.equal(doubled.sodiumMg, 400);
  assert.equal(doubled.kcal, calculateMacroKcal(40, 20, 10, 4));
});

test('calculatePlateScore is deterministic and handles empty input', () => {
  const empty = calculatePlateScore([], cutGoal);
  assert.equal(empty.score, 0);
  assert.equal(empty.grade, 'F');

  const meal = [
    makeFood(),
    makeFood({
      id: 'test-2',
      name: 'Cabbage Thoran',
      estimatedGrams: 120,
      proteinG: 2.5,
      carbsG: 9,
      fiberG: 4.5,
      sugarG: 2,
      fatG: 3.5,
      satFatG: 1.8,
      potassiumMg: 280,
      calciumMg: 140,
      ironMg: 1.2,
      vitaminCMg: 32,
    }),
  ];

  const first = calculatePlateScore(meal, cutGoal);
  const second = calculatePlateScore(meal, cutGoal);
  assert.deepEqual(first, second);
  assert.ok(first.score >= 75 && first.score <= 100);
  assert.equal(first.grade, gradeFromScore(first.score));
});

test('calculatePlateScore penalizes restaurant oil, added ghee, and fried items', () => {
  const clean = [makeFood()];
  const cleanScore = calculatePlateScore(clean, cutGoal);
  const oilyRestaurant = calculatePlateScore(clean, cutGoal, {
    isRestaurantCooked: true,
    oilGheeTbsp: 1.5,
  });
  const friedItem = calculatePlateScore(
    [makeFood({ name: 'Kerala Parotta & Fried Chicken', isWholeFood: false })],
    cutGoal,
  );

  assert.ok(oilyRestaurant.breakdown.fatQualityHiddenFats.score < cleanScore.breakdown.fatQualityHiddenFats.score);
  assert.ok(oilyRestaurant.totals.kcal > cleanScore.totals.kcal);
  assert.ok(friedItem.breakdown.fatQualityHiddenFats.score < cleanScore.breakdown.fatQualityHiddenFats.score);
});

test('calculatePlateScore penalizes net carbs over ceiling on low_carb goal', () => {
  const lowCarbGoal: UserGoalContext = {
    ...cutGoal,
    goalType: 'low_carb',
    lowCarbCeilingG: 20,
  };
  const lowCarbMeal = [makeFood({ carbsG: 4, fiberG: 2 })];
  const highCarbMeal = [makeFood({ carbsG: 45, fiberG: 2 })];

  const good = calculatePlateScore(lowCarbMeal, lowCarbGoal);
  const bad = calculatePlateScore(highCarbMeal, lowCarbGoal);
  assert.ok(bad.breakdown.carbFiberSugarQuality.score < good.breakdown.carbFiberSugarQuality.score);
});

test('computeRollingWeightAverage calculates trailing 7-day average', () => {
  const weights = [
    { date: '2026-12-01', weightKg: 80 },
    { date: '2026-12-02', weightKg: 79 },
    { date: '2026-12-03', weightKg: 78 },
  ];
  const out = computeRollingWeightAverage(weights);
  assert.equal(out[0].avg7d, 80);
  assert.equal(out[1].avg7d, 79.5);
  assert.equal(out[2].avg7d, 79);
});

test('computeAdherenceStreak counts consecutive adherent days from most recent', () => {
  const makeMeal = (mealDate: string, totalKcal: number, totalProteinG: number): MealLogRecord => ({
    id: 1,
    userId: 1,
    mealTitle: 'Test',
    mealType: 'lunch',
    loggedAt: `${mealDate}T12:00:00Z`,
    mealDate,
    imageDataUrl: null,
    isRestaurantCooked: false,
    oilGheeAdjustmentTbsp: 0,
    totalKcal,
    totalProteinG,
    totalCarbsG: 150,
    totalFiberG: 25,
    totalNetCarbsG: 125,
    totalSugarG: 10,
    totalFatG: 50,
    totalSatFatG: 10,
    totalSodiumMg: 1200,
    totalPotassiumMg: 1500,
    totalCalciumMg: 500,
    totalIronMg: 8,
    totalVitaminCMg: 40,
    plateScore: 86,
    plateGrade: 'A',
    scoreBreakdownJson: {
      proteinEfficiency: { score: 26, max: 30, reasons: [] },
      calorieDensityGoalFit: { score: 18, max: 20, reasons: [] },
      carbFiberSugarQuality: { score: 17, max: 20, reasons: [] },
      fatQualityHiddenFats: { score: 13, max: 15, reasons: [] },
      wholeFoodMicronutrients: { score: 12, max: 15, reasons: [] },
    },
    aiSwapsJson: [],
    modelUsed: null,
    notes: null,
    createdAt: `${mealDate}T12:00:00Z`,
  });

  const meals = [
    makeMeal('2026-12-10', 2000, 155),
    makeMeal('2026-12-09', 1900, 140),
    makeMeal('2026-12-08', 900, 40), // breaks streak
    makeMeal('2026-12-07', 2000, 160),
  ];
  assert.equal(computeAdherenceStreak(meals, 2000, 150), 2);
});

test('mealsToCsv properly quotes fields and escapes internal quotes', () => {
  const meal = {
    id: 1,
    userId: 1,
    mealTitle: 'Mom\'s "Special" Puttu & Kadala',
    mealType: 'breakfast' as const,
    loggedAt: '2026-12-18T08:00:00Z',
    mealDate: '2026-12-18',
    imageDataUrl: null,
    isRestaurantCooked: false,
    oilGheeAdjustmentTbsp: 0,
    totalKcal: 480,
    totalProteinG: 18,
    totalCarbsG: 72,
    totalFiberG: 12,
    totalNetCarbsG: 60,
    totalSugarG: 4,
    totalFatG: 11,
    totalSatFatG: 4,
    totalSodiumMg: 380,
    totalPotassiumMg: 420,
    totalCalciumMg: 80,
    totalIronMg: 3.1,
    totalVitaminCMg: 5,
    plateScore: 81,
    plateGrade: 'B' as const,
    scoreBreakdownJson: {
      proteinEfficiency: { score: 20, max: 30, reasons: [] },
      calorieDensityGoalFit: { score: 17, max: 20, reasons: [] },
      carbFiberSugarQuality: { score: 18, max: 20, reasons: [] },
      fatQualityHiddenFats: { score: 13, max: 15, reasons: [] },
      wholeFoodMicronutrients: { score: 13, max: 15, reasons: [] },
    },
    aiSwapsJson: [],
    modelUsed: null,
    notes: null,
    createdAt: '2026-12-18T08:00:00Z',
  };
  const csv = mealsToCsv([meal]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith('date,meal_type,meal_title'));
  assert.ok(lines[1].includes('"Mom\'s ""Special"" Puttu & Kadala"'));
});
