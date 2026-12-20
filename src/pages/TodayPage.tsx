import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { safeRandomId } from '../lib/id.ts';
import {
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Droplets,
  Flame,
  Hammer,
  Plus,
  RotateCcw,
  Sparkles,
  Undo2,
  Utensils,
} from 'lucide-react';
import {
  buildGoalContext,
  deleteMealLog,
  fetchDashboard,
  saveMealLog,
  updateMealLog,
  updateStreakDay,
  upsertDailyCheckin,
} from '../services/api.ts';
import {
  cacheCheckin,
  cacheDayMeals,
  enqueueOfflineCheckin,
  flushPendingCheckins,
  getCachedCheckin,
  getCachedDayMeals,
} from '../lib/offlineCache.ts';
import { GOAL_META, gradeFromScore, offsetIsoDate, todayIsoDate } from '../lib/nutrition.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import type {
  AiPlateAnalysis,
  DailyCheckin,
  EditableFoodItem,
  MealLogRecord,
  MealTemplateIngredient,
  MealTemplateRecord,
  MealType,
  OverageAnalysis,
  PersonalInsightReport,
  StreaksOverview,
  UserProductRecord,
} from '../types/index.ts';
import {
  AnimatedNumber,
  Button,
  Card,
  CircularProgress,
  EmptyState,
  ErrorState,
  ProgressBar,
  SegmentedControl,
  Skeleton,
} from '../components/ui/Primitives.tsx';
import { ScoreBadge } from '../components/ScoreBadge.tsx';
import { MealDetailModal } from '../components/MealDetailModal.tsx';
import { MealConfirmSheet } from '../components/MealConfirmSheet.tsx';
import { MealBuilderSheet } from '../components/MealBuilderSheet.tsx';
import { QuickTextLogBar } from '../components/QuickTextLogBar.tsx';
import { ShareFlexCard } from '../components/ShareFlexCard.tsx';

const SLOT_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
  pre_workout: 'Pre-workout',
  post_workout: 'Post-workout',
};

