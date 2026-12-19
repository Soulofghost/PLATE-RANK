import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { and, desc, eq, ilike, inArray, or } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  packagedProducts,
  productScans,
  productSources,
  userFavoriteProducts,
} from '../db/schema.ts';
import { requireAuth, type AuthRequest } from '../middleware/auth.ts';
import {
  confirmProductSchema,
  packetScanRequestSchema,
  productResearchRequestSchema,
} from '../lib/schemas.ts';
import {
  extractAdditives,
  parseIngredientsList,
} from '../lib/productAnalysis.ts';
import type { ProductConflictRecord, ProductNutritionMap } from '../types/index.ts';
import { createRateLimiter } from '../lib/rateLimit.ts';
import { GEMINI_MODEL, getOrCreateUser as getUserRow } from '../lib/serverUtils.ts';
import { CURATED_INDIAN_PRODUCTS } from '../data/indianProductsCatalog.ts';

export const productsRouter = express.Router();

const ai = new GoogleGenAI({
  apiKey: process.env['GEMINI_API_KEY'],
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});
const OFF_USER_AGENT = process.env['OFF_CONTACT_EMAIL']
  ? `PlateRank/1.0 (${process.env['OFF_CONTACT_EMAIL']})`
  : 'PlateRank/1.0 (https://platerank.app)';

const prodAiLimiter = createRateLimiter({ maxRequests: 12, windowMs: 60_000 });
const allowProdAi = (uid: string) => prodAiLimiter.allow(uid);
const prodWriteLimiter = createRateLimiter({ maxRequests: 30, windowMs: 60_000 });

function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

function safeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const u = new URL(raw);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    return null;
  } catch {
    return null;
  }
}

function safeStrictHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:') return u.toString();
    return null;
  } catch {
    return null;
  }
}

const AGGREGATOR_HOST_RE =
  /(^|\.)(amazon|flipkart|bigbasket|blinkit|zepto|swiggy|zomato|jiomart|1mg|pharmeasy|netmeds|healthkart|hyugalife|nykaa|meesho|openfoodfacts|wikipedia|youtube|youtu|instagram|facebook|twitter|x|linkedin|reddit|pinterest|quora)\./i;

function isLikelyOfficialBrandUrl(urlStr: string): boolean {
  try {
    const host = new URL(urlStr).hostname.toLowerCase();
    return !AGGREGATOR_HOST_RE.test(host);
  } catch {
    return false;
  }
}

function extractOffPhotosWithLabels(p: Record<string, unknown>): {
  images: string[];
  labels: Record<string, string>;
} {
  const images: string[] = [];
  const labels: Record<string, string> = {};
  const add = (raw: unknown, label: string) => {
    const u = safeStrictHttpsUrl(raw);
    if (!u) return;
    if (!images.includes(u) && images.length < 10) {
      images.push(u);
      labels[u] = label;
    } else if (u in labels && labels[u] === 'Product photo' && label !== 'Product photo') {
      labels[u] = label;
    }
  };

  add(p['image_front_url'], 'Front');
  add(p['image_url'], 'Product photo');
  add(p['image_nutrition_url'], 'Nutrition label');
  add(p['image_ingredients_url'], 'Ingredients');
  add(p['image_packaging_url'], 'Packaging');

  const selected = p['selected_images'];
  if (selected && typeof selected === 'object') {
    const sel = selected as Record<string, unknown>;
    const slots: Array<[string, string]> = [
      ['front', 'Front'],
      ['nutrition', 'Nutrition label'],
      ['ingredients', 'Ingredients'],
      ['packaging', 'Packaging'],
    ];
    for (const [slot, label] of slots) {
      const slotObj = sel[slot];
      if (!slotObj || typeof slotObj !== 'object') continue;
      const display = (slotObj as Record<string, unknown>)['display'];
      if (!display || typeof display !== 'object') continue;
      const disp = display as Record<string, unknown>;
      const preferred = disp['en'] ?? Object.values(disp)[0];
      add(preferred, label);
    }
  }
  return { images, labels };
}

function normalizeTokenSet(raw: string): Set<string> {
  return new Set(
    raw
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !['the', 'and', 'with', 'for', 'pack', 'gms', 'gram', 'grams', 'ml', 'kg'].includes(t)),
  );
}

function tokenOverlapScore(target: string, candidate: string): number {
  const a = normalizeTokenSet(target);
  const b = normalizeTokenSet(candidate);
  if (!a.size || !b.size) return 0;
  let hits = 0;
  for (const tok of a) {
    if (b.has(tok)) hits += 1;
  }
  return hits / Math.min(a.size, 4);
}

function normalizeOffV3Product(p: Record<string, unknown>, fallbackBarcode?: string) {
  const n = (p['nutriments'] ?? {}) as Record<string, unknown>;
  const barcode = String(p['code'] ?? fallbackBarcode ?? '').trim() || null;
  const productName = String(
    p['product_name_en'] || p['product_name'] || `Packaged Product ${barcode ?? ''}`,
  )
    .trim()
    .slice(0, 200);
  const brand = p['brands'] ? String(p['brands']).slice(0, 120) : null;
  const genericName = p['generic_name'] ? String(p['generic_name']).slice(0, 120) : null;
  const categories = String(p['categories'] ?? '');
  const category = categories ? categories.split(',')[0].trim().slice(0, 80) : null;
  const servingQuantity = numOrNull(p['serving_quantity']);
  const servingLabel = p['serving_size'] ? String(p['serving_size']).slice(0, 80) : null;
  const netQty = numOrNull(p['product_quantity']);
  const qtyUnit = p['product_quantity_unit']
    ? String(p['product_quantity_unit']).toLowerCase().slice(0, 24)
    : null;
  const ingredientsText = p['ingredients_text_en'] || p['ingredients_text']
    ? String(p['ingredients_text_en'] || p['ingredients_text']).slice(0, 4000)
    : null;

  const cleanTags = (val: unknown): string[] => {
    if (!Array.isArray(val)) return [];
    return val
      .map((x) => String(x).replace(/^[a-z]{2}:/i, '').replace(/-/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 30);
  };

  const allergens = cleanTags(p['allergens_tags']);
  const traces = cleanTags(p['traces_tags']);
  const labels = cleanTags(p['labels_tags']);
  const additiveTags = cleanTags(p['additives_tags']);

  const labelLower = labels.join(' ').toLowerCase();
  const vegStatus: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'unknown' = labelLower.includes('vegan')
    ? 'vegan'
    : labelLower.includes('vegetarian')
      ? 'vegetarian'
      : 'unknown';

  const nut = (key: string, multiplier = 1): number | null => {
    const v = numOrNull(n[key]);
    return v === null ? null : Math.round(v * multiplier * 100) / 100;
  };

  const nutritionPer100g: ProductNutritionMap = {
    kcal: nut('energy-kcal_100g'),
    kj: nut('energy-kj_100g'),
    protein_g: nut('proteins_100g'),
    carbs_g: nut('carbohydrates_100g'),
    sugars_g: nut('sugars_100g'),
    added_sugars_g: nut('added-sugars_100g'),
    fiber_g: nut('fiber_100g'),
    fat_g: nut('fat_100g'),
    sat_fat_g: nut('saturated-fat_100g'),
    trans_fat_g: nut('trans-fat_100g'),
    mono_fat_g: nut('monounsaturated-fat_100g'),
    poly_fat_g: nut('polyunsaturated-fat_100g'),
    cholesterol_mg: nut('cholesterol_100g', 1000),
    sodium_mg: nut('sodium_100g', 1000),
    salt_g: nut('salt_100g'),
    calcium_mg: nut('calcium_100g', 1000),
    iron_mg: nut('iron_100g', 1000),
    potassium_mg: nut('potassium_100g', 1000),
    magnesium_mg: nut('magnesium_100g', 1000),
    zinc_mg: nut('zinc_100g', 1000),
    phosphorus_mg: nut('phosphorus_100g', 1000),
    vitamin_a_ug: nut('vitamin-a_100g', 1_000_000),
    vitamin_c_mg: nut('vitamin-c_100g', 1000),
    vitamin_d_ug: nut('vitamin-d_100g', 1_000_000),
    vitamin_e_mg: nut('vitamin-e_100g', 1000),
    vitamin_b1_mg: nut('vitamin-b1_100g', 1000),
    vitamin_b2_mg: nut('vitamin-b2_100g', 1000),
    vitamin_b6_mg: nut('vitamin-b6_100g', 1000),
    vitamin_b12_ug: nut('vitamin-b12_100g', 1_000_000),
    folate_ug: nut('folates_100g', 1_000_000),
  };

  const nutritionPerServing: ProductNutritionMap = {
    kcal: nut('energy-kcal_serving'),
    kj: nut('energy-kj_serving'),
    protein_g: nut('proteins_serving'),
    carbs_g: nut('carbohydrates_serving'),
    sugars_g: nut('sugars_serving'),
    added_sugars_g: nut('added-sugars_serving'),
    fiber_g: nut('fiber_serving'),
    fat_g: nut('fat_serving'),
    sat_fat_g: nut('saturated-fat_serving'),
    trans_fat_g: nut('trans-fat_serving'),
    sodium_mg: nut('sodium_serving', 1000),
    salt_g: nut('salt_serving'),
    calcium_mg: nut('calcium_serving', 1000),
    iron_mg: nut('iron_serving', 1000),
    potassium_mg: nut('potassium_serving', 1000),
  };

  const { images, labels: photoLabels } = extractOffPhotosWithLabels(p);

  const novaNum = Number(p['nova_group']);
  const grade = String(p['nutriscore_grade'] ?? '').toLowerCase();
  const originRaw = p['countries_tags'] || p['origins'];
  const countryOfOrigin = Array.isArray(originRaw)
    ? originRaw.map((x) => String(x).replace(/^[a-z]{2}:/, '')).join(', ').slice(0, 100) || null
    : typeof originRaw === 'string' && originRaw.trim()
      ? originRaw.slice(0, 100)
      : null;

  return {
    product: {
      barcode,
      productName,
      brand,
      genericName,
      category,
      variant: null as string | null,
      flavour: null as string | null,
      netQuantity: netQty,
      quantityUnit: qtyUnit,
      servingSize: servingQuantity,
      servingSizeUnit: qtyUnit === 'ml' || qtyUnit === 'l' ? 'ml' : 'g',
      servingSizeLabel: servingLabel,
      servingsPerPack:
        netQty && servingQuantity && servingQuantity > 0
          ? Math.round((netQty / servingQuantity) * 10) / 10
          : null,
      nutritionPer100gJson: nutritionPer100g as Record<string, number | null>,
      nutritionPerServingJson: nutritionPerServing as Record<string, number | null>,
      ingredientsText,
      ingredientsJson: parseIngredientsList(ingredientsText) as unknown as Array<Record<string, unknown>>,
      allergensJson: allergens,
      tracesJson: traces,
      additivesJson: extractAdditives(ingredientsText, additiveTags, 'Open Food Facts') as unknown as Array<Record<string, unknown>>,
      labelsJson: labels,
      packagingJson: {
        packagingText: p['packaging'] ? String(p['packaging']).slice(0, 300) : null,
        recycling: p['packaging_tags'] ?? [],
      },
      manufacturer: p['manufacturing_places'] ? String(p['manufacturing_places']).slice(0, 200) : null,
      brandOwner: p['brand_owner'] ? String(p['brand_owner']).slice(0, 200) : null,
      countryOfOrigin,
      vegStatus,
      novaGroup: Number.isInteger(novaNum) && novaNum >= 1 && novaNum <= 4 ? novaNum : null,
      nutriscoreGrade: ['a', 'b', 'c', 'd', 'e'].includes(grade) ? grade : null,
      productImagesJson: images,
      sourceMetadataJson: {
        primarySource: 'openfoodfacts',
        lastModifiedT: p['last_modified_t'] ?? null,
        photoLabelsJson: photoLabels,
      },
      verificationStatus: 'structured_database',
      lastVerifiedAt: new Date(),
    },
    sourceUrl: barcode ? `https://world.openfoodfacts.org/product/${encodeURIComponent(barcode)}` : null,
    sourceName: 'Open Food Facts (v3 API)',
  };
}

function normalizeUsdaBranded(f: Record<string, unknown>) {
  const nutrients = Array.isArray(f['foodNutrients'])
    ? (f['foodNutrients'] as Array<Record<string, unknown>>)
    : [];
  const get = (...ids: number[]): number | null => {
    for (const id of ids) {
      const hit = nutrients.find((x) => Number(x['nutrientId']) === id);
      if (hit && hit['value'] !== null && hit['value'] !== undefined) return numOrNull(hit['value']);
    }
    return null;
  };
  const gtin = typeof f['gtinUpc'] === 'string' && f['gtinUpc'].trim() ? f['gtinUpc'].trim() : null;
  const ingredientsText = typeof f['ingredients'] === 'string' && f['ingredients'].trim()
    ? f['ingredients'].trim().slice(0, 4000)
    : null;
  const servingSize = numOrNull(f['servingSize']);
  const servingUnit = typeof f['servingSizeUnit'] === 'string' ? f['servingSizeUnit'].toLowerCase() : 'g';

  return {
    product: {
      barcode: gtin,
      productName: String(f['description'] ?? 'USDA Branded Food').slice(0, 200),
      brand: f['brandOwner'] || f['brandName']
        ? String(f['brandName'] || f['brandOwner']).slice(0, 120)
        : null,
      genericName: null as string | null,
      category: f['foodCategory'] ? String(f['foodCategory']).slice(0, 80) : null,
      servingSize,
      servingSizeUnit: servingUnit,
      servingSizeLabel:
        typeof f['householdServingFullText'] === 'string'
          ? f['householdServingFullText'].slice(0, 80)
          : servingSize
            ? `${servingSize}${servingUnit}`
            : null,
      nutritionPer100gJson: {
        kcal: get(1008, 2047),
        protein_g: get(1003),
        carbs_g: get(1005),
        sugars_g: get(2000),
        fiber_g: get(1079),
        fat_g: get(1004),
        sat_fat_g: get(1258),
        trans_fat_g: get(1257),
        cholesterol_mg: get(1253),
        sodium_mg: get(1093),
        calcium_mg: get(1087),
        iron_mg: get(1089),
        potassium_mg: get(1092),
        vitamin_c_mg: get(1162),
        vitamin_d_ug: get(1114),
      } as Record<string, number | null>,
      nutritionPerServingJson: {} as Record<string, number | null>,
      ingredientsText,
      ingredientsJson: parseIngredientsList(ingredientsText) as unknown as Array<Record<string, unknown>>,
      additivesJson: extractAdditives(ingredientsText, [], 'USDA FoodData Central') as unknown as Array<Record<string, unknown>>,
      manufacturer: f['brandOwner'] ? String(f['brandOwner']).slice(0, 200) : null,
      countryOfOrigin: f['marketCountry'] ? String(f['marketCountry']).slice(0, 100) : null,
      vegStatus: 'unknown',
      verificationStatus: 'structured_database',
      sourceMetadataJson: { primarySource: 'usda', fdcId: f['fdcId'] },
      lastVerifiedAt: new Date(),
    },
    sourceUrl: f['fdcId'] ? `https://fdc.nal.usda.gov/fdc-app.html#/food-details/${f['fdcId']}/nutrients` : null,
    sourceName: 'USDA FoodData Central',
  };
}

function escapeLike(raw: string): string {
  return raw.replace(/[\\%_]/g, '\\$&');
}

async function fetchWithRetry(url: string, init: RequestInit = {}, retries = 1): Promise<Response> {
  let lastRes: Response | null = null;
  let lastErr: unknown = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(7500),
      });
      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < retries) {
        lastRes = res;
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
    }
  }
  if (lastRes) return lastRes;
  throw lastErr instanceof Error ? lastErr : new Error('Upstream request failed');
}

