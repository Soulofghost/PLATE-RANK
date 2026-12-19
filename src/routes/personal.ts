import express from 'express';
import { and, asc, desc, eq, gte, inArray, lte } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  dailyCheckins,
  dailyStreakRecords,
  mealLogItems,
  mealLogs,
  mealTemplates,
  nutritionStreakSummaries,
  userPreferences,
  userProducts,
  users,
} from '../db/schema.ts';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import { calculatePlateScore, offsetIsoDate, todayIsoDate } from '../lib/nutrition.ts';
import { computeAdaptiveTdee } from '../lib/intelligence.ts';
import { createRateLimiter } from '../lib/rateLimit.ts';
import { getOrCreateUser as getUserRow, resolveRequestToday } from '../lib/serverUtils.ts';
import {
  analyzeCalorieOverage,
  buildPersonalInsights,
  buildStreaksOverview,
  DEFAULT_COMPLETION_CRITERIA,
  evaluateDailyStreakState,
  sumTemplateIngredients,
} from '../lib/personalization.ts';
import {
  createUserProductSchema,
  csvImportMealsSchema,
  csvImportWeightsSchema,
  saveMealTemplateSchema,
  streakDayPatchSchema,
  updateUserProductSchema,
  userPreferencesUpdateSchema,
} from '../lib/schemas.ts';
import type {
  CompletionCriteria,
  DailyCheckin,
  DailyStreakRecord,
  EditableFoodItem,
  GoalType,
  HistoryCalendarDay,
  MealLogRecord,
  MealTemplateIngredient,
  RecommendationSettings,
  UserGoalContext,
  UserProductRecord,
} from '../types/index.ts';

export const personalRouter = express.Router();

const importLimiter = createRateLimiter({ maxRequests: 10, windowMs: 60_000 });

function getLocalToday(tzHeaderOrQuery?: string | null): string {
  if (tzHeaderOrQuery && /^\d{4}-\d{2}-\d{2}$/.test(tzHeaderOrQuery)) {
    return tzHeaderOrQuery;
  }
  return todayIsoDate();
}

export async function readStreaksOverviewForUser(userId: number, todayOverride?: string) {
  const existingStreaks = await db
    .select()
    .from(dailyStreakRecords)
    .where(eq(dailyStreakRecords.userId, userId));
  const normalized = existingStreaks.map((s) => ({
    activityDate: s.activityDate,
    appOpened: s.appOpened,
    foodLogged: s.foodLogged,
    nutritionCompleted: s.nutritionCompleted,
    proteinTargetMet: s.proteinTargetMet,
    waterTargetMet: s.waterTargetMet,
    isRestDay: s.isRestDay,
    isPaused: s.isPaused,
    manuallyConfirmed: s.manuallyConfirmed,
    completionStatus: s.completionStatus as DailyStreakRecord['completionStatus'],
  }));
  return buildStreaksOverview(normalized, getLocalToday(todayOverride));
}

