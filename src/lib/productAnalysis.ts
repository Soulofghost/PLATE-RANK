import type {
  EditableFoodItem,
  GoalType,
  PackagedProduct,
  ProductAdditiveInfo,
  ProductAnalysisResult,
  ProductIngredientInfo,
  ProductNutritionMap,
} from '../types/index.ts';
import { safeRandomId } from './id.ts';

export const PRODUCT_CATEGORIES = [
  'Protein powder',
  'Whey isolate',
  'Whey concentrate',
  'Mass gainer',
  'Protein bar',
  'Protein chips',
  'Oats & cereal',
  'Peanut butter',
  'Biscuits & snacks',
  'Beverage & juice',
  'Dairy & yogurt',
  'Ready to eat',
  'Electrolyte & hydration',
  'Creatine & supplement',
  'Packaged food',
] as const;

export const COMMON_ALLERGENS = [
  'milk',
  'soy',
  'wheat',
  'gluten',
  'peanuts',
  'tree nuts',
  'eggs',
  'fish',
  'crustaceans',
  'sesame',
] as const;

export const VERIFICATION_LABELS: Record<string, string> = {
  verified_packet: 'Verified on physical packet',
  confirmed_manufacturer: 'Confirmed by manufacturer',
  structured_database: 'Found in structured database',
  secondary_source: 'Found on secondary source',
  ocr_pending: 'Extracted using OCR, awaiting confirmation',
  not_verified: 'Not verified',
  not_available: 'Not available',
};

const INGREDIENT_GUIDE: Array<{
  pattern: RegExp;
  category: string;
  purpose: string;
  note?: string;
}> = [
  {
    pattern: /whey protein isolate/i,
    category: 'Protein source',
    purpose: 'Fast-digesting dairy protein filtered for lower lactose and fat.',
  },
  {
    pattern: /whey protein concentrate/i,
    category: 'Protein source',
    purpose: 'Dairy-derived protein containing small amounts of milk sugar (lactose) and fat.',
  },
  {
    pattern: /milk solids|skimmed milk|whole milk powder/i,
    category: 'Dairy base',
    purpose: 'Provides body, protein, lactose, and milky flavour.',
  },
  {
    pattern: /maltodextrin/i,
    category: 'Carbohydrate / bulking agent',
    purpose: 'Quickly digested starch-derived carbohydrate used for energy or texture.',
    note: 'Raises glycemic load when used as a primary ingredient.',
  },
  {
    pattern: /sucralose|ins\s*955|e955/i,
    category: 'Non-nutritive sweetener',
    purpose: 'Provides sweetness without adding sugar calories.',
  },
  {
    pattern: /stevia|steviol|ins\s*960|e960/i,
    category: 'Plant-derived sweetener',
    purpose: 'Sweetener extracted from stevia leaves with negligible calories.',
  },
  {
    pattern: /aspartame|ins\s*951|e951/i,
    category: 'Non-nutritive sweetener',
    purpose: 'Low-calorie intense sweetener used in sugar-free formulations.',
    note: 'Contains a source of phenylalanine.',
  },
  {
    pattern: /acesulfame|ace-k|ins\s*950|e950/i,
    category: 'Non-nutritive sweetener',
    purpose: 'Blended sweetener used to balance sweetness profile.',
  },
  {
    pattern: /soy lecithin|sunflower lecithin|lecithin|ins\s*322|e322/i,
    category: 'Emulsifier',
    purpose: 'Helps powders disperse easily in water/milk and stabilizes fat-water blends.',
  },
  {
    pattern: /cocoa|chocolate liquor/i,
    category: 'Flavouring',
    purpose: 'Adds chocolate flavour, colour, and naturally occurring polyphenols.',
  },
  {
    pattern: /palm oil|palmolein/i,
    category: 'Fat / oil',
    purpose: 'Provides shelf stability and texture; higher in saturated fat than many liquid oils.',
  },
  {
    pattern: /sugar|sucrose|dextrose|glucose syrup|invert sugar|jaggery/i,
    category: 'Added sweetener',
    purpose: 'Adds sweetness, energy (4 kcal/g), and browning/texture.',
  },
  {
    pattern: /xanthan gum|guar gum|carrageenan|ins\s*415|ins\s*412|ins\s*407/i,
    category: 'Thickener / stabilizer',
    purpose: 'Improves shake thickness, suspension, and mouthfeel.',
  },
  {
    pattern: /sodium benzoate|potassium sorbate|citric acid|ins\s*211|ins\s*202|ins\s*330/i,
    category: 'Preservative / acidity regulator',
    purpose: 'Helps maintain freshness, pH balance, and shelf stability.',
  },
  {
    pattern: /colour|color|caramel|tartrazine|sunset yellow|ins\s*1\d{2}/i,
    category: 'Food colour',
    purpose: 'Adjusts visual appearance of the product.',
  },
];