function buildCategoryKeywords(category: string): string[] {
  const c = category.toLowerCase();
  const aliasMap: Record<string, string[]> = {
    'protein powder': ['protein', 'whey', 'casein', 'isolate', 'concentrate', 'supplement'],
    'whey isolate': ['isolate', 'whey'],
    'whey concentrate': ['concentrate', 'whey'],
    'mass gainer': ['gainer', 'mass'],
    'protein bar': ['protein bar', 'bar'],
    'protein chips': ['chips', 'crisp', 'puff'],
    'oats & cereal': ['oat', 'cereal', 'muesli', 'granola', 'porridge', 'flakes'],
    'peanut butter': ['peanut butter', 'peanut', 'nut butter'],
    'biscuits & snacks': ['biscuit', 'cookie', 'snack', 'cracker', 'wafer', 'namkeen'],
    'beverage & juice': ['beverage', 'drink', 'juice', 'shake', 'tea', 'coffee', 'cola', 'soda'],
    'dairy & yogurt': ['dairy', 'milk', 'yogurt', 'yoghurt', 'curd', 'paneer', 'cheese', 'dahi'],
    'ready to eat': ['ready', 'instant', 'noodle', 'meal', 'soup'],
    'electrolyte & hydration': ['electrolyte', 'hydration', 'ors', 'isotonic', 'sports drink'],
    'creatine & supplement': ['creatine', 'supplement', 'bcaa', 'pre-workout', 'vitamin'],
    'packaged food': [],
  };
  if (c in aliasMap) return aliasMap[c];
  return c
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 3 && tok !== 'and');
}

async function upsertProductAndSource(
  normalized: {
    product: typeof packagedProducts.$inferInsert;
    sourceUrl: string | null;
    sourceName: string;
  },
  sourceType: string,
) {
  const { product, sourceUrl, sourceName } = normalized;
  let savedRow;
  if (product.barcode) {
    const existing = await db
      .select()
      .from(packagedProducts)
      .where(eq(packagedProducts.barcode, product.barcode))
      .limit(1);
    if (existing[0]) {
      savedRow = existing[0];
    } else {
      const inserted = await db
        .insert(packagedProducts)
        .values(product)
        .onConflictDoNothing({ target: packagedProducts.barcode })
        .returning();
      if (inserted[0]) {
        savedRow = inserted[0];
      } else {
        const refetched = await db
          .select()
          .from(packagedProducts)
          .where(eq(packagedProducts.barcode, product.barcode))
          .limit(1);
        if (!refetched[0]) throw new Error('Failed to save product');
        savedRow = refetched[0];
      }
    }
  } else {
    const nameMatch = ilike(packagedProducts.productName, escapeLike(product.productName));
    const existing = await db
      .select()
      .from(packagedProducts)
      .where(
        product.brand
          ? and(nameMatch, eq(packagedProducts.brand, product.brand))
          : nameMatch,
      )
      .limit(1);
    if (existing[0]) {
      savedRow = existing[0];
    } else {
      const [inserted] = await db.insert(packagedProducts).values(product).returning();
      savedRow = inserted;
    }
  }

  // Record provenance source if not already stored for this URL/type
  const existingSources = await db
    .select({ sourceUrl: productSources.sourceUrl })
    .from(productSources)
    .where(and(eq(productSources.productId, savedRow.id), eq(productSources.sourceType, sourceType)));
  const alreadyHas = existingSources.some((s) => (s.sourceUrl ?? '') === (sourceUrl ?? ''));
  if (!alreadyHas) {
    await db.insert(productSources).values({
      productId: savedRow.id,
      sourceType,
      sourceName,
      sourceUrl,
      sourceMetadataJson: { importedAt: new Date().toISOString() },
    });
  }
  return savedRow;
}