export async function recalculateStreaksForUser(
  userId: number,
  todayOverride?: string,
  targetDates?: string[],
) {
  const [userRow] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!userRow) return null;

  const [prefsRow] = await db
    .select()
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);

  const localToday = getLocalToday(todayOverride);
  const recSettings = (prefsRow?.recommendationSettingsJson ?? {}) as RecommendationSettings;
  const criteria: CompletionCriteria = {
    ...DEFAULT_COMPLETION_CRITERIA,
    ...(recSettings.completionCriteria ?? {}),
  };
  const globalPause = Boolean(recSettings.pauseMode);

  // When specific dates changed, only recompute those rows instead of rewriting lifetime history
  const scopedDates = targetDates?.length
    ? Array.from(new Set(targetDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))))
    : null;

  const [meals, checkins, existingStreaks] = await Promise.all([
    scopedDates
      ? db.select().from(mealLogs).where(and(eq(mealLogs.userId, userId), inArray(mealLogs.mealDate, scopedDates)))
      : db.select().from(mealLogs).where(eq(mealLogs.userId, userId)),
    scopedDates
      ? db.select().from(dailyCheckins).where(and(eq(dailyCheckins.userId, userId), inArray(dailyCheckins.checkinDate, scopedDates)))
      : db.select().from(dailyCheckins).where(eq(dailyCheckins.userId, userId)),
    db.select().from(dailyStreakRecords).where(eq(dailyStreakRecords.userId, userId)),
  ]);

  const mealsByDate = new Map<string, MealLogRecord[]>();
  for (const m of meals) {
    const list = mealsByDate.get(m.mealDate) ?? [];
    list.push(m as unknown as MealLogRecord);
    mealsByDate.set(m.mealDate, list);
  }
  const checkinByDate = new Map<string, DailyCheckin>();
  for (const c of checkins) {
    checkinByDate.set(c.checkinDate, c as unknown as DailyCheckin);
  }
  const existingByDate = new Map<string, DailyStreakRecord>();
  for (const s of existingStreaks) {
    existingByDate.set(s.activityDate, {
      activityDate: s.activityDate,
      appOpened: s.appOpened,
      foodLogged: s.foodLogged,
      nutritionCompleted: s.nutritionCompleted,
      proteinTargetMet: s.proteinTargetMet,
      waterTargetMet: s.waterTargetMet,
      isRestDay: s.isRestDay,
      isPaused: s.isPaused,
      manuallyConfirmed: s.manuallyConfirmed,
      completionStatus: s.completionStatus as DailyStreakRecord['completionStatus'],
    });
  }

  const datesToEvaluate = scopedDates
    ? new Set<string>(scopedDates)
    : new Set<string>([
        ...mealsByDate.keys(),
        ...checkinByDate.keys(),
        ...existingByDate.keys(),
      ]);

  for (const date of datesToEvaluate) {
    const evaluated = evaluateDailyStreakState({
      date,
      mealsForDay: mealsByDate.get(date) ?? [],
      checkin: checkinByDate.get(date) ?? null,
      existingRecord: existingByDate.get(date) ?? null,
      criteria,
      proteinTarget: userRow.proteinGTarget,
      waterTarget: userRow.waterMlTarget,
      globalPauseMode: globalPause && date <= localToday && date >= offsetIsoDate(localToday, -7),
    });
    existingByDate.set(date, evaluated);
    await db
      .insert(dailyStreakRecords)
      .values({
        userId,
        activityDate: evaluated.activityDate,
        appOpened: evaluated.appOpened,
        foodLogged: evaluated.foodLogged,
        nutritionCompleted: evaluated.nutritionCompleted,
        proteinTargetMet: evaluated.proteinTargetMet,
        waterTargetMet: evaluated.waterTargetMet,
        isRestDay: evaluated.isRestDay,
        isPaused: evaluated.isPaused,
        manuallyConfirmed: evaluated.manuallyConfirmed,
        completionStatus: evaluated.completionStatus,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [dailyStreakRecords.userId, dailyStreakRecords.activityDate],
        set: {
          foodLogged: evaluated.foodLogged,
          nutritionCompleted: evaluated.nutritionCompleted,
          proteinTargetMet: evaluated.proteinTargetMet,
          waterTargetMet: evaluated.waterTargetMet,
          isPaused: evaluated.isPaused,
          completionStatus: evaluated.completionStatus,
          updatedAt: new Date(),
        },
      });
  }

  const overview = buildStreaksOverview(Array.from(existingByDate.values()), localToday);

  for (const summary of overview.summaries) {
    await db
      .insert(nutritionStreakSummaries)
      .values({
        userId,
        streakType: summary.streakType,
        currentStreak: summary.currentStreak,
        longestStreak: summary.longestStreak,
        totalCompletedDays: summary.totalCompletedDays,
        lastCompletedDate: summary.lastCompletedDate,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [nutritionStreakSummaries.userId, nutritionStreakSummaries.streakType],
        set: {
          currentStreak: summary.currentStreak,
          longestStreak: summary.longestStreak,
          totalCompletedDays: summary.totalCompletedDays,
          lastCompletedDate: summary.lastCompletedDate,
          updatedAt: new Date(),
        },
      });
  }

  return overview;
}

// ---------------- MY PRODUCTS INVENTORY ----------------
personalRouter.get('/products', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const includeArchived = req.query['archived'] === 'true';

    const rows = await db
      .select()
      .from(userProducts)
      .where(
        includeArchived
          ? eq(userProducts.userId, userRow.id)
          : and(eq(userProducts.userId, userRow.id), eq(userProducts.isActive, true)),
      )
      .orderBy(desc(userProducts.isFavorite), desc(userProducts.updatedAt));

    const filtered = category && category !== 'All'
      ? rows.filter((r) => r.category.toLowerCase() === category.toLowerCase())
      : rows;

    res.json({ products: filtered });
  } catch (err) {
    console.error('GET /api/personal/products failed:', err);
    res.status(500).json({ error: 'Failed to load My Products.' });
  }
});

personalRouter.post('/products', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = createUserProductSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid product entry', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const d = parsed.data;
    const [created] = await db
      .insert(userProducts)
      .values({
        userId: userRow.id,
        productId: d.productId ?? null,
        customName: d.customName,
        brand: d.brand ?? null,
        flavour: d.flavour ?? null,
        barcode: d.barcode ?? null,
        imageUrl: d.imageUrl ?? null,
        source: d.source,
        preferredServingQty: d.preferredServingQty,
        preferredServingUnit: d.preferredServingUnit,
        nutritionPer100gJson: d.nutritionPer100gJson as Record<string, number | null>,
        category: d.category,
        personalNotes: d.personalNotes ?? null,
        isFavorite: d.isFavorite,
        isActive: d.isActive,
        quantityRemaining: d.quantityRemaining ?? null,
        expiryDate: d.expiryDate ?? null,
        purchaseDate: d.purchaseDate ?? null,
      })
      .returning();
    res.status(201).json({ product: created });
  } catch (err) {
    console.error('POST /api/personal/products failed:', err);
    res.status(500).json({ error: 'Failed to save product to My Products.' });
  }
});

