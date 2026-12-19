import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  PauseCircle,
  Plus,
  Upload,
} from 'lucide-react';
import { CsvImportSheet } from '../components/CsvImportSheet.tsx';
import { MealDetailModal } from '../components/MealDetailModal.tsx';
import { MealConfirmSheet } from '../components/MealConfirmSheet.tsx';
import { ScoreBadge } from '../components/ScoreBadge.tsx';
import {
  Button,
  Card,
  ErrorState,
  Input,
  SegmentedControl,
  Skeleton,
} from '../components/ui/Primitives.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import { offsetIsoDate, todayIsoDate } from '../lib/nutrition.ts';
import {
  buildGoalContext,
  deleteMealLog,
  fetchAllMealsForExport,
  fetchCheckinsInRange,
  fetchDailyCheckin,
  fetchHistoryCalendar,
  fetchMealsForDate,
  fetchStreaksOverview,
  updateMealLog,
  updateStreakDay,
  upsertDailyCheckin,
} from '../services/api.ts';
import type {
  DailyCheckin,
  EditableFoodItem,
  HistoryCalendarDay,
  MealLogRecord,
  MealType,
  StreaksOverview,
} from '../types/index.ts';

const STREAK_LABELS: Record<string, string> = {
  food_logged: 'Food logging',
  nutrition_completed: 'Day completed',
  protein_target: 'Protein target',
  water_target: 'Water target',
};

function statusCellClass(status: HistoryCalendarDay['status'] | 'none', isSelected: boolean): string {
  const base = isSelected ? 'ring-2 ring-accent-lime ' : '';
  if (status === 'complete') return `${base}bg-accent-lime/25 border-accent-lime/50 text-ink-primary`;
  if (status === 'partial') return `${base}bg-accent-amber/20 border-accent-amber/40 text-ink-primary`;
  if (status === 'rest') return `${base}bg-accent-sky/15 border-accent-sky/40 text-ink-secondary`;
  if (status === 'paused') return `${base}bg-bg-elevated border-border-strong text-ink-muted`;
  return `${base}bg-bg border-border-subtle text-ink-secondary hover:bg-bg-elevated`;
}

