import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import { calculateMacroKcal } from '../lib/nutrition.ts';
import { createRateLimiter } from '../lib/rateLimit.ts';
import { GEMINI_MODEL } from '../lib/serverUtils.ts';
import { aiPlateResponseSchema } from '../lib/schemas.ts';

export const aiRouter = express.Router();

const ai = new GoogleGenAI({
  apiKey: process.env['GEMINI_API_KEY'],
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const textLogLimiter = createRateLimiter({ maxRequests: 20, windowMs: 60_000 });

const parseMealTextSchema = z.object({
  text: z.string().trim().min(2).max(500),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout']).default('snack'),
  userGoalContext: z.record(z.string(), z.unknown()).optional(),
});

const mealTextJsonSchema = {
  type: 'object',
  properties: {
    mealTitle: { type: 'string' },
    detectedCuisine: { type: 'string' },
    likelyHiddenOilOrSugar: { type: 'boolean' },
    hiddenFatNote: { type: 'string' },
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

aiRouter.post('/parse-meal-text', requireAuth, async (req: AuthRequest, res) => {
  if (!textLogLimiter.allow(req.user!.uid)) {
    res.status(429).json({ error: 'Too many quick-log requests. Please wait a moment.' });
    return;
  }

  const parsed = parseMealTextSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Describe what you ate (2–500 characters).' });
    return;
  }

  if (!process.env['GEMINI_API_KEY']) {
    res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
    return;
  }

  const systemInstruction = `You are a sports nutritionist fluent in Indian, Kerala, and gym meals.
Parse the user's plain-text meal description into individual food items with realistic edible weights, macros, and key micronutrients.
Rules:
- Treat plain water as 0 kcal (never invent milk calories when the user says "in water" or "black").
- Recognize Indian/Kerala staples & brands (e.g., MB/MuscleBlaze whey, Amul toned milk, puttu, idli, dosa, matta rice, boiled eggs, paneer, oats, peanut butter, banana).
- Keep confidence honest (high/medium/low).
- Do NOT compute a Plate Score (app computes it deterministically).
- Return strictly valid JSON matching the schema.`;

  const userPrompt = [
    `Meal slot: ${parsed.data.mealType}`,
    parsed.data.userGoalContext ? `Goal context: ${JSON.stringify(parsed.data.userGoalContext)}` : '',
    `Description: ${parsed.data.text}`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: [{ type: 'text', text: userPrompt }],
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: mealTextJsonSchema,
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim() ?? '';
    if (!rawText) {
      res.status(502).json({ error: 'Could not parse meal description. Try being a bit more specific.' });
      return;
    }
    const check = aiPlateResponseSchema.safeParse(JSON.parse(rawText));
    if (!check.success) {
      res.status(502).json({ error: 'Parsed meal response was incomplete. Please try again.' });
      return;
    }
    const normalizedItems = check.data.items.map((item) => ({
      ...item,
      kcal: calculateMacroKcal(item.proteinG, item.carbsG, item.fatG, item.fiberG),
    }));
    res.json({ ...check.data, items: normalizedItems, modelUsed: GEMINI_MODEL });
  } catch (err) {
    console.error('POST /api/ai/parse-meal-text failed:', err);
    res.status(502).json({ error: 'Quick-log parsing is temporarily unavailable. Please try again.' });
  }
});