personalRouter.patch('/products/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product id.' });
      return;
    }
    const parsed = updateUserProductSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const [existing] = await db
      .select()
      .from(userProducts)
      .where(and(eq(userProducts.id, id), eq(userProducts.userId, userRow.id)))
      .limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Product not found in your inventory.' });
      return;
    }
    const d = parsed.data;
    const [updated] = await db
      .update(userProducts)
      .set({
        ...(d.customName !== undefined ? { customName: d.customName } : {}),
        ...(d.brand !== undefined ? { brand: d.brand } : {}),
        ...(d.flavour !== undefined ? { flavour: d.flavour } : {}),
        ...(d.barcode !== undefined ? { barcode: d.barcode } : {}),
        ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl } : {}),
        ...(d.preferredServingQty !== undefined ? { preferredServingQty: d.preferredServingQty } : {}),
        ...(d.preferredServingUnit !== undefined ? { preferredServingUnit: d.preferredServingUnit } : {}),
        ...(d.nutritionPer100gJson !== undefined
          ? { nutritionPer100gJson: d.nutritionPer100gJson as Record<string, number | null> }
          : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.personalNotes !== undefined ? { personalNotes: d.personalNotes } : {}),
        ...(d.isFavorite !== undefined ? { isFavorite: d.isFavorite } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        ...(d.quantityRemaining !== undefined ? { quantityRemaining: d.quantityRemaining } : {}),
        ...(d.expiryDate !== undefined ? { expiryDate: d.expiryDate } : {}),
        ...(d.purchaseDate !== undefined ? { purchaseDate: d.purchaseDate } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(userProducts.id, id), eq(userProducts.userId, userRow.id)))
      .returning();
    res.json({ product: updated });
  } catch (err) {
    console.error('PATCH /api/personal/products/:id failed:', err);
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

personalRouter.delete('/products/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product id.' });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    await db
      .delete(userProducts)
      .where(and(eq(userProducts.id, id), eq(userProducts.userId, userRow.id)));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/personal/products/:id failed:', err);
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

// ---------------- REUSABLE MEAL TEMPLATES ----------------
personalRouter.get('/templates', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const rows = await db
      .select()
      .from(mealTemplates)
      .where(eq(mealTemplates.userId, userRow.id))
      .orderBy(desc(mealTemplates.isFavorite), desc(mealTemplates.lastUsedAt), desc(mealTemplates.updatedAt));
    res.json({ templates: rows });
  } catch (err) {
    console.error('GET /api/personal/templates failed:', err);
    res.status(500).json({ error: 'Failed to load meal templates.' });
  }
});

personalRouter.post('/templates', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = saveMealTemplateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid meal template', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const d = parsed.data;
    const totalNutritionJson = sumTemplateIngredients(d.ingredientsJson as MealTemplateIngredient[]);

    if (d.id) {
      const [updated] = await db
        .update(mealTemplates)
        .set({
          name: d.name,
          mealType: d.mealType,
          ingredientsJson: d.ingredientsJson as unknown as Array<Record<string, unknown>>,
          totalNutritionJson,
          instructions: d.instructions ?? null,
          isFavorite: d.isFavorite,
          updatedAt: new Date(),
        })
        .where(and(eq(mealTemplates.id, d.id), eq(mealTemplates.userId, userRow.id)))
        .returning();
      if (!updated) {
        res.status(404).json({ error: 'Template not found.' });
        return;
      }
      res.json({ template: updated });
      return;
    }

    const [created] = await db
      .insert(mealTemplates)
      .values({
        userId: userRow.id,
        name: d.name,
        mealType: d.mealType,
        ingredientsJson: d.ingredientsJson as unknown as Array<Record<string, unknown>>,
        totalNutritionJson,
        instructions: d.instructions ?? null,
        isFavorite: d.isFavorite,
      })
      .returning();
    res.status(201).json({ template: created });
  } catch (err) {
    console.error('POST /api/personal/templates failed:', err);
    res.status(500).json({ error: 'Failed to save meal template.' });
  }
});

personalRouter.post('/templates/:id/duplicate', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid template id.' });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const [existing] = await db
      .select()
      .from(mealTemplates)
      .where(and(eq(mealTemplates.id, id), eq(mealTemplates.userId, userRow.id)))
      .limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }
    const [copy] = await db
      .insert(mealTemplates)
      .values({
        userId: userRow.id,
        name: `${existing.name} (Copy)`.slice(0, 120),
        mealType: existing.mealType,
        ingredientsJson: existing.ingredientsJson,
        totalNutritionJson: existing.totalNutritionJson,
        instructions: existing.instructions,
        isFavorite: false,
      })
      .returning();
    res.status(201).json({ template: copy });
  } catch (err) {
    console.error('POST /api/personal/templates/:id/duplicate failed:', err);
    res.status(500).json({ error: 'Failed to duplicate template.' });
  }
});

