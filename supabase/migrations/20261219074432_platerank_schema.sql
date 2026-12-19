-- PlateRank complete PostgreSQL schema (15 tables + foreign keys + indexes + RLS)
-- Generated from src/db/schema.ts via drizzle-kit export
-- Safe for Supabase: enables Row Level Security on all tables so public anon keys cannot read/write user data directly.
-- PlateRank's Express backend (server.ts) connects via DATABASE_URL as postgres and retains full access.

CREATE TABLE "daily_checkins" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"checkin_date" text NOT NULL,
	"weight_kg" real,
	"water_ml" integer DEFAULT 0 NOT NULL,
	"is_training_day" boolean DEFAULT true NOT NULL,
	"steps" integer,
	"supplements_taken_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"notes" text
);

CREATE TABLE "daily_streak_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"activity_date" text NOT NULL,
	"app_opened" boolean DEFAULT false NOT NULL,
	"food_logged" boolean DEFAULT false NOT NULL,
	"nutrition_completed" boolean DEFAULT false NOT NULL,
	"protein_target_met" boolean DEFAULT false NOT NULL,
	"water_target_met" boolean DEFAULT false NOT NULL,
	"is_rest_day" boolean DEFAULT false NOT NULL,
	"is_paused" boolean DEFAULT false NOT NULL,
	"manually_confirmed" boolean DEFAULT false NOT NULL,
	"completion_status" text DEFAULT 'none' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "foods_cache" (
	"id" serial PRIMARY KEY NOT NULL,
	"barcode" text,
	"external_id" text,
	"name" text NOT NULL,
	"local_name" text,
	"brand" text,
	"serving_size_g" real DEFAULT 100 NOT NULL,
	"household_unit" text DEFAULT 'g',
	"per_100g_macros_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"per_100g_micros_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"nova_group" integer,
	"nutriscore_grade" text,
	"source" text NOT NULL,
	"is_raw_entry" boolean DEFAULT false NOT NULL,
	"cooked_yield_factor" real DEFAULT 1 NOT NULL,
	"is_estimated_baseline" boolean DEFAULT false NOT NULL,
	"created_by_user_id" integer,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "foods_cache_barcode_unique" UNIQUE("barcode")
);

