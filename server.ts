import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import { GoogleGenAI } from '@google/genai';
import { and, asc, desc, eq, gte, ilike, inArray, isNull, lte, or, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import { closePool, db, getActiveDbMode } from './src/db/index.ts';
import {
  dailyCheckins,
  foodsCache,
  mealLogItems,
  mealLogs,
  savedRecipes,
  users,
} from './src/db/schema.ts';
import { STARTER_FOODS } from './src/db/starterFoods.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { calculateMacroKcal, calculatePlateScore } from './src/lib/nutrition.ts';
import {
  aiPlateResponseSchema,
  analyzePlateRequestSchema,
  createMealRequestSchema,
  goalTypeSchema,
  updateMealRequestSchema,
} from './src/lib/schemas.ts';
import type { EditableFoodItem, GoalType, UserGoalContext } from './src/types/index.ts';
import { productsRouter } from './src/routes/products.ts';
import { personalRouter, recalculateStreaksForUser } from './src/routes/personal.ts';
import { aiRouter } from './src/routes/ai.ts';
import { accountRouter } from './src/routes/account.ts';
import { createRateLimiter } from './src/lib/rateLimit.ts';
import { GEMINI_MODEL, getOrCreateUser, resolveRequestToday } from './src/lib/serverUtils.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
const PORT = Number(process.env['PORT'] ?? 3000);
const isProd = process.env['NODE_ENV'] === 'production';

// Support compressed meal photos up to ~6MB JSON body
app.use(express.json({ limit: '8mb' }));

// Lightweight security headers (avoid X-Frame-Options so iframe preview works)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');
  next();
});

// Explicit CORS allowlist for native Capacitor WebView origins and configured web origins
const ALLOWED_CORS_ORIGINS = new Set<string>([
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'https://platerank-442993684029.asia-southeast1.run.app',
]);
for (const candidate of [
  process.env['APP_URL'],
  ...(process.env['ALLOWED_ORIGINS'] ?? '').split(','),
]) {
  const trimmed = candidate?.trim();
  if (!trimmed) continue;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'capacitor:') {
      ALLOWED_CORS_ORIGINS.add(parsed.origin);
    }
  } catch {
    // Ignore malformed origin entries
  }
}

// Lightweight zero-dependency async gzip compression for API JSON responses >= 1 KB
app.use((req, res, next) => {
  if (req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const acceptEncoding = String(req.headers['accept-encoding'] ?? '');
  if (!acceptEncoding.includes('gzip')) {
    next();
    return;
  }
  const origJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    let serialized: string;
    try {
      serialized = JSON.stringify(body);
    } catch {
      return origJson(body);
    }
    if (!serialized || serialized.length < 1024 || res.headersSent || res.getHeader('Content-Encoding')) {
      return origJson(body);
    }
    const buf = Buffer.from(serialized, 'utf8');
    zlib.gzip(buf, { level: 6 }, (err, compressed) => {
      if (res.headersSent) return;
      if (err || compressed.length >= buf.length) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Content-Length', String(buf.length));
        res.end(buf);
        return;
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Encoding', 'gzip');
      res.append('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', String(compressed.length));
      res.end(compressed);
    });
    return res;
  }) as typeof res.json;
  next();
});

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_CORS_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.append('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, x-user-timezone');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') {
    res.status(origin && ALLOWED_CORS_ORIGINS.has(origin) ? 204 : 403).end();
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Coalesced DB health probe (single-flight + 2s TTL) so concurrent uptime checks cannot stampede the DB pool
let healthInFlight: Promise<boolean> | null = null;
let healthCache: { ok: boolean; expiresAt: number } | null = null;

async function checkDatabaseHealth(): Promise<boolean> {
  const now = Date.now();
  if (healthCache && healthCache.expiresAt > now) {
    return healthCache.ok;
  }
  if (!healthInFlight) {
    healthInFlight = db
      .execute(sql`SELECT 1`)
      .then(() => {
        healthCache = { ok: true, expiresAt: Date.now() + 2_000 };
        return true;
      })
      .catch((err) => {
        console.error('GET /api/health check failed:', err instanceof Error ? err.message : err);
        healthCache = { ok: false, expiresAt: Date.now() + 2_000 };
        return false;
      })
      .finally(() => {
        healthInFlight = null;
      });
  }
  return healthInFlight;
}

// Lightweight unauthenticated health probe for load balancers & uptime checks
app.get('/api/health', async (_req, res) => {
  const ok = await checkDatabaseHealth();
  res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'unavailable' });
});

// Modular API routers
app.use('/api/products', productsRouter);
app.use('/api/personal', personalRouter);
app.use('/api/ai', aiRouter);
app.use('/api/account', accountRouter);

// Shared Gemini client with required User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env['GEMINI_API_KEY'],
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const aiVisionLimiter = createRateLimiter({ maxRequests: 12, windowMs: 60_000 });
const allowAiRequest = (uid: string) => aiVisionLimiter.allow(uid);

// Strict JSON Schema for Gemini Interactions API response_format
const plateResponseJsonSchema = {
  type: 'object',
  properties: {
    mealTitle: { type: 'string', description: 'Short descriptive title of the meal' },
    detectedCuisine: { type: 'string', description: 'Detected cuisine such as Kerala, South Indian, North Indian, or International' },
    likelyHiddenOilOrSugar: { type: 'boolean' },
    hiddenFatNote: { type: 'string', description: 'Brief note on suspected hidden oil, ghee, coconut milk, or sugar' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          localName: { type: 'string' },
          householdUnit: {
            type: 'string',
            enum: ['katori', 'cup', 'piece', 'bowl', 'tbsp', 'tsp', 'scoop', 'g', 'ml'],
          },
          householdQty: { type: 'number' },
          estimatedGrams: { type: 'number' },
          kcal: { type: 'number' },
          proteinG: { type: 'number' },
          carbsG: { type: 'number' },
          fiberG: { type: 'number' },
          sugarG: { type: 'number' },
          fatG: { type: 'number' },
          satFatG: { type: 'number' },
          sodiumMg: { type: 'number' },
          potassiumMg: { type: 'number' },
          calciumMg: { type: 'number' },
          ironMg: { type: 'number' },
          vitaminCMg: { type: 'number' },
          isWholeFood: { type: 'boolean' },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          notes: { type: 'string' },
        },
        required: [
          'name',
          'localName',
          'householdUnit',
          'householdQty',
          'estimatedGrams',
          'kcal',
          'proteinG',
          'carbsG',
          'fiberG',
          'sugarG',
          'fatG',
          'satFatG',
          'sodiumMg',
          'potassiumMg',
          'calciumMg',
          'ironMg',
          'vitaminCMg',
          'isWholeFood',
          'confidence',
          'notes',
        ],
      },
    },
    swaps: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          replace: { type: 'string' },
          with: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['replace', 'with', 'reason'],
      },
    },
  },
  required: ['mealTitle', 'detectedCuisine', 'likelyHiddenOilOrSugar', 'hiddenFatNote', 'items', 'swaps'],
};