personalRouter.post('/templates/:id/used', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid template id.' });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    await db
      .update(mealTemplates)
      .set({ lastUsedAt: new Date(), updatedAt: new Date() })
      .where(and(eq(mealTemplates.id, id), eq(mealTemplates.userId, userRow.id)));
    res.json({ ok: true });
  } catch (err) {
    console.error('POST /api/personal/templates/:id/used failed:', err);
    res.status(500).json({ error: 'Failed to mark template used.' });
  }
});

personalRouter.delete('/templates/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid template id.' });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    await db
      .delete(mealTemplates)
      .where(and(eq(mealTemplates.id, id), eq(mealTemplates.userId, userRow.id)));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/personal/templates/:id failed:', err);
    res.status(500).json({ error: 'Failed to delete template.' });
  }
});

// ---------------- USER PREFERENCES ----------------
personalRouter.get('/preferences', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const [row] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userRow.id))
      .limit(1);
    if (!row) {
      res.json({
        preferences: {
          dietaryPreferencesJson: {},
          allergiesJson: userRow.allergiesJson ?? [],
          dislikedFoodsJson: [],
          preferredFoodsJson: [],
          preferredBrandsJson: [],
          budgetPreferencesJson: {},
          recommendationSettingsJson: {
            enabled: true,
            useMealHistory: true,
            useSavedProducts: true,
            usePreferences: true,
            completionCriteria: DEFAULT_COMPLETION_CRITERIA,
            pauseMode: false,
          },
        },
      });
      return;
    }
    res.json({ preferences: row });
  } catch (err) {
    console.error('GET /api/personal/preferences failed:', err);
    res.status(500).json({ error: 'Failed to load preferences.' });
  }
});

personalRouter.put('/preferences', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = userPreferencesUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid preferences payload', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const d = parsed.data;
    const [saved] = await db
      .insert(userPreferences)
      .values({
        userId: userRow.id,
        dietaryPreferencesJson: d.dietaryPreferencesJson,
        allergiesJson: d.allergiesJson,
        dislikedFoodsJson: d.dislikedFoodsJson,
        preferredFoodsJson: d.preferredFoodsJson,
        preferredBrandsJson: d.preferredBrandsJson,
        budgetPreferencesJson: d.budgetPreferencesJson,
        recommendationSettingsJson: d.recommendationSettingsJson,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: userPreferences.userId,
        set: {
          dietaryPreferencesJson: d.dietaryPreferencesJson,
          allergiesJson: d.allergiesJson,
          dislikedFoodsJson: d.dislikedFoodsJson,
          preferredFoodsJson: d.preferredFoodsJson,
          preferredBrandsJson: d.preferredBrandsJson,
          budgetPreferencesJson: d.budgetPreferencesJson,
          recommendationSettingsJson: d.recommendationSettingsJson,
          updatedAt: new Date(),
        },
      })
      .returning();

    // Sync allergies to users table so existing Product Detail allergy warnings stay consistent
    await db
      .update(users)
      .set({ allergiesJson: d.allergiesJson, updatedAt: new Date() })
      .where(eq(users.id, userRow.id));

    await recalculateStreaksForUser(userRow.id, resolveRequestToday(req));
    res.json({ preferences: saved });
  } catch (err) {
    console.error('PUT /api/personal/preferences failed:', err);
    res.status(500).json({ error: 'Failed to save preferences.' });
  }
});

personalRouter.post('/preferences/reset', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    await db.delete(userPreferences).where(eq(userPreferences.userId, userRow.id));
    await db
      .update(users)
      .set({ allergiesJson: [], updatedAt: new Date() })
      .where(eq(users.id, userRow.id));
    await recalculateStreaksForUser(userRow.id, resolveRequestToday(req));
    res.json({ ok: true });
  } catch (err) {
    console.error('POST /api/personal/preferences/reset failed:', err);
    res.status(500).json({ error: 'Failed to reset preferences.' });
  }
});

// ---------------- STREAKS & CONSISTENCY (READ-ONLY GET) ----------------
personalRouter.get('/streaks', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const localToday = resolveRequestToday(req);
    const overview = await readStreaksOverviewForUser(userRow.id, localToday);
    res.json({ overview });
  } catch (err) {
    console.error('GET /api/personal/streaks failed:', err);
    res.status(500).json({ error: 'Failed to load streaks.' });
  }
});

personalRouter.post('/streaks/recalculate', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const localToday = resolveRequestToday(req, typeof req.body?.today === 'string' ? req.body.today : undefined);
    const overview = await recalculateStreaksForUser(userRow.id, localToday);
    res.json({ overview });
  } catch (err) {
    console.error('POST /api/personal/streaks/recalculate failed:', err);
    res.status(500).json({ error: 'Failed to recalculate streaks.' });
  }
});

