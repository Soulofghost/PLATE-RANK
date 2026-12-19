import assert from 'node:assert/strict';
import test from 'node:test';
import {
  checkUserAllergens,
  computeProductNutritionViews,
  evaluateProductForGoal,
  extractAdditives,
  parseIngredientsList,
  productToEditableMealItem,
} from './productAnalysis.ts';
import type { PackagedProduct } from '../types/index.ts';

function makeProduct(overrides: Partial<PackagedProduct> = {}): PackagedProduct {
  return {
    id: 1,
    barcode: '8901234567890',
    productName: 'Test Whey Isolate',
    brand: 'TestBrand',
    genericName: null,
    category: 'Whey isolate',
    variant: null,
    flavour: 'Unflavoured',
    netQuantity: 1,
    quantityUnit: 'kg',
    servingSize: 33,
    servingSizeUnit: 'g',
    servingSizeLabel: '1 level scoop',
    servingsPerPack: null,
    nutritionPer100gJson: {
      kcal: 380,
      protein_g: 82,
      carbs_g: 4,
      sugars_g: 1.5,
      added_sugars_g: 0,
      fiber_g: 0,
      fat_g: 2.5,
      sat_fat_g: 1.2,
      sodium_mg: 180,
      calcium_mg: null,
    },
    nutritionPerServingJson: {},
    ingredientsText: 'Whey Protein Isolate (98%), Sunflower Lecithin (INS 322), Xanthan Gum (INS 415).',
    ingredientsJson: [],
    allergensJson: ['milk'],
    tracesJson: ['soy'],
    additivesJson: [],
    labelsJson: ['vegetarian'],
    packagingJson: {},
    manufacturer: null,
    brandOwner: null,
    marketer: null,
    importer: null,
    manufacturerAddress: null,
    countryOfOrigin: 'India',
    fssaiLicenseNumber: null,
    batchNumber: null,
    manufacturingDate: null,
    packagingDate: null,
    bestBeforeDate: null,
    expiryDate: null,
    storageInstructions: null,
    preparationInstructions: null,
    customerCare: null,
    mrp: 3200,
    description: null,
    vegStatus: 'vegetarian',
    novaGroup: 3,
    nutriscoreGrade: null,
    productImagesJson: [],
    sourceMetadataJson: {},
    conflictsJson: [],
    verificationStatus: 'verified_packet',
    lastVerifiedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

test('parseIngredientsList splits top-level commas and respects parentheses', () => {
  const parsed = parseIngredientsList(
    'Whey Protein Isolate, Cocoa Powder (alkalized, low fat), Sucralose (INS 955).',
  );
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].category, 'Protein source');
  assert.equal(parsed[1].name, 'Cocoa Powder (alkalized, low fat)');
  assert.equal(parsed[2].category, 'Non-nutritive sweetener');
});

test('extractAdditives detects INS and E-numbers with lookup metadata', () => {
  const additives = extractAdditives(
    'Contains Emulsifier (INS 322), Stabilizer (E415), and Sweetener (INS955).',
  );
  assert.equal(additives.length, 3);
  assert.equal(additives[0].code, 'INS/E322');
  assert.equal(additives[0].name, 'Lecithin');
  assert.equal(additives[1].code, 'INS/E415');
  assert.equal(additives[2].code, 'INS/E955');
});

test('computeProductNutritionViews scales per 100g, non-30g serving, package, and preserves null', () => {
  const product = makeProduct();
  const views = computeProductNutritionViews(product, 50);

  // 1000g / 33g = 30.3 servings
  assert.equal(views.effectiveServings, 30.3);
  // 33g serving of 82g/100g = 27.06g
  assert.equal(views.perServing.protein_g, 27.06);
  // Entire 1kg pack = 820g protein, 3800 kcal
  assert.equal(views.perPackage.protein_g, 820);
  assert.equal(views.perPackage.kcal, 3800);
  // Custom 50g portion = 41g protein
  assert.equal(views.forCustom.protein_g, 41);
  // Missing field stays null, never 0
  assert.equal(views.perServing.calcium_mg, null);
  assert.equal(views.perPackage.calcium_mg, null);
});

test('computeProductNutritionViews derives per100 when only perServing is supplied', () => {
  const product = makeProduct({
    servingSize: 40,
    nutritionPer100gJson: {},
    nutritionPerServingJson: { kcal: 160, protein_g: 24, carbs_g: 8, fat_g: 3 },
  });
  const views = computeProductNutritionViews(product);
  assert.equal(views.per100.kcal, 400);
  assert.equal(views.per100.protein_g, 60);
});

test('checkUserAllergens flags both declared contains and traces', () => {
  const product = makeProduct({
    allergensJson: ['milk'],
    tracesJson: ['soy'],
    ingredientsText: 'Whey Protein Isolate, Peanut Flour',
  });
  const warnings = checkUserAllergens(product, ['milk', 'soy', 'peanut', 'gluten']);
  assert.ok(warnings.some((w) => w.includes('Contains declared milk')));
  assert.ok(warnings.some((w) => w.includes('May contain traces of soy')));
  assert.ok(warnings.some((w) => w.includes('Contains declared peanut')));
  assert.equal(warnings.some((w) => w.includes('gluten')), false);
});

test('evaluateProductForGoal scores high-protein isolate as Strong fit for cut and handles missing data', () => {
  const fit = evaluateProductForGoal(makeProduct(), 'cut', ['milk']);
  assert.equal(fit.goalFitLabel, 'Strong fit');
  assert.ok(fit.proteinPer100Kcal !== null && fit.proteinPer100Kcal > 20);
  assert.equal(fit.allergenWarnings.length, 1);

  const missing = evaluateProductForGoal(
    makeProduct({ nutritionPer100gJson: {}, nutritionPerServingJson: {} }),
    'cut',
    [],
  );
  assert.equal(missing.goalFitLabel, 'Insufficient data');
});

test('productToEditableMealItem produces high-confidence meal item for verified packet', () => {
  const item = productToEditableMealItem(makeProduct(), 33, '1× serving');
  assert.equal(item.estimatedGrams, 33);
  assert.equal(item.proteinG, 27.1);
  assert.equal(item.confidence, 'high');
  assert.equal(item.householdUnit, 'g');
});