// ---------------- PROFILE ----------------
app.get('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const profile = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    res.json({ profile });
  } catch (err) {
    console.error('GET /api/profile failed:', err);
    res.status(500).json({ error: 'Failed to load profile. Please try again.' });
  }
});

const profilePatchSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  goalType: goalTypeSchema.optional(),
  lowCarbCeilingG: z.number().int().min(0).max(250).nullable().optional(),
  heightCm: z.number().min(100).max(250).nullable().optional(),
  age: z.number().int().min(13).max(110).nullable().optional(),
  sex: z.enum(['male', 'female']).nullable().optional(),
  activityLevel: z.number().min(1.2).max(1.9).optional(),
  kcalTarget: z.number().int().min(800).max(8000).optional(),
  proteinGTarget: z.number().int().min(20).max(500).optional(),
  carbsGTarget: z.number().int().min(0).max(1000).optional(),
  fatGTarget: z.number().int().min(15).max(300).optional(),
  fiberGTarget: z.number().int().min(5).max(120).optional(),
  restDayKcalTarget: z.number().int().min(800).max(8000).optional(),
  restDayCarbsGTarget: z.number().int().min(0).max(1000).optional(),
  waterMlTarget: z.number().int().min(500).max(10000).optional(),
  supplementChecklist: z.array(z.string().trim().min(1).max(40)).max(16).optional(),
  allergiesJson: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  onboardingCompleted: z.boolean().optional(),
});

app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = profilePatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile update', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const [updated] = await db
      .update(users)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(users.id, userRow.id))
      .returning();
    res.json({ profile: updated });
  } catch (err) {
    console.error('PATCH /api/profile failed:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ---------------- AI MEAL ANALYSIS (Interactions API) ----------------
app.post('/api/analyze-plate', requireAuth, async (req: AuthRequest, res) => {
  if (!allowAiRequest(req.user!.uid)) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute before scanning again.' });
    return;
  }

  const parsed = analyzePlateRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid scan request', details: parsed.error.flatten() });
    return;
  }

  if (!process.env['GEMINI_API_KEY']) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Check Settings > Secrets in AI Studio.',
    });
    return;
  }

  const { imageBase64, mimeType, userGoalContext, mealType, hintText } = parsed.data;
  const rawBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
  const byteEstimate = Math.ceil((rawBase64.length * 3) / 4);
  if (byteEstimate > 4 * 1024 * 1024) {
    res.status(413).json({ error: 'Image exceeds the 4 MB maximum size limit.' });
    return;
  }

  const systemInstruction = `You are a specialist sports nutritionist with deep expertise in Indian, South Indian, Kerala, and international gym meals.
Analyze the meal photo carefully:
1. Identify EVERY distinct visible food item.
2. Recognize regional Indian/Kerala dishes accurately (dosa, puttu, appam, idli, Kerala parotta, matta rice, boiled rice, sambar, kadala curry, Kerala fish curry, chicken roast, egg curry, thoran, avial, gravies, paneer bhurji, oats, whey, etc.).
3. Estimate realistic COOKED edible weights in grams and familiar household units (katori, cup, piece, bowl, tbsp, tsp, scoop).
4. Flag likely hidden cooking oil, coconut oil, ghee, coconut milk, or added sugar inside gravies, roasts, or restaurant food.
5. Estimate complete macros and key micronutrients (potassiumMg, calciumMg, ironMg, vitaminCMg). Ensure calories match macros.
6. Do NOT generate a Plate Score — application code computes the Plate Score deterministically.
7. Suggest 1-2 practical goal-aligned swaps suitable for the user's cuisine and fitness goal.
8. Set honest confidence levels (high, medium, low).`;

  const userPrompt = [
    `Meal type: ${mealType}`,
    `User goal context: ${JSON.stringify(userGoalContext)}`,
    hintText ? `User hint: ${hintText}` : '',
    'Return strictly valid JSON matching the schema.',
  ]
    .filter(Boolean)
    .join('\n');

  let validated: z.infer<typeof aiPlateResponseSchema> | null = null;
  let lastError = '';

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const promptWithRetry =
        attempt === 1
          ? `${userPrompt}\n\nPrevious JSON failed validation (${lastError}). Re-emit strictly valid JSON matching the schema.`
          : userPrompt;

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: systemInstruction,
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: rawBase64,
          },
          {
            type: 'text',
            text: promptWithRetry,
          },
        ],
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: plateResponseJsonSchema,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim() ?? '';
      if (!rawText) {
        lastError = 'Model returned an empty response.';
        continue;
      }

      const rawJson = JSON.parse(rawText);
      const check = aiPlateResponseSchema.safeParse(rawJson);
      if (check.success) {
        validated = check.data;
        break;
      }
      lastError = check.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Vision analysis failed';
      console.error(`analyze-plate attempt ${attempt + 1} error:`, err);
    }
  }

  if (!validated) {
    if (lastError) {
      console.error('POST /api/analyze-plate exhausted retries:', lastError);
    }
    res.status(502).json({
      error: 'Could not analyze the meal image. Please try another photo or add items manually.',
    });
    return;
  }

  // Server-side macro energy normalization
  const normalizedItems = validated.items.map((item) => ({
    ...item,
    kcal: calculateMacroKcal(item.proteinG, item.carbsG, item.fatG, item.fiberG),
  }));

  res.json({
    ...validated,
    items: normalizedItems,
    modelUsed: GEMINI_MODEL,
  });
});