personalRouter.patch('/streaks/day', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = streakDayPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid day update', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const d = parsed.data;
    const [existing] = await db
      .select()
      .from(dailyStreakRecords)
      .where(
        and(
          eq(dailyStreakRecords.userId, userRow.id),
          eq(dailyStreakRecords.activityDate, d.activityDate),
        ),
      )
      .limit(1);

    await db
      .insert(dailyStreakRecords)
      .values({
        userId: userRow.id,
        activityDate: d.activityDate,
        appOpened: d.appOpened ?? existing?.appOpened ?? false,
        isRestDay: d.isRestDay ?? existing?.isRestDay ?? false,
        isPaused: d.isPaused ?? existing?.isPaused ?? false,
        manuallyConfirmed: d.manuallyConfirmed ?? existing?.manuallyConfirmed ?? false,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [dailyStreakRecords.userId, dailyStreakRecords.activityDate],
        set: {
          appOpened: d.appOpened ?? existing?.appOpened ?? false,
          isRestDay: d.isRestDay ?? existing?.isRestDay ?? false,
          isPaused: d.isPaused ?? existing?.isPaused ?? false,
          manuallyConfirmed: d.manuallyConfirmed ?? existing?.manuallyConfirmed ?? false,
          updatedAt: new Date(),
        },
      });

    const localToday = resolveRequestToday(req, typeof req.body?.today === 'string' ? req.body.today : undefined);
    const overview = await recalculateStreaksForUser(userRow.id, localToday, [d.activityDate]);
    res.json({ overview });
  } catch (err) {
    console.error('PATCH /api/personal/streaks/day failed:', err);
    res.status(500).json({ error: 'Failed to update streak day.' });
  }
});

// ---------------- UNIFIED TODAY DASHBOARD (SINGLE ROUND-TRIP) ----------------
personalRouter.get('/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const localToday = resolveRequestToday(req);
    const targetDate = typeof req.query['date'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query['date'])
      ? req.query['date']
      : localToday;
    const from30 = offsetIsoDate(targetDate, -30);
    const from7 = offsetIsoDate(targetDate, -6);

    const [meals30, checkins30, prefsRow, myProducts, templates, streaks] = await Promise.all([
      db
        .select()
        .from(mealLogs)
        .where(
          and(
            eq(mealLogs.userId, userRow.id),
            gte(mealLogs.mealDate, from30),
            lte(mealLogs.mealDate, targetDate),
          ),
        )
        .orderBy(desc(mealLogs.loggedAt)),
      db
        .select()
        .from(dailyCheckins)
        .where(
          and(
            eq(dailyCheckins.userId, userRow.id),
            gte(dailyCheckins.checkinDate, from30),
            lte(dailyCheckins.checkinDate, targetDate),
          ),
        ),
      db.select().from(userPreferences).where(eq(userPreferences.userId, userRow.id)).limit(1),
      db
        .select()
        .from(userProducts)
        .where(and(eq(userProducts.userId, userRow.id), eq(userProducts.isActive, true)))
        .orderBy(desc(userProducts.isFavorite), desc(userProducts.updatedAt)),
      db
        .select()
        .from(mealTemplates)
        .where(eq(mealTemplates.userId, userRow.id))
        .orderBy(desc(mealTemplates.isFavorite), desc(mealTemplates.lastUsedAt), desc(mealTemplates.updatedAt))
        .limit(8),
      readStreaksOverviewForUser(userRow.id, localToday),
    ]);

    const mealIds = meals30.map((m) => m.id);
    const items = mealIds.length
      ? await db
          .select()
          .from(mealLogItems)
          .where(and(eq(mealLogItems.userId, userRow.id), inArray(mealLogItems.mealLogId, mealIds)))
      : [];
    const itemsByMeal = new Map<number, typeof items>();
    for (const it of items) {
      const list = itemsByMeal.get(it.mealLogId) ?? [];
      list.push(it);
      itemsByMeal.set(it.mealLogId, list);
    }

    const hydratedMeals = meals30.map((m) => ({
      ...m,
      items: itemsByMeal.get(m.id) ?? [],
    })) as unknown as MealLogRecord[];

    const dayMeals = hydratedMeals.filter((m) => m.mealDate === targetDate);
    const weekMeals = hydratedMeals.filter((m) => m.mealDate >= from7 && m.mealDate <= targetDate);
    const dayCheckin = checkins30.find((c) => c.checkinDate === targetDate) ?? null;
    const isTrainingDay = dayCheckin?.isTrainingDay ?? true;
    const dailyTargetKcal = isTrainingDay ? userRow.kcalTarget : userRow.restDayKcalTarget;

    const overage = analyzeCalorieOverage({
      dayMeals,
      weekMeals,
      dailyTargetKcal,
      proteinTargetG: userRow.proteinGTarget,
      targetDate,
    });

    const recSettings = (prefsRow[0]?.recommendationSettingsJson ?? {}) as RecommendationSettings;
    const insights = buildPersonalInsights({
      meals: hydratedMeals,
      userProducts: myProducts as unknown as UserProductRecord[],
      proteinTargetG: userRow.proteinGTarget,
      fiberTargetG: userRow.fiberGTarget,
      settings: recSettings,
    });

    const adaptiveTdee = computeAdaptiveTdee({
      meals: hydratedMeals,
      checkins: checkins30 as unknown as DailyCheckin[],
      currentTargetKcal: userRow.kcalTarget,
      goalType: userRow.goalType as GoalType,
    });

    // Deduplicate recent meals by title+type for 1-tap "Log again"
    const seenRecent = new Set<string>();
    const recentMeals: MealLogRecord[] = [];
    for (const m of hydratedMeals) {
      if (m.mealDate === targetDate) continue;
      const key = `${m.mealType}|${m.mealTitle.toLowerCase().trim()}`;
      if (seenRecent.has(key)) continue;
      seenRecent.add(key);
      recentMeals.push(m);
      if (recentMeals.length >= 6) break;
    }

    res.json({
      date: targetDate,
      meals: dayMeals,
      checkin: dayCheckin,
      streaks,
      overage,
      insights,
      adaptiveTdee,
      recentMeals,
      templates,
      myProducts,
    });
  } catch (err) {
    console.error('GET /api/personal/dashboard failed:', err);
    res.status(500).json({ error: 'Failed to load dashboard.' });
  }
});