// ---------------- GET /api/products/search ----------------
productsRouter.get('/search', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const q = typeof req.query['q'] === 'string' ? req.query['q'].trim().slice(0, 120) : '';
    const likeQ = `%${escapeLike(q)}%`;
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim().slice(0, 80) : '';
    const filter = typeof req.query['filter'] === 'string' ? req.query['filter'].trim() : '';
    const includeOnline = req.query['online'] === 'true';

    const whereConds = [];
    if (q) {
      whereConds.push(
        or(
          ilike(packagedProducts.productName, likeQ),
          ilike(packagedProducts.brand, likeQ),
          ilike(packagedProducts.flavour, likeQ),
          ilike(packagedProducts.barcode, likeQ),
          ilike(packagedProducts.category, likeQ),
          ilike(packagedProducts.ingredientsText, likeQ),
          ilike(packagedProducts.manufacturer, likeQ),
        ),
      );
    }
    if (category) {
      const keywords = buildCategoryKeywords(category);
      if (keywords.length > 0) {
        const kwConds = keywords.flatMap((kw) => {
          const pat = `%${escapeLike(kw)}%`;
          return [
            ilike(packagedProducts.category, pat),
            ilike(packagedProducts.productName, pat),
            ilike(packagedProducts.genericName, pat),
          ];
        });
        whereConds.push(or(...kwConds));
      }
    }

    const localRows = whereConds.length
      ? await db
          .select()
          .from(packagedProducts)
          .where(and(...whereConds))
          .orderBy(desc(packagedProducts.updatedAt))
          .limit(60)
      : await db
          .select()
          .from(packagedProducts)
          .orderBy(desc(packagedProducts.updatedAt))
          .limit(60);

    const warnings: string[] = [];
    const combined = [...localRows];
    const localIdSet = new Set(localRows.map((r) => r.id));
    let onlineMatched = 0;
    let onlineAdded = 0;

    if (includeOnline && q.length >= 2) {
      const offUrl = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&cc=IN&lc=en&page_size=10`;
      const fdcKey = process.env['FDC_API_KEY'] || 'DEMO_KEY';
      const usdaUrl = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(fdcKey)}&query=${encodeURIComponent(q)}&pageSize=6&dataType=Branded`;

      // Run Open Food Facts and USDA searches in parallel with a fast 503 retry
      const [offResult, usdaResult] = await Promise.allSettled([
        fetchWithRetry(offUrl, { headers: { 'User-Agent': OFF_USER_AGENT } }, 1),
        fetchWithRetry(usdaUrl, {}, 1),
      ]);

      const toUpsert: Array<{
        normalized: ReturnType<typeof normalizeOffV3Product> | ReturnType<typeof normalizeUsdaBranded>;
        sourceType: 'openfoodfacts' | 'usda';
      }> = [];

      if (offResult.status === 'fulfilled') {
        if (offResult.value.ok) {
          const data = (await offResult.value.json().catch(() => ({}))) as {
            products?: Array<Record<string, unknown>>;
          };
          for (const p of (data.products ?? []).filter((x) => x['product_name'] && x['code']).slice(0, 8)) {
            toUpsert.push({ normalized: normalizeOffV3Product(p), sourceType: 'openfoodfacts' });
          }
        } else {
          warnings.push('Open Food Facts search is temporarily busy. Please retry in a moment.');
        }
      } else {
        warnings.push('Could not reach Open Food Facts right now.');
      }

      if (usdaResult.status === 'fulfilled') {
        if (usdaResult.value.ok) {
          const usdaData = (await usdaResult.value.json().catch(() => ({}))) as {
            foods?: Array<Record<string, unknown>>;
          };
          for (const f of (usdaData.foods ?? []).slice(0, 6)) {
            toUpsert.push({ normalized: normalizeUsdaBranded(f), sourceType: 'usda' });
          }
        } else if (usdaResult.value.status === 429) {
          warnings.push('USDA FoodData Central demo rate limit reached; showing local & Open Food Facts results.');
        } else {
          warnings.push('USDA FoodData Central is temporarily unavailable.');
        }
      } else {
        warnings.push('Could not reach USDA FoodData Central right now.');
      }

      // Upsert fetched products concurrently in small batches for fast response times
      const savedResults = await Promise.allSettled(
        toUpsert.map((item) => upsertProductAndSource(item.normalized, item.sourceType)),
      );
      for (const r of savedResults) {
        if (r.status !== 'fulfilled') continue;
        const saved = r.value;
        onlineMatched += 1;
        if (!combined.some((row) => row.id === saved.id)) {
          combined.push(saved);
        }
        if (!localIdSet.has(saved.id)) {
          onlineAdded += 1;
          localIdSet.add(saved.id);
        }
      }
    }

    // Apply client-requested nutrition/dietary filters truthfully (only match non-null values)
    const qLower = q.toLowerCase();
    const catKeywords = category ? buildCategoryKeywords(category) : [];
    const filtered = combined.filter((p) => {
      if (catKeywords.length > 0) {
        const hay = `${p.category ?? ''} ${p.productName ?? ''} ${p.genericName ?? ''}`.toLowerCase();
        if (!catKeywords.some((kw) => hay.includes(kw))) return false;
      }
      if (!filter || filter === 'all') return true;
      const n = (p.nutritionPer100gJson ?? {}) as ProductNutritionMap;
      const lbl = (p.labelsJson ?? []).join(' ').toLowerCase();
      switch (filter) {
        case 'high_protein':
          return typeof n.protein_g === 'number' && n.protein_g >= 15;
        case 'low_sugar':
          return typeof n.sugars_g === 'number' && n.sugars_g <= 5;
        case 'low_calorie':
          return typeof n.kcal === 'number' && n.kcal <= 120;
        case 'low_fat':
          return typeof n.fat_g === 'number' && n.fat_g <= 3;
        case 'high_fiber':
          return typeof n.fiber_g === 'number' && n.fiber_g >= 6;
        case 'low_sodium':
          return typeof n.sodium_mg === 'number' && n.sodium_mg <= 120;
        case 'vegetarian':
          return p.vegStatus === 'vegetarian' || p.vegStatus === 'vegan';
        case 'vegan':
          return p.vegStatus === 'vegan';
        case 'gluten_free':
          return lbl.includes('gluten free') || lbl.includes('gluten-free');
        default:
          return true;
      }
    });

    // Rank direct name/brand matches above ingredient-only matches
    const scoreProduct = (p: (typeof filtered)[number]): number => {
      if (!qLower) return 0;
      const name = (p.productName ?? '').toLowerCase();
      const brand = (p.brand ?? '').toLowerCase();
      const cat = (p.category ?? '').toLowerCase();
      const barcode = (p.barcode ?? '').toLowerCase();
      if (barcode === qLower) return 100;
      if (name === qLower) return 90;
      if (name.startsWith(qLower)) return 75;
      if (name.includes(qLower)) return 60;
      if (brand.includes(qLower)) return 45;
      if (cat.includes(qLower)) return 30;
      return 10;
    };

    const sorted = filtered.sort((a, b) => {
      const diff = scoreProduct(b) - scoreProduct(a);
      if (diff !== 0) return diff;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    // Attach user favorite flags
    const favRows = await db
      .select({ productId: userFavoriteProducts.productId })
      .from(userFavoriteProducts)
      .where(eq(userFavoriteProducts.userId, userRow.id));
    const favSet = new Set(favRows.map((f) => f.productId));

    res.json({
      products: sorted.map((p) => ({ ...p, isFavorite: favSet.has(p.id) })),
      warnings,
      onlineMatched,
      onlineAdded,
    });
  } catch (err) {
    console.error('GET /api/products/search failed:', err);
    res.status(500).json({ error: 'Product search failed' });
  }
});

// ---------------- POST /api/products/seed-curated ----------------
export async function seedCuratedIndianProducts(): Promise<{ inserted: number; skipped: number; total: number }> {
  let inserted = 0;
  let skipped = 0;
  const now = new Date();
  for (const item of CURATED_INDIAN_PRODUCTS) {
    const existing = await db
      .select({ id: packagedProducts.id })
      .from(packagedProducts)
      .where(
        and(
          ilike(packagedProducts.productName, escapeLike(item.productName)),
          ilike(packagedProducts.brand, escapeLike(item.brand)),
        ),
      )
      .limit(1);

    if (existing[0]) {
      skipped += 1;
      continue;
    }

    const servingsPerPack =
      item.servingSize > 0 ? Math.round((item.netQuantity / item.servingSize) * 10) / 10 : null;

    const [created] = await db
      .insert(packagedProducts)
      .values({
        barcode: null,
        productName: item.productName,
        brand: item.brand,
        genericName: item.genericName,
        category: item.category,
        variant: item.variant ?? null,
        flavour: item.flavour,
        netQuantity: item.netQuantity,
        quantityUnit: item.quantityUnit,
        servingSize: item.servingSize,
        servingSizeUnit: item.servingSizeUnit,
        servingSizeLabel: item.servingSizeLabel,
        servingsPerPack,
        nutritionPer100gJson: item.nutritionPer100g as Record<string, number | null>,
        nutritionPerServingJson: item.nutritionPerServing as Record<string, number | null>,
        ingredientsText: item.ingredientsText,
        ingredientsJson: parseIngredientsList(item.ingredientsText) as unknown as Array<Record<string, unknown>>,
        allergensJson: item.allergens,
        tracesJson: [],
        additivesJson: extractAdditives(item.ingredientsText, item.labels, `${item.brand} reference label`) as unknown as Array<Record<string, unknown>>,
        labelsJson: item.labels,
        packagingJson: {},
        manufacturer: item.manufacturer,
        brandOwner: item.brandOwner,
        countryOfOrigin: item.countryOfOrigin,
        storageInstructions: item.storageInstructions,
        preparationInstructions: item.preparationInstructions,
        description: item.description,
        vegStatus: item.vegStatus,
        novaGroup: item.novaGroup,
        productImagesJson: [],
        sourceMetadataJson: {
          primarySource: 'curated_indian_catalog',
          curatedCatalog: true,
          officialWebsiteUrl: item.officialWebsiteUrl,
          referenceNote:
            'Standard published reference label profile. Verify against your physical pack or tap Fetch company details & photos for live updates.',
        },
        verificationStatus: 'structured_database',
        lastVerifiedAt: now,
      })
      .returning({ id: packagedProducts.id });

    if (created) {
      await db.insert(productSources).values({
        productId: created.id,
        sourceType: 'manufacturer',
        sourceName: `${item.brand} official website`,
        sourceUrl: safeStrictHttpsUrl(item.officialWebsiteUrl),
        retrievedAt: now,
        sourceMetadataJson: {
          curatedCatalog: true,
          note: 'Curated Indian reference catalog entry',
        },
      });
      inserted += 1;
    }
  }
  return { inserted, skipped, total: CURATED_INDIAN_PRODUCTS.length };
}

productsRouter.post('/seed-curated', requireAuth, async (req: AuthRequest, res) => {
  if (!prodWriteLimiter.allow(req.user!.uid)) {
    res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    return;
  }
  try {
    const result = await seedCuratedIndianProducts();
    res.json(result);
  } catch (err) {
    console.error('POST /api/products/seed-curated failed:', err);
    res.status(500).json({ error: 'Failed to load curated Indian product catalog.' });
  }
});

// ---------------- GET /api/products/favorites ----------------
productsRouter.get('/favorites', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const favs = await db
      .select()
      .from(userFavoriteProducts)
      .where(eq(userFavoriteProducts.userId, userRow.id))
      .orderBy(desc(userFavoriteProducts.createdAt));
    if (favs.length === 0) {
      res.json({ products: [] });
      return;
    }
    const ids = favs.map((f) => f.productId);
    const rows = await db.select().from(packagedProducts).where(inArray(packagedProducts.id, ids));
    const map = new Map(rows.map((r) => [r.id, r]));
    res.json({
      products: ids
        .map((id) => map.get(id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .map((p) => ({ ...p, isFavorite: true })),
    });
  } catch (err) {
    console.error('GET /api/products/favorites failed:', err);
    res.status(500).json({ error: 'Failed to load favorite products' });
  }
});