// ---------------- MEAL LOGS ----------------
app.get('/api/meals', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const dateParam = typeof req.query['date'] === 'string' ? req.query['date'] : null;
    const fromParam = typeof req.query['from'] === 'string' ? req.query['from'] : null;
    const toParam = typeof req.query['to'] === 'string' ? req.query['to'] : null;
    const exportAll = req.query['export'] === 'true';

    let rows;
    if (exportAll) {
      rows = await db
        .select()
        .from(mealLogs)
        .where(eq(mealLogs.userId, userRow.id))
        .orderBy(desc(mealLogs.mealDate), desc(mealLogs.loggedAt))
        .limit(2000);
      res.json({ meals: rows });
      return;
    }

    if (dateParam) {
      rows = await db
        .select()
        .from(mealLogs)
        .where(and(eq(mealLogs.userId, userRow.id), eq(mealLogs.mealDate, dateParam)))
        .orderBy(asc(mealLogs.loggedAt));
    } else if (fromParam && toParam) {
      rows = await db
        .select()
        .from(mealLogs)
        .where(
          and(
            eq(mealLogs.userId, userRow.id),
            gte(mealLogs.mealDate, fromParam),
            lte(mealLogs.mealDate, toParam),
          ),
        )
        .orderBy(desc(mealLogs.mealDate), desc(mealLogs.loggedAt))
        .limit(500);
    } else {
      rows = await db
        .select()
        .from(mealLogs)
        .where(eq(mealLogs.userId, userRow.id))
        .orderBy(desc(mealLogs.loggedAt))
        .limit(100);
    }

    const mealIds = rows.map((m) => m.id);
    const itemsRows =
      mealIds.length > 0
        ? await db
            .select()
            .from(mealLogItems)
            .where(and(eq(mealLogItems.userId, userRow.id), inArray(mealLogItems.mealLogId, mealIds)))
        : [];
    const itemsByMeal = new Map<number, typeof itemsRows>();
    for (const it of itemsRows) {
      const list = itemsByMeal.get(it.mealLogId) ?? [];
      list.push(it);
      itemsByMeal.set(it.mealLogId, list);
    }

    const meals = rows.map((m) => ({
      ...m,
      items: itemsByMeal.get(m.id) ?? [],
    }));
    res.json({ meals });
  } catch (err) {
    console.error('GET /api/meals failed:', err);
    res.status(500).json({ error: 'Failed to load meal logs' });
  }
});

app.post('/api/meals', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = createMealRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid meal payload', details: parsed.error.flatten() });
      return;
    }

    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const data = parsed.data;

    // Fetch day's training/rest state for accurate server-side Plate Score
    const checkinRows = await db
      .select()
      .from(dailyCheckins)
      .where(and(eq(dailyCheckins.userId, userRow.id), eq(dailyCheckins.checkinDate, data.mealDate)))
      .limit(1);
    const isTrainingDay = checkinRows[0]?.isTrainingDay ?? true;

    const goalContext: UserGoalContext = {
      goalType: userRow.goalType as GoalType,
      kcalTarget: isTrainingDay ? userRow.kcalTarget : userRow.restDayKcalTarget,
      proteinGTarget: userRow.proteinGTarget,
      carbsGTarget: isTrainingDay ? userRow.carbsGTarget : userRow.restDayCarbsGTarget,
      fatGTarget: userRow.fatGTarget,
      fiberGTarget: userRow.fiberGTarget,
      lowCarbCeilingG: userRow.lowCarbCeilingG,
      isTrainingDay,
    };

    const editableItems: EditableFoodItem[] = data.items.map((it, idx) => ({
      id: it.id || `item-${idx}`,
      name: it.name,
      localName: it.localName,
      householdUnit: it.householdUnit,
      householdQty: it.householdQty,
      estimatedGrams: it.estimatedGrams,
      kcal: calculateMacroKcal(it.proteinG, it.carbsG, it.fatG, it.fiberG),
      proteinG: it.proteinG,
      carbsG: it.carbsG,
      fiberG: it.fiberG,
      sugarG: it.sugarG,
      fatG: it.fatG,
      satFatG: it.satFatG,
      sodiumMg: it.sodiumMg,
      potassiumMg: it.potassiumMg,
      calciumMg: it.calciumMg,
      ironMg: it.ironMg,
      vitaminCMg: it.vitaminCMg,
      isWholeFood: it.isWholeFood,
      confidence: it.confidence,
      notes: it.notes,
      source: (it.source as EditableFoodItem['source']) || 'manual',
    }));

    // Server-authoritative deterministic Plate Score computation
    const scoreRes = calculatePlateScore(editableItems, goalContext, {
      isRestaurantCooked: data.isRestaurantCooked,
      oilGheeTbsp: data.oilGheeTbsp,
    });

    const [insertedMeal] = await db
      .insert(mealLogs)
      .values({
        userId: userRow.id,
        mealTitle: data.mealTitle,
        mealType: data.mealType,
        mealDate: data.mealDate,
        imageDataUrl: data.imageDataUrl ?? null,
        isRestaurantCooked: data.isRestaurantCooked,
        oilGheeAdjustmentTbsp: data.oilGheeTbsp,
        totalKcal: scoreRes.totals.kcal,
        totalProteinG: scoreRes.totals.proteinG,
        totalCarbsG: scoreRes.totals.carbsG,
        totalFiberG: scoreRes.totals.fiberG,
        totalNetCarbsG: scoreRes.totals.netCarbsG,
        totalSugarG: scoreRes.totals.sugarG,
        totalFatG: scoreRes.totals.fatG,
        totalSatFatG: scoreRes.totals.satFatG,
        totalSodiumMg: scoreRes.totals.sodiumMg,
        totalPotassiumMg: scoreRes.totals.potassiumMg,
        totalCalciumMg: scoreRes.totals.calciumMg,
        totalIronMg: scoreRes.totals.ironMg,
        totalVitaminCMg: scoreRes.totals.vitaminCMg,
        plateScore: scoreRes.score,
        plateGrade: scoreRes.grade,
        scoreBreakdownJson: scoreRes.breakdown as unknown as Record<string, unknown>,
        aiSwapsJson: data.aiSwaps,
        modelUsed: data.modelUsed ?? null,
        notes: data.notes ?? null,
      })
      .returning();

    const itemValues = editableItems.map((item, idx) => {
      const raw = data.items[idx];
      return {
        mealLogId: insertedMeal.id,
        userId: userRow.id,
        foodName: item.name,
        localName: item.localName || null,
        householdUnit: item.householdUnit,
        householdQty: item.householdQty,
        estimatedGrams: item.estimatedGrams,
        kcal: item.kcal,
        proteinG: item.proteinG,
        carbsG: item.carbsG,
        fiberG: item.fiberG,
        sugarG: item.sugarG,
        fatG: item.fatG,
        satFatG: item.satFatG,
        sodiumMg: item.sodiumMg,
        microsJson: {
          potassium_mg: item.potassiumMg,
          calcium_mg: item.calciumMg,
          iron_mg: item.ironMg,
          vitamin_c_mg: item.vitaminCMg,
        },
        confidence: item.confidence,
        isWholeFood: item.isWholeFood,
        source: item.source,
        productId: raw?.productId ?? null,
        foodCacheId: raw?.foodCacheId ?? null,
        ingredientType: raw?.ingredientType ?? item.source,
        preparationMethod: raw?.preparationMethod ?? null,
        actualQuantity: raw?.actualQuantity ?? item.householdQty,
        actualUnit: raw?.actualUnit ?? item.householdUnit,
        sourceNutritionSnapshotJson: raw?.sourceNutritionSnapshotJson ?? {
          kcal: item.kcal,
          proteinG: item.proteinG,
          carbsG: item.carbsG,
          fiberG: item.fiberG,
          fatG: item.fatG,
          snapshotAt: new Date().toISOString(),
        },
      };
    });

    const insertedItems = await db.insert(mealLogItems).values(itemValues).returning();
    const streaks = await recalculateStreaksForUser(userRow.id, resolveRequestToday(req), [insertedMeal.mealDate]).catch(() => null);

    res.status(201).json({ meal: { ...insertedMeal, items: insertedItems }, streaks });
  } catch (err) {
    console.error('POST /api/meals failed:', err);
    res.status(500).json({ error: 'Failed to save meal log' });
  }
});