// ---------------- HISTORICAL CALENDAR ----------------
personalRouter.get('/history/calendar', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const localToday = resolveRequestToday(req);
    const fromParam =
      typeof req.query['from'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query['from'])
        ? req.query['from']
        : offsetIsoDate(localToday, -45);
    const toParam =
      typeof req.query['to'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query['to'])
        ? req.query['to']
        : localToday;

    const [meals, checkins, streaks] = await Promise.all([
      db
        .select()
        .from(mealLogs)
        .where(
          and(
            eq(mealLogs.userId, userRow.id),
            gte(mealLogs.mealDate, fromParam),
            lte(mealLogs.mealDate, toParam),
          ),
        ),
      db
        .select()
        .from(dailyCheckins)
        .where(
          and(
            eq(dailyCheckins.userId, userRow.id),
            gte(dailyCheckins.checkinDate, fromParam),
            lte(dailyCheckins.checkinDate, toParam),
          ),
        ),
      db
        .select()
        .from(dailyStreakRecords)
        .where(
          and(
            eq(dailyStreakRecords.userId, userRow.id),
            gte(dailyStreakRecords.activityDate, fromParam),
            lte(dailyStreakRecords.activityDate, toParam),
          ),
        ),
    ]);

    const map = new Map<string, HistoryCalendarDay>();
    const ensure = (date: string): HistoryCalendarDay => {
      let row = map.get(date);
      if (!row) {
        row = {
          date,
          mealCount: 0,
          kcal: 0,
          proteinG: 0,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          avgPlateScore: null,
          weightKg: null,
          waterMl: 0,
          status: 'none',
        };
        map.set(date, row);
      }
      return row;
    };

    const scoreAcc = new Map<string, { sum: number; count: number }>();
    for (const m of meals) {
      const day = ensure(m.mealDate);
      day.mealCount += 1;
      day.kcal += Number(m.totalKcal ?? 0);
      day.proteinG = Math.round((day.proteinG + Number(m.totalProteinG ?? 0)) * 10) / 10;
      day.carbsG = Math.round((day.carbsG + Number(m.totalCarbsG ?? 0)) * 10) / 10;
      day.fatG = Math.round((day.fatG + Number(m.totalFatG ?? 0)) * 10) / 10;
      day.fiberG = Math.round((day.fiberG + Number(m.totalFiberG ?? 0)) * 10) / 10;
      const sc = scoreAcc.get(m.mealDate) ?? { sum: 0, count: 0 };
      sc.sum += Number(m.plateScore ?? 0);
      sc.count += 1;
      scoreAcc.set(m.mealDate, sc);
    }
    for (const [date, sc] of scoreAcc.entries()) {
      ensure(date).avgPlateScore = Math.round(sc.sum / sc.count);
    }
    for (const c of checkins) {
      const day = ensure(c.checkinDate);
      day.weightKg = c.weightKg != null ? Number(c.weightKg) : null;
      day.waterMl = Number(c.waterMl ?? 0);
    }
    for (const s of streaks) {
      ensure(s.activityDate).status = s.completionStatus as HistoryCalendarDay['status'];
    }

    const days = Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
    res.json({ days });
  } catch (err) {
    console.error('GET /api/personal/history/calendar failed:', err);
    res.status(500).json({ error: 'Failed to load history calendar.' });
  }
});

