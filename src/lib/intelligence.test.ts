import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeAdaptiveTdee,
  computeProteinValueMetrics,
  localIsoDateForTz,
} from './intelligence.ts';
import { createRateLimiter } from './rateLimit.ts';
import {
  createUserProductSchema,
  isValidIsoDate,
  isoDateSchema,
  updateMealRequestSchema,
} from './schemas.ts';

test('localIsoDateForTz returns YYYY-MM-DD and falls back safely for invalid timezone', () => {
  const ist = localIsoDateForTz('Asia/Kolkata');
  assert.match(ist, /^\d{4}-\d{2}-\d{2}$/);
  const fallback = localIsoDateForTz('Not/A_Real_Zone');
  assert.match(fallback, /^\d{4}-\d{2}-\d{2}$/);
});

test('computeAdaptiveTdee reports not ready with insufficient logs', () => {
  const res = computeAdaptiveTdee({
    meals: [
      { mealDate: '2026-12-01', totalKcal: 2100 },
      { mealDate: '2026-12-02', totalKcal: 2050 },
    ],
    checkins: [{ checkinDate: '2026-12-01', weightKg: 75 }],
    currentTargetKcal: 2200,
    goalType: 'cut',
  });
  assert.equal(res.ready, false);
  assert.equal(res.adjustmentKcal, 0);
  assert.equal(res.suggestedTargetKcal, null);
});

test('computeAdaptiveTdee caps weekly nudge at ±150 kcal and respects 1200 kcal floor', () => {
  const meals = Array.from({ length: 14 }, (_, i) => ({
    mealDate: `2026-12-${String(i + 1).padStart(2, '0')}`,
    totalKcal: 2000,
  }));
  const checkins = [
    { checkinDate: '2026-12-01', weightKg: 74.0 },
    { checkinDate: '2026-12-07', weightKg: 74.5 },
    { checkinDate: '2026-12-14', weightKg: 75.0 },
  ];
  const res = computeAdaptiveTdee({
    meals,
    checkins,
    currentTargetKcal: 2000,
    goalType: 'cut',
  });
  assert.equal(res.ready, true);
  assert.equal(res.adjustmentKcal, -150);
  assert.equal(res.suggestedTargetKcal, 1850);

  const floorRes = computeAdaptiveTdee({
    meals,
    checkins,
    currentTargetKcal: 1200,
    goalType: 'cut',
  });
  assert.equal(floorRes.suggestedTargetKcal, 1200);
});

test('computeAdaptiveTdee handles out-of-order weigh-ins and ignores partial <600 kcal days', () => {
  const meals = [
    { mealDate: '2026-12-01', totalKcal: 2200 },
    { mealDate: '2026-12-02', totalKcal: 2200 },
    { mealDate: '2026-12-03', totalKcal: 2200 },
    { mealDate: '2026-12-04', totalKcal: 2200 },
    { mealDate: '2026-12-05', totalKcal: 2200 },
    { mealDate: '2026-12-06', totalKcal: 180 }, // incomplete noise day
  ];
  const checkins = [
    { checkinDate: '2026-12-14', weightKg: 75.0 },
    { checkinDate: '2026-12-01', weightKg: 75.0 },
    { checkinDate: '2026-12-07', weightKg: 75.0 },
  ];
  const res = computeAdaptiveTdee({
    meals,
    checkins,
    currentTargetKcal: 2200,
    goalType: 'recomp',
  });
  assert.equal(res.ready, true);
  assert.equal(res.daysAnalyzed, 5);
  assert.equal(res.avgIntakeKcal, 2200);
  assert.equal(res.adjustmentKcal, 0);
  assert.ok(res.headline.includes('Dialed in'));
});

test('computeProteinValueMetrics handles kg/l conversion, metrics, and missing price', () => {
  const whey = computeProteinValueMetrics({
    mrpInr: 2000,
    netQuantity: 1,
    quantityUnit: 'kg',
    proteinPer100g: 75,
    servingSizeG: 33,
  });
  assert.equal(whey.totalProteinInPackG, 750);
  assert.equal(whey.proteinPer100Inr, 37.5);
  assert.equal(whey.inrPer25gProtein, 66.7);
  assert.equal(whey.costPerServingInr, 66);
  assert.equal(whey.valueLabel, 'Good value');

  const milk = computeProteinValueMetrics({
    mrpInr: 60,
    netQuantity: 1,
    quantityUnit: 'l',
    proteinPer100g: 3,
    servingSizeG: 250,
  });
  assert.equal(milk.totalProteinInPackG, 30);
  assert.equal(milk.proteinPer100Inr, 50);
  assert.equal(milk.valueLabel, 'Elite value');

  const missing = computeProteinValueMetrics({
    mrpInr: null,
    netQuantity: 500,
    quantityUnit: 'g',
    proteinPer100g: 24,
  });
  assert.equal(missing.valueLabel, 'Add price');
  assert.equal(missing.proteinPer100Inr, null);
});

test('createRateLimiter enforces maxRequests and bounds tracked keys', () => {
  const lim = createRateLimiter({ maxRequests: 2, windowMs: 60_000, maxKeys: 3 });
  assert.equal(lim.allow('a'), true);
  assert.equal(lim.allow('a'), true);
  assert.equal(lim.allow('a'), false);
  lim.allow('b');
  lim.allow('c');
  lim.allow('d');
  lim.allow('e');
  assert.equal(lim.allow('f'), true);
});

test('isoDateSchema rejects impossible calendar dates and accepts leap day', () => {
  assert.equal(isValidIsoDate('2024-02-29'), true);
  assert.equal(isValidIsoDate('2025-02-29'), false);
  assert.equal(isValidIsoDate('2026-99-99'), false);
  assert.equal(isoDateSchema.safeParse('2026-04-31').success, false);
  assert.equal(updateMealRequestSchema.safeParse({ mealDate: '2026-99-99' }).success, false);
  assert.equal(updateMealRequestSchema.safeParse({ mealDate: '2026-12-18' }).success, true);
});

test('createUserProductSchema blocks unsafe imageUrl schemes and allows https/data image', () => {
  assert.equal(
    createUserProductSchema.safeParse({ customName: 'Whey', imageUrl: 'javascript:alert(1)' }).success,
    false,
  );
  assert.equal(
    createUserProductSchema.safeParse({ customName: 'Whey', imageUrl: 'data:text/html;base64,PHNjcmlwdD4=' }).success,
    false,
  );
  assert.equal(
    createUserProductSchema.safeParse({ customName: 'Whey', imageUrl: 'https://example.com/whey.png' }).success,
    true,
  );
});
