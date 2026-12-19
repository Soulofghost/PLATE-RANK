import express from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  dailyCheckins,
  dailyStreakRecords,
  mealLogItems,
  mealLogs,
  mealTemplates,
  nutritionStreakSummaries,
  productScans,
  savedRecipes,
  userFavoriteProducts,
  userPreferences,
  userProducts,
  users,
} from '../db/schema.ts';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import { createRateLimiter } from '../lib/rateLimit.ts';
import { getOrCreateUser } from '../lib/serverUtils.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export const accountRouter = express.Router();

const exportLimiter = createRateLimiter({ maxRequests: 6, windowMs: 60_000 });

accountRouter.get('/export', requireAuth, async (req: AuthRequest, res) => {
  if (!exportLimiter.allow(req.user!.uid)) {
    res.status(429).json({ error: 'Please wait a minute before exporting again.' });
    return;
  }
  try {
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const [
      meals,
      items,
      checkins,
      products,
      templates,
      recipes,
      preferences,
      streaks,
      summaries,
    ] = await Promise.all([
      db.select().from(mealLogs).where(eq(mealLogs.userId, userRow.id)),
      db.select().from(mealLogItems).where(eq(mealLogItems.userId, userRow.id)),
      db.select().from(dailyCheckins).where(eq(dailyCheckins.userId, userRow.id)),
      db.select().from(userProducts).where(eq(userProducts.userId, userRow.id)),
      db.select().from(mealTemplates).where(eq(mealTemplates.userId, userRow.id)),
      db.select().from(savedRecipes).where(eq(savedRecipes.userId, userRow.id)),
      db.select().from(userPreferences).where(eq(userPreferences.userId, userRow.id)),
      db.select().from(dailyStreakRecords).where(eq(dailyStreakRecords.userId, userRow.id)),
      db.select().from(nutritionStreakSummaries).where(eq(nutritionStreakSummaries.userId, userRow.id)),
    ]);

    res.json({
      exportedAt: new Date().toISOString(),
      app: 'PlateRank',
      profile: userRow,
      preferences: preferences[0] ?? null,
      mealLogs: meals,
      mealLogItems: items,
      dailyCheckins: checkins,
      myProducts: products,
      mealTemplates: templates,
      savedRecipes: recipes,
      dailyStreakRecords: streaks,
      streakSummaries: summaries,
    });
  } catch (err) {
    console.error('GET /api/account/export failed:', err);
    res.status(500).json({ error: 'Failed to export account data.' });
  }
});

accountRouter.delete('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    await db.transaction(async (tx) => {
      await tx.delete(mealLogItems).where(eq(mealLogItems.userId, userRow.id));
      await tx.delete(mealLogs).where(eq(mealLogs.userId, userRow.id));
      await tx.delete(dailyCheckins).where(eq(dailyCheckins.userId, userRow.id));
      await tx.delete(dailyStreakRecords).where(eq(dailyStreakRecords.userId, userRow.id));
      await tx.delete(nutritionStreakSummaries).where(eq(nutritionStreakSummaries.userId, userRow.id));
      await tx.delete(mealTemplates).where(eq(mealTemplates.userId, userRow.id));
      await tx.delete(savedRecipes).where(eq(savedRecipes.userId, userRow.id));
      await tx.delete(userProducts).where(eq(userProducts.userId, userRow.id));
      await tx.delete(userFavoriteProducts).where(eq(userFavoriteProducts.userId, userRow.id));
      await tx.delete(productScans).where(eq(productScans.userId, userRow.id));
      await tx.delete(userPreferences).where(eq(userPreferences.userId, userRow.id));
      await tx.delete(users).where(eq(users.id, userRow.id));
    });

    // Best-effort removal of the Firebase Auth login record so account deletion is complete
    let authDeleted = false;
    try {
      await adminAuth.deleteUser(req.user!.uid);
      authDeleted = true;
    } catch (authErr) {
      const code = (authErr as { code?: string })?.code ?? '';
      if (code === 'auth/user-not-found') {
        authDeleted = true;
      } else {
        console.warn('DELETE /api/account: could not delete Firebase Auth user:', code || authErr);
      }
    }

    res.json({ ok: true, authDeleted });
  } catch (err) {
    console.error('DELETE /api/account failed:', err);
    res.status(500).json({ error: 'Failed to delete account data.' });
  }
});