export default function TodayPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const online = useOnlineStatus();
  const today = todayIsoDate();
  const [selectedDate, setSelectedDate] = useState(today);
  const isToday = selectedDate === today;

  const [meals, setMeals] = useState<MealLogRecord[]>([]);
  const [checkin, setCheckin] = useState<DailyCheckin | null>(null);
  const checkinRef = useRef<DailyCheckin | null>(null);
  checkinRef.current = checkin;
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [waterHistory, setWaterHistory] = useState<number[]>([]);
  const [selectedMeal, setSelectedMeal] = useState<MealLogRecord | null>(null);
  const [editingMeal, setEditingMeal] = useState<MealLogRecord | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Dashboard bundle state (single round-trip!)
  const [streaks, setStreaks] = useState<StreaksOverview | null>(null);
  const [overage, setOverage] = useState<OverageAnalysis | null>(null);
  const [insights, setInsights] = useState<PersonalInsightReport | null>(null);
  const [recentMeals, setRecentMeals] = useState<MealLogRecord[]>([]);
  const [templates, setTemplates] = useState<MealTemplateRecord[]>([]);
  const [myProducts, setMyProducts] = useState<UserProductRecord[]>([]);
  const [planExpanded, setPlanExpanded] = useState(false);
  const [streakBusy, setStreakBusy] = useState(false);
  const [repeatingId, setRepeatingId] = useState<number | null>(null);

  // Quick text-log confirm sheet state
  const [quickAnalysis, setQuickAnalysis] = useState<AiPlateAnalysis | null>(null);
  const [quickSheetOpen, setQuickSheetOpen] = useState(false);
  const [savingQuick, setSavingQuick] = useState(false);

  // Meal Builder state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderTitle, setBuilderTitle] = useState('');
  const [builderMealType, setBuilderMealType] = useState<MealType>('breakfast');
  const [builderIngredients, setBuilderIngredients] = useState<MealTemplateIngredient[]>([]);
  const [builderTemplateId, setBuilderTemplateId] = useState<number | null>(null);

  const loadSeqRef = useRef(0);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    const seq = ++loadSeqRef.current;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchDashboard(selectedDate, today);
      if (seq !== loadSeqRef.current) return;
      setMeals(Array.isArray(data.meals) ? data.meals : []);
      cacheDayMeals(selectedDate, Array.isArray(data.meals) ? data.meals : []);
      const nextCheckin: DailyCheckin = data.checkin ?? {
        checkinDate: selectedDate,
        weightKg: null,
        waterMl: 0,
        isTrainingDay: true,
        steps: null,
        supplementsTakenJson: [],
        notes: null,
      };
      setCheckin(nextCheckin);
      cacheCheckin(selectedDate, nextCheckin);
      setStreaks(data.streaks);
      setOverage(data.overage);
      setInsights(data.insights);
      setRecentMeals(data.recentMeals ?? []);
      setTemplates(data.templates ?? []);
      setMyProducts(data.myProducts ?? []);
    } catch (err) {
      if (seq !== loadSeqRef.current) return;
      const cachedMeals = getCachedDayMeals(selectedDate);
      const cachedCheckin = getCachedCheckin(selectedDate);
      setMeals(cachedMeals);
      setCheckin(
        cachedCheckin ?? {
          checkinDate: selectedDate,
          weightKg: null,
          waterMl: 0,
          isTrainingDay: true,
          steps: null,
          supplementsTakenJson: [],
          notes: null,
        },
      );
      if (cachedMeals.length === 0) {
        setLoadError(err instanceof Error ? err.message : 'Unable to load dashboard.');
      }
    } finally {
      if (seq === loadSeqRef.current) setLoading(false);
    }
  }, [user, selectedDate, today]);

  useEffect(() => {
    setWaterHistory([]);
    void loadDashboard();
  }, [loadDashboard]);

  // Flush queued offline water/supplement updates automatically on reconnect
  useEffect(() => {
    if (!online || !user) return;
    void flushPendingCheckins(upsertDailyCheckin).then((synced) => {
      if (synced > 0) {
        showToast(`Synced ${synced} offline check-in${synced === 1 ? '' : 's'}.`, 'success');
        void loadDashboard();
      }
    });
  }, [online, user, showToast, loadDashboard]);

  const isTrainingDay = checkin?.isTrainingDay ?? true;
  const targets = useMemo(() => (profile ? buildGoalContext(profile, isTrainingDay) : null), [profile, isTrainingDay]);

  const totals = useMemo(() => {
    return meals.reduce(
      (acc, m) => ({
        kcal: acc.kcal + m.totalKcal,
        protein: acc.protein + Number(m.totalProteinG),
        carbs: acc.carbs + Number(m.totalCarbsG),
        netCarbs: acc.netCarbs + Number(m.totalNetCarbsG),
        fat: acc.fat + Number(m.totalFatG),
        fiber: acc.fiber + Number(m.totalFiberG),
        scoreSum: acc.scoreSum + m.plateScore,
      }),
      { kcal: 0, protein: 0, carbs: 0, netCarbs: 0, fat: 0, fiber: 0, scoreSum: 0 },
    );
  }, [meals]);

  const editingItems = useMemo<EditableFoodItem[]>(() => {
    if (!editingMeal?.items) return [];
    return editingMeal.items.map((it) => ({
      id: String(it.id),
      name: it.foodName,
      localName: it.localName,
      householdUnit: (it.householdUnit as EditableFoodItem['householdUnit']) || 'g',
      householdQty: Number(it.householdQty),
      estimatedGrams: Number(it.estimatedGrams),
      kcal: Number(it.kcal),
      proteinG: Number(it.proteinG),
      carbsG: Number(it.carbsG),
      fiberG: Number(it.fiberG),
      sugarG: Number(it.sugarG),
      fatG: Number(it.fatG),
      satFatG: Number(it.satFatG),
      sodiumMg: Number(it.sodiumMg),
      potassiumMg: Number(it.microsJson?.potassium_mg ?? 0),
      calciumMg: Number(it.microsJson?.calcium_mg ?? 0),
      ironMg: Number(it.microsJson?.iron_mg ?? 0),
      vitaminCMg: Number(it.microsJson?.vitamin_c_mg ?? 0),
      isWholeFood: Boolean(it.isWholeFood),
      confidence: it.confidence,
      source: (it.source as EditableFoodItem['source']) || 'manual',
    }));
  }, [editingMeal]);

  const avgScore = meals.length > 0 ? Math.round(totals.scoreSum / meals.length) : 0;
  const waterMl = checkin?.waterMl ?? 0;
  const waterTarget = profile?.waterMlTarget ?? 3000;
  const supplements = profile?.supplementChecklist ?? ['Creatine', 'Electrolytes', 'Whey', 'Multivitamin'];
  const takenSupps = checkin?.supplementsTakenJson ?? [];

  const persistCheckin = async (patch: Partial<DailyCheckin>) => {
    const base = checkinRef.current;
    if (!base) return;
    const optimistic: DailyCheckin = { ...base, ...patch };
    checkinRef.current = optimistic;
    setCheckin(optimistic);
    cacheCheckin(selectedDate, optimistic);
    try {
      const saved = await upsertDailyCheckin(optimistic);
      // Only overwrite fields if no newer optimistic edit changed them while in flight
      if (checkinRef.current === optimistic) {
        checkinRef.current = saved;
        setCheckin(saved);
        cacheCheckin(selectedDate, saved);
      }
    } catch {
      enqueueOfflineCheckin(optimistic);
      showToast('Offline — queued locally and will sync when back online.', 'info');
    }
  };

  const addWater = (delta: number) => {
    const current = checkinRef.current?.waterMl ?? waterMl;
    setWaterHistory((h) => [...h, current]);
    void persistCheckin({ waterMl: Math.max(0, current + delta) });
  };

  const undoWater = () => {
    if (waterHistory.length === 0) return;
    const prev = waterHistory[waterHistory.length - 1];
    setWaterHistory((h) => h.slice(0, -1));
    void persistCheckin({ waterMl: prev });
  };

  const toggleSupplement = (supp: string) => {
    const current = checkinRef.current?.supplementsTakenJson ?? takenSupps;
    const next = current.includes(supp)
      ? current.filter((s) => s !== supp)
      : [...current, supp];
    void persistCheckin({ supplementsTakenJson: next });
  };

  const handleRepeatMeal = async (m: MealLogRecord) => {
    if (!m.items?.length) return;
    setRepeatingId(m.id);
    try {
      const items: EditableFoodItem[] = m.items.map((it) => ({
        id: safeRandomId('rp'),
        name: it.foodName,
        localName: it.localName,
        householdUnit: (it.householdUnit as EditableFoodItem['householdUnit']) || 'g',
        householdQty: Number(it.householdQty),
        estimatedGrams: Number(it.estimatedGrams),
        kcal: Number(it.kcal),
        proteinG: Number(it.proteinG),
        carbsG: Number(it.carbsG),
        fiberG: Number(it.fiberG),
        sugarG: Number(it.sugarG),
        fatG: Number(it.fatG),
        satFatG: Number(it.satFatG),
        sodiumMg: Number(it.sodiumMg),
        potassiumMg: Number(it.microsJson?.potassium_mg ?? 0),
        calciumMg: Number(it.microsJson?.calcium_mg ?? 0),
        ironMg: Number(it.microsJson?.iron_mg ?? 0),
        vitaminCMg: Number(it.microsJson?.vitamin_c_mg ?? 0),
        isWholeFood: Boolean(it.isWholeFood),
        confidence: it.confidence,
        source: 'manual',
      }));
      await saveMealLog({
        mealTitle: m.mealTitle,
        mealType: m.mealType,
        mealDate: selectedDate,
        items,
        isRestaurantCooked: m.isRestaurantCooked,
        oilGheeTbsp: Number(m.oilGheeAdjustmentTbsp),
        notes: 'Logged again (1-tap)',
      });
      showToast(`Logged ${m.mealTitle}`, 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to log meal', 'error');
    } finally {
      setRepeatingId(null);
    }
  };

  const handleSaveQuick = async (payload: {
    mealTitle: string;
    mealType: MealType;
    items: EditableFoodItem[];
    isRestaurantCooked: boolean;
    oilGheeTbsp: number;
    notes: string;
  }) => {
    setSavingQuick(true);
    try {
      await saveMealLog({
        mealTitle: payload.mealTitle,
        mealType: payload.mealType,
        mealDate: selectedDate,
        items: payload.items,
        isRestaurantCooked: payload.isRestaurantCooked,
        oilGheeTbsp: payload.oilGheeTbsp,
        aiSwaps: quickAnalysis?.swaps ?? [],
        modelUsed: quickAnalysis?.modelUsed ?? null,
        notes: payload.notes || null,
      });
      setQuickSheetOpen(false);
      setQuickAnalysis(null);
      showToast('Meal logged.', 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save meal', 'error');
    } finally {
      setSavingQuick(false);
    }
  };

  const handleDeleteMeal = async (mealId: number) => {
    try {
      await deleteMealLog(mealId);
      setMeals((prev) => prev.filter((m) => m.id !== mealId));
      showToast('Meal deleted', 'success');
      void loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete meal', 'error');
    }
  };

  const handleSaveEdit = async (payload: {
    mealTitle: string;
    mealType: MealType;
    items: EditableFoodItem[];
    isRestaurantCooked: boolean;
    oilGheeTbsp: number;
    notes: string;
  }) => {
    if (!editingMeal) return;
    setSavingEdit(true);
    try {
      await updateMealLog(editingMeal.id, {
        mealTitle: payload.mealTitle,
        mealType: payload.mealType,
        items: payload.items,
        isRestaurantCooked: payload.isRestaurantCooked,
        oilGheeTbsp: payload.oilGheeTbsp,
        notes: payload.notes || null,
      });
      setEditingMeal(null);
      showToast('Meal updated.', 'success');
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update meal', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleDayStatus = async (patch: { manuallyConfirmed?: boolean; isRestDay?: boolean }) => {
    setStreakBusy(true);
    try {
      const overview = await updateStreakDay({
        activityDate: selectedDate,
        today,
        ...patch,
      });
      setStreaks(overview);
      showToast(
        patch.isRestDay !== undefined
          ? patch.isRestDay
            ? 'Rest day protected.'
            : 'Rest day cleared.'
          : patch.manuallyConfirmed
            ? 'Day marked complete.'
            : 'Completion cleared.',
        'success',
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update streak status', 'error');
    } finally {
      setStreakBusy(false);
    }
  };

  const openBuilder = (opts?: {
    title?: string;
    mealType?: MealType;
    ingredients?: MealTemplateIngredient[];
    templateId?: number | null;
  }) => {
    setBuilderTitle(opts?.title ?? '');
    setBuilderMealType(opts?.mealType ?? 'breakfast');
    setBuilderIngredients(opts?.ingredients ?? []);
    setBuilderTemplateId(opts?.templateId ?? null);
    setBuilderOpen(true);
  };

  if (loading && meals.length === 0) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-52" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const remainingKcal = targets ? Math.round(targets.kcalTarget - totals.kcal) : 0;
  const isLowCarb = profile?.goalType === 'low_carb';
  const completionStreak = streaks?.summaries.find((s) => s.streakType === 'nutrition_completed');
  const selectedDayRecord = streaks?.calendarDays.find((d) => d.activityDate === selectedDate);
  const groupedSlots = (Object.keys(SLOT_LABELS) as MealType[]).filter((slot) =>
    meals.some((m) => m.mealType === slot),
  );
  const defaultQuickSlot: MealType =
    new Date().getHours() < 11 ? 'breakfast' : new Date().getHours() < 16 ? 'lunch' : new Date().getHours() < 20 ? 'snack' : 'dinner';

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDate((d) => offsetIsoDate(d, -1))}
            aria-label="Previous day"
            className="inline-flex items-center justify-center h-9 w-9 rounded-control border border-border-subtle bg-bg-surface text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="px-1">
            <h1 className="text-lg font-semibold tracking-tight text-ink-primary leading-tight">
              {isToday ? 'Today' : selectedDate === offsetIsoDate(today, -1) ? 'Yesterday' : selectedDate}
            </h1>
            <input
              type="date"
              aria-label="Jump to date"
              value={selectedDate}
              max={today}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="bg-transparent text-[11px] font-mono text-ink-muted focus:outline-none cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate((d) => (d < today ? offsetIsoDate(d, 1) : d))}
            disabled={isToday}
            aria-label="Next day"
            className="inline-flex items-center justify-center h-9 w-9 rounded-control border border-border-subtle bg-bg-surface text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {targets && (
            <ShareFlexCard
              dateLabel={selectedDate}
              kcal={totals.kcal}
              kcalTarget={targets.kcalTarget}
              proteinG={totals.protein}
              proteinTargetG={targets.proteinGTarget}
              carbsG={totals.carbs}
              carbsTargetG={targets.carbsGTarget}
              fatG={totals.fat}
              fatTargetG={targets.fatGTarget}
              fiberG={totals.fiber}
              fiberTargetG={targets.fiberGTarget}
              avgScore={avgScore}
              grade={gradeFromScore(avgScore)}
              streakDays={completionStreak?.currentStreak ?? 0}
              mealsCount={meals.length}
              isTrainingDay={isTrainingDay}
              goalLabel={profile ? GOAL_META[profile.goalType].label : 'Recomposition'}
              displayName={profile?.displayName || user?.displayName || 'Athlete'}
              photoUrl={user?.photoURL ?? null}
            />
          )}
          <SegmentedControl
            value={isTrainingDay ? 'training' : 'rest'}
            onChange={(v) => void persistCheckin({ isTrainingDay: v === 'training' })}
            options={[
              { value: 'training', label: 'Train' },
              { value: 'rest', label: 'Rest' },
            ]}
          />
        </div>
      </div>

      {loadError && <ErrorState message={loadError} onRetry={() => void loadDashboard()} />}

      {/* Focal Summary Card: Calories + Macros + Inline Hydration & Supps */}
      {targets && (
        <Card className="p-4 sm:p-5 space-y-4 animate-pr-card">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <CircularProgress
              value={totals.kcal}
              max={targets.kcalTarget}
              centerTop={
                <AnimatedNumber
                  value={Math.abs(remainingKcal)}
                  prefix={remainingKcal >= 0 ? '' : '+'}
                />
              }
              centerBottom={remainingKcal >= 0 ? 'kcal left' : 'kcal over'}
            />
            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-subtle">
                <div className="text-xs text-ink-secondary font-mono tabular-nums">
                  <AnimatedNumber value={totals.kcal} className="text-ink-primary font-semibold" /> / {targets.kcalTarget} kcal
                </div>
                {meals.length > 0 ? (
                  <ScoreBadge score={avgScore} grade={gradeFromScore(avgScore)} size="sm" />
                ) : (
                  <span className="text-[11px] text-ink-muted">No meals yet</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                <ProgressBar label="Protein" value={totals.protein} max={targets.proteinGTarget} colorClass="bg-accent-lime" />
                {isLowCarb ? (
                  <ProgressBar
                    label="Net Carbs"
                    value={totals.netCarbs}
                    max={profile?.lowCarbCeilingG ?? 20}
                    colorClass="bg-accent-emerald"
                    warnOver
                  />
                ) : (
                  <ProgressBar label="Carbs" value={totals.carbs} max={targets.carbsGTarget} colorClass="bg-accent-emerald" />
                )}
                <ProgressBar label="Fat" value={totals.fat} max={targets.fatGTarget} colorClass="bg-accent-amber" warnOver />
                <ProgressBar label="Fiber" value={totals.fiber} max={targets.fiberGTarget} colorClass="bg-accent-sky" />
              </div>
            </div>
          </div>

          {/* Above-the-fold Quick Water & Supplements Bar */}
          <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Droplets className="h-3.5 w-3.5 text-accent-sky" />
              <span className="text-xs font-mono tabular-nums text-ink-primary">
                <AnimatedNumber value={waterMl} />
                <span className="text-ink-muted">/{waterTarget}ml</span>
              </span>
              <button
                type="button"
                onClick={() => addWater(250)}
                className="rounded-control border border-border-subtle bg-bg px-2 py-1 text-[11px] font-medium text-ink-secondary hover:text-accent-sky hover:border-accent-sky/40"
              >
                +250
              </button>
              <button
                type="button"
                onClick={() => addWater(500)}
                className="rounded-control border border-border-subtle bg-bg px-2 py-1 text-[11px] font-medium text-ink-secondary hover:text-accent-sky hover:border-accent-sky/40"
              >
                +500
              </button>
              {waterHistory.length > 0 && (
                <button
                  type="button"
                  onClick={undoWater}
                  aria-label="Undo water"
                  className="p-1 text-ink-muted hover:text-ink-primary"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {supplements.map((supp) => {
                const done = takenSupps.includes(supp);
                return (
                  <button
                    key={supp}
                    type="button"
                    onClick={() => toggleSupplement(supp)}
                    className={`inline-flex items-center gap-1 rounded-control border px-2 py-1 text-[11px] font-medium transition-colors ${
                      done
                        ? 'border-accent-emerald/45 bg-accent-emerald/15 text-accent-emerald'
                        : 'border-border-subtle bg-bg text-ink-muted hover:text-ink-primary'
                    }`}
                  >
                    {done && <Check className="h-3 w-3" />}
                    <span>{supp}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Natural-Language / Voice Quick Log */}
      <QuickTextLogBar
        mealType={defaultQuickSlot}
        goalContext={targets ?? undefined}
        exampleChips={
          meals.length === 0
            ? ['2 boiled eggs, 1 banana', '1 scoop whey in water', '2 idli with sambar']
            : undefined
        }
        onParsed={(parsed) => {
          setQuickAnalysis(parsed);
          setQuickSheetOpen(true);
        }}
      />

      {/* Streak Bar */}
      {streaks && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border-subtle bg-bg-surface px-3.5 py-2.5 animate-pr-card pr-delay-1">
          <div className="flex items-center gap-2.5 text-xs">
            <Flame className="h-4 w-4 text-accent-lime shrink-0" />
            <span className="font-mono tabular-nums text-accent-lime font-semibold">
              <AnimatedNumber value={completionStreak?.currentStreak ?? 0} suffix="d" />
            </span>
            <span className="text-ink-secondary">streak</span>
            <span className="text-ink-muted">·</span>
            <span className="font-mono tabular-nums text-ink-primary">
              <AnimatedNumber value={streaks.weeklyCompletionPct} suffix="%" />
            </span>
            <span className="text-ink-muted">week</span>
          </div>
          <div className="flex items-center gap-1.5">
            {meals.length > 0 && (
              <Button
                size="sm"
                variant={selectedDayRecord?.manuallyConfirmed ? 'primary' : 'ghost'}
                disabled={streakBusy}
                onClick={() =>
                  void handleToggleDayStatus({ manuallyConfirmed: !selectedDayRecord?.manuallyConfirmed })
                }
              >
                {selectedDayRecord?.manuallyConfirmed ? 'Done' : 'Mark done'}
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              disabled={streakBusy}
              onClick={() => void handleToggleDayStatus({ isRestDay: !selectedDayRecord?.isRestDay })}
            >
              {selectedDayRecord?.isRestDay ? 'Clear rest' : 'Rest'}
            </Button>
            <Link to="/history">
              <Button size="sm" variant="ghost">
                <CalendarDays className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Non-Judgmental Calorie Balance Check */}
      {overage?.isOver && (
        <Card className="p-4 border-accent-amber/35 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Calorie balance check</h2>
              <p className="text-xs text-ink-secondary mt-0.5">{overage.supportiveMessage}</p>
            </div>
            <span className="font-mono tabular-nums text-xs font-semibold text-accent-amber shrink-0">
              +{overage.excessKcal} kcal
            </span>
          </div>
          <p className="text-xs text-ink-primary">{overage.explanation}</p>
          <p className="text-[11px] text-ink-muted">{overage.weeklyContext.summary}</p>
          <button
            type="button"
            onClick={() => setPlanExpanded((v) => !v)}
            className="flex items-center justify-between w-full pt-1.5 border-t border-border-subtle text-xs font-medium text-accent-lime"
          >
            <span>Plan your next days</span>
            {planExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {planExpanded && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {overage.nextDaysPlan.map((opt) => (
                <div key={opt.dayOffset} className="rounded-control border border-border-subtle bg-bg p-2.5 space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-ink-primary">{opt.label}</span>
                    <span className="font-mono text-accent-lime">{opt.suggestedKcal} kcal</span>
                  </div>
                  <p className="text-[11px] text-ink-muted">{opt.note}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* 1-Tap Repeat & Saved Templates Strip */}
      {(templates.length > 0 || recentMeals.length > 0 || (insights?.suggestedMeals?.length ?? 0) > 0) && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-xs font-semibold text-ink-secondary flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-accent-lime" /> 1-tap log &amp; builds
            </span>
            <button
              type="button"
              onClick={() => openBuilder()}
              className="text-xs font-medium text-accent-lime hover:underline inline-flex items-center gap-1"
            >
              <Hammer className="h-3 w-3" /> Build meal
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {templates.slice(0, 3).map((t) => (
              <button
                key={`t-${t.id}`}
                type="button"
                onClick={() =>
                  openBuilder({
                    title: t.name,
                    mealType: t.mealType,
                    ingredients: t.ingredientsJson,
                    templateId: t.id,
                  })
                }
                className="shrink-0 w-40 rounded-control border border-border-subtle bg-bg-surface px-3 py-2 text-left hover:border-accent-lime/40 transition-colors"
              >
                <p className="text-xs font-medium text-ink-primary truncate">{t.name}</p>
                <p className="text-[10px] font-mono tabular-nums text-ink-muted mt-0.5">
                  {Math.round(Number(t.totalNutritionJson?.kcal ?? 0))} kcal · P{Number(t.totalNutritionJson?.proteinG ?? 0)}g
                </p>
              </button>
            ))}

            {recentMeals.slice(0, 3).map((m) => (
              <button
                key={`r-${m.id}`}
                type="button"
                disabled={repeatingId === m.id}
                onClick={() => void handleRepeatMeal(m)}
                className="shrink-0 w-40 rounded-control border border-border-subtle bg-bg-surface px-3 py-2 text-left hover:border-accent-lime/40 transition-colors disabled:opacity-50"
              >
                <p className="text-xs font-medium text-ink-primary truncate flex items-center gap-1">
                  <RotateCcw className="h-3 w-3 text-accent-lime shrink-0" />
                  <span className="truncate">{m.mealTitle}</span>
                </p>
                <p className="text-[10px] font-mono tabular-nums text-ink-muted mt-0.5">
                  {m.totalKcal} kcal · P{m.totalProteinG}g
                </p>
              </button>
            ))}

            {insights?.suggestedMeals.slice(0, 2).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => openBuilder({ title: s.title, mealType: s.mealType, ingredients: s.ingredients })}
                className="shrink-0 w-44 rounded-control border border-accent-lime/25 bg-accent-lime/5 px-3 py-2 text-left hover:border-accent-lime/60 transition-colors"
              >
                <p className="text-xs font-medium text-ink-primary truncate">{s.title}</p>
                <p className="text-[10px] font-mono tabular-nums text-accent-lime mt-0.5">
                  {s.totalKcal} kcal · P{s.totalProteinG}g
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Slim Meal Timeline (Only filled slots shown!) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink-primary">Meals ({meals.length})</h2>
          <div className="flex items-center gap-2">
            <Link to={`/scan?date=${encodeURIComponent(selectedDate)}`}>
              <Button size="sm">
                <Camera className="h-3.5 w-3.5" /> Scan
              </Button>
            </Link>
            <Link to={`/log?date=${encodeURIComponent(selectedDate)}`}>
              <Button size="sm" variant="secondary">
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </Link>
          </div>
        </div>

        {meals.length === 0 ? (
          <Card>
            <EmptyState
              icon={Utensils}
              title="No meals logged yet"
              description="Type what you ate above, snap your plate, or tap a recent meal to log in 1 second."
              action={
                <Link to={`/scan?date=${encodeURIComponent(selectedDate)}`}>
                  <Button size="sm">
                    <Camera className="h-3.5 w-3.5" /> Scan your meal
                  </Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="space-y-2.5">
            {groupedSlots.map((slot) => {
              const slotMeals = meals.filter((m) => m.mealType === slot);
              return (
                <Card key={slot} className="overflow-hidden">
                  <div className="px-4 py-2 border-b border-border-subtle/70 bg-bg-elevated/40 text-[11px] font-semibold text-ink-secondary">
                    {SLOT_LABELS[slot]}
                  </div>
                  <div className="divide-y divide-border-subtle">
                    {slotMeals.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMeal(m)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-bg-elevated/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {m.imageDataUrl && (
                            <img
                              src={m.imageDataUrl}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 rounded-control object-cover shrink-0 border border-border-subtle"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink-primary truncate">{m.mealTitle}</p>
                            <p className="text-[11px] text-ink-secondary font-mono tabular-nums mt-0.5 truncate">
                              {m.totalKcal} kcal · P{m.totalProteinG} C{m.totalCarbsG} F{m.totalFatG}
                            </p>
                          </div>
                        </div>
                        <ScoreBadge score={m.plateScore} grade={m.plateGrade} size="sm" />
                      </button>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <MealDetailModal
        meal={selectedMeal}
        onClose={() => setSelectedMeal(null)}
        onEdit={(meal) => setEditingMeal(meal)}
        onDuplicate={handleRepeatMeal}
        onDelete={handleDeleteMeal}
      />

      {targets && editingMeal && (
        <MealConfirmSheet
          open={Boolean(editingMeal)}
          onClose={() => setEditingMeal(null)}
          sheetTitle="Edit logged meal"
          confirmLabel="Save changes"
          initialTitle={editingMeal.mealTitle}
          initialMealType={editingMeal.mealType}
          initialItems={editingItems}
          initialIsRestaurantCooked={editingMeal.isRestaurantCooked}
          initialOilGheeTbsp={Number(editingMeal.oilGheeAdjustmentTbsp ?? 0)}
          initialNotes={editingMeal.notes ?? ''}
          previewDataUrl={editingMeal.imageDataUrl}
          goalContext={targets}
          swaps={editingMeal.aiSwapsJson}
          saving={savingEdit}
          onConfirm={handleSaveEdit}
        />
      )}

      {targets && quickAnalysis && (
        <MealConfirmSheet
          open={quickSheetOpen}
          onClose={() => setQuickSheetOpen(false)}
          sheetTitle="Review quick-logged meal"
          confirmLabel="Save meal"
          initialTitle={quickAnalysis.mealTitle}
          initialMealType={defaultQuickSlot}
          initialItems={quickAnalysis.items}
          initialIsRestaurantCooked={quickAnalysis.likelyHiddenOilOrSugar}
          initialOilGheeTbsp={0}
          initialNotes={quickAnalysis.hiddenFatNote || ''}
          goalContext={targets}
          swaps={quickAnalysis.swaps}
          saving={savingQuick}
          onConfirm={handleSaveQuick}
        />
      )}

      <MealBuilderSheet
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        userProducts={myProducts}
        initialDate={selectedDate}
        initialTitle={builderTitle}
        initialMealType={builderMealType}
        initialIngredients={builderIngredients}
        initialTemplateId={builderTemplateId}
        onLogged={() => void loadDashboard()}
        onTemplateSaved={(t) => {
          setTemplates((prev) => [t, ...prev.filter((x) => x.id !== t.id)]);
        }}
      />
    </div>
  );
}