// ---------------- GET /api/products/history ----------------
productsRouter.get('/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const scans = await db
      .select()
      .from(productScans)
      .where(eq(productScans.userId, userRow.id))
      .orderBy(desc(productScans.scannedAt))
      .limit(40);
    const prodIds = Array.from(
      new Set(scans.map((s) => s.productId).filter((x): x is number => x !== null)),
    );
    const prods = prodIds.length
      ? await db.select().from(packagedProducts).where(inArray(packagedProducts.id, prodIds))
      : [];
    const prodMap = new Map(prods.map((p) => [p.id, p]));
    res.json({
      scans: scans.map((s) => ({
        ...s,
        product: s.productId ? prodMap.get(s.productId) ?? null : null,
      })),
    });
  } catch (err) {
    console.error('GET /api/products/history failed:', err);
    res.status(500).json({ error: 'Failed to load scan history' });
  }
});

// ---------------- POST /api/products/barcode ----------------
productsRouter.post('/barcode', requireAuth, async (req: AuthRequest, res) => {
  const barcode = typeof req.body?.barcode === 'string' ? req.body.barcode.trim() : '';
  if (!/^[0-9A-Za-z-]{4,32}$/.test(barcode)) {
    res.status(400).json({ found: false, error: 'Invalid barcode format' });
    return;
  }

  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);

    // 1. Check local packaged_products cache
    const cached = await db
      .select()
      .from(packagedProducts)
      .where(eq(packagedProducts.barcode, barcode))
      .limit(1);
    if (cached[0]) {
      await db.insert(productScans).values({
        userId: userRow.id,
        productId: cached[0].id,
        barcode,
        scanMethod: 'barcode',
      });
      res.json({ found: true, cached: true, product: cached[0] });
      return;
    }

    // 2. Open Food Facts v3 localized for India (with v2 fallback on 5xx)
    let foundProduct = null;
    try {
      let offRes = await fetchWithRetry(
        `https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(barcode)}.json?cc=IN&lc=en`,
        { headers: { 'User-Agent': OFF_USER_AGENT } },
        1,
      );
      if (!offRes.ok && offRes.status !== 404) {
        offRes = await fetchWithRetry(
          `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
          { headers: { 'User-Agent': OFF_USER_AGENT } },
          0,
        );
      }
      if (offRes.ok) {
        const data = (await offRes.json().catch(() => ({}))) as { status?: string | number; product?: Record<string, unknown> };
        if ((data.status === 'success' || data.status === 1) && data.product) {
          foundProduct = await upsertProductAndSource(
            normalizeOffV3Product(data.product, barcode),
            'openfoodfacts',
          );
        }
      }
    } catch {
      // Fall through to USDA GTIN lookup
    }

    // 3. Fallback: USDA FoodData Central GTIN match
    if (!foundProduct) {
      const fdcKey = process.env['FDC_API_KEY'] || 'DEMO_KEY';
      try {
        const usdaRes = await fetch(
          `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(fdcKey)}&query=${encodeURIComponent(barcode)}&pageSize=3&dataType=Branded`,
          { signal: AbortSignal.timeout(8000) },
        );
        if (usdaRes.ok) {
          const usdaData = (await usdaRes.json()) as { foods?: Array<Record<string, unknown>> };
          const exact = (usdaData.foods ?? []).find(
            (f) => String(f['gtinUpc'] ?? '').replace(/^0+/, '') === barcode.replace(/^0+/, ''),
          );
          if (exact) {
            foundProduct = await upsertProductAndSource(normalizeUsdaBranded(exact), 'usda');
          }
        }
      } catch {
        // Ignore network error and return 404 below
      }
    }

    if (!foundProduct) {
      res.status(404).json({
        found: false,
        error: 'Product not found for this barcode. Try the Packet Photo Scanner or Internet Research.',
      });
      return;
    }

    await db.insert(productScans).values({
      userId: userRow.id,
      productId: foundProduct.id,
      barcode,
      scanMethod: 'barcode',
    });

    res.json({ found: true, cached: false, product: foundProduct });
  } catch (err) {
    console.error('POST /api/products/barcode failed:', err);
    res.status(503).json({ found: false, error: 'Unable to look up barcode right now.' });
  }
});

// ---------------- POST /api/products/scan-packet (Gemini Vision OCR) ----------------
const ocrJsonSchema = {
  type: 'object',
  properties: {
    barcode: { type: ['string', 'null'] },
    productName: { type: 'string' },
    brand: { type: ['string', 'null'] },
    category: { type: ['string', 'null'] },
    variant: { type: ['string', 'null'] },
    flavour: { type: ['string', 'null'] },
    netQuantity: { type: ['number', 'null'] },
    quantityUnit: { type: ['string', 'null'] },
    servingSize: { type: ['number', 'null'] },
    servingSizeUnit: { type: ['string', 'null'] },
    servingSizeLabel: { type: ['string', 'null'] },
    servingsPerPack: { type: ['number', 'null'] },
    nutritionPer100gJson: {
      type: 'object',
      properties: {
        kcal: { type: ['number', 'null'] },
        kj: { type: ['number', 'null'] },
        protein_g: { type: ['number', 'null'] },
        carbs_g: { type: ['number', 'null'] },
        sugars_g: { type: ['number', 'null'] },
        added_sugars_g: { type: ['number', 'null'] },
        fiber_g: { type: ['number', 'null'] },
        fat_g: { type: ['number', 'null'] },
        sat_fat_g: { type: ['number', 'null'] },
        trans_fat_g: { type: ['number', 'null'] },
        cholesterol_mg: { type: ['number', 'null'] },
        sodium_mg: { type: ['number', 'null'] },
        calcium_mg: { type: ['number', 'null'] },
        iron_mg: { type: ['number', 'null'] },
        potassium_mg: { type: ['number', 'null'] },
        vitamin_c_mg: { type: ['number', 'null'] },
        vitamin_d_ug: { type: ['number', 'null'] },
      },
    },
    nutritionPerServingJson: {
      type: 'object',
      properties: {
        kcal: { type: ['number', 'null'] },
        protein_g: { type: ['number', 'null'] },
        carbs_g: { type: ['number', 'null'] },
        sugars_g: { type: ['number', 'null'] },
        added_sugars_g: { type: ['number', 'null'] },
        fiber_g: { type: ['number', 'null'] },
        fat_g: { type: ['number', 'null'] },
        sat_fat_g: { type: ['number', 'null'] },
        trans_fat_g: { type: ['number', 'null'] },
        sodium_mg: { type: ['number', 'null'] },
      },
    },
    ingredientsText: { type: ['string', 'null'] },
    allergensJson: { type: 'array', items: { type: 'string' } },
    tracesJson: { type: 'array', items: { type: 'string' } },
    additivesDetected: { type: 'array', items: { type: 'string' } },
    vegStatus: { type: 'string', enum: ['vegetarian', 'non_vegetarian', 'vegan', 'unknown'] },
    manufacturer: { type: ['string', 'null'] },
    brandOwner: { type: ['string', 'null'] },
    marketer: { type: ['string', 'null'] },
    importer: { type: ['string', 'null'] },
    manufacturerAddress: { type: ['string', 'null'] },
    countryOfOrigin: { type: ['string', 'null'] },
    fssaiLicenseNumber: { type: ['string', 'null'] },
    batchNumber: { type: ['string', 'null'] },
    manufacturingDate: { type: ['string', 'null'] },
    packagingDate: { type: ['string', 'null'] },
    bestBeforeDate: { type: ['string', 'null'] },
    expiryDate: { type: ['string', 'null'] },
    storageInstructions: { type: ['string', 'null'] },
    preparationInstructions: { type: ['string', 'null'] },
    customerCare: { type: ['string', 'null'] },
    mrp: { type: ['number', 'null'] },
    blurOrMissingWarnings: { type: 'array', items: { type: 'string' } },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
  },
  required: [
    'productName',
    'nutritionPer100gJson',
    'nutritionPerServingJson',
    'allergensJson',
    'tracesJson',
    'additivesDetected',
    'vegStatus',
    'blurOrMissingWarnings',
    'confidence',
  ],
};

productsRouter.post('/scan-packet', requireAuth, async (req: AuthRequest, res) => {
  if (!allowProdAi(req.user!.uid)) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute before scanning again.' });
    return;
  }
  const parsed = packetScanRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid packet scan request', details: parsed.error.flatten() });
    return;
  }
  if (!process.env['GEMINI_API_KEY']) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Check Settings > Secrets in AI Studio.',
    });
    return;
  }

  const inputBlocks: Array<
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'text'; text: string }
  > = [];

  for (const img of parsed.data.images) {
    const raw = img.imageBase64.includes(',') ? img.imageBase64.split(',')[1] : img.imageBase64;
    const byteEstimate = Math.ceil((raw.length * 3) / 4);
    if (byteEstimate > 4 * 1024 * 1024) {
      res.status(413).json({ error: `The ${img.slot} photo exceeds the 4 MB maximum size.` });
      return;
    }
    inputBlocks.push({ type: 'text', text: `Package photo slot: ${img.slot}` });
    inputBlocks.push({ type: 'image', mime_type: img.mimeType, data: raw });
  }

  inputBlocks.push({
    type: 'text',
    text: [
      parsed.data.barcodeHint ? `Barcode hint from user: ${parsed.data.barcodeHint}` : '',
      'Extract ONLY clearly readable text and numbers printed on these package photos.',
      'Return strictly valid JSON matching the schema.',
    ]
      .filter(Boolean)
      .join('\n'),
  });

  const systemInstruction = `You are a strict, high-precision food packaging label OCR analyst specializing in Indian (FSSAI) and international packaged gym nutrition products.
CRITICAL ACCURACY RULES:
1. Extract ONLY values that are actually visible and legible on the provided images.
2. NEVER invent, guess, or estimate missing nutrition facts, ingredients, allergens, or FSSAI license numbers — emit null for anything not clearly readable.
3. For Indian packets, look for: vegetarian/non-veg green/brown dot symbol, FSSAI Lic. No., MRP, Net Quantity, Batch/Lot, Mfg/Pkg date, Best Before/Use By, Brand Owner/Manufacturer/Marketer/Importer, Address, Country of Origin, Customer Care, Storage & Preparation instructions.
4. Keep exact ingredient order from the label. List INS/E numbers visible in additivesDetected.
5. Note any blurred, cropped, glared, or missing panels (e.g., "Nutrition panel not visible", "FSSAI number partially blurred") inside blurOrMissingWarnings.
6. Set honest confidence: high, medium, or low.`;

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: inputBlocks,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ocrJsonSchema,
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim() ?? '';
    if (!rawText) {
      res.status(502).json({ error: 'OCR returned an empty response. Try clearer, well-lit label photos.' });
      return;
    }
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const draft = JSON.parse(cleaned) as Record<string, unknown>;
    if (!draft || typeof draft !== 'object' || typeof draft['productName'] !== 'string') {
      res.status(502).json({ error: 'OCR output was incomplete. Try a clearer photo of the front and nutrition label.' });
      return;
    }
    res.json({ draft, modelUsed: GEMINI_MODEL });
  } catch (err) {
    console.error('POST /api/products/scan-packet failed:', err);
    res.status(502).json({
      error: 'Failed to extract packet label details. Please try clearer label photos.',
    });
  }
});

// ---------------- POST /api/products/confirm (Save reviewed packet scan) ----------------
productsRouter.post('/confirm', requireAuth, async (req: AuthRequest, res) => {
  if (!prodWriteLimiter.allow(req.user!.uid)) {
    res.status(429).json({ error: 'Too many product updates. Please wait a minute.' });
    return;
  }
  const parsed = confirmProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product data', details: parsed.error.flatten() });
    return;
  }

  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const d = parsed.data;
    const ingredientsJson = parseIngredientsList(d.ingredientsText);
    const additivesJson = extractAdditives(d.ingredientsText, [], 'Physical packet label');

    const result = await db.transaction(async (tx) => {
      let targetProduct = null;
      if (d.existingProductId) {
        const [ex] = await tx
          .select()
          .from(packagedProducts)
          .where(eq(packagedProducts.id, d.existingProductId))
          .limit(1);
        targetProduct = ex ?? null;
      } else if (d.barcode) {
        const [ex] = await tx
          .select()
          .from(packagedProducts)
          .where(eq(packagedProducts.barcode, d.barcode))
          .limit(1);
        targetProduct = ex ?? null;
      }

      if (targetProduct) {
        // Detect conflicts against existing database values before preferring the physical packet
        const conflicts: ProductConflictRecord[] = Array.isArray(targetProduct.conflictsJson)
          ? [...(targetProduct.conflictsJson as unknown as ProductConflictRecord[])]
          : [];
        const old100 = (targetProduct.nutritionPer100gJson ?? {}) as ProductNutritionMap;
        const new100 = d.nutritionPer100gJson as ProductNutritionMap;
        const fieldsToCheck: Array<[string, string]> = [
          ['kcal', 'Calories / 100g'],
          ['protein_g', 'Protein / 100g'],
          ['carbs_g', 'Carbs / 100g'],
          ['sugars_g', 'Sugars / 100g'],
          ['fat_g', 'Fat / 100g'],
        ];
        for (const [k, label] of fieldsToCheck) {
          const ov = old100[k];
          const nv = new100[k];
          if (typeof ov === 'number' && typeof nv === 'number' && Math.abs(ov - nv) > Math.max(1, ov * 0.08)) {
            conflicts.push({
              field: k,
              label,
              existingValue: ov,
              existingSource: String(targetProduct.verificationStatus),
              incomingValue: nv,
              incomingSource: 'verified_packet',
              detectedAt: new Date().toISOString(),
            });
          }
        }

        const [updated] = await tx
          .update(packagedProducts)
          .set({
            productName: d.productName,
            brand: d.brand ?? targetProduct.brand,
            genericName: d.genericName ?? targetProduct.genericName,
            category: d.category ?? targetProduct.category,
            variant: d.variant ?? targetProduct.variant,
            flavour: d.flavour ?? targetProduct.flavour,
            netQuantity: d.netQuantity ?? targetProduct.netQuantity,
            quantityUnit: d.quantityUnit ?? targetProduct.quantityUnit,
            servingSize: d.servingSize ?? targetProduct.servingSize,
            servingSizeUnit: d.servingSizeUnit ?? targetProduct.servingSizeUnit,
            servingSizeLabel: d.servingSizeLabel ?? targetProduct.servingSizeLabel,
            servingsPerPack: d.servingsPerPack ?? targetProduct.servingsPerPack,
            nutritionPer100gJson: { ...old100, ...d.nutritionPer100gJson } as Record<string, number | null>,
            nutritionPerServingJson: {
              ...(targetProduct.nutritionPerServingJson as ProductNutritionMap),
              ...d.nutritionPerServingJson,
            } as Record<string, number | null>,
            ingredientsText: d.ingredientsText ?? targetProduct.ingredientsText,
            ingredientsJson: d.ingredientsText
              ? (ingredientsJson as unknown as Array<Record<string, unknown>>)
              : targetProduct.ingredientsJson,
            allergensJson: d.allergensJson.length ? d.allergensJson : targetProduct.allergensJson,
            tracesJson: d.tracesJson.length ? d.tracesJson : targetProduct.tracesJson,
            additivesJson: d.ingredientsText
              ? (additivesJson as unknown as Array<Record<string, unknown>>)
              : targetProduct.additivesJson,
            labelsJson: d.labelsJson.length ? d.labelsJson : targetProduct.labelsJson,
            vegStatus: d.vegStatus !== 'unknown' ? d.vegStatus : targetProduct.vegStatus,
            manufacturer: d.manufacturer ?? targetProduct.manufacturer,
            brandOwner: d.brandOwner ?? targetProduct.brandOwner,
            marketer: d.marketer ?? targetProduct.marketer,
            importer: d.importer ?? targetProduct.importer,
            manufacturerAddress: d.manufacturerAddress ?? targetProduct.manufacturerAddress,
            countryOfOrigin: d.countryOfOrigin ?? targetProduct.countryOfOrigin,
            fssaiLicenseNumber: d.fssaiLicenseNumber ?? targetProduct.fssaiLicenseNumber,
            batchNumber: d.batchNumber ?? targetProduct.batchNumber,
            manufacturingDate: d.manufacturingDate ?? targetProduct.manufacturingDate,
            packagingDate: d.packagingDate ?? targetProduct.packagingDate,
            bestBeforeDate: d.bestBeforeDate ?? targetProduct.bestBeforeDate,
            expiryDate: d.expiryDate ?? targetProduct.expiryDate,
            storageInstructions: d.storageInstructions ?? targetProduct.storageInstructions,
            preparationInstructions: d.preparationInstructions ?? targetProduct.preparationInstructions,
            customerCare: d.customerCare ?? targetProduct.customerCare,
            mrp: d.mrp ?? targetProduct.mrp,
            conflictsJson: conflicts as unknown as Array<Record<string, unknown>>,
            verificationStatus: 'verified_packet',
            lastVerifiedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(packagedProducts.id, targetProduct.id))
          .returning();
        targetProduct = updated;
      } else {
        const [inserted] = await tx
          .insert(packagedProducts)
          .values({
            barcode: d.barcode || null,
            productName: d.productName,
            brand: d.brand ?? null,
            genericName: d.genericName ?? null,
            category: d.category ?? null,
            variant: d.variant ?? null,
            flavour: d.flavour ?? null,
            netQuantity: d.netQuantity ?? null,
            quantityUnit: d.quantityUnit ?? null,
            servingSize: d.servingSize ?? null,
            servingSizeUnit: d.servingSizeUnit ?? 'g',
            servingSizeLabel: d.servingSizeLabel ?? null,
            servingsPerPack: d.servingsPerPack ?? null,
            nutritionPer100gJson: d.nutritionPer100gJson,
            nutritionPerServingJson: d.nutritionPerServingJson,
            ingredientsText: d.ingredientsText ?? null,
            ingredientsJson: ingredientsJson as unknown as Array<Record<string, unknown>>,
            allergensJson: d.allergensJson,
            tracesJson: d.tracesJson,
            additivesJson: additivesJson as unknown as Array<Record<string, unknown>>,
            labelsJson: d.labelsJson,
            vegStatus: d.vegStatus,
            manufacturer: d.manufacturer ?? null,
            brandOwner: d.brandOwner ?? null,
            marketer: d.marketer ?? null,
            importer: d.importer ?? null,
            manufacturerAddress: d.manufacturerAddress ?? null,
            countryOfOrigin: d.countryOfOrigin ?? null,
            fssaiLicenseNumber: d.fssaiLicenseNumber ?? null,
            batchNumber: d.batchNumber ?? null,
            manufacturingDate: d.manufacturingDate ?? null,
            packagingDate: d.packagingDate ?? null,
            bestBeforeDate: d.bestBeforeDate ?? null,
            expiryDate: d.expiryDate ?? null,
            storageInstructions: d.storageInstructions ?? null,
            preparationInstructions: d.preparationInstructions ?? null,
            customerCare: d.customerCare ?? null,
            mrp: d.mrp ?? null,
            verificationStatus: 'verified_packet',
            lastVerifiedAt: new Date(),
          })
          .returning();
        targetProduct = inserted;
      }

      await tx.insert(productSources).values({
        productId: targetProduct.id,
        sourceType: 'packet_ocr',
        sourceName: 'Verified physical packet scan',
        sourceUrl: null,
        sourceMetadataJson: {
          confirmedByUser: true,
          confirmedAt: new Date().toISOString(),
        },
      });

      await tx.insert(productScans).values({
        userId: userRow.id,
        productId: targetProduct.id,
        barcode: d.barcode ?? targetProduct.barcode,
        scanMethod: 'packet_ocr',
        frontImageDataUrl: d.frontImageDataUrl ?? null,
        nutritionImageDataUrl: d.nutritionImageDataUrl ?? null,
        ingredientImageDataUrl: d.ingredientImageDataUrl ?? null,
        extractedTextJson: { productName: d.productName, brand: d.brand ?? null },
        userCorrectionsJson: d.userCorrectionsJson ?? {},
      });

      return targetProduct;
    });

    res.status(201).json({ product: result });
  } catch (err) {
    console.error('POST /api/products/confirm failed:', err);
    res.status(500).json({ error: 'Failed to save verified product' });
  }
});

// ---------------- POST /api/products/:id/research (Google Search Grounding) ----------------
productsRouter.post('/:id/research', requireAuth, async (req: AuthRequest, res) => {
  if (!allowProdAi(req.user!.uid)) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute before researching again.' });
    return;
  }
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product id' });
    return;
  }
  if (!process.env['GEMINI_API_KEY']) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured. Check Settings > Secrets in AI Studio.',
    });
    return;
  }

  const parsed = productResearchRequestSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid research request' });
    return;
  }

  try {
    const [product] = await db
      .select()
      .from(packagedProducts)
      .where(eq(packagedProducts.id, id))
      .limit(1);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const searchSubject = [
      product.brand,
      product.productName,
      product.flavour,
      product.netQuantity ? `${product.netQuantity}${product.quantityUnit ?? 'g'}` : null,
      product.barcode ? `barcode ${product.barcode}` : null,
    ]
      .filter(Boolean)
      .join(' ');

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: `Research this exact packaged food/nutrition product online (prefer official manufacturer websites, Indian product pages when applicable, and recognized food databases): "${searchSubject}".
Summarize clearly:
1. Official product description & variant/flavour details.
2. Declared nutrition per serving and per 100g/ml (state "not found" if missing — never invent numbers).
3. Official ingredients & declared allergens.
4. Any FSSAI / manufacturer / country of origin / packaging details found.
5. Note any discrepancies compared to these stored values: ${JSON.stringify({
        servingSize: product.servingSize,
        nutritionPer100g: product.nutritionPer100gJson,
      })}.
Keep the summary concise, factual, and grounded only in search results.`,
      tools: [{ type: 'google_search' }],
      store: false,
    });

    const summary = interaction.output_text?.trim() ?? '';
    const citations: Array<{ url: string; title: string }> = [];
    const seenUrls = new Set<string>();
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url) {
                const safe = safeHttpsUrl(ann.url);
                if (safe && !seenUrls.has(safe)) {
                  seenUrls.add(safe);
                  citations.push({
                    url: safe,
                    title: ann.title || new URL(safe).hostname,
                  });
                }
              }
            }
          }
        }
      }
    }

    const retrievedAt = new Date();
    const savedSources = [];
    for (const c of citations.slice(0, 8)) {
      const [s] = await db
        .insert(productSources)
        .values({
          productId: product.id,
          sourceType: 'google_search',
          sourceName: c.title.slice(0, 160),
          sourceUrl: c.url,
          retrievedAt,
          sourceMetadataJson: {
            query: searchSubject,
            domain: new URL(c.url).hostname,
          },
        })
        .returning();
      savedSources.push(s);
    }

    await db
      .update(packagedProducts)
      .set({
        sourceMetadataJson: {
          ...(product.sourceMetadataJson ?? {}),
          lastWebResearchAt: retrievedAt.toISOString(),
          lastWebResearchSummary: summary.slice(0, 4000),
        },
        updatedAt: retrievedAt,
      })
      .where(eq(packagedProducts.id, product.id));

    res.json({
      summary,
      sources: citations,
      savedSources,
      retrievedAt: retrievedAt.toISOString(),
    });
  } catch (err) {
    console.error('POST /api/products/:id/research failed:', err);
    res.status(502).json({
      error: 'Web product research is temporarily unavailable. Please try again.',
    });
  }
});

// ---------------- POST /api/products/:id/enrich (Unified OFF v3/v2 + USDA + Grounded Company Details) ----------------
const ENRICH_EXTRACT_SCHEMA = {
  type: 'object',
  properties: {
    officialWebsiteUrl: { type: ['string', 'null'] },
    manufacturer: { type: ['string', 'null'] },
    brandOwner: { type: ['string', 'null'] },
    marketer: { type: ['string', 'null'] },
    importer: { type: ['string', 'null'] },
    manufacturerAddress: { type: ['string', 'null'] },
    countryOfOrigin: { type: ['string', 'null'] },
    fssaiLicenseNumber: { type: ['string', 'null'] },
    customerCare: { type: ['string', 'null'] },
    storageInstructions: { type: ['string', 'null'] },
    preparationInstructions: { type: ['string', 'null'] },
    description: { type: ['string', 'null'] },
    ingredientsText: { type: ['string', 'null'] },
    allergens: { type: 'array', items: { type: 'string' } },
    vegStatus: { type: 'string', enum: ['vegetarian', 'non_vegetarian', 'vegan', 'unknown'] },
    mrp: { type: ['number', 'null'] },
    servingSize: { type: ['number', 'null'] },
    servingSizeUnit: { type: ['string', 'null'] },
    netQuantity: { type: ['number', 'null'] },
    quantityUnit: { type: ['string', 'null'] },
    nutritionPer100g: {
      type: 'object',
      properties: {
        kcal: { type: ['number', 'null'] },
        protein_g: { type: ['number', 'null'] },
        carbs_g: { type: ['number', 'null'] },
        sugars_g: { type: ['number', 'null'] },
        added_sugars_g: { type: ['number', 'null'] },
        fiber_g: { type: ['number', 'null'] },
        fat_g: { type: ['number', 'null'] },
        sat_fat_g: { type: ['number', 'null'] },
        trans_fat_g: { type: ['number', 'null'] },
        sodium_mg: { type: ['number', 'null'] },
      },
      additionalProperties: false,
    },
  },
  required: ['vegStatus', 'allergens', 'nutritionPer100g'],
  additionalProperties: false,
};

function cleanShortStr(v: unknown, maxLen: number): string | null {
  if (typeof v !== 'string') return null;
  const trimmed = v.trim();
  if (!trimmed) return null;
  if (/^(not found|n\/a|unknown|none|null)$/i.test(trimmed)) return null;
  return trimmed.slice(0, maxLen);
}

productsRouter.post('/:id/enrich', requireAuth, async (req: AuthRequest, res) => {
  if (!allowProdAi(req.user!.uid)) {
    res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute before fetching again.' });
    return;
  }
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product id' });
    return;
  }

  try {
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const [product] = await db
      .select()
      .from(packagedProducts)
      .where(eq(packagedProducts.id, id))
      .limit(1);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const searchSubject = [
      product.brand,
      product.productName,
      product.flavour,
      product.netQuantity ? `${product.netQuantity}${product.quantityUnit ?? 'g'}` : null,
      product.barcode ? `barcode ${product.barcode}` : null,
    ]
      .filter(Boolean)
      .join(' ')
      .trim();

    const warnings: string[] = [];
    const retrievedAt = new Date();
    const isPacketVerified = product.verificationStatus === 'verified_packet';

    // Parallel external fetches: OFF v3/v2 + USDA + grounded Gemini web search
    const offTask = (async () => {
      const barcode = product.barcode?.replace(/\D/g, '') ?? '';
      const headers = { 'User-Agent': OFF_USER_AGENT };
      if (barcode.length >= 8) {
        for (const apiVer of ['v3', 'v2'] as const) {
          const r = await fetchWithRetry(
            `https://world.openfoodfacts.org/api/${apiVer}/product/${encodeURIComponent(barcode)}.json`,
            { headers },
          ).catch(() => null);
          if (r && r.ok) {
            const data = (await r.json()) as { status?: number | string; product?: Record<string, unknown> };
            if (data.product && (data.status === 1 || data.status === 'success' || data.product['code'])) {
              return { raw: data.product, apiVer };
            }
          }
        }
      }
      const q = [product.brand, product.productName].filter(Boolean).join(' ').trim();
      if (q.length < 2) return null;
      const offUrl = new URL('https://world.openfoodfacts.org/cgi/search.pl');
      offUrl.searchParams.set('search_terms', q);
      offUrl.searchParams.set('search_simple', '1');
      offUrl.searchParams.set('action', 'process');
      offUrl.searchParams.set('json', '1');
      offUrl.searchParams.set('cc', 'IN');
      offUrl.searchParams.set('lc', 'en');
      offUrl.searchParams.set('page_size', '5');
      const r = await fetchWithRetry(offUrl.toString(), { headers });
      if (!r.ok) {
        warnings.push(`Open Food Facts returned HTTP ${r.status}.`);
        return null;
      }
      const data = (await r.json()) as { products?: Array<Record<string, unknown>> };
      let best: { raw: Record<string, unknown>; score: number } | null = null;
      for (const item of data.products ?? []) {
        const candidateName = [item['brands'], item['product_name_en'] || item['product_name']].filter(Boolean).join(' ');
        const score = tokenOverlapScore(searchSubject, candidateName);
        if (score >= 0.5 && (!best || score > best.score)) {
          best = { raw: item, score };
        }
      }
      return best ? { raw: best.raw, apiVer: 'search' as const } : null;
    })();

    const usdaTask = (async () => {
      const apiKey = process.env['FDC_API_KEY'] || process.env['USDA_API_KEY'] || 'DEMO_KEY';
      const query = product.barcode?.replace(/\D/g, '') || [product.brand, product.productName].filter(Boolean).join(' ').trim();
      if (!query || query.length < 2) return null;
      const usdaUrl = new URL('https://api.nal.usda.gov/fdc/v1/foods/search');
      usdaUrl.searchParams.set('query', query);
      usdaUrl.searchParams.set('dataType', 'Branded');
      usdaUrl.searchParams.set('pageSize', '5');
      usdaUrl.searchParams.set('api_key', apiKey);
      const r = await fetchWithRetry(usdaUrl.toString());
      if (!r.ok) {
        if (r.status !== 429) warnings.push(`USDA FoodData Central returned HTTP ${r.status}.`);
        return null;
      }
      const data = (await r.json()) as { foods?: Array<Record<string, unknown>> };
      const foods = data.foods ?? [];
      if (product.barcode) {
        const exact = foods.find(
          (f) => String(f['gtinUpc'] ?? '').replace(/^0+/, '') === product.barcode!.replace(/^0+/, ''),
        );
        if (exact) return exact;
      }
      let best: { raw: Record<string, unknown>; score: number } | null = null;
      for (const f of foods) {
        const candidateName = [f['brandName'] || f['brandOwner'], f['description']].filter(Boolean).join(' ');
        const score = tokenOverlapScore(searchSubject, candidateName);
        if (score >= 0.5 && (!best || score > best.score)) {
          best = { raw: f, score };
        }
      }
      return best ? best.raw : null;
    })();

    const webTask = (async () => {
      if (!process.env['GEMINI_API_KEY']) {
        warnings.push('Company web lookup skipped (Gemini API key not configured).');
        return null;
      }
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: `Search official manufacturer/brand websites and reliable Indian food product pages for this exact packaged food/nutrition product: "${searchSubject}".
Report ONLY explicitly published facts (write "not found" if missing — NEVER guess or invent numbers):
- Official company/brand product webpage URL
- Manufacturer name, Brand owner, Marketer, Importer, and full address (if published)
- FSSAI license number (if published)
- Country of origin & customer care email/phone
- Official description, storage instructions, preparation instructions
- Full ingredients & declared allergens
- Veg/non-veg/vegan status & MRP (INR)
- Serving size, net quantity, and declared nutrition per 100g/ml (energy kcal, protein, carbs, sugars, added sugars, fiber, fat, saturated fat, trans fat, sodium mg).`,
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const summary = interaction.output_text?.trim() ?? '';
      const citations: Array<{ url: string; title: string }> = [];
      const seenUrls = new Set<string>();
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url) {
                  const safe = safeStrictHttpsUrl(ann.url);
                  if (safe && !seenUrls.has(safe)) {
                    seenUrls.add(safe);
                    citations.push({ url: safe, title: ann.title || new URL(safe).hostname });
                  }
                }
              }
            }
          }
        }
      }

      let extracted: Record<string, unknown> | null = null;
      if (summary) {
        try {
          const extInteraction = await ai.interactions.create({
            model: GEMINI_MODEL,
            input: `Extract structured product facts STRICTLY from the research notes and citation URLs below. Use null whenever a fact is missing or says "not found". Never invent numbers or URLs.\n\nCITATIONS:\n${citations
              .map((c) => `- ${c.title}: ${c.url}`)
              .join('\n')}\n\nRESEARCH NOTES:\n${summary.slice(0, 6000)}`,
            response_format: {
              type: 'json_schema',
              name: 'enriched_product_fields',
              schema: ENRICH_EXTRACT_SCHEMA,
              strict: true,
            } as unknown as Record<string, unknown>,
            generation_config: { thinking_level: 'low' },
            store: false,
          });
          if (extInteraction.output_text) {
            extracted = JSON.parse(extInteraction.output_text) as Record<string, unknown>;
          }
        } catch (err) {
          console.warn('POST /api/products/:id/enrich structured extraction skipped:', err);
        }
      }

      return { summary, citations, extracted };
    })();

    const [offRes, usdaRes, webRes] = await Promise.allSettled([offTask, usdaTask, webTask]);
    const offHit = offRes.status === 'fulfilled' ? offRes.value : null;
    const usdaHit = usdaRes.status === 'fulfilled' ? usdaRes.value : null;
    const webHit = webRes.status === 'fulfilled' ? webRes.value : null;
    if (offRes.status === 'rejected') warnings.push('Open Food Facts lookup timed out.');
    if (usdaRes.status === 'rejected') warnings.push('USDA lookup timed out.');
    if (webRes.status === 'rejected') warnings.push('Company web lookup failed.');

    // Safe merge into existing product row
    const existingMeta = (product.sourceMetadataJson ?? {}) as Record<string, unknown>;
    const existingPhotoLabels =
      existingMeta['photoLabelsJson'] && typeof existingMeta['photoLabelsJson'] === 'object'
        ? { ...(existingMeta['photoLabelsJson'] as Record<string, string>) }
        : {};
    const mergedImages = [...(product.productImagesJson ?? [])].filter((u) => !!safeStrictHttpsUrl(u));
    const initialImageCount = mergedImages.length;

    const mergePhotos = (urls: string[], labelMap?: Record<string, string>) => {
      for (const rawUrl of urls) {
        const u = safeStrictHttpsUrl(rawUrl);
        if (!u) continue;
        if (!mergedImages.includes(u) && mergedImages.length < 10) {
          mergedImages.push(u);
          existingPhotoLabels[u] = labelMap?.[u] ?? existingPhotoLabels[u] ?? 'Product photo';
        } else if (labelMap?.[u] && (!existingPhotoLabels[u] || existingPhotoLabels[u] === 'Product photo')) {
          existingPhotoLabels[u] = labelMap[u];
        }
      }
    };

    const existingNut100 = { ...(product.nutritionPer100gJson ?? {}) } as Record<string, number | null>;
    const existingNutSrv = { ...(product.nutritionPerServingJson ?? {}) } as Record<string, number | null>;
    const conflicts: ProductConflictRecord[] = [
      ...((product.conflictsJson ?? []) as unknown as ProductConflictRecord[]),
    ];
    const fieldsUpdated = new Set<string>();
    const patch: Partial<typeof packagedProducts.$inferInsert> = {};

    const maybeSetText = (
      field: keyof typeof packagedProducts.$inferInsert,
      label: string,
      incomingRaw: unknown,
      sourceName: string,
      maxLen = 300,
    ) => {
      const incoming = cleanShortStr(incomingRaw, maxLen);
      if (!incoming) return;
      const current = (patch[field] ?? product[field as keyof typeof product]) as string | null | undefined;
      if (!current || !String(current).trim()) {
        (patch as Record<string, unknown>)[field] = incoming;
        fieldsUpdated.add(label);
      } else if (
        isPacketVerified &&
        String(current).trim().toLowerCase() !== incoming.toLowerCase() &&
        ['manufacturer', 'fssaiLicenseNumber', 'countryOfOrigin', 'brandOwner'].includes(String(field))
      ) {
        const already = conflicts.some(
          (c) => c.field === String(field) && c.incomingSource === sourceName && c.incomingValue === incoming,
        );
        if (!already) {
          conflicts.push({
            field: String(field),
            label,
            existingValue: String(current),
            existingSource: 'packet_ocr',
            incomingValue: incoming,
            incomingSource: sourceName,
            detectedAt: retrievedAt.toISOString(),
          });
        }
      }
    };

    const maybeSetNum = (
      field: keyof typeof packagedProducts.$inferInsert,
      label: string,
      incomingRaw: unknown,
    ) => {
      const incoming = numOrNull(incomingRaw);
      if (incoming === null || incoming <= 0) return;
      const current = (patch[field] ?? product[field as keyof typeof product]) as number | null | undefined;
      if (current === null || current === undefined || Number(current) <= 0) {
        (patch as Record<string, unknown>)[field] = incoming;
        fieldsUpdated.add(label);
      }
    };

    const mergeNutritionMap = (
      target: Record<string, number | null>,
      incoming: Record<string, number | null | undefined> | undefined,
      sourceName: string,
      isPer100: boolean,
    ) => {
      if (!incoming) return;
      let addedAny = false;
      for (const [k, rawVal] of Object.entries(incoming)) {
        const v = numOrNull(rawVal);
        if (v === null) continue;
        const curr = target[k];
        if (curr === null || curr === undefined) {
          target[k] = v;
          addedAny = true;
        } else if (
          isPer100 &&
          isPacketVerified &&
          (k === 'kcal' || k === 'protein_g') &&
          Math.abs(curr - v) > Math.max(1.5, curr * 0.15)
        ) {
          const already = conflicts.some(
            (c) => c.field === `nutritionPer100g.${k}` && c.incomingSource === sourceName,
          );
          if (!already) {
            conflicts.push({
              field: `nutritionPer100g.${k}`,
              label: k === 'kcal' ? 'Energy per 100g (kcal)' : 'Protein per 100g (g)',
              existingValue: curr,
              existingSource: 'packet_ocr',
              incomingValue: v,
              incomingSource: sourceName,
              detectedAt: retrievedAt.toISOString(),
            });
          }
        }
      }
      if (addedAny) fieldsUpdated.add(isPer100 ? 'nutrition per 100g' : 'nutrition per serving');
    };

    const newSourcesToInsert: Array<{
      sourceType: string;
      sourceName: string;
      sourceUrl: string | null;
      sourceMetadataJson: Record<string, unknown>;
    }> = [];
    const enrichedSourceTags: string[] = [];

    // Merge OFF hit
    if (offHit) {
      const norm = normalizeOffV3Product(offHit.raw, product.barcode ?? undefined);
      const offPhotos = extractOffPhotosWithLabels(offHit.raw);
      mergePhotos(offPhotos.images, offPhotos.labels);
      const op = norm.product;
      maybeSetText('brand', 'brand', op.brand, 'Open Food Facts', 120);
      maybeSetText('genericName', 'generic name', op.genericName, 'Open Food Facts', 120);
      maybeSetText('category', 'category', op.category, 'Open Food Facts', 80);
      maybeSetText('manufacturer', 'manufacturer', op.manufacturer, 'Open Food Facts', 200);
      maybeSetText('brandOwner', 'brand owner', op.brandOwner, 'Open Food Facts', 200);
      maybeSetText('countryOfOrigin', 'country of origin', op.countryOfOrigin, 'Open Food Facts', 100);
      maybeSetText('ingredientsText', 'ingredients', op.ingredientsText, 'Open Food Facts', 4000);
      maybeSetText('servingSizeLabel', 'serving label', op.servingSizeLabel, 'Open Food Facts', 80);
      maybeSetText('quantityUnit', 'quantity unit', op.quantityUnit, 'Open Food Facts', 24);
      maybeSetNum('servingSize', 'serving size', op.servingSize);
      maybeSetNum('netQuantity', 'net quantity', op.netQuantity);
      maybeSetNum('servingsPerPack', 'servings per pack', op.servingsPerPack);
      if (product.vegStatus === 'unknown' && op.vegStatus !== 'unknown') {
        patch.vegStatus = op.vegStatus;
        fieldsUpdated.add('veg status');
      }
      if (!product.novaGroup && op.novaGroup) {
        patch.novaGroup = op.novaGroup;
        fieldsUpdated.add('NOVA group');
      }
      if (!product.nutriscoreGrade && op.nutriscoreGrade) {
        patch.nutriscoreGrade = op.nutriscoreGrade;
        fieldsUpdated.add('Nutri-Score');
      }
      if ((!product.allergensJson || !product.allergensJson.length) && op.allergensJson?.length) {
        patch.allergensJson = op.allergensJson;
        fieldsUpdated.add('allergens');
      }
      if ((!product.tracesJson || !product.tracesJson.length) && op.tracesJson?.length) {
        patch.tracesJson = op.tracesJson;
      }
      if ((!product.labelsJson || !product.labelsJson.length) && op.labelsJson?.length) {
        patch.labelsJson = op.labelsJson;
      }
      if ((!product.additivesJson || !product.additivesJson.length) && op.additivesJson?.length) {
        patch.additivesJson = op.additivesJson;
        fieldsUpdated.add('additives');
      }
      mergeNutritionMap(existingNut100, op.nutritionPer100gJson, 'Open Food Facts', true);
      mergeNutritionMap(existingNutSrv, op.nutritionPerServingJson, 'Open Food Facts', false);
      enrichedSourceTags.push(`Open Food Facts (${offHit.apiVer})`);
      newSourcesToInsert.push({
        sourceType: 'openfoodfacts',
        sourceName: `Open Food Facts (${offHit.apiVer})`,
        sourceUrl: norm.sourceUrl,
        sourceMetadataJson: { enrichedAt: retrievedAt.toISOString(), photosFound: offPhotos.images.length },
      });
    }

    // Merge USDA hit
    if (usdaHit) {
      const norm = normalizeUsdaBranded(usdaHit);
      const up = norm.product;
      maybeSetText('brand', 'brand', up.brand, 'USDA FoodData Central', 120);
      maybeSetText('category', 'category', up.category, 'USDA FoodData Central', 80);
      maybeSetText('manufacturer', 'manufacturer', up.manufacturer, 'USDA FoodData Central', 200);
      maybeSetText('countryOfOrigin', 'country of origin', up.countryOfOrigin, 'USDA FoodData Central', 100);
      maybeSetText('ingredientsText', 'ingredients', up.ingredientsText, 'USDA FoodData Central', 4000);
      maybeSetNum('servingSize', 'serving size', up.servingSize);
      maybeSetText('servingSizeLabel', 'serving label', up.servingSizeLabel, 'USDA FoodData Central', 80);
      mergeNutritionMap(existingNut100, up.nutritionPer100gJson, 'USDA FoodData Central', true);
      enrichedSourceTags.push('USDA FoodData Central');
      newSourcesToInsert.push({
        sourceType: 'usda',
        sourceName: norm.sourceName,
        sourceUrl: norm.sourceUrl,
        sourceMetadataJson: { enrichedAt: retrievedAt.toISOString(), fdcId: usdaHit['fdcId'] },
      });
    }

    // Merge grounded web company research
    let officialWebsiteUrl = safeStrictHttpsUrl(existingMeta['officialWebsiteUrl']);
    if (webHit) {
      const ext = webHit.extracted;
      if (ext) {
        const candidateSite = safeStrictHttpsUrl(ext['officialWebsiteUrl']);
        if (candidateSite && isLikelyOfficialBrandUrl(candidateSite) && !officialWebsiteUrl) {
          officialWebsiteUrl = candidateSite;
          fieldsUpdated.add('official website');
        }
        maybeSetText('manufacturer', 'manufacturer', ext['manufacturer'], 'Company web research', 200);
        maybeSetText('brandOwner', 'brand owner', ext['brandOwner'], 'Company web research', 200);
        maybeSetText('marketer', 'marketer', ext['marketer'], 'Company web research', 200);
        maybeSetText('importer', 'importer', ext['importer'], 'Company web research', 200);
        maybeSetText('manufacturerAddress', 'company address', ext['manufacturerAddress'], 'Company web research', 400);
        maybeSetText('countryOfOrigin', 'country of origin', ext['countryOfOrigin'], 'Company web research', 100);
        maybeSetText('fssaiLicenseNumber', 'FSSAI license', ext['fssaiLicenseNumber'], 'Company web research', 60);
        maybeSetText('customerCare', 'customer care', ext['customerCare'], 'Company web research', 240);
        maybeSetText('storageInstructions', 'storage instructions', ext['storageInstructions'], 'Company web research', 600);
        maybeSetText('preparationInstructions', 'preparation instructions', ext['preparationInstructions'], 'Company web research', 600);
        maybeSetText('description', 'description', ext['description'], 'Company web research', 1200);
        maybeSetText('ingredientsText', 'ingredients', ext['ingredientsText'], 'Company web research', 4000);
        maybeSetText('quantityUnit', 'quantity unit', ext['quantityUnit'], 'Company web research', 24);
        maybeSetNum('servingSize', 'serving size', ext['servingSize']);
        maybeSetNum('netQuantity', 'net quantity', ext['netQuantity']);
        maybeSetNum('mrp', 'MRP', ext['mrp']);
        const veg = cleanShortStr(ext['vegStatus'], 30);
        if (
          (!patch.vegStatus && product.vegStatus === 'unknown') &&
          veg &&
          ['vegetarian', 'non_vegetarian', 'vegan'].includes(veg)
        ) {
          patch.vegStatus = veg;
          fieldsUpdated.add('veg status');
        }
        const rawAllergens = Array.isArray(ext['allergens'])
          ? (ext['allergens'] as unknown[]).map((x) => cleanShortStr(x, 60)).filter((x): x is string => !!x)
          : [];
        if ((!product.allergensJson?.length && !patch.allergensJson?.length) && rawAllergens.length) {
          patch.allergensJson = rawAllergens.slice(0, 20);
          fieldsUpdated.add('allergens');
        }
        if (ext['nutritionPer100g'] && typeof ext['nutritionPer100g'] === 'object') {
          mergeNutritionMap(
            existingNut100,
            ext['nutritionPer100g'] as Record<string, number | null>,
            'Company web research',
            true,
          );
        }
      }

      if (!officialWebsiteUrl) {
        const firstOfficial = webHit.citations.find((c) => isLikelyOfficialBrandUrl(c.url));
        if (firstOfficial) {
          officialWebsiteUrl = firstOfficial.url;
          fieldsUpdated.add('official website');
        }
      }

      enrichedSourceTags.push('Google Search Grounding');
      for (const c of webHit.citations.slice(0, 8)) {
        const isOfficial = officialWebsiteUrl && new URL(c.url).hostname === new URL(officialWebsiteUrl).hostname;
        newSourcesToInsert.push({
          sourceType: isOfficial ? 'manufacturer' : 'google_search',
          sourceName: c.title.slice(0, 160),
          sourceUrl: c.url,
          sourceMetadataJson: {
            query: searchSubject,
            domain: new URL(c.url).hostname,
            enrichedAt: retrievedAt.toISOString(),
          },
        });
      }
    }

    const finalIngredientsText = (patch.ingredientsText ?? product.ingredientsText) as string | null;
    if (patch.ingredientsText && (!product.ingredientsJson || !product.ingredientsJson.length)) {
      patch.ingredientsJson = parseIngredientsList(finalIngredientsText) as unknown as Array<Record<string, unknown>>;
    }
    if (patch.ingredientsText && (!product.additivesJson || !product.additivesJson.length) && !patch.additivesJson) {
      patch.additivesJson = extractAdditives(finalIngredientsText, product.labelsJson ?? [], 'Enriched source') as unknown as Array<Record<string, unknown>>;
    }

    const imagesAdded = Math.max(0, mergedImages.length - initialImageCount);

    // Deduplicate and insert newly discovered sources
    const currentSources = await db
      .select()
      .from(productSources)
      .where(eq(productSources.productId, product.id))
      .orderBy(desc(productSources.retrievedAt));
    const existingUrls = new Set(currentSources.map((s) => (s.sourceUrl ?? '').toLowerCase()));
    const insertedSources: typeof currentSources = [];
    for (const s of newSourcesToInsert) {
      const key = (s.sourceUrl ?? '').toLowerCase();
      if (key && existingUrls.has(key)) continue;
      if (key) existingUrls.add(key);
      const [row] = await db
        .insert(productSources)
        .values({
          productId: product.id,
          sourceType: s.sourceType,
          sourceName: s.sourceName,
          sourceUrl: s.sourceUrl,
          retrievedAt,
          sourceMetadataJson: s.sourceMetadataJson,
        })
        .returning();
      if (row) insertedSources.push(row);
    }

    const updatedMeta: Record<string, unknown> = {
      ...existingMeta,
      photoLabelsJson: existingPhotoLabels,
      lastEnrichedAt: retrievedAt.toISOString(),
      lastEnrichedSources: enrichedSourceTags,
      ...(officialWebsiteUrl ? { officialWebsiteUrl } : {}),
      ...(webHit?.summary
        ? {
            lastWebResearchAt: retrievedAt.toISOString(),
            lastWebResearchSummary: webHit.summary.slice(0, 4000),
          }
        : {}),
    };

    const [updated] = await db
      .update(packagedProducts)
      .set({
        ...patch,
        nutritionPer100gJson: existingNut100,
        nutritionPerServingJson: existingNutSrv,
        productImagesJson: mergedImages,
        conflictsJson: conflicts as unknown as Array<Record<string, unknown>>,
        sourceMetadataJson: updatedMeta,
        updatedAt: retrievedAt,
      })
      .where(eq(packagedProducts.id, product.id))
      .returning();

    const fav = await db
      .select({ id: userFavoriteProducts.id })
      .from(userFavoriteProducts)
      .where(and(eq(userFavoriteProducts.userId, userRow.id), eq(userFavoriteProducts.productId, id)))
      .limit(1);

    const allSources = [...insertedSources, ...currentSources];

    res.json({
      product: {
        ...updated,
        isFavorite: fav.length > 0,
        sources: allSources,
      },
      summary: webHit?.summary ?? '',
      sources: webHit?.citations ?? [],
      savedSources: allSources,
      imagesAdded,
      fieldsUpdated: Array.from(fieldsUpdated),
      sourcesChecked: enrichedSourceTags,
      warnings,
      retrievedAt: retrievedAt.toISOString(),
    });
  } catch (err) {
    console.error('POST /api/products/:id/enrich failed:', err);
    res.status(502).json({
      error: 'Failed to fetch company details and photos. Please try again.',
    });
  }
});

