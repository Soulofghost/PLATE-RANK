import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Link } from 'react-router-dom';
import { CalendarDays, Gauge, TrendingUp } from 'lucide-react';
import { fetchCheckinsInRange, fetchMealsInRange, updateProfile, upsertDailyCheckin } from '../services/api.ts';
import { computeAdaptiveTdee } from '../lib/intelligence.ts';
import {
  computeAdherenceStreak,
  computeRollingWeightAverage,
  offsetIsoDate,
  todayIsoDate,
} from '../lib/nutrition.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import type { DailyCheckin, MealLogRecord } from '../types/index.ts';
import { AnimatedNumber, Button, Card, EmptyState, ErrorState, Input, SegmentedControl, Skeleton } from '../components/ui/Primitives.tsx';

export default function ProgressPage() {
  const { profile, setProfile } = useAuth();
  const { showToast } = useToast();
  const today = todayIsoDate();

  const [rangeDays, setRangeDays] = useState<'14' | '30'>('14');
  const [meals, setMeals] = useState<MealLogRecord[]>([]);
  const [checkins, setCheckins] = useState<DailyCheckin[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [weightInput, setWeightInput] = useState('');
  const [stepsInput, setStepsInput] = useState('');
  const [savingCheckin, setSavingCheckin] = useState(false);
  const [applyingTarget, setApplyingTarget] = useState(false);

  const fromDate = offsetIsoDate(today, -Number(rangeDays));

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [m, c] = await Promise.all([fetchMealsInRange(fromDate, today), fetchCheckinsInRange(fromDate)]);
      setMeals(m);
      setCheckins(c);
      const todayRow = c.find((x) => x.checkinDate === today);
      if (todayRow?.weightKg != null) setWeightInput(String(todayRow.weightKg));
      if (todayRow?.steps != null) setStepsInput(String(todayRow.steps));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load progress';
      setLoadError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  }, [fromDate, today, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const dailySeries = useMemo(() => {
    const map = new Map<string, { date: string; kcal: number; protein: number; scoreSum: number; count: number }>();
    for (const m of meals) {
      const prev = map.get(m.mealDate) ?? { date: m.mealDate, kcal: 0, protein: 0, scoreSum: 0, count: 0 };
      map.set(m.mealDate, {
        date: m.mealDate,
        kcal: prev.kcal + m.totalKcal,
        protein: prev.protein + Number(m.totalProteinG),
        scoreSum: prev.scoreSum + m.plateScore,
        count: prev.count + 1,
      });
    }
    return Array.from(map.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        date: d.date.slice(5),
        kcal: d.kcal,
        protein: Math.round(d.protein),
        avgScore: Math.round(d.scoreSum / d.count),
      }));
  }, [meals]);

  const weightSeries = useMemo(() => {
    const entries = checkins
      .filter((c) => c.weightKg != null && Number(c.weightKg) > 0)
      .map((c) => ({ date: c.checkinDate, weightKg: Number(c.weightKg) }));
    return computeRollingWeightAverage(entries).map((x) => ({ ...x, label: x.date.slice(5) }));
  }, [checkins]);

  const avgScore = useMemo(() => {
    if (meals.length === 0) return 0;
    return Math.round(meals.reduce((s, m) => s + m.plateScore, 0) / meals.length);
  }, [meals]);

  const avgProtein = useMemo(() => {
    if (dailySeries.length === 0) return 0;
    return Math.round(dailySeries.reduce((s, d) => s + d.protein, 0) / dailySeries.length);
  }, [dailySeries]);

  const microAverages = useMemo(() => {
    const days = dailySeries.length;
    if (days === 0) return null;
    const sum = meals.reduce(
      (acc, m) => ({
        potassium: acc.potassium + Number(m.totalPotassiumMg ?? 0),
        calcium: acc.calcium + Number(m.totalCalciumMg ?? 0),
        iron: acc.iron + Number(m.totalIronMg ?? 0),
        vitaminC: acc.vitaminC + Number(m.totalVitaminCMg ?? 0),
        sodium: acc.sodium + Number(m.totalSodiumMg ?? 0),
        fiber: acc.fiber + Number(m.totalFiberG ?? 0),
      }),
      { potassium: 0, calcium: 0, iron: 0, vitaminC: 0, sodium: 0, fiber: 0 },
    );
    return {
      potassium: Math.round(sum.potassium / days),
      calcium: Math.round(sum.calcium / days),
      iron: Math.round((sum.iron / days) * 10) / 10,
      vitaminC: Math.round((sum.vitaminC / days) * 10) / 10,
      sodium: Math.round(sum.sodium / days),
      fiber: Math.round((sum.fiber / days) * 10) / 10,
    };
  }, [meals, dailySeries.length]);

  const streak = useMemo(
    () => computeAdherenceStreak(meals, profile?.kcalTarget ?? 2200, profile?.proteinGTarget ?? 150),
    [meals, profile],
  );

  const adaptive = useMemo(
    () =>
      computeAdaptiveTdee({
        meals,
        checkins,
        currentTargetKcal: profile?.kcalTarget ?? 2200,
        goalType: profile?.goalType ?? 'recomp',
      }),
    [meals, checkins, profile?.kcalTarget, profile?.goalType],
  );

  const handleApplyAdaptiveTarget = async () => {
    if (!adaptive.ready || !adaptive.suggestedTargetKcal || adaptive.adjustmentKcal === 0) return;
    setApplyingTarget(true);
    try {
      const updated = await updateProfile({ kcalTarget: adaptive.suggestedTargetKcal });
      setProfile(updated);
      showToast(`Daily calorie target updated to ${adaptive.suggestedTargetKcal} kcal.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update target', 'error');
    } finally {
      setApplyingTarget(false);
    }
  };

  const handleSaveCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = checkins.find((c) => c.checkinDate === today);
    const weightKg = weightInput.trim() ? Number(weightInput) : existing?.weightKg ?? null;
    const steps = stepsInput.trim() ? Math.round(Number(stepsInput)) : existing?.steps ?? null;
    if (weightKg != null && (weightKg < 25 || weightKg > 350)) {
      showToast('Enter a valid weight between 25 and 350 kg.', 'error');
      return;
    }
    setSavingCheckin(true);
    try {
      await upsertDailyCheckin({
        checkinDate: today,
        weightKg,
        steps,
        waterMl: existing?.waterMl ?? 0,
        isTrainingDay: existing?.isTrainingDay ?? true,
        supplementsTakenJson: existing?.supplementsTakenJson ?? [],
        notes: existing?.notes ?? null,
      });
      showToast('Check-in saved.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save check-in', 'error');
    } finally {
      setSavingCheckin(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-3 gap-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">Progress</h1>
          <p className="text-xs text-ink-secondary mt-0.5">Adherence trends, Plate Score history, and body weight.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/history">
            <Button size="sm" variant="secondary">
              <CalendarDays className="h-3.5 w-3.5" /> History
            </Button>
          </Link>
          <SegmentedControl
            value={rangeDays}
            onChange={setRangeDays}
            options={[
              { value: '14', label: '14 days' },
              { value: '30', label: '30 days' },
            ]}
          />
        </div>
      </div>

      {loadError && <ErrorState message={loadError} onRetry={() => void loadData()} />}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 animate-pr-card">
          <p className="text-[11px] text-ink-muted">Adherence streak</p>
          <p className="text-2xl font-mono font-semibold tabular-nums text-accent-lime mt-1">
            <AnimatedNumber value={streak} suffix="d" />
          </p>
        </Card>
        <Card className="p-4 animate-pr-card pr-delay-1">
          <p className="text-[11px] text-ink-muted">Avg Plate Score</p>
          <p className="text-2xl font-mono font-semibold tabular-nums text-ink-primary mt-1">
            {meals.length > 0 ? <AnimatedNumber value={avgScore} /> : '—'}
          </p>
        </Card>
        <Card className="p-4 animate-pr-card pr-delay-2">
          <p className="text-[11px] text-ink-muted">Avg Protein / day</p>
          <p className="text-2xl font-mono font-semibold tabular-nums text-ink-primary mt-1">
            {dailySeries.length > 0 ? <AnimatedNumber value={avgProtein} suffix="g" /> : '—'}
          </p>
        </Card>
      </div>

      {/* Daily Check-In Form */}
      <Card className="p-5">
        <form onSubmit={handleSaveCheckin} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <Input
            label="Today's weight (kg)"
            type="number"
            step="0.1"
            min="25"
            max="350"
            placeholder="e.g. 74.2"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
          />
          <Input
            label="Steps (optional)"
            type="number"
            min="0"
            max="150000"
            placeholder="e.g. 8500"
            value={stepsInput}
            onChange={(e) => setStepsInput(e.target.value)}
          />
          <Button type="submit" loading={savingCheckin}>
            Log check-in
          </Button>
        </form>
      </Card>

      {/* Adaptive Real TDEE Weekly Check-in */}
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-accent-lime shrink-0" />
            <h2 className="text-sm font-semibold text-ink-primary">{adaptive.headline}</h2>
          </div>
          <p className="text-xs text-ink-secondary leading-relaxed">{adaptive.detail}</p>
          {adaptive.ready && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] font-mono tabular-nums text-ink-muted">
              <span>Avg intake: {adaptive.avgIntakeKcal} kcal</span>
              <span>
                Trend:{' '}
                {adaptive.weightDeltaKgPerWeek != null
                  ? `${adaptive.weightDeltaKgPerWeek >= 0 ? '+' : ''}${adaptive.weightDeltaKgPerWeek} kg/wk`
                  : '—'}
              </span>
              <span>Current target: {adaptive.currentTargetKcal} kcal</span>
            </div>
          )}
        </div>
        {adaptive.ready && adaptive.adjustmentKcal !== 0 && adaptive.suggestedTargetKcal !== null && (
          <Button
            size="sm"
            loading={applyingTarget}
            className="shrink-0"
            onClick={() => void handleApplyAdaptiveTarget()}
          >
            Apply {adaptive.suggestedTargetKcal} kcal
          </Button>
        )}
      </Card>

      {dailySeries.length === 0 && weightSeries.length === 0 ? (
        <Card>
          <EmptyState
            icon={TrendingUp}
            title="Not enough history yet"
            description="Log meals and daily weigh-ins to unlock calorie adherence, Plate Score, and 7-day rolling weight charts."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {dailySeries.length > 0 && (
            <Card className="p-5 space-y-3">
              <h2 className="text-sm font-semibold text-ink-primary">Calories vs target</h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#242930" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: '#9CA6B2', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9CA6B2', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#1A1E22', border: '1px solid #323942', borderRadius: 8, fontSize: 12 }}
                    />
                    <ReferenceLine y={profile?.kcalTarget ?? 2200} stroke="#A3E635" strokeDasharray="4 4" />
                    <Bar dataKey="kcal" fill="#A3E635" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {dailySeries.length > 0 && (
            <Card className="p-5 space-y-3">
              <h2 className="text-sm font-semibold text-ink-primary">Average Plate Score</h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#242930" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: '#9CA6B2', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#9CA6B2', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#1A1E22', border: '1px solid #323942', borderRadius: 8, fontSize: 12 }}
                    />
                    <Area type="monotone" dataKey="avgScore" stroke="#10B981" fill="#10B981" fillOpacity={0.18} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {dailySeries.length > 0 && (
            <Card className="p-5 space-y-3">
              <h2 className="text-sm font-semibold text-ink-primary">Protein vs target</h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#242930" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: '#9CA6B2', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9CA6B2', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#1A1E22', border: '1px solid #323942', borderRadius: 8, fontSize: 12 }}
                    />
                    <ReferenceLine y={profile?.proteinGTarget ?? 150} stroke="#38BDF8" strokeDasharray="4 4" />
                    <Bar dataKey="protein" name="Protein (g)" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {microAverages && (
            <Card className="p-5 space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-ink-primary">Daily micronutrient & sodium averages</h2>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Averaged across {dailySeries.length} logged day{dailySeries.length === 1 ? '' : 's'}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 pt-1">
                <div>
                  <p className="text-[11px] text-ink-muted">Potassium</p>
                  <p className="text-base font-mono font-semibold tabular-nums text-ink-primary">
                    {microAverages.potassium} <span className="text-xs font-normal text-ink-muted">mg</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-muted">Calcium</p>
                  <p className="text-base font-mono font-semibold tabular-nums text-ink-primary">
                    {microAverages.calcium} <span className="text-xs font-normal text-ink-muted">mg</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-muted">Iron</p>
                  <p className="text-base font-mono font-semibold tabular-nums text-ink-primary">
                    {microAverages.iron} <span className="text-xs font-normal text-ink-muted">mg</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-muted">Vitamin C</p>
                  <p className="text-base font-mono font-semibold tabular-nums text-ink-primary">
                    {microAverages.vitaminC} <span className="text-xs font-normal text-ink-muted">mg</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-muted">Sodium</p>
                  <p className="text-base font-mono font-semibold tabular-nums text-ink-primary">
                    {microAverages.sodium} <span className="text-xs font-normal text-ink-muted">mg</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-ink-muted">Fiber</p>
                  <p className="text-base font-mono font-semibold tabular-nums text-ink-primary">
                    {microAverages.fiber} <span className="text-xs font-normal text-ink-muted">g</span>
                  </p>
                </div>
              </div>
            </Card>
          )}

          {weightSeries.length > 0 && (
            <Card className="p-5 space-y-3 lg:col-span-2">
              <h2 className="text-sm font-semibold text-ink-primary">Body weight & 7-day rolling average</h2>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#242930" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#9CA6B2', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={['auto', 'auto']} tick={{ fill: '#9CA6B2', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#1A1E22', border: '1px solid #323942', borderRadius: 8, fontSize: 12 }}
                    />
                    <Line type="monotone" dataKey="weightKg" name="Daily kg" stroke="#6C7684" dot={{ r: 3 }} strokeWidth={1.5} />
                    <Line type="monotone" dataKey="avg7d" name="7d avg" stroke="#A3E635" dot={false} strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