// ---------------- INSIGHTS & OVERAGE RECOVERY ----------------
personalRouter.get('/insights', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const targetDate = typeof req.query['date'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query['date'])
      ? req.query['date']
      : resolveRequestToday(req);
    const from30 = offsetIsoDate(targetDate, -30);
    const from7 = offsetIsoDate(targetDate, -6);

    const [meals30, checkinRows, prefsRow, myProducts] = await Promise.all([
      db
        .select()
        .from(mealLogs)
        .where(
          and(
            eq(mealLogs.userId, userRow.id),
            gte(mealLogs.mealDate, from30),
            lte(mealLogs.mealDate, targetDate),
          ),
        )
        .orderBy(desc(mealLogs.mealDate)),
      db
        .select()
        .from(dailyCheckins)
        .where(and(eq(dailyCheckins.userId, userRow.id), eq(dailyCheckins.checkinDate, targetDate)))
        .limit(1),
      db
        .select()
        .from(userPreferences)
        .where(eq(userPreferences.userId, userRow.id))
        .limit(1),
      db
        .select()
        .from(userProducts)
        .where(and(eq(userProducts.userId, userRow.id), eq(userProducts.isActive, true))),
    ]);

    const mealIds = meals30.map((m) => m.id);
    const items = mealIds.length
      ? await db
          .select()
          .from(mealLogItems)
          .where(and(eq(mealLogItems.userId, userRow.id), inArray(mealLogItems.mealLogId, mealIds)))
      : [];
    const itemsByMeal = new Map<number, typeof items>();
    for (const it of items) {
      const list = itemsByMeal.get(it.mealLogId) ?? [];
      list.push(it);
      itemsByMeal.set(it.mealLogId, list);
    }

    const hydratedMeals = meals30.map((m) => ({
      ...m,
      items: itemsByMeal.get(m.id) ?? [],
    })) as unknown as MealLogRecord[];

    const dayMeals = hydratedMeals.filter((m) => m.mealDate === targetDate);
    const weekMeals = hydratedMeals.filter((m) => m.mealDate >= from7 && m.mealDate <= targetDate);
    const isTrainingDay = checkinRows[0]?.isTrainingDay ?? true;
    const dailyTargetKcal = isTrainingDay ? userRow.kcalTarget : userRow.restDayKcalTarget;

    const overage = analyzeCalorieOverage({
      dayMeals,
      weekMeals,
      dailyTargetKcal,
      proteinTargetG: userRow.proteinGTarget,
      targetDate,
    });

    const recSettings = (prefsRow[0]?.recommendationSettingsJson ?? {}) as RecommendationSettings;
    const insights = buildPersonalInsights({
      meals: hydratedMeals,
      userProducts: myProducts as unknown as UserProductRecord[],
      proteinTargetG: userRow.proteinGTarget,
      fiberTargetG: userRow.fiberGTarget,
      settings: recSettings,
    });

    res.json({ overage, insights });
  } catch (err) {
    console.error('GET /api/personal/insights failed:', err);
    res.status(500).json({ error: 'Failed to load personalized insights.' });
  }
});