CREATE TABLE "meal_log_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"meal_log_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"food_name" text NOT NULL,
	"local_name" text,
	"household_unit" text DEFAULT 'g' NOT NULL,
	"household_qty" real DEFAULT 1 NOT NULL,
	"estimated_grams" real DEFAULT 100 NOT NULL,
	"kcal" real DEFAULT 0 NOT NULL,
	"protein_g" real DEFAULT 0 NOT NULL,
	"carbs_g" real DEFAULT 0 NOT NULL,
	"fiber_g" real DEFAULT 0 NOT NULL,
	"sugar_g" real DEFAULT 0 NOT NULL,
	"fat_g" real DEFAULT 0 NOT NULL,
	"sat_fat_g" real DEFAULT 0 NOT NULL,
	"sodium_mg" real DEFAULT 0 NOT NULL,
	"micros_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"confidence" text DEFAULT 'medium' NOT NULL,
	"is_whole_food" boolean DEFAULT true NOT NULL,
	"source" text DEFAULT 'manual' NOT NULL,
	"product_id" integer,
	"food_cache_id" integer,
	"ingredient_type" text DEFAULT 'manual',
	"preparation_method" text,
	"actual_quantity" real,
	"actual_unit" text,
	"source_nutrition_snapshot_json" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "meal_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"meal_title" text DEFAULT 'Meal' NOT NULL,
	"meal_type" text NOT NULL,
	"logged_at" timestamp DEFAULT now() NOT NULL,
	"meal_date" text NOT NULL,
	"image_data_url" text,
	"is_restaurant_cooked" boolean DEFAULT false NOT NULL,
	"oil_ghee_adjustment_tbsp" real DEFAULT 0 NOT NULL,
	"total_kcal" integer DEFAULT 0 NOT NULL,
	"total_protein_g" real DEFAULT 0 NOT NULL,
	"total_carbs_g" real DEFAULT 0 NOT NULL,
	"total_fiber_g" real DEFAULT 0 NOT NULL,
	"total_net_carbs_g" real DEFAULT 0 NOT NULL,
	"total_sugar_g" real DEFAULT 0 NOT NULL,
	"total_fat_g" real DEFAULT 0 NOT NULL,
	"total_sat_fat_g" real DEFAULT 0 NOT NULL,
	"total_sodium_mg" real DEFAULT 0 NOT NULL,
	"total_potassium_mg" real DEFAULT 0 NOT NULL,
	"total_calcium_mg" real DEFAULT 0 NOT NULL,
	"total_iron_mg" real DEFAULT 0 NOT NULL,
	"total_vitamin_c_mg" real DEFAULT 0 NOT NULL,
	"plate_score" integer DEFAULT 0 NOT NULL,
	"plate_grade" text DEFAULT 'C' NOT NULL,
	"score_breakdown_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ai_swaps_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"model_used" text,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "meal_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" text NOT NULL,
	"meal_type" text DEFAULT 'breakfast' NOT NULL,
	"ingredients_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"total_nutrition_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"instructions" text,
	"is_favorite" boolean DEFAULT false NOT NULL,
	"last_used_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "nutrition_streak_summaries" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"streak_type" text NOT NULL,
	"current_streak" integer DEFAULT 0 NOT NULL,
	"longest_streak" integer DEFAULT 0 NOT NULL,
	"total_completed_days" integer DEFAULT 0 NOT NULL,
	"last_completed_date" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "packaged_products" (
	"id" serial PRIMARY KEY NOT NULL,
	"barcode" text,
	"product_name" text NOT NULL,
	"brand" text,
	"generic_name" text,
	"category" text,
	"variant" text,
	"flavour" text,
	"net_quantity" real,
	"quantity_unit" text,
	"serving_size" real,
	"serving_size_unit" text,
	"serving_size_label" text,
	"servings_per_pack" real,
	"nutrition_per_100g_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"nutrition_per_serving_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ingredients_text" text,
	"ingredients_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"allergens_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"traces_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"additives_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"labels_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"packaging_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"manufacturer" text,
	"brand_owner" text,
	"marketer" text,
	"importer" text,
	"manufacturer_address" text,
	"country_of_origin" text,
	"fssai_license_number" text,
	"batch_number" text,
	"manufacturing_date" text,
	"packaging_date" text,
	"best_before_date" text,
	"expiry_date" text,
	"storage_instructions" text,
	"preparation_instructions" text,
	"customer_care" text,
	"mrp" real,
	"description" text,
	"veg_status" text,
	"nova_group" integer,
	"nutriscore_grade" text,
	"product_images_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"source_metadata_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"conflicts_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"verification_status" text DEFAULT 'not_verified' NOT NULL,
	"last_verified_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "packaged_products_barcode_unique" UNIQUE("barcode")
);

CREATE TABLE "product_scans" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"product_id" integer,
	"barcode" text,
	"scan_method" text NOT NULL,
	"front_image_data_url" text,
	"nutrition_image_data_url" text,
	"ingredient_image_data_url" text,
	"extracted_text_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"user_corrections_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"scanned_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "product_sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" integer NOT NULL,
	"source_type" text NOT NULL,
	"source_name" text NOT NULL,
	"source_url" text,
	"retrieved_at" timestamp DEFAULT now() NOT NULL,
	"last_modified_at" timestamp,
	"source_metadata_json" jsonb DEFAULT '{}'::jsonb NOT NULL
);

CREATE TABLE "saved_recipes" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" text NOT NULL,
	"servings" real DEFAULT 1 NOT NULL,
	"items_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"is_favorite" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "user_favorite_products" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"product_id" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "user_preferences" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"dietary_preferences_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"allergies_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"disliked_foods_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"preferred_foods_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"preferred_brands_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"budget_preferences_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"recommendation_settings_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_preferences_user_id_unique" UNIQUE("user_id")
);

CREATE TABLE "user_products" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"product_id" integer,
	"custom_name" text NOT NULL,
	"brand" text,
	"flavour" text,
	"barcode" text,
	"image_url" text,
	"source" text DEFAULT 'manual' NOT NULL,
	"preferred_serving_qty" real DEFAULT 100 NOT NULL,
	"preferred_serving_unit" text DEFAULT 'g' NOT NULL,
	"nutrition_per_100g_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"category" text DEFAULT 'Other' NOT NULL,
	"personal_notes" text,
	"is_favorite" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"quantity_remaining" text,
	"expiry_date" text,
	"purchase_date" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text DEFAULT '' NOT NULL,
	"goal_type" text DEFAULT 'recomp' NOT NULL,
	"low_carb_ceiling_g" integer DEFAULT 20,
	"height_cm" real,
	"age" integer,
	"sex" text,
	"activity_level" real DEFAULT 1.55 NOT NULL,
	"kcal_target" integer DEFAULT 2200 NOT NULL,
	"protein_g_target" integer DEFAULT 150 NOT NULL,
	"carbs_g_target" integer DEFAULT 220 NOT NULL,
	"fat_g_target" integer DEFAULT 70 NOT NULL,
	"fiber_g_target" integer DEFAULT 30 NOT NULL,
	"rest_day_kcal_target" integer DEFAULT 2000 NOT NULL,
	"rest_day_carbs_g_target" integer DEFAULT 170 NOT NULL,
	"water_ml_target" integer DEFAULT 3000 NOT NULL,
	"supplement_checklist" jsonb DEFAULT '["Creatine","Electrolytes","Whey","Multivitamin"]'::jsonb NOT NULL,
	"allergies_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"onboarding_completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_uid_unique" UNIQUE("uid")
);