export default function HistoryPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const today = todayIsoDate();

  const [monthCursor, setMonthCursor] = useState(() => today.slice(0, 7)); // YYYY-MM
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMode, setViewMode] = useState<'calendar' | 'streaks'>('calendar');

  const [calendarDays, setCalendarDays] = useState<HistoryCalendarDay[]>([]);
  const [streaks, setStreaks] = useState<StreaksOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dayMeals, setDayMeals] = useState<MealLogRecord[]>([]);
  const [dayCheckin, setDayCheckin] = useState<DailyCheckin | null>(null);
  const [dayLoading, setDayLoading] = useState(false);

  const [selectedMeal, setSelectedMeal] = useState<MealLogRecord | null>(null);
  const [editingMeal, setEditingMeal] = useState<MealLogRecord | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [weightInput, setWeightInput] = useState('');
  const [waterInput, setWaterInput] = useState('');
  const [savingCheckin, setSavingCheckin] = useState(false);

  const [importOpen, setImportOpen] = useState(false);
  const [existingMealKeys, setExistingMealKeys] = useState<Set<string>>(new Set());
  const [existingWeightDates, setExistingWeightDates] = useState<Set<string>>(new Set());

  const monthBounds = useMemo(() => {
    const [y, m] = monthCursor.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const last = new Date(y, m, 0);
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      year: y,
      month: m,
      daysInMonth: last.getDate(),
      startWeekday: first.getDay(), // 0 Sun..6 Sat
      from: `${y}-${pad(m)}-01`,
      to: `${y}-${pad(m)}-${pad(last.getDate())}`,
      label: first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    };
  }, [monthCursor]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [days, streakData] = await Promise.all([
        fetchHistoryCalendar(monthBounds.from, monthBounds.to),
        fetchStreaksOverview(today),
      ]);
      setCalendarDays(days);
      setStreaks(streakData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history.');
    } finally {
      setLoading(false);
    }
  }, [monthBounds.from, monthBounds.to, today]);

  const loadSelectedDay = useCallback(async () => {
    setDayLoading(true);
    try {
      const [m, c] = await Promise.all([fetchMealsForDate(selectedDate), fetchDailyCheckin(selectedDate)]);
      setDayMeals(m);
      setDayCheckin(c);
      setWeightInput(c?.weightKg != null ? String(c.weightKg) : '');
      setWaterInput(c?.waterMl != null ? String(c.waterMl) : '');
    } catch {
      setDayMeals([]);
    } finally {
      setDayLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    void loadSelectedDay();
  }, [loadSelectedDay]);

  const dayMap = useMemo(() => {
    const map = new Map<string, HistoryCalendarDay>();
    for (const d of calendarDays) map.set(d.date, d);
    return map;
  }, [calendarDays]);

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

  const goalContext = useMemo(
    () =>
      profile
        ? buildGoalContext(profile, dayCheckin?.isTrainingDay ?? true)
        : {
            goalType: 'recomp' as const,
            kcalTarget: 2200,
            proteinGTarget: 150,
            carbsGTarget: 220,
            fatGTarget: 70,
            fiberGTarget: 30,
            lowCarbCeilingG: null,
            isTrainingDay: true,
          },
    [profile, dayCheckin?.isTrainingDay],
  );

  // Build 12-week contribution heatmap dates
  const heatmapDates = useMemo(() => {
    const out: string[] = [];
    for (let i = 83; i >= 0; i--) {
      out.push(offsetIsoDate(today, -i));
    }
    return out;
  }, [today]);

  const streakRecordMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of streaks?.calendarDays ?? []) {
      map.set(r.activityDate, r.completionStatus);
    }
    return map;
  }, [streaks]);

  const shiftMonth = (delta: number) => {
    const [y, m] = monthCursor.split('-').map(Number);
    const next = new Date(y, m - 1 + delta, 1);
    setMonthCursor(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`);
  };

  const openImport = async () => {
    try {
      const [allMeals, allCheckins] = await Promise.all([
        fetchAllMealsForExport(),
        fetchCheckinsInRange('2000-01-01'),
      ]);
      setExistingMealKeys(
        new Set(allMeals.map((m) => `${m.mealDate}|${m.mealType}|${m.mealTitle.toLowerCase()}|${Math.round(m.totalKcal)}`)),
      );
      setExistingWeightDates(
        new Set(allCheckins.filter((c) => c.weightKg != null).map((c) => c.checkinDate)),
      );
    } catch {
      setExistingMealKeys(new Set());
      setExistingWeightDates(new Set());
    }
    setImportOpen(true);
  };

  const handleSaveHistoricalCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCheckin(true);
    try {
      const saved = await upsertDailyCheckin({
        checkinDate: selectedDate,
        weightKg: weightInput.trim() ? Number(weightInput) : null,
        waterMl: Math.max(0, Number(waterInput) || 0),
        isTrainingDay: dayCheckin?.isTrainingDay ?? true,
        steps: dayCheckin?.steps ?? null,
        supplementsTakenJson: dayCheckin?.supplementsTakenJson ?? [],
        notes: dayCheckin?.notes ?? null,
      });
      setDayCheckin(saved);
      showToast(`Saved check-in for ${selectedDate}.`, 'success');
      await loadOverview();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save check-in.', 'error');
    } finally {
      setSavingCheckin(false);
    }
  };

  const handleDayStreakToggle = async (patch: { isRestDay?: boolean; isPaused?: boolean; manuallyConfirmed?: boolean }) => {
    try {
      const next = await updateStreakDay({ activityDate: selectedDate, today, ...patch });
      setStreaks(next);
      await loadOverview();
      showToast('Day status updated & streaks recalculated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update day status.', 'error');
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
      await updateMealLog(editingMeal.id, payload);
      setEditingMeal(null);
      showToast('Historical meal updated & streaks recalculated.', 'success');
      await Promise.all([loadSelectedDay(), loadOverview()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update meal.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteMeal = async (mealId: number) => {
    try {
      await deleteMealLog(mealId);
      setSelectedMeal(null);
      showToast('Meal deleted.', 'success');
      await Promise.all([loadSelectedDay(), loadOverview()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete meal.', 'error');
    }
  };

  const dayTotals = dayMeals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.totalKcal,
      protein: Math.round((acc.protein + Number(m.totalProteinG)) * 10) / 10,
      carbs: Math.round((acc.carbs + Number(m.totalCarbsG)) * 10) / 10,
      fat: Math.round((acc.fat + Number(m.totalFatG)) * 10) / 10,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );

  const selectedStatus = dayMap.get(selectedDate)?.status ?? streakRecordMap.get(selectedDate) ?? 'none';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">History &amp; streaks</h1>
          <p className="text-xs text-ink-secondary mt-0.5">
            Log past dates, inspect consistency, and import CSV records
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={() => void openImport()}>
          <Upload className="h-3.5 w-3.5" /> Import CSV
        </Button>
      </div>

      <SegmentedControl
        value={viewMode}
        onChange={setViewMode}
        options={[
          { value: 'calendar', label: 'Calendar' },
          { value: 'streaks', label: 'Streaks & milestones' },
        ]}
      />

      {error && <ErrorState message={error} onRetry={() => void loadOverview()} />}

      {loading && !streaks && <Skeleton className="h-64 w-full" />}

      {viewMode === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Card className="p-4 lg:col-span-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="p-1.5 rounded-control border border-border-subtle bg-bg text-ink-secondary hover:text-ink-primary"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                <Calendar className="h-4 w-4 text-accent-lime" />
                {monthBounds.label}
              </div>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="p-1.5 rounded-control border border-border-subtle bg-bg text-ink-secondary hover:text-ink-primary"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-[10px] text-ink-muted text-center font-medium">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: monthBounds.startWeekday }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: monthBounds.daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const iso = `${monthBounds.year}-${String(monthBounds.month).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const info = dayMap.get(iso);
                const status = info?.status ?? 'none';
                const isSelected = iso === selectedDate;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`min-h-[54px] rounded-control border p-1 flex flex-col items-start justify-between text-left transition-colors ${statusCellClass(
                      status,
                      isSelected,
                    )}`}
                  >
                    <span className="text-[11px] font-mono leading-none">{dayNum}</span>
                    {info && info.mealCount > 0 ? (
                      <span className="text-[9px] font-mono leading-tight truncate w-full text-ink-primary">
                        {info.kcal}
                      </span>
                    ) : info?.weightKg != null ? (
                      <span className="text-[9px] font-mono text-ink-muted truncate w-full">
                        {info.weightKg}kg
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 text-[10px] text-ink-muted pt-1">
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-accent-lime/40" /> Complete</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-accent-amber/40" /> Partial</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-accent-sky/30" /> Rest day</span>
              <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-bg-elevated border border-border-strong" /> Paused</span>
            </div>
          </Card>

          {/* Selected Date Report */}
          <Card className="p-4 lg:col-span-2 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-ink-primary font-mono">{selectedDate}</h2>
                <p className="text-[11px] text-ink-muted capitalize mt-0.5">
                  Status: {selectedStatus === 'none' ? 'No logs' : selectedStatus}
                </p>
              </div>
              <Link to={`/log?date=${selectedDate}`}>
                <Button size="sm">
                  <Plus className="h-3.5 w-3.5" /> Add meal
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'kcal', val: dayTotals.kcal },
                { label: 'P (g)', val: dayTotals.protein },
                { label: 'C (g)', val: dayTotals.carbs },
                { label: 'F (g)', val: dayTotals.fat },
              ].map((s) => (
                <div key={s.label} className="rounded-control border border-border-subtle bg-bg py-2 px-1">
                  <p className="text-[10px] text-ink-muted">{s.label}</p>
                  <p className="text-xs font-mono font-semibold tabular-nums text-ink-primary mt-0.5">{s.val}</p>
                </div>
              ))}
            </div>

            {/* Streak Day Actions */}
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="secondary" onClick={() => void handleDayStreakToggle({ manuallyConfirmed: true })}>
                <CheckCircle2 className="h-3.5 w-3.5 text-accent-lime" /> Mark complete
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void handleDayStreakToggle({ isRestDay: selectedStatus !== 'rest' })}
              >
                <PauseCircle className="h-3.5 w-3.5 text-accent-sky" /> {selectedStatus === 'rest' ? 'Clear rest' : 'Rest day'}
              </Button>
            </div>

            {/* Historical weight & water */}
            <form onSubmit={(e) => void handleSaveHistoricalCheckin(e)} className="grid grid-cols-3 gap-2 items-end pt-2 border-t border-border-subtle">
              <Input label="Weight (kg)" type="number" step="0.1" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} />
              <Input label="Water (ml)" type="number" step="100" value={waterInput} onChange={(e) => setWaterInput(e.target.value)} />
              <Button size="sm" type="submit" variant="secondary" loading={savingCheckin}>Save</Button>
            </form>

            {/* Meals list */}
            <div className="space-y-2 pt-2 border-t border-border-subtle">
              <p className="text-xs font-semibold text-ink-secondary">Logged meals ({dayMeals.length})</p>
              {dayLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : dayMeals.length === 0 ? (
                <p className="text-xs text-ink-muted">No meals recorded for {selectedDate}. Tap &quot;Add meal&quot; to enter past meals.</p>
              ) : (
                <div className="divide-y divide-border-subtle rounded-control border border-border-subtle bg-bg">
                  {dayMeals.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMeal(m)}
                      className="w-full p-2.5 flex items-center justify-between gap-2 text-left hover:bg-bg-elevated/60"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-ink-primary truncate">{m.mealTitle}</p>
                        <p className="text-[11px] text-ink-muted font-mono">
                          {m.mealType.replace('_', ' ')} · {m.totalKcal} kcal · P{m.totalProteinG}
                        </p>
                      </div>
                      <ScoreBadge score={m.plateScore} grade={m.plateGrade} size="sm" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {viewMode === 'streaks' && streaks && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {streaks.summaries.map((s) => (
              <Card key={s.streakType} className="p-4">
                <p className="text-[11px] text-ink-muted flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-accent-lime" /> {STREAK_LABELS[s.streakType] ?? s.streakType}
                </p>
                <p className="text-2xl font-mono font-semibold tabular-nums text-ink-primary mt-1">
                  {s.currentStreak}d
                </p>
                <p className="text-[10px] text-ink-muted font-mono mt-1">
                  Best {s.longestStreak}d · Total {s.totalCompletedDays}d
                </p>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <p className="text-xs text-ink-secondary">Weekly consistency (7 days)</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-accent-lime mt-1">
                {streaks.weeklyCompletionPct}%
              </p>
              <p className="text-[11px] text-ink-muted font-mono">
                {streaks.weeklyCompletedDays}/{streaks.weeklyTrackedDays} active days
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-ink-secondary">Monthly consistency (30 days)</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-accent-emerald mt-1">
                {streaks.monthlyCompletionPct}%
              </p>
              <p className="text-[11px] text-ink-muted font-mono">
                {streaks.monthlyCompletedDays}/{streaks.monthlyTrackedDays} active days
              </p>
            </Card>
          </div>

          {/* 12-week Contribution Heatmap */}
          <Card className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-ink-primary">Activity heatmap (12 weeks)</h2>
            <div className="grid grid-cols-12 gap-1.5">
              {heatmapDates.map((iso) => {
                const st = streakRecordMap.get(iso) ?? 'none';
                const color =
                  st === 'complete'
                    ? 'bg-accent-lime'
                    : st === 'partial'
                      ? 'bg-accent-amber/70'
                      : st === 'rest'
                        ? 'bg-accent-sky/50'
                        : st === 'paused'
                          ? 'bg-border-strong'
                          : 'bg-bg-elevated';
                return (
                  <button
                    key={iso}
                    type="button"
                    title={`${iso}: ${st}`}
                    onClick={() => {
                      setSelectedDate(iso);
                      setViewMode('calendar');
                    }}
                    className={`h-4 rounded-[3px] ${color}`}
                  />
                );
              })}
            </div>
          </Card>

          {/* Milestones */}
          <Card className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
              <Award className="h-4 w-4 text-accent-amber" /> Milestones
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {streaks.milestones.map((m) => (
                <div
                  key={m.days}
                  className={`rounded-control border px-3 py-2.5 text-xs ${
                    m.achieved
                      ? 'border-accent-lime/40 bg-accent-lime/10 text-ink-primary'
                      : 'border-border-subtle bg-bg text-ink-muted'
                  }`}
                >
                  <p className="font-mono font-semibold">{m.label}</p>
                  <p className="text-[10px] mt-0.5">{m.achieved ? 'Achieved' : 'Locked'}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <MealDetailModal
        meal={selectedMeal}
        onClose={() => setSelectedMeal(null)}
        onEdit={(m) => setEditingMeal(m)}
        onDelete={handleDeleteMeal}
      />

      {editingMeal && (
        <MealConfirmSheet
          open={Boolean(editingMeal)}
          onClose={() => setEditingMeal(null)}
          sheetTitle="Edit historical meal"
          confirmLabel="Save changes"
          initialTitle={editingMeal.mealTitle}
          initialMealType={editingMeal.mealType}
          initialItems={editingItems}
          initialIsRestaurantCooked={editingMeal.isRestaurantCooked}
          initialOilGheeTbsp={Number(editingMeal.oilGheeAdjustmentTbsp ?? 0)}
          initialNotes={editingMeal.notes ?? ''}
          previewDataUrl={editingMeal.imageDataUrl}
          goalContext={goalContext}
          saving={savingEdit}
          onConfirm={handleSaveEdit}
        />
      )}

      <CsvImportSheet
        open={importOpen}
        onClose={() => setImportOpen(false)}
        existingMealKeys={existingMealKeys}
        existingWeightDates={existingWeightDates}
        onImported={() => void Promise.all([loadOverview(), loadSelectedDay()])}
      />
    </div>
  );
}
