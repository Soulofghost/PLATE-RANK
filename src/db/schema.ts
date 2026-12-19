import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  goalType: text('goal_type').notNull().default('recomp'),
  lowCarbCeilingG: integer('low_carb_ceiling_g').default(20),
  heightCm: real('height_cm'),
  age: integer('age'),
  sex: text('sex'),
  activityLevel: real('activity_level').notNull().default(1.55),
  kcalTarget: integer('kcal_target').notNull().default(2200),
  proteinGTarget: integer('protein_g_target').notNull().default(150),
  carbsGTarget: integer('carbs_g_target').notNull().default(220),
  fatGTarget: integer('fat_g_target').notNull().default(70),
  fiberGTarget: integer('fiber_g_target').notNull().default(30),
  restDayKcalTarget: integer('rest_day_kcal_target').notNull().default(2000),
  restDayCarbsGTarget: integer('rest_day_carbs_g_target').notNull().default(170),
  waterMlTarget: integer('water_ml_target').notNull().default(3000),
  supplementChecklist: jsonb('supplement_checklist')
    .$type<string[]>()
    .notNull()
    .default(['Creatine', 'Electrolytes', 'Whey', 'Multivitamin']),
  allergiesJson: jsonb('allergies_json').$type<string[]>().notNull().default([]),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const mealLogs = pgTable('meal_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  mealTitle: text('meal_title').notNull().default('Meal'),
  mealType: text('meal_type').notNull(),
  loggedAt: timestamp('logged_at').defaultNow().notNull(),
  mealDate: text('meal_date').notNull(), // YYYY-MM-DD
  imageDataUrl: text('image_data_url'),
  isRestaurantCooked: boolean('is_restaurant_cooked').notNull().default(false),
  oilGheeAdjustmentTbsp: real('oil_ghee_adjustment_tbsp').notNull().default(0),
  totalKcal: integer('total_kcal').notNull().default(0),
  totalProteinG: real('total_protein_g').notNull().default(0),
  totalCarbsG: real('total_carbs_g').notNull().default(0),
  totalFiberG: real('total_fiber_g').notNull().default(0),
  totalNetCarbsG: real('total_net_carbs_g').notNull().default(0),
  totalSugarG: real('total_sugar_g').notNull().default(0),
  totalFatG: real('total_fat_g').notNull().default(0),
  totalSatFatG: real('total_sat_fat_g').notNull().default(0),
  totalSodiumMg: real('total_sodium_mg').notNull().default(0),
  totalPotassiumMg: real('total_potassium_mg').notNull().default(0),
  totalCalciumMg: real('total_calcium_mg').notNull().default(0),
  totalIronMg: real('total_iron_mg').notNull().default(0),
  totalVitaminCMg: real('total_vitamin_c_mg').notNull().default(0),
  plateScore: integer('plate_score').notNull().default(0),
  plateGrade: text('plate_grade').notNull().default('C'),
  scoreBreakdownJson: jsonb('score_breakdown_json').$type<Record<string, unknown>>().notNull().default({}),
  aiSwapsJson: jsonb('ai_swaps_json').$type<Array<{ replace: string; with: string; reason: string }>>().notNull().default([]),
  modelUsed: text('model_used'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const mealLogItems = pgTable('meal_log_items', {
  id: serial('id').primaryKey(),
  mealLogId: integer('meal_log_id')
    .references(() => mealLogs.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  foodName: text('food_name').notNull(),
  localName: text('local_name'),
  householdUnit: text('household_unit').notNull().default('g'),
  householdQty: real('household_qty').notNull().default(1),
  estimatedGrams: real('estimated_grams').notNull().default(100),
  kcal: real('kcal').notNull().default(0),
  proteinG: real('protein_g').notNull().default(0),
  carbsG: real('carbs_g').notNull().default(0),
  fiberG: real('fiber_g').notNull().default(0),
  sugarG: real('sugar_g').notNull().default(0),
  fatG: real('fat_g').notNull().default(0),
  satFatG: real('sat_fat_g').notNull().default(0),
  sodiumMg: real('sodium_mg').notNull().default(0),
  microsJson: jsonb('micros_json').$type<Record<string, number>>().notNull().default({}),
  confidence: text('confidence').notNull().default('medium'),
  isWholeFood: boolean('is_whole_food').notNull().default(true),
  source: text('source').notNull().default('manual'),
  productId: integer('product_id').references(() => packagedProducts.id, { onDelete: 'set null' }),
  foodCacheId: integer('food_cache_id').references(() => foodsCache.id, { onDelete: 'set null' }),
  ingredientType: text('ingredient_type').default('manual'), // 'product' | 'food_cache' | 'custom' | 'ai' | 'manual'
  preparationMethod: text('preparation_method'),
  actualQuantity: real('actual_quantity'),
  actualUnit: text('actual_unit'),
  sourceNutritionSnapshotJson: jsonb('source_nutrition_snapshot_json').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const foodsCache = pgTable(
  'foods_cache',
  {
    id: serial('id').primaryKey(),
    barcode: text('barcode').unique(),
    externalId: text('external_id'),
    name: text('name').notNull(),
    localName: text('local_name'),
    brand: text('brand'),
    servingSizeG: real('serving_size_g').notNull().default(100),
    householdUnit: text('household_unit').default('g'),
    per100gMacrosJson: jsonb('per_100g_macros_json').$type<Record<string, number | boolean>>().notNull().default({}),
    per100gMicrosJson: jsonb('per_100g_micros_json').$type<Record<string, number>>().notNull().default({}),
    novaGroup: integer('nova_group'),
    nutriscoreGrade: text('nutriscore_grade'),
    source: text('source').notNull(), // 'openfoodfacts' | 'usda' | 'ifct' | 'custom'
    isRawEntry: boolean('is_raw_entry').notNull().default(false),
    cookedYieldFactor: real('cooked_yield_factor').notNull().default(1.0),
    isEstimatedBaseline: boolean('is_estimated_baseline').notNull().default(false),
    createdByUserId: integer('created_by_user_id').references(() => users.id, { onDelete: 'cascade' }),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('foods_cache_source_ext_idx').on(table.source, table.externalId),
  ],
);

export const savedRecipes = pgTable('saved_recipes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  servings: real('servings').notNull().default(1),
  itemsJson: jsonb('items_json').$type<Array<Record<string, unknown>>>().notNull().default([]),
  isFavorite: boolean('is_favorite').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const dailyCheckins = pgTable(
  'daily_checkins',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    checkinDate: text('checkin_date').notNull(), // YYYY-MM-DD
    weightKg: real('weight_kg'),
    waterMl: integer('water_ml').notNull().default(0),
    isTrainingDay: boolean('is_training_day').notNull().default(true),
    steps: integer('steps'),
    supplementsTakenJson: jsonb('supplements_taken_json').$type<string[]>().notNull().default([]),
    notes: text('notes'),
  },
  (table) => [
    uniqueIndex('daily_checkins_user_date_idx').on(table.userId, table.checkinDate),
  ],
);

// ---------------- PRODUCT INTELLIGENCE TABLES ----------------
export const packagedProducts = pgTable(
  'packaged_products',
  {
    id: serial('id').primaryKey(),
    barcode: text('barcode').unique(),
    productName: text('product_name').notNull(),
    brand: text('brand'),
    genericName: text('generic_name'),
    category: text('category'),
    variant: text('variant'),
    flavour: text('flavour'),
    netQuantity: real('net_quantity'),
    quantityUnit: text('quantity_unit'), // 'g' | 'ml' | 'kg' | 'l' | 'tabs'
    servingSize: real('serving_size'),
    servingSizeUnit: text('serving_size_unit'), // 'g' | 'ml' | 'scoop' | 'tablet' | 'piece' | 'sachet'
    servingSizeLabel: text('serving_size_label'),
    servingsPerPack: real('servings_per_pack'),
    nutritionPer100gJson: jsonb('nutrition_per_100g_json').$type<Record<string, number | null>>().notNull().default({}),
    nutritionPerServingJson: jsonb('nutrition_per_serving_json').$type<Record<string, number | null>>().notNull().default({}),
    ingredientsText: text('ingredients_text'),
    ingredientsJson: jsonb('ingredients_json').$type<Array<Record<string, unknown>>>().notNull().default([]),
    allergensJson: jsonb('allergens_json').$type<string[]>().notNull().default([]),
    tracesJson: jsonb('traces_json').$type<string[]>().notNull().default([]),
    additivesJson: jsonb('additives_json').$type<Array<Record<string, unknown>>>().notNull().default([]),
    labelsJson: jsonb('labels_json').$type<string[]>().notNull().default([]),
    packagingJson: jsonb('packaging_json').$type<Record<string, unknown>>().notNull().default({}),
    manufacturer: text('manufacturer'),
    brandOwner: text('brand_owner'),
    marketer: text('marketer'),
    importer: text('importer'),
    manufacturerAddress: text('manufacturer_address'),
    countryOfOrigin: text('country_of_origin'),
    fssaiLicenseNumber: text('fssai_license_number'),
    batchNumber: text('batch_number'),
    manufacturingDate: text('manufacturing_date'),
    packagingDate: text('packaging_date'),
    bestBeforeDate: text('best_before_date'),
    expiryDate: text('expiry_date'),
    storageInstructions: text('storage_instructions'),
    preparationInstructions: text('preparation_instructions'),
    customerCare: text('customer_care'),
    mrp: real('mrp'),
    description: text('description'),
    vegStatus: text('veg_status'), // 'vegetarian' | 'non_vegetarian' | 'vegan' | 'unknown'
    novaGroup: integer('nova_group'),
    nutriscoreGrade: text('nutriscore_grade'),
    productImagesJson: jsonb('product_images_json').$type<string[]>().notNull().default([]),
    sourceMetadataJson: jsonb('source_metadata_json').$type<Record<string, unknown>>().notNull().default({}),
    conflictsJson: jsonb('conflicts_json').$type<Array<Record<string, unknown>>>().notNull().default([]),
    verificationStatus: text('verification_status').notNull().default('not_verified'),
    lastVerifiedAt: timestamp('last_verified_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('packaged_products_name_idx').on(table.productName),
    index('packaged_products_brand_idx').on(table.brand),
    index('packaged_products_category_idx').on(table.category),
  ],
);

export const productSources = pgTable(
  'product_sources',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => packagedProducts.id, { onDelete: 'cascade' })
      .notNull(),
    sourceType: text('source_type').notNull(), // 'packet_ocr' | 'manufacturer' | 'openfoodfacts' | 'usda' | 'google_search'
    sourceName: text('source_name').notNull(),
    sourceUrl: text('source_url'),
    retrievedAt: timestamp('retrieved_at').defaultNow().notNull(),
    lastModifiedAt: timestamp('last_modified_at'),
    sourceMetadataJson: jsonb('source_metadata_json').$type<Record<string, unknown>>().notNull().default({}),
  },
  (table) => [
    index('product_sources_product_idx').on(table.productId),
  ],
);

export const productScans = pgTable(
  'product_scans',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id').references(() => packagedProducts.id, { onDelete: 'set null' }),
    barcode: text('barcode'),
    scanMethod: text('scan_method').notNull(), // 'barcode' | 'packet_ocr' | 'search'
    frontImageDataUrl: text('front_image_data_url'),
    nutritionImageDataUrl: text('nutrition_image_data_url'),
    ingredientImageDataUrl: text('ingredient_image_data_url'),
    extractedTextJson: jsonb('extracted_text_json').$type<Record<string, unknown>>().notNull().default({}),
    userCorrectionsJson: jsonb('user_corrections_json').$type<Record<string, unknown>>().notNull().default({}),
    scannedAt: timestamp('scanned_at').defaultNow().notNull(),
  },
  (table) => [
    index('product_scans_user_idx').on(table.userId),
    index('product_scans_product_idx').on(table.productId),
  ],
);

export const userFavoriteProducts = pgTable(
  'user_favorite_products',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => packagedProducts.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_favorite_products_user_prod_idx').on(table.userId, table.productId),
  ],
);

// ---------------- PERSONALIZATION, INVENTORY, TEMPLATES & STREAKS ----------------
export const userProducts = pgTable(
  'user_products',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id').references(() => packagedProducts.id, { onDelete: 'set null' }),
    customName: text('custom_name').notNull(),
    brand: text('brand'),
    flavour: text('flavour'),
    barcode: text('barcode'),
    imageUrl: text('image_url'),
    source: text('source').notNull().default('manual'),
    preferredServingQty: real('preferred_serving_qty').notNull().default(100),
    preferredServingUnit: text('preferred_serving_unit').notNull().default('g'),
    nutritionPer100gJson: jsonb('nutrition_per_100g_json').$type<Record<string, number | null>>().notNull().default({}),
    category: text('category').notNull().default('Other'), // Protein | Dairy | Grains | Nut butters | Supplements | Snacks | Drinks | Other
    personalNotes: text('personal_notes'),
    isFavorite: boolean('is_favorite').notNull().default(false),
    isActive: boolean('is_active').notNull().default(true),
    quantityRemaining: text('quantity_remaining'),
    expiryDate: text('expiry_date'),
    purchaseDate: text('purchase_date'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('user_products_user_idx').on(table.userId),
    index('user_products_category_idx').on(table.userId, table.category),
  ],
);

export const mealTemplates = pgTable(
  'meal_templates',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    name: text('name').notNull(),
    mealType: text('meal_type').notNull().default('breakfast'),
    ingredientsJson: jsonb('ingredients_json').$type<Array<Record<string, unknown>>>().notNull().default([]),
    totalNutritionJson: jsonb('total_nutrition_json').$type<Record<string, number>>().notNull().default({}),
    instructions: text('instructions'),
    isFavorite: boolean('is_favorite').notNull().default(false),
    lastUsedAt: timestamp('last_used_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('meal_templates_user_idx').on(table.userId),
  ],
);

export const userPreferences = pgTable('user_preferences', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  dietaryPreferencesJson: jsonb('dietary_preferences_json').$type<Record<string, unknown>>().notNull().default({}),
  allergiesJson: jsonb('allergies_json').$type<string[]>().notNull().default([]),
  dislikedFoodsJson: jsonb('disliked_foods_json').$type<string[]>().notNull().default([]),
  preferredFoodsJson: jsonb('preferred_foods_json').$type<string[]>().notNull().default([]),
  preferredBrandsJson: jsonb('preferred_brands_json').$type<string[]>().notNull().default([]),
  budgetPreferencesJson: jsonb('budget_preferences_json').$type<Record<string, unknown>>().notNull().default({}),
  recommendationSettingsJson: jsonb('recommendation_settings_json').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const dailyStreakRecords = pgTable(
  'daily_streak_records',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    activityDate: text('activity_date').notNull(), // YYYY-MM-DD in user local timezone
    appOpened: boolean('app_opened').notNull().default(false),
    foodLogged: boolean('food_logged').notNull().default(false),
    nutritionCompleted: boolean('nutrition_completed').notNull().default(false),
    proteinTargetMet: boolean('protein_target_met').notNull().default(false),
    waterTargetMet: boolean('water_target_met').notNull().default(false),
    isRestDay: boolean('is_rest_day').notNull().default(false),
    isPaused: boolean('is_paused').notNull().default(false),
    manuallyConfirmed: boolean('manually_confirmed').notNull().default(false),
    completionStatus: text('completion_status').notNull().default('none'), // 'complete' | 'partial' | 'rest' | 'paused' | 'none'
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('daily_streak_records_user_date_idx').on(table.userId, table.activityDate),
  ],
);

export const nutritionStreakSummaries = pgTable(
  'nutrition_streak_summaries',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    streakType: text('streak_type').notNull(), // 'food_logged' | 'nutrition_completed' | 'protein_target' | 'water_target'
    currentStreak: integer('current_streak').notNull().default(0),
    longestStreak: integer('longest_streak').notNull().default(0),
    totalCompletedDays: integer('total_completed_days').notNull().default(0),
    lastCompletedDate: text('last_completed_date'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('nutrition_streak_summaries_user_type_idx').on(table.userId, table.streakType),
  ],
);