const ADDITIVE_LOOKUP: Record<string, { name: string; fn: string; purpose: string }> = {
  '322': { name: 'Lecithin', fn: 'Emulsifier', purpose: 'Improves mixability and fat-water stability.' },
  '330': { name: 'Citric Acid', fn: 'Acidity regulator', purpose: 'Controls tartness and pH.' },
  '407': { name: 'Carrageenan', fn: 'Thickener / stabilizer', purpose: 'Prevents settling in beverages.' },
  '412': { name: 'Guar Gum', fn: 'Thickener / stabilizer', purpose: 'Adds viscosity and creaminess.' },
  '415': { name: 'Xanthan Gum', fn: 'Thickener / stabilizer', purpose: 'Maintains suspension and texture.' },
  '471': { name: 'Mono- and diglycerides of fatty acids', fn: 'Emulsifier', purpose: 'Blends fat and water phases.' },
  '500': { name: 'Sodium Carbonates', fn: 'Raising agent / acidity regulator', purpose: 'Aids leavening or pH control.' },
  '551': { name: 'Silicon Dioxide', fn: 'Anti-caking agent', purpose: 'Prevents clumping in dry powders.' },
  '950': { name: 'Acesulfame Potassium', fn: 'Sweetener', purpose: 'Adds non-caloric sweetness.' },
  '951': { name: 'Aspartame', fn: 'Sweetener', purpose: 'Adds intense low-calorie sweetness.' },
  '955': { name: 'Sucralose', fn: 'Sweetener', purpose: 'Adds sweetness without sugar calories.' },
  '960': { name: 'Steviol Glycosides', fn: 'Sweetener', purpose: 'Plant-derived sweetening agent.' },
  '202': { name: 'Potassium Sorbate', fn: 'Preservative', purpose: 'Inhibits mold and yeast growth.' },
  '211': { name: 'Sodium Benzoate', fn: 'Preservative', purpose: 'Extends shelf life in acidic products.' },
  '150d': { name: 'Sulphite Ammonia Caramel', fn: 'Colour', purpose: 'Provides brown colouring.' },
  '102': { name: 'Tartrazine', fn: 'Colour', purpose: 'Provides yellow colouring.' },
  '110': { name: 'Sunset Yellow FCF', fn: 'Colour', purpose: 'Provides orange-yellow colouring.' },
  '300': { name: 'Ascorbic Acid', fn: 'Antioxidant / Vitamin C', purpose: 'Protects against oxidation.' },
};

export function parseIngredientsList(ingredientsText: string | null | undefined): ProductIngredientInfo[] {
  if (!ingredientsText || !ingredientsText.trim()) return [];
  // Split cleanly on top-level commas, respecting parenthetical sub-lists
  const parts: string[] = [];
  let buf = '';
  let depth = 0;
  for (const ch of ingredientsText) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      if (buf.trim()) parts.push(buf.trim());
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) parts.push(buf.trim());

  return parts.map((raw) => {
    const clean = raw.replace(/\.$/, '').trim();
    const match = INGREDIENT_GUIDE.find((g) => g.pattern.test(clean));
    if (match) {
      return {
        name: clean,
        category: match.category,
        purpose: match.purpose,
        note: match.note,
      };
    }
    return { name: clean };
  });
}