ALTER TABLE "daily_checkins" ADD CONSTRAINT "daily_checkins_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "daily_streak_records" ADD CONSTRAINT "daily_streak_records_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "foods_cache" ADD CONSTRAINT "foods_cache_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "meal_log_items" ADD CONSTRAINT "meal_log_items_meal_log_id_meal_logs_id_fk" FOREIGN KEY ("meal_log_id") REFERENCES "public"."meal_logs"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "meal_log_items" ADD CONSTRAINT "meal_log_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "meal_log_items" ADD CONSTRAINT "meal_log_items_product_id_packaged_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."packaged_products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "meal_log_items" ADD CONSTRAINT "meal_log_items_food_cache_id_foods_cache_id_fk" FOREIGN KEY ("food_cache_id") REFERENCES "public"."foods_cache"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "meal_logs" ADD CONSTRAINT "meal_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "meal_templates" ADD CONSTRAINT "meal_templates_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "nutrition_streak_summaries" ADD CONSTRAINT "nutrition_streak_summaries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "product_scans" ADD CONSTRAINT "product_scans_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "product_scans" ADD CONSTRAINT "product_scans_product_id_packaged_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."packaged_products"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "product_sources" ADD CONSTRAINT "product_sources_product_id_packaged_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."packaged_products"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "saved_recipes" ADD CONSTRAINT "saved_recipes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "user_favorite_products" ADD CONSTRAINT "user_favorite_products_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "user_favorite_products" ADD CONSTRAINT "user_favorite_products_product_id_packaged_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."packaged_products"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "user_products" ADD CONSTRAINT "user_products_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "user_products" ADD CONSTRAINT "user_products_product_id_packaged_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."packaged_products"("id") ON DELETE set null ON UPDATE no action;
CREATE UNIQUE INDEX "daily_checkins_user_date_idx" ON "daily_checkins" USING btree ("user_id","checkin_date");
CREATE UNIQUE INDEX "daily_streak_records_user_date_idx" ON "daily_streak_records" USING btree ("user_id","activity_date");
CREATE UNIQUE INDEX "foods_cache_source_ext_idx" ON "foods_cache" USING btree ("source","external_id");
CREATE INDEX "meal_templates_user_idx" ON "meal_templates" USING btree ("user_id");
CREATE UNIQUE INDEX "nutrition_streak_summaries_user_type_idx" ON "nutrition_streak_summaries" USING btree ("user_id","streak_type");
CREATE INDEX "packaged_products_name_idx" ON "packaged_products" USING btree ("product_name");
CREATE INDEX "packaged_products_brand_idx" ON "packaged_products" USING btree ("brand");
CREATE INDEX "packaged_products_category_idx" ON "packaged_products" USING btree ("category");
CREATE INDEX "product_scans_user_idx" ON "product_scans" USING btree ("user_id");
CREATE INDEX "product_scans_product_idx" ON "product_scans" USING btree ("product_id");
CREATE INDEX "product_sources_product_idx" ON "product_sources" USING btree ("product_id");
CREATE UNIQUE INDEX "user_favorite_products_user_prod_idx" ON "user_favorite_products" USING btree ("user_id","product_id");
CREATE INDEX "user_products_user_idx" ON "user_products" USING btree ("user_id");
CREATE INDEX "user_products_category_idx" ON "user_products" USING btree ("user_id","category");

-- Enable Row Level Security on all 15 tables
ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."meal_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."meal_log_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."saved_recipes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."user_preferences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."foods_cache" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."daily_checkins" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."packaged_products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."product_scans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."product_sources" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."user_products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."user_favorite_products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."meal_templates" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."daily_streak_records" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."nutrition_streak_summaries" ENABLE ROW LEVEL SECURITY;