// ---------------- GET /api/products/:id ----------------
productsRouter.get('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product id' });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const [product] = await db
      .select()
      .from(packagedProducts)
      .where(eq(packagedProducts.id, id))
      .limit(1);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const sources = await db
      .select()
      .from(productSources)
      .where(eq(productSources.productId, id))
      .orderBy(desc(productSources.retrievedAt));

    const fav = await db
      .select({ id: userFavoriteProducts.id })
      .from(userFavoriteProducts)
      .where(and(eq(userFavoriteProducts.userId, userRow.id), eq(userFavoriteProducts.productId, id)))
      .limit(1);

    res.json({
      product: {
        ...product,
        isFavorite: fav.length > 0,
        sources,
      },
    });
  } catch (err) {
    console.error('GET /api/products/:id failed:', err);
    res.status(500).json({ error: 'Failed to load product details' });
  }
});

// ---------------- POST /api/products/:id/favorite ----------------
productsRouter.post('/:id/favorite', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product id' });
      return;
    }
    const userRow = await getUserRow(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const existing = await db
      .select()
      .from(userFavoriteProducts)
      .where(and(eq(userFavoriteProducts.userId, userRow.id), eq(userFavoriteProducts.productId, id)))
      .limit(1);

    if (existing[0]) {
      await db
        .delete(userFavoriteProducts)
        .where(
          and(
            eq(userFavoriteProducts.id, existing[0].id),
            eq(userFavoriteProducts.userId, userRow.id),
          ),
        );
      res.json({ isFavorite: false });
      return;
    }

    const [exists] = await db
      .select({ id: packagedProducts.id })
      .from(packagedProducts)
      .where(eq(packagedProducts.id, id))
      .limit(1);
    if (!exists) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    await db
      .insert(userFavoriteProducts)
      .values({ userId: userRow.id, productId: id })
      .onConflictDoNothing();
    res.json({ isFavorite: true });
  } catch (err) {
    console.error('POST /api/products/:id/favorite failed:', err);
    res.status(500).json({ error: 'Failed to update favorite product' });
  }
});
