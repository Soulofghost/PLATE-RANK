import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Flame,
  History,
  LogOut,
  Settings,
  TrendingUp,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { GOAL_META, todayIsoDate } from '../lib/nutrition.ts';
import { fetchStreaksOverview } from '../services/api.ts';
import type { StreaksOverview } from '../types/index.ts';
import { Button, Card } from '../components/ui/Primitives.tsx';

export default function MePage() {
  const { user, profile, signOut } = useAuth();
  const [streaks, setStreaks] = useState<StreaksOverview | null>(null);

  useEffect(() => {
    void fetchStreaksOverview(todayIsoDate())
      .then(setStreaks)
      .catch(() => {});
  }, []);

  const completionStreak = streaks?.summaries.find((s) => s.streakType === 'nutrition_completed')?.currentStreak ?? 0;

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 rounded-2xl bg-bg-elevated border border-border-subtle flex items-center justify-center shrink-0">
            <User className="h-5 w-5 text-accent-lime" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-ink-primary truncate">
              {profile?.displayName || 'Athlete'}
            </h1>
            <p className="text-xs text-ink-muted truncate">
              {profile ? GOAL_META[profile.goalType].label : 'Recomposition'} · {user?.email}
            </p>
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={() => void signOut()}>
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3.5">
          <p className="text-[11px] text-ink-muted">Streak</p>
          <p className="text-xl font-mono font-semibold tabular-nums text-accent-lime mt-0.5 flex items-center gap-1">
            <Flame className="h-4 w-4" />
            {completionStreak}d
          </p>
        </Card>
        <Card className="p-3.5">
          <p className="text-[11px] text-ink-muted">Week</p>
          <p className="text-xl font-mono font-semibold tabular-nums text-ink-primary mt-0.5">
            {streaks?.weeklyCompletionPct ?? 0}%
          </p>
        </Card>
        <Card className="p-3.5">
          <p className="text-[11px] text-ink-muted">Target</p>
          <p className="text-xl font-mono font-semibold tabular-nums text-ink-primary mt-0.5">
            {profile?.kcalTarget ?? 2200}
          </p>
        </Card>
      </div>

      <Card className="divide-y divide-border-subtle overflow-hidden">
        <Link
          to="/history"
          className="flex items-center justify-between gap-3 px-4 py-4 hover:bg-bg-elevated/60 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <History className="h-5 w-5 text-accent-lime shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-primary">History &amp; Streaks</p>
              <p className="text-xs text-ink-secondary truncate">
                Calendar log, 12-week heatmap, milestones &amp; CSV import
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-ink-muted shrink-0" />
        </Link>

        <Link
          to="/progress"
          className="flex items-center justify-between gap-3 px-4 py-4 hover:bg-bg-elevated/60 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <TrendingUp className="h-5 w-5 text-accent-sky shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-primary">Progress &amp; Real TDEE</p>
              <p className="text-xs text-ink-secondary truncate">
                Adaptive calorie coaching, Plate Score &amp; weight trend charts
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-ink-muted shrink-0" />
        </Link>

        <Link
          to="/profile"
          className="flex items-center justify-between gap-3 px-4 py-4 hover:bg-bg-elevated/60 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Settings className="h-5 w-5 text-ink-secondary shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-primary">Goals, Preferences &amp; Data</p>
              <p className="text-xs text-ink-secondary truncate">
                Macros, BMR/TDEE, streak rules, export JSON/CSV &amp; delete account
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-ink-muted shrink-0" />
        </Link>
      </Card>
    </div>
  );
}