app.patch('/api/meals/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid meal id' });
      return;
    }
    const parsed = updateMealRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid meal update', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const existingRows = await db
      .select()
      .from(mealLogs)
      .where(and(eq(mealLogs.id, id), eq(mealLogs.userId, userRow.id)))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) {
      res.status(404).json({ error: 'Meal not found' });
      return;
    }

    const d = parsed.data;
    const isRestaurantCooked = d.isRestaurantCooked ?? existing.isRestaurantCooked;
    const oilGheeTbsp = d.oilGheeTbsp ?? Number(existing.oilGheeAdjustmentTbsp ?? 0);
    const mealTitle = d.mealTitle ?? existing.mealTitle;
    const mealType = d.mealType ?? existing.mealType;
    const mealDate = d.mealDate ?? existing.mealDate;
    let loggedAt = existing.loggedAt;
    if (d.loggedAt) {
      const parsedDt = new Date(d.loggedAt);
      if (Number.isNaN(parsedDt.getTime())) {
        res.status(400).json({ error: 'Invalid loggedAt timestamp.' });
        return;
      }
      loggedAt = parsedDt;
    }
    const imageDataUrl = d.imageDataUrl !== undefined ? d.imageDataUrl : existing.imageDataUrl;
    const notes = d.notes !== undefined ? d.notes : existing.notes;

    const existingItems = await db
      .select()
      .from(mealLogItems)
      .where(and(eq(mealLogItems.mealLogId, id), eq(mealLogItems.userId, userRow.id)));

    const editableItems: EditableFoodItem[] = d.items
      ? d.items.map((it, idx) => ({
          id: it.id || `item-${idx}`,
          name: it.name,
          localName: it.localName,
          householdUnit: it.householdUnit,
          householdQty: it.householdQty,
          estimatedGrams: it.estimatedGrams,
          kcal: calculateMacroKcal(it.proteinG, it.carbsG, it.fatG, it.fiberG),
          proteinG: it.proteinG,
          carbsG: it.carbsG,
          fiberG: it.fiberG,
          sugarG: it.sugarG,
          fatG: it.fatG,
          satFatG: it.satFatG,
          sodiumMg: it.sodiumMg,
          potassiumMg: it.potassiumMg,
          calciumMg: it.calciumMg,
          ironMg: it.ironMg,
          vitaminCMg: it.vitaminCMg,
          isWholeFood: it.isWholeFood,
          confidence: it.confidence,
          notes: it.notes,
          source: (it.source as EditableFoodItem['source']) || 'manual',
        }))
      : existingItems.map((it) => {
          const micros = (it.microsJson ?? {}) as Record<string, unknown>;
          return {
            id: String(it.id),
            name: it.foodName,
            localName: it.localName,
            householdUnit: (it.householdUnit as EditableFoodItem['householdUnit']) || 'g',
            householdQty: Number(it.householdQty),
            estimatedGrams: Number(it.estimatedGrams),
            kcal: calculateMacroKcal(
              Number(it.proteinG),
              Number(it.carbsG),
              Number(it.fatG),
              Number(it.fiberG),
            ),
            proteinG: Number(it.proteinG),
            carbsG: Number(it.carbsG),
            fiberG: Number(it.fiberG),
            sugarG: Number(it.sugarG),
            fatG: Number(it.fatG),
            satFatG: Number(it.satFatG),
            sodiumMg: Number(it.sodiumMg),
            potassiumMg: Number(micros['potassium_mg'] ?? 0),
            calciumMg: Number(micros['calcium_mg'] ?? 0),
            ironMg: Number(micros['iron_mg'] ?? 0),
            vitaminCMg: Number(micros['vitamin_c_mg'] ?? 0),
            isWholeFood: Boolean(it.isWholeFood),
            confidence:
              it.confidence === 'high' || it.confidence === 'low' ? it.confidence : 'medium',
            source: (it.source as EditableFoodItem['source']) || 'manual',
          };
        });

    const checkinRows = await db
      .select()
      .from(dailyCheckins)
      .where(and(eq(dailyCheckins.userId, userRow.id), eq(dailyCheckins.checkinDate, mealDate)))
      .limit(1);
    const isTrainingDay = checkinRows[0]?.isTrainingDay ?? true;

    const goalContext: UserGoalContext = {
      goalType: userRow.goalType as GoalType,
      kcalTarget: isTrainingDay ? userRow.kcalTarget : userRow.restDayKcalTarget,
      proteinGTarget: userRow.proteinGTarget,
      carbsGTarget: isTrainingDay ? userRow.carbsGTarget : userRow.restDayCarbsGTarget,
      fatGTarget: userRow.fatGTarget,
      fiberGTarget: userRow.fiberGTarget,
      lowCarbCeilingG: userRow.lowCarbCeilingG,
      isTrainingDay,
    };

    const scoreRes = calculatePlateScore(editableItems, goalContext, {
      isRestaurantCooked,
      oilGheeTbsp,
    });

    const result = await db.transaction(async (tx) => {
      const [updatedMeal] = await tx
        .update(mealLogs)
        .set({
          mealTitle,
          mealType,
          mealDate,
          loggedAt,
          imageDataUrl,
          isRestaurantCooked,
          oilGheeAdjustmentTbsp: oilGheeTbsp,
          totalKcal: scoreRes.totals.kcal,
          totalProteinG: scoreRes.totals.proteinG,
          totalCarbsG: scoreRes.totals.carbsG,
          totalFiberG: scoreRes.totals.fiberG,
          totalNetCarbsG: scoreRes.totals.netCarbsG,
          totalSugarG: scoreRes.totals.sugarG,
          totalFatG: scoreRes.totals.fatG,
          totalSatFatG: scoreRes.totals.satFatG,
          totalSodiumMg: scoreRes.totals.sodiumMg,
          totalPotassiumMg: scoreRes.totals.potassiumMg,
          totalCalciumMg: scoreRes.totals.calciumMg,
          totalIronMg: scoreRes.totals.ironMg,
          totalVitaminCMg: scoreRes.totals.vitaminCMg,
          plateScore: scoreRes.score,
          plateGrade: scoreRes.grade,
          scoreBreakdownJson: scoreRes.breakdown as unknown as Record<string, unknown>,
          notes,
        })
        .where(and(eq(mealLogs.id, id), eq(mealLogs.userId, userRow.id)))
        .returning();

      let finalItems = existingItems;
      if (d.items) {
        await tx
          .delete(mealLogItems)
          .where(and(eq(mealLogItems.mealLogId, id), eq(mealLogItems.userId, userRow.id)));
        finalItems = await tx
          .insert(mealLogItems)
          .values(
            editableItems.map((item) => ({
              mealLogId: id,
              userId: userRow.id,
              foodName: item.name,
              localName: item.localName || null,
              householdUnit: item.householdUnit,
              householdQty: item.householdQty,
              estimatedGrams: item.estimatedGrams,
              kcal: item.kcal,
              proteinG: item.proteinG,
              carbsG: item.carbsG,
              fiberG: item.fiberG,
              sugarG: item.sugarG,
              fatG: item.fatG,
              satFatG: item.satFatG,
              sodiumMg: item.sodiumMg,
              microsJson: {
                potassium_mg: item.potassiumMg,
                calcium_mg: item.calciumMg,
                iron_mg: item.ironMg,
                vitamin_c_mg: item.vitaminCMg,
              },
              confidence: item.confidence,
              isWholeFood: item.isWholeFood,
              source: item.source,
            })),
          )
          .returning();
      }
      return { ...updatedMeal, items: finalItems };
    });

    const touchedDates = Array.from(new Set([existing.mealDate, result.mealDate]));
    const streaks = await recalculateStreaksForUser(
      userRow.id,
      resolveRequestToday(req),
      touchedDates,
    ).catch(() => null);
    res.json({ meal: result, streaks });
  } catch (err) {
    console.error('PATCH /api/meals/:id failed:', err);
    res.status(500).json({ error: 'Failed to update meal' });
  }
});