export function extractAdditives(
  ingredientsText: string | null | undefined,
  existingTags: string[] = [],
  source = 'Label text / database tag',
): ProductAdditiveInfo[] {
  const found = new Map<string, ProductAdditiveInfo>();
  const combined = `${ingredientsText ?? ''} ${existingTags.join(' ')}`;
  const regex = /\b(?:INS\s*|E)(\d{3,4}[a-z]?)\b/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(combined)) !== null) {
    const rawCode = m[1].toLowerCase();
    const display = `INS/E${rawCode.toUpperCase()}`;
    if (!found.has(rawCode)) {
      const info = ADDITIVE_LOOKUP[rawCode];
      found.set(rawCode, {
        code: display,
        name: info?.name ?? `Additive ${rawCode.toUpperCase()}`,
        function: info?.fn ?? 'Declared food additive',
        purpose: info?.purpose ?? 'Used for formulation stability, flavour, texture, or preservation.',
        source,
      });
    }
  }
  return Array.from(found.values());
}

export function scaleNutritionMap(
  base: ProductNutritionMap | null | undefined,
  factor: number,
): ProductNutritionMap {
  if (!base || !Number.isFinite(factor) || factor < 0) return {};
  const out: ProductNutritionMap = {};
  for (const [k, v] of Object.entries(base)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      out[k] = Math.round(v * factor * 100) / 100;
    } else {
      out[k] = null;
    }
  }
  return out;
}

/**
 * Computes consistent nutrition panels: per 100g/ml, per serving, per entire package, and custom qty.
 * Preserves null for unavailable fields rather than turning missing data into 0.
 */
export function computeProductNutritionViews(
  product: Pick<
    PackagedProduct,
    | 'nutritionPer100gJson'
    | 'nutritionPerServingJson'
    | 'servingSize'
    | 'netQuantity'
    | 'quantityUnit'
    | 'servingsPerPack'
  >,
  customGramsOrMl?: number | null,
) {
  const per100Input = product.nutritionPer100gJson ?? {};
  const perServingInput = product.nutritionPerServingJson ?? {};
  const hasPer100 = Object.values(per100Input).some((v) => typeof v === 'number');
  const hasPerServing = Object.values(perServingInput).some((v) => typeof v === 'number');
  const servingG = product.servingSize && product.servingSize > 0 ? product.servingSize : null;

  let per100: ProductNutritionMap = hasPer100 ? { ...per100Input } : {};
  let perServing: ProductNutritionMap = hasPerServing ? { ...perServingInput } : {};

  if (hasPer100 && !hasPerServing && servingG) {
    perServing = scaleNutritionMap(per100, servingG / 100);
  } else if (!hasPer100 && hasPerServing && servingG) {
    per100 = scaleNutritionMap(perServing, 100 / servingG);
  }

  // Normalize package total weight in g/ml if possible
  let totalPackBaseQty: number | null = null;
  if (product.netQuantity && product.netQuantity > 0) {
    const u = (product.quantityUnit ?? 'g').toLowerCase();
    if (u === 'kg' || u === 'l') totalPackBaseQty = product.netQuantity * 1000;
    else if (u === 'g' || u === 'ml') totalPackBaseQty = product.netQuantity;
  }

  const effectiveServings =
    product.servingsPerPack && product.servingsPerPack > 0
      ? product.servingsPerPack
      : totalPackBaseQty && servingG
        ? Math.round((totalPackBaseQty / servingG) * 10) / 10
        : null;

  const perPackage: ProductNutritionMap =
    Object.values(per100).some((v) => typeof v === 'number') && totalPackBaseQty
      ? scaleNutritionMap(per100, totalPackBaseQty / 100)
      : Object.values(perServing).some((v) => typeof v === 'number') && effectiveServings
        ? scaleNutritionMap(perServing, effectiveServings)
        : {};

  const customAmount = customGramsOrMl && customGramsOrMl > 0 ? customGramsOrMl : servingG ?? 100;
  const forCustom: ProductNutritionMap =
    Object.values(per100).some((v) => typeof v === 'number')
      ? scaleNutritionMap(per100, customAmount / 100)
      : Object.values(perServing).some((v) => typeof v === 'number') && servingG
        ? scaleNutritionMap(perServing, customAmount / servingG)
        : {};

  return {
    per100,
    perServing,
    perPackage,
    forCustom,
    effectiveServings,
    servingG,
    totalPackBaseQty,
  };
}

