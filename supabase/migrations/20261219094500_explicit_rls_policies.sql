-- PlateRank explicit Row Level Security (RLS) policies for Supabase
-- Architecture: Database-only mode. PlateRank authenticates users via Firebase Auth
-- and accesses PostgreSQL exclusively through the Express backend (DATABASE_URL / postgres role).
-- This migration explicitly locks down all 15 public tables from direct anon/authenticated
-- Data API access while keeping full access for the backend server role.
-- Safe to run multiple times (idempotent).

DO $$
DECLARE
  tbl text;
  tables text[] := ARRAY[
    'users',
    'meal_logs',
    'meal_log_items',
    'saved_recipes',
    'user_preferences',
    'foods_cache',
    'daily_checkins',
    'packaged_products',
    'product_scans',
    'product_sources',
    'user_products',
    'user_favorite_products',
    'meal_templates',
    'daily_streak_records',
    'nutrition_streak_summaries'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS backend_only_deny_client ON public.%I;', tbl);
    EXECUTE format(
      'CREATE POLICY backend_only_deny_client ON public.%I FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);',
      tbl
    );
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated;', tbl);
  END LOOP;
END $$;