app.delete('/api/meals/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid meal id' });
      return;
    }
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const [deleted] = await db
      .delete(mealLogs)
      .where(and(eq(mealLogs.id, id), eq(mealLogs.userId, userRow.id)))
      .returning({ mealDate: mealLogs.mealDate });
    const streaks = deleted
      ? await recalculateStreaksForUser(userRow.id, resolveRequestToday(req), [deleted.mealDate]).catch(() => null)
      : null;
    res.json({ ok: true, streaks });
  } catch (err) {
    console.error('DELETE /api/meals/:id failed:', err);
    res.status(500).json({ error: 'Failed to delete meal' });
  }
});

// ---------------- DAILY CHECK-INS ----------------
app.get('/api/checkins', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const dateParam = typeof req.query['date'] === 'string' ? req.query['date'] : null;
    const fromParam = typeof req.query['from'] === 'string' ? req.query['from'] : null;

    if (dateParam) {
      const rows = await db
        .select()
        .from(dailyCheckins)
        .where(and(eq(dailyCheckins.userId, userRow.id), eq(dailyCheckins.checkinDate, dateParam)))
        .limit(1);
      res.json({ checkin: rows[0] ?? null });
      return;
    }

    const rows = fromParam
      ? await db
          .select()
          .from(dailyCheckins)
          .where(and(eq(dailyCheckins.userId, userRow.id), gte(dailyCheckins.checkinDate, fromParam)))
          .orderBy(asc(dailyCheckins.checkinDate))
      : await db
          .select()
          .from(dailyCheckins)
          .where(eq(dailyCheckins.userId, userRow.id))
          .orderBy(asc(dailyCheckins.checkinDate))
          .limit(180);

    res.json({ checkins: rows });
  } catch (err) {
    console.error('GET /api/checkins failed:', err);
    res.status(500).json({ error: 'Failed to load check-ins' });
  }
});

const checkinSchema = z.object({
  checkinDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weightKg: z.number().min(25).max(350).nullable().optional(),
  waterMl: z.number().int().min(0).max(20000).default(0),
  isTrainingDay: z.boolean().default(true),
  steps: z.number().int().min(0).max(150000).nullable().optional(),
  supplementsTakenJson: z.array(z.string().max(60)).max(20).default([]),
  notes: z.string().max(400).nullable().optional(),
});

app.put('/api/checkins', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = checkinSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid check-in data', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const d = parsed.data;
    const [saved] = await db
      .insert(dailyCheckins)
      .values({
        userId: userRow.id,
        checkinDate: d.checkinDate,
        weightKg: d.weightKg ?? null,
        waterMl: d.waterMl,
        isTrainingDay: d.isTrainingDay,
        steps: d.steps ?? null,
        supplementsTakenJson: d.supplementsTakenJson,
        notes: d.notes ?? null,
      })
      .onConflictDoUpdate({
        target: [dailyCheckins.userId, dailyCheckins.checkinDate],
        set: {
          weightKg: d.weightKg ?? null,
          waterMl: d.waterMl,
          isTrainingDay: d.isTrainingDay,
          steps: d.steps ?? null,
          supplementsTakenJson: d.supplementsTakenJson,
          notes: d.notes ?? null,
        },
      })
      .returning();
    const streaks = await recalculateStreaksForUser(userRow.id, resolveRequestToday(req), [d.checkinDate]).catch(() => null);
    res.json({ checkin: saved, streaks });
  } catch (err) {
    console.error('PUT /api/checkins failed:', err);
    res.status(500).json({ error: 'Failed to save check-in' });
  }
});