export function checkUserAllergens(
  product: Pick<PackagedProduct, 'allergensJson' | 'tracesJson' | 'ingredientsText'>,
  userAllergies: string[] = [],
): string[] {
  if (!userAllergies.length) return [];
  const containsText = (product.allergensJson ?? []).join(' ').toLowerCase();
  const tracesText = (product.tracesJson ?? []).join(' ').toLowerCase();
  const ingText = (product.ingredientsText ?? '').toLowerCase();
  const warnings: string[] = [];
  for (const raw of userAllergies) {
    const a = raw.trim().toLowerCase();
    if (!a) continue;
    if (containsText.includes(a) || ingText.includes(a)) {
      warnings.push(`Contains declared ${raw}`);
    } else if (tracesText.includes(a)) {
      warnings.push(`May contain traces of ${raw}`);
    }
  }
  return warnings;
}

/**
 * Goal-aligned product evaluation kept explicitly SEPARATE from the meal Plate Score.
 */
export function evaluateProductForGoal(
  product: PackagedProduct,
  goalType: GoalType,
  userAllergies: string[] = [],
): ProductAnalysisResult {
  const views = computeProductNutritionViews(product);
  const serving = views.perServing;
  const per100 = views.per100;

  const ref = Object.values(serving).some((v) => typeof v === 'number') ? serving : per100;
  const kcal = typeof ref.kcal === 'number' ? ref.kcal : null;
  const protein = typeof ref.protein_g === 'number' ? ref.protein_g : null;
  const sugars = typeof ref.sugars_g === 'number' ? ref.sugars_g : null;
  const fiber = typeof ref.fiber_g === 'number' ? ref.fiber_g : null;
  const satFat = typeof ref.sat_fat_g === 'number' ? ref.sat_fat_g : null;
  const sodium = typeof ref.sodium_mg === 'number' ? ref.sodium_mg : null;
  const carbs = typeof ref.carbs_g === 'number' ? ref.carbs_g : null;

  const proteinPer100Kcal =
    kcal && kcal > 0 && protein !== null ? Math.round((protein / kcal) * 100 * 10) / 10 : null;

  const highlights: string[] = [];
  const advantages: string[] = [];
  const considerations: string[] = [];
  const allergenWarnings = checkUserAllergens(product, userAllergies);

  if (protein !== null && kcal !== null) {
    highlights.push(`${protein}g protein · ${Math.round(kcal)} kcal per reference portion`);
  }
  if (proteinPer100Kcal !== null) {
    if (proteinPer100Kcal >= 12) advantages.push(`Very high protein efficiency (${proteinPer100Kcal}g per 100 kcal).`);
    else if (proteinPer100Kcal >= 8) advantages.push(`Solid protein efficiency (${proteinPer100Kcal}g per 100 kcal).`);
    else if (proteinPer100Kcal < 4) considerations.push(`Lower protein density (${proteinPer100Kcal}g per 100 kcal).`);
  }

  if (sugars !== null) {
    if (sugars <= 3) advantages.push(`Low sugar (${sugars}g).`);
    else if (sugars >= 12) considerations.push(`Elevated sugar (${sugars}g) — check how it fits your daily budget.`);
  }
  if (fiber !== null && fiber >= 4) {
    advantages.push(`Good dietary fiber (${fiber}g).`);
  }
  if (satFat !== null && satFat >= 5) {
    considerations.push(`Notable saturated fat (${satFat}g per portion).`);
  }
  if (sodium !== null && sodium >= 400) {
    considerations.push(`Higher sodium (${Math.round(sodium)}mg per portion).`);
  }

  if (kcal === null || protein === null) {
    return {
      proteinPer100Kcal,
      proteinPerServingG: typeof serving.protein_g === 'number' ? serving.protein_g : null,
      kcalPerServing: typeof serving.kcal === 'number' ? serving.kcal : null,
      goalFitLabel: 'Insufficient data',
      summary: 'Nutrition facts are incomplete. Scan the nutrition label or run web research before evaluating goal fit.',
      highlights,
      advantages,
      considerations,
      allergenWarnings,
    };
  }

  let fit: ProductAnalysisResult['goalFitLabel'] = 'Moderate fit';
  if (goalType === 'cut' || goalType === 'high_protein') {
    if ((proteinPer100Kcal ?? 0) >= 10 && (sugars ?? 0) <= 6) fit = 'Strong fit';
    else if ((proteinPer100Kcal ?? 0) < 4 || (sugars ?? 0) > 15) fit = 'Occasional / caution';
  } else if (goalType === 'low_carb') {
    const netCarbs = carbs !== null ? Math.max(0, carbs - (fiber ?? 0)) : null;
    if (netCarbs !== null && netCarbs <= 6) fit = 'Strong fit';
    else if (netCarbs !== null && netCarbs > 15) fit = 'Occasional / caution';
  } else if (goalType === 'lean_bulk') {
    if (protein >= 10 && kcal >= 120) fit = 'Strong fit';
    else if (protein < 5 && (sugars ?? 0) > 18) fit = 'Occasional / caution';
  } else {
    if ((proteinPer100Kcal ?? 0) >= 6 && (satFat ?? 0) <= 5) fit = 'Strong fit';
    else if ((sugars ?? 0) > 18 && (proteinPer100Kcal ?? 0) < 3) fit = 'Occasional / caution';
  }

  const labelPhrase =
    serving.protein_g !== undefined && serving.protein_g !== null
      ? `${serving.protein_g}g protein per serving`
      : `${per100.protein_g ?? protein}g protein per 100g/ml`;
  const summary = `This product provides ${labelPhrase}. Compare its calories, sugar, and saturated fat with your daily ${goalType.replace('_', ' ')} targets.`;

  return {
    proteinPer100Kcal,
    proteinPerServingG: typeof serving.protein_g === 'number' ? serving.protein_g : null,
    kcalPerServing: typeof serving.kcal === 'number' ? serving.kcal : null,
    goalFitLabel: fit,
    summary,
    highlights,
    advantages,
    considerations,
    allergenWarnings,
  };
}