// ---------------- HISTORICAL CSV IMPORT ----------------
personalRouter.post('/import/meals', requireAuth, async (req: AuthRequest, res) => {
  if (!importLimiter.allow(req.user!.uid)) {
    res.status(429).json({ error: 'Too many imports. Please wait a minute.' });
    return;
  }
  try {
    const parsed = csvImportMealsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid CSV meal import payload', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const { rows, skipDuplicates } = parsed.data;
    const batchDates = Array.from(new Set(rows.map((r) => r.date)));

    const existingMeals = batchDates.length
      ? await db
          .select({
            mealDate: mealLogs.mealDate,
            mealType: mealLogs.mealType,
            mealTitle: mealLogs.mealTitle,
            totalKcal: mealLogs.totalKcal,
          })
          .from(mealLogs)
          .where(and(eq(mealLogs.userId, userRow.id), inArray(mealLogs.mealDate, batchDates)))
      : [];

    const existingKeys = new Set(
      existingMeals.map(
        (m) => `${m.mealDate}|${m.mealType}|${m.mealTitle.toLowerCase()}|${Math.round(Number(m.totalKcal))}`,
      ),
    );

    const goalContext: UserGoalContext = {
      goalType: userRow.goalType as GoalType,
      kcalTarget: userRow.kcalTarget,
      proteinGTarget: userRow.proteinGTarget,
      carbsGTarget: userRow.carbsGTarget,
      fatGTarget: userRow.fatGTarget,
      fiberGTarget: userRow.fiberGTarget,
      lowCarbCeilingG: userRow.lowCarbCeilingG,
      isTrainingDay: true,
    };

    let imported = 0;
    let skipped = 0;

    await db.transaction(async (tx) => {
      for (const r of rows) {
        const key = `${r.date}|${r.mealType}|${r.mealTitle.toLowerCase()}|${Math.round(r.kcal)}`;
        if (skipDuplicates && existingKeys.has(key)) {
          skipped++;
          continue;
        }
        const item: EditableFoodItem = {
          id: `csv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: r.mealTitle,
          householdUnit: 'g',
          householdQty: 1,
          estimatedGrams: 100,
          kcal: r.kcal,
          proteinG: r.proteinG,
          carbsG: r.carbsG,
          fiberG: r.fiberG,
          sugarG: r.sugarG,
          fatG: r.fatG,
          satFatG: r.satFatG,
          sodiumMg: r.sodiumMg,
          potassiumMg: 0,
          calciumMg: 0,
          ironMg: 0,
          vitaminCMg: 0,
          isWholeFood: true,
          confidence: 'medium',
          source: 'manual',
        };
        const scoreRes = calculatePlateScore([item], goalContext, {
          isRestaurantCooked: r.isRestaurantCooked,
          oilGheeTbsp: r.oilGheeTbsp,
        });
        const [inserted] = await tx
          .insert(mealLogs)
          .values({
            userId: userRow.id,
            mealTitle: r.mealTitle,
            mealType: r.mealType,
            mealDate: r.date,
            loggedAt: new Date(`${r.date}T12:00:00Z`),
            isRestaurantCooked: r.isRestaurantCooked,
            oilGheeAdjustmentTbsp: r.oilGheeTbsp,
            totalKcal: Math.round(r.kcal),
            totalProteinG: r.proteinG,
            totalCarbsG: r.carbsG,
            totalFiberG: r.fiberG,
            totalNetCarbsG: Math.max(0, r.carbsG - r.fiberG),
            totalSugarG: r.sugarG,
            totalFatG: r.fatG,
            totalSatFatG: r.satFatG,
            totalSodiumMg: r.sodiumMg,
            plateScore: scoreRes.score,
            plateGrade: scoreRes.grade,
            scoreBreakdownJson: scoreRes.breakdown as unknown as Record<string, unknown>,
            notes: 'Imported from CSV',
          })
          .returning();

        await tx.insert(mealLogItems).values({
          mealLogId: inserted.id,
          userId: userRow.id,
          foodName: r.mealTitle,
          householdUnit: 'g',
          householdQty: 1,
          estimatedGrams: 100,
          kcal: r.kcal,
          proteinG: r.proteinG,
          carbsG: r.carbsG,
          fiberG: r.fiberG,
          sugarG: r.sugarG,
          fatG: r.fatG,
          satFatG: r.satFatG,
          sodiumMg: r.sodiumMg,
          confidence: 'medium',
          isWholeFood: true,
          source: 'manual',
          ingredientType: 'manual',
          sourceNutritionSnapshotJson: { importedFrom: 'csv', kcal: r.kcal, proteinG: r.proteinG },
        });
        existingKeys.add(key);
        imported++;
      }
    });

    await recalculateStreaksForUser(userRow.id, resolveRequestToday(req), batchDates);
    res.json({ imported, skipped });
  } catch (err) {
    console.error('POST /api/personal/import/meals failed:', err);
    res.status(500).json({ error: 'Failed to import CSV meal logs.' });
  }
});

personalRouter.post('/import/weights', requireAuth, async (req: AuthRequest, res) => {
  if (!importLimiter.allow(req.user!.uid)) {
    res.status(429).json({ error: 'Too many imports. Please wait a minute.' });
    return;
  }
  try {
    const parsed = csvImportWeightsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid CSV weight import payload', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const { rows, skipDuplicates } = parsed.data;

    const existing = await db
      .select({ checkinDate: dailyCheckins.checkinDate, weightKg: dailyCheckins.weightKg })
      .from(dailyCheckins)
      .where(eq(dailyCheckins.userId, userRow.id));
    const hasWeightDates = new Set(existing.filter((e) => e.weightKg != null).map((e) => e.checkinDate));

    let imported = 0;
    let skipped = 0;
    for (const r of rows) {
      if (skipDuplicates && hasWeightDates.has(r.date)) {
        skipped++;
        continue;
      }
      await db
        .insert(dailyCheckins)
        .values({
          userId: userRow.id,
          checkinDate: r.date,
          weightKg: r.weightKg,
          steps: r.steps ?? null,
          notes: r.notes ?? 'Imported from CSV',
          waterMl: 0,
          isTrainingDay: true,
          supplementsTakenJson: [],
        })
        .onConflictDoUpdate({
          target: [dailyCheckins.userId, dailyCheckins.checkinDate],
          set: {
            weightKg: r.weightKg,
            ...(r.steps != null ? { steps: r.steps } : {}),
          },
        });
      hasWeightDates.add(r.date);
      imported++;
    }

    res.json({ imported, skipped });
  } catch (err) {
    console.error('POST /api/personal/import/weights failed:', err);
    res.status(500).json({ error: 'Failed to import CSV weights.' });
  }
});