// ---------------- FOODS SEARCH, BARCODE, CUSTOM ----------------
app.get('/api/foods/search', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const rawQ = typeof req.query['q'] === 'string' ? req.query['q'].trim().slice(0, 120) : '';
    const q = rawQ;
    const likePattern = `%${rawQ.replace(/[\\%_]/g, '\\$&')}%`;
    const includeOnline = req.query['online'] === 'true';

    const localFilter = q
      ? and(
          or(isNull(foodsCache.createdByUserId), eq(foodsCache.createdByUserId, userRow.id)),
          or(
            ilike(foodsCache.name, likePattern),
            ilike(foodsCache.localName, likePattern),
            ilike(foodsCache.brand, likePattern),
          ),
        )
      : or(isNull(foodsCache.createdByUserId), eq(foodsCache.createdByUserId, userRow.id));

    const localRows = await db
      .select()
      .from(foodsCache)
      .where(localFilter)
      .orderBy(desc(foodsCache.isEstimatedBaseline), asc(foodsCache.name))
      .limit(40);

    const warnings: string[] = [];
    const results: Array<Record<string, unknown>> = [...localRows];

    if (includeOnline && q.length >= 2) {
      const fetchFoodWithRetry = async (url: string, init: RequestInit = {}): Promise<Response> => {
        let lastRes: Response | null = null;
        let lastErr: unknown = null;
        for (let attempt = 0; attempt <= 1; attempt++) {
          try {
            const r = await fetch(url, { ...init, signal: AbortSignal.timeout(7000) });
            if ((r.status === 502 || r.status === 503 || r.status === 504) && attempt < 1) {
              lastRes = r;
              await new Promise((resolve) => setTimeout(resolve, 400));
              continue;
            }
            return r;
          } catch (err) {
            lastErr = err;
            if (attempt < 1) {
              await new Promise((resolve) => setTimeout(resolve, 400));
              continue;
            }
          }
        }
        if (lastRes) return lastRes;
        throw lastErr instanceof Error ? lastErr : new Error('Upstream request failed');
      };

      const offUrl = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&cc=IN&lc=en&page_size=8`;
      const fdcKey = process.env['FDC_API_KEY'] || 'DEMO_KEY';
      const usdaUrl = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(fdcKey)}&query=${encodeURIComponent(q)}&pageSize=6&dataType=Foundation,SR%20Legacy`;

      const [offRes, usdaRes] = await Promise.allSettled([
        fetchFoodWithRetry(offUrl, { headers: { 'User-Agent': 'PlateRank/1.0 (https://platerank.app)' } }),
        fetchFoodWithRetry(usdaUrl),
      ]);

      const toInsert: Array<{
        row: ReturnType<typeof normalizeOffProduct> | ReturnType<typeof normalizeUsdaFood>;
        fallbackId: string;
      }> = [];

      if (offRes.status === 'fulfilled') {
        if (offRes.value.ok) {
          const offData = (await offRes.value.json().catch(() => ({}))) as {
            products?: Array<Record<string, unknown>>;
          };
          const products = (offData.products ?? [])
            .filter((p) => p['product_name'] && p['code'])
            .slice(0, 6)
            .map((p) => normalizeOffProduct(p, String(p['code'])));
          for (const p of products) {
            toInsert.push({ row: p, fallbackId: `off-${p.barcode}` });
          }
        } else {
          warnings.push('Open Food Facts search is temporarily busy. Please retry in a moment.');
        }
      } else {
        warnings.push('Open Food Facts could not be reached.');
      }

      if (usdaRes.status === 'fulfilled') {
        if (usdaRes.value.ok) {
          const usdaData = (await usdaRes.value.json().catch(() => ({}))) as {
            foods?: Array<Record<string, unknown>>;
          };
          for (const f of (usdaData.foods ?? []).map(normalizeUsdaFood)) {
            toInsert.push({ row: f, fallbackId: `usda-${f.externalId}` });
          }
        } else if (usdaRes.value.status === 429) {
          warnings.push('USDA FoodData Central demo rate limit reached; showing local & Open Food Facts results.');
        } else {
          warnings.push('USDA FoodData Central search is temporarily unavailable.');
        }
      } else {
        warnings.push('USDA FoodData Central could not be reached.');
      }

      const savedBatch = await Promise.allSettled(
        toInsert.map(async ({ row, fallbackId }) => {
          try {
            const [saved] = await db.insert(foodsCache).values(row).onConflictDoNothing().returning();
            return saved ?? { ...row, id: fallbackId, updatedAt: new Date().toISOString() };
          } catch {
            return { ...row, id: fallbackId, updatedAt: new Date().toISOString() };
          }
        }),
      );
      for (const s of savedBatch) {
        if (s.status === 'fulfilled') {
          results.push(s.value);
        }
      }
    }

    const sourceRank: Record<string, number> = {
      ifct: 0,
      custom: 1,
      usda: 2,
      openfoodfacts: 3,
    };
    const seen = new Set<string>();
    const deduped = results
      .filter((r) => {
        const key = `${String(r['source'])}:${String(r['name']).toLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => {
        const ra = sourceRank[String(a['source'])] ?? 9;
        const rb = sourceRank[String(b['source'])] ?? 9;
        if (ra !== rb) return ra - rb;
        return String(a['name']).localeCompare(String(b['name']));
      });

    const onlineFound = includeOnline ? Math.max(0, deduped.length - localRows.length) : 0;
    res.json({ foods: deduped.slice(0, 50), warnings, onlineFound });
  } catch (err) {
    console.error('GET /api/foods/search failed:', err);
    res.status(500).json({ error: 'Food search failed' });
  }
});

app.post('/api/foods/barcode', requireAuth, async (req: AuthRequest, res) => {
  const barcode = typeof req.body?.barcode === 'string' ? req.body.barcode.trim() : '';
  if (!/^[0-9A-Za-z-]{4,32}$/.test(barcode)) {
    res.status(400).json({ found: false, error: 'Invalid barcode format' });
    return;
  }

  try {
    const cached = await db
      .select()
      .from(foodsCache)
      .where(eq(foodsCache.barcode, barcode))
      .limit(1);
    if (cached[0]) {
      res.json({ found: true, cached: true, food: cached[0] });
      return;
    }

    let offRes = await fetch(
      `https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(barcode)}.json?cc=IN&lc=en`,
      {
        headers: { 'User-Agent': 'PlateRank/1.0 (https://platerank.app)' },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!offRes.ok && offRes.status !== 404) {
      offRes = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
        {
          headers: { 'User-Agent': 'PlateRank/1.0 (https://platerank.app)' },
          signal: AbortSignal.timeout(8000),
        },
      );
    }
    if (!offRes.ok && offRes.status !== 404) {
      res.status(502).json({ found: false, error: 'Barcode service temporarily unavailable.' });
      return;
    }
    if (offRes.status === 404) {
      res.status(404).json({ found: false, error: 'Product not found for this barcode.' });
      return;
    }
    const data = (await offRes.json()) as { status?: number | string; product?: Record<string, unknown> };
    if ((data.status !== 1 && data.status !== 'success') || !data.product) {
      res.status(404).json({ found: false, error: 'Product not found for this barcode.' });
      return;
    }
    const normalized = normalizeOffProduct(data.product, barcode);
    const [saved] = await db
      .insert(foodsCache)
      .values(normalized)
      .onConflictDoUpdate({
        target: foodsCache.barcode,
        set: { updatedAt: new Date() },
      })
      .returning();

    res.json({ found: true, cached: false, food: saved ?? normalized });
  } catch (err) {
    console.error('POST /api/foods/barcode failed:', err);
    res.status(503).json({ found: false, error: 'Unable to look up barcode right now.' });
  }
});

const customFoodSchema = z.object({
  name: z.string().trim().min(1).max(160),
  localName: z.string().trim().max(120).optional(),
  servingSizeG: z.number().min(1).max(2000),
  householdUnit: z.string().trim().min(1).max(24),
  kcal: z.number().min(0).max(1200),
  proteinG: z.number().min(0).max(100),
  carbsG: z.number().min(0).max(100),
  fiberG: z.number().min(0).max(100).default(0),
  sugarG: z.number().min(0).max(100).default(0),
  fatG: z.number().min(0).max(100),
  satFatG: z.number().min(0).max(100).default(0),
  sodiumMg: z.number().min(0).max(10000).default(0),
});

app.post('/api/foods/custom', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = customFoodSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid food details', details: parsed.error.flatten() });
      return;
    }
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const d = parsed.data;
    const [created] = await db
      .insert(foodsCache)
      .values({
        name: d.name,
        localName: d.localName || null,
        servingSizeG: d.servingSizeG,
        householdUnit: d.householdUnit,
        per100gMacrosJson: {
          kcal: d.kcal,
          protein_g: d.proteinG,
          carbs_g: d.carbsG,
          fiber_g: d.fiberG,
          sugar_g: d.sugarG,
          fat_g: d.fatG,
          sat_fat_g: d.satFatG,
          sodium_mg: d.sodiumMg,
          is_whole_food: true,
        },
        per100gMicrosJson: {},
        source: 'custom',
        isRawEntry: false,
        cookedYieldFactor: 1.0,
        isEstimatedBaseline: false,
        createdByUserId: userRow.id,
      })
      .returning();
    res.status(201).json({ food: created });
  } catch (err) {
    console.error('POST /api/foods/custom failed:', err);
    res.status(500).json({ error: 'Failed to create custom food' });
  }
});

app.delete('/api/foods/custom/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid food id' });
      return;
    }
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const deleted = await db
      .delete(foodsCache)
      .where(
        and(
          eq(foodsCache.id, id),
          eq(foodsCache.source, 'custom'),
          eq(foodsCache.createdByUserId, userRow.id),
        ),
      )
      .returning({ id: foodsCache.id });
    if (deleted.length === 0) {
      res.status(404).json({ error: 'Custom food not found' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/foods/custom/:id failed:', err);
    res.status(500).json({ error: 'Failed to delete custom food' });
  }
});

// ---------------- SAVED RECIPES ----------------
app.get('/api/recipes', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const rows = await db
      .select()
      .from(savedRecipes)
      .where(eq(savedRecipes.userId, userRow.id))
      .orderBy(desc(savedRecipes.isFavorite), desc(savedRecipes.createdAt));
    res.json({ recipes: rows });
  } catch (err) {
    console.error('GET /api/recipes failed:', err);
    res.status(500).json({ error: 'Failed to load recipes' });
  }
});

const recipeSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(120),
  servings: z.number().min(0.5).max(50),
  isFavorite: z.boolean().default(false),
  itemsJson: z.array(z.record(z.string(), z.unknown())).min(1).max(30),
});

app.post('/api/recipes', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = recipeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid recipe data' });
      return;
    }
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const d = parsed.data;
    if (d.id) {
      const [updated] = await db
        .update(savedRecipes)
        .set({ name: d.name, servings: d.servings, isFavorite: d.isFavorite, itemsJson: d.itemsJson })
        .where(and(eq(savedRecipes.id, d.id), eq(savedRecipes.userId, userRow.id)))
        .returning();
      if (!updated) {
        res.status(404).json({ error: 'Recipe not found.' });
        return;
      }
      res.json({ recipe: updated });
      return;
    }
    const [created] = await db
      .insert(savedRecipes)
      .values({
        userId: userRow.id,
        name: d.name,
        servings: d.servings,
        isFavorite: d.isFavorite,
        itemsJson: d.itemsJson,
      })
      .returning();
    res.status(201).json({ recipe: created });
  } catch (err) {
    console.error('POST /api/recipes failed:', err);
    res.status(500).json({ error: 'Failed to save recipe' });
  }
});

app.delete('/api/recipes/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid recipe id' });
      return;
    }
    const userRow = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    await db
      .delete(savedRecipes)
      .where(and(eq(savedRecipes.id, id), eq(savedRecipes.userId, userRow.id)));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/recipes/:id failed:', err);
    res.status(500).json({ error: 'Failed to delete recipe' });
  }
});

// ---------------- SEED STARTER FOODS (idempotent, on demand) ----------------
function starterFoodRows() {
  return STARTER_FOODS.map((f) => ({
    externalId: f.externalId,
    name: f.name,
    localName: f.localName,
    servingSizeG: f.servingSizeG,
    householdUnit: f.householdUnit,
    per100gMacrosJson: f.per100gMacrosJson,
    per100gMicrosJson: f.per100gMicrosJson,
    novaGroup: f.novaGroup,
    source: f.source,
    isRawEntry: f.isRawEntry,
    cookedYieldFactor: f.cookedYieldFactor,
    isEstimatedBaseline: f.isEstimatedBaseline,
    createdByUserId: null,
  }));
}

function describeDbError(err: unknown): { code: string; message: string; hint: string } {
  const e = err as { code?: string; message?: string; cause?: { code?: string; message?: string } } | null;
  const code = String(e?.cause?.code ?? e?.code ?? 'UNKNOWN');
  const rawMessage = String(e?.cause?.message ?? e?.message ?? 'Unknown database error');
  // Strip any Drizzle "Failed query: ..." payload so logs stay clean and actionable.
  const message = rawMessage.split('\n')[0].replace(/^Failed query:.*$/, 'Database query failed');

  let hint = '';
  if (code === '42P01') {
    hint = 'Tables not found. Run supabase/migrations/20261219074432_platerank_schema.sql in Supabase SQL Editor.';
  } else if (code === '28P01') {
    hint = 'Wrong database password in DATABASE_URL. Update it from Supabase Database Settings.';
  } else if (code === 'XX000' && /tenant|user/i.test(rawMessage)) {
    hint = 'Pooler host or user mismatch. Use postgres.vlzygarvcbpnqijohqfz on the exact pooler URI copied from Supabase Connect.';
  } else if (code === 'ENETUNREACH' || code === 'ECONNREFUSED' || code === 'ETIMEDOUT' || code === 'ENOTFOUND') {
    hint = 'Cannot reach database host. Use the IPv4 Session pooler (port 5432) or Transaction pooler (port 6543) URI, not the IPv6 direct host.';
  } else if (code === '42501') {
    hint = 'Permission denied on foods_cache. Ensure the database user in DATABASE_URL has table privileges.';
  }

  return { code, message, hint };
}

const seedLimiter = createRateLimiter({ maxRequests: 6, windowMs: 60_000 });

app.post('/api/seed-starters', requireAuth, async (req: AuthRequest, res) => {
  if (!seedLimiter.allow(req.user!.uid)) {
    res.status(429).json({ error: 'Too many seed requests. Please wait a minute.' });
    return;
  }
  try {
    const rows = starterFoodRows();
    await db.insert(foodsCache).values(rows).onConflictDoNothing();
    res.json({ seeded: rows.length });
  } catch (err) {
    const info = describeDbError(err);
    console.error(`POST /api/seed-starters failed (${info.code}): ${info.message}${info.hint ? ` — ${info.hint}` : ''}`);
    res.status(500).json({ error: 'Failed to seed starter foods. Please try again.' });
  }
});

// ---------------- HELPERS ----------------
function safeNum(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : fallback;
}

function normalizeOffProduct(p: Record<string, unknown>, barcode: string) {
  const n = (p['nutriments'] ?? {}) as Record<string, unknown>;
  const nova = Number(p['nova_group']);
  const servingQty = safeNum(p['serving_quantity'], 100) || 100;
  const kcal =
    safeNum(n['energy-kcal_100g']) ||
    Math.round(safeNum(n['proteins_100g']) * 4 + safeNum(n['carbohydrates_100g']) * 4 + safeNum(n['fat_100g']) * 9);
  const grade = String(p['nutriscore_grade'] ?? '').toLowerCase();

  return {
    barcode,
    externalId: `off:${barcode}`,
    name: String(p['product_name'] ?? p['product_name_en'] ?? `Product ${barcode}`).slice(0, 160),
    localName: null as string | null,
    brand: p['brands'] ? String(p['brands']).slice(0, 100) : null,
    servingSizeG: servingQty,
    householdUnit: 'g',
    per100gMacrosJson: {
      kcal,
      protein_g: safeNum(n['proteins_100g']),
      carbs_g: safeNum(n['carbohydrates_100g']),
      fiber_g: safeNum(n['fiber_100g']),
      sugar_g: safeNum(n['sugars_100g']),
      fat_g: safeNum(n['fat_100g']),
      sat_fat_g: safeNum(n['saturated-fat_100g']),
      sodium_mg: safeNum(n['sodium_100g']) * 1000,
      is_whole_food: nova === 1,
    },
    per100gMicrosJson: {
      potassium_mg: safeNum(n['potassium_100g']) * 1000,
      calcium_mg: safeNum(n['calcium_100g']) * 1000,
      iron_mg: safeNum(n['iron_100g']) * 1000,
      vitamin_c_mg: safeNum(n['vitamin-c_100g']) * 1000,
    },
    novaGroup: Number.isInteger(nova) && nova >= 1 && nova <= 4 ? nova : null,
    nutriscoreGrade: ['a', 'b', 'c', 'd', 'e'].includes(grade) ? grade : null,
    source: 'openfoodfacts' as const,
    isRawEntry: false,
    cookedYieldFactor: 1.0,
    isEstimatedBaseline: false,
    createdByUserId: null as number | null,
  };
}

function normalizeUsdaFood(f: Record<string, unknown>) {
  const nutrients = Array.isArray(f['foodNutrients'])
    ? (f['foodNutrients'] as Array<Record<string, unknown>>)
    : [];
  const get = (...ids: number[]) => {
    for (const id of ids) {
      const hit = nutrients.find((x) => Number(x['nutrientId']) === id);
      if (hit && hit['value'] != null) return safeNum(hit['value']);
    }
    return 0;
  };
  return {
    barcode: null as string | null,
    externalId: String(f['fdcId']),
    name: String(f['description'] ?? 'USDA Food').slice(0, 160),
    localName: null as string | null,
    brand: f['brandOwner'] ? String(f['brandOwner']).slice(0, 100) : null,
    servingSizeG: 100,
    householdUnit: 'g',
    per100gMacrosJson: {
      kcal: get(1008, 2047),
      protein_g: get(1003),
      carbs_g: get(1005),
      fiber_g: get(1079),
      sugar_g: get(2000),
      fat_g: get(1004),
      sat_fat_g: get(1258),
      sodium_mg: get(1093),
      is_whole_food: true,
    },
    per100gMicrosJson: {
      potassium_mg: get(1092),
      calcium_mg: get(1087),
      iron_mg: get(1089),
      vitamin_c_mg: get(1162),
    },
    novaGroup: 1,
    nutriscoreGrade: null as string | null,
    source: 'usda' as const,
    isRawEntry: true,
    cookedYieldFactor: 1.0,
    isEstimatedBaseline: false,
    createdByUserId: null as number | null,
  };
}

// Return clean JSON 404 for unmatched /api/* routes instead of falling through to SPA HTML
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// JSON / Express error middleware so malformed bodies or unexpected route errors never crash or return HTML 500s
app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const e = err as { type?: string; status?: number; message?: string } | null;
  if (e?.type === 'entity.too.large' || e?.status === 413) {
    res.status(413).json({ error: 'Uploaded image or request body is too large.' });
    return;
  }
  if (err instanceof SyntaxError && e?.status === 400) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }
  console.error('Unhandled Express error:', e?.message ?? err);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
});

process.on('unhandledRejection', (reason) => {
  console.warn('[server] Unhandled promise rejection:', reason instanceof Error ? reason.message : reason);
});

process.on('uncaughtException', (err) => {
  const code = (err as { code?: string })?.code ?? '';
  if (code === 'ECONNRESET' || code === 'EPIPE' || code === 'ETIMEDOUT' || code === 'ENOTFOUND') {
    console.warn(`[server] Transient network exception (${code}):`, err.message);
    return;
  }
  console.error('[server] Fatal uncaught exception:', err);
  process.exit(1);
});

// ---------------- VITE MIDDLEWARE / STATIC SERVE ----------------
async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        etag: true,
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.includes(`${path.sep}icons${path.sep}`) || filePath.endsWith(`${path.sep}favicon.ico`)) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          } else if (
            filePath.endsWith(`${path.sep}index.html`) ||
            filePath.endsWith(`${path.sep}sw.js`) ||
            filePath.endsWith(`${path.sep}manifest.webmanifest`)
          ) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      }),
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `PlateRank server listening on http://0.0.0.0:${PORT} (db=${getActiveDbMode()})`,
    );
    // Idempotently seed the 20 starter Indian/Kerala/gym foods in one batched query.
    void (async () => {
      try {
        await db.insert(foodsCache).values(starterFoodRows()).onConflictDoNothing();
        console.log(`[db] Starter foods ready (${STARTER_FOODS.length} items ensured in foods_cache).`);
      } catch (err) {
        const info = describeDbError(err);
        console.warn(
          `[db] Starter food auto-seed skipped (${info.code}): ${info.message}${info.hint ? ` — ${info.hint}` : ''}`,
        );
      }
    })();
  });

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[server] Received ${signal}, shutting down gracefully...`);
    const forceTimer = setTimeout(() => process.exit(1), 10_000);
    forceTimer.unref();
    server.close(async () => {
      try {
        await closePool();
      } catch (err) {
        console.warn('[server] Error closing DB pool:', err instanceof Error ? err.message : err);
      }
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start PlateRank server:', err);
  process.exit(1);
});