export function productToEditableMealItem(
  product: PackagedProduct,
  gramsOrMl: number,
  servingUnitLabel?: string,
): EditableFoodItem {
  const views = computeProductNutritionViews(product, gramsOrMl);
  const n = views.forCustom;
  const proteinG = Number(n.protein_g ?? 0);
  const carbsG = Number(n.carbs_g ?? 0);
  const fiberG = Number(n.fiber_g ?? 0);
  const fatG = Number(n.fat_g ?? 0);
  const kcal =
    typeof n.kcal === 'number' && n.kcal >= 0
      ? Math.round(n.kcal)
      : Math.round(proteinG * 4 + Math.max(0, carbsG - fiberG) * 4 + fiberG * 2 + fatG * 9);

  const unit = (product.servingSizeUnit === 'ml' || product.quantityUnit === 'ml' ? 'ml' : 'g') as EditableFoodItem['householdUnit'];
  return {
    id: safeRandomId(`prod-${product.id}`),
    name: `${product.brand ? `${product.brand} ` : ''}${product.productName}${product.flavour ? ` (${product.flavour})` : ''}`.slice(0, 160),
    localName: servingUnitLabel ?? product.variant ?? null,
    householdUnit: unit,
    householdQty: Math.round(gramsOrMl * 10) / 10,
    estimatedGrams: Math.round(gramsOrMl * 10) / 10,
    kcal,
    proteinG: Math.round(proteinG * 10) / 10,
    carbsG: Math.round(carbsG * 10) / 10,
    fiberG: Math.round(fiberG * 10) / 10,
    sugarG: Math.round(Number(n.sugars_g ?? 0) * 10) / 10,
    fatG: Math.round(fatG * 10) / 10,
    satFatG: Math.round(Number(n.sat_fat_g ?? 0) * 10) / 10,
    sodiumMg: Math.round(Number(n.sodium_mg ?? 0)),
    potassiumMg: Math.round(Number(n.potassium_mg ?? 0)),
    calciumMg: Math.round(Number(n.calcium_mg ?? 0)),
    ironMg: Math.round(Number(n.iron_mg ?? 0) * 10) / 10,
    vitaminCMg: Math.round(Number(n.vitamin_c_mg ?? 0) * 10) / 10,
    isWholeFood: product.novaGroup != null ? product.novaGroup <= 2 : false,
    confidence:
      product.verificationStatus === 'verified_packet' ||
      product.verificationStatus === 'confirmed_manufacturer'
        ? 'high'
        : 'medium',
    notes: `Source: ${VERIFICATION_LABELS[product.verificationStatus] ?? product.verificationStatus}`,
    source: product.barcode ? 'openfoodfacts' : 'manual',
  };
}
