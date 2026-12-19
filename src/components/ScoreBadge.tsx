import type { PlateGrade, PlateScoreBreakdown } from '../types/index.ts';

export function gradeTextColor(grade: PlateGrade): string {
  switch (grade) {
    case 'S':
    case 'A':
      return 'text-accent-lime';
    case 'B':
      return 'text-accent-emerald';
    case 'C':
      return 'text-accent-amber';
    case 'D':
    case 'F':
    default:
      return 'text-accent-coral';
  }
}

/** Clean unboxed tabular score readout obeying zero-pill discipline */
export function ScoreBadge({
  score,
  grade,
  size = 'md',
}: {
  score: number;
  grade: PlateGrade;
  size?: 'sm' | 'md';
}) {
  return (
    <span
      className={`inline-flex items-baseline gap-1 font-mono tabular-nums font-semibold shrink-0 whitespace-nowrap ${gradeTextColor(grade)} ${
        size === 'sm' ? 'text-xs' : 'text-sm'
      }`}
    >
      <span>{grade}</span>
      <span className="text-ink-muted font-normal">·</span>
      <span>{score}</span>
    </span>
  );
}

export function ScoreBreakdownPanel({ breakdown }: { breakdown: PlateScoreBreakdown }) {
  const rows = [
    { label: 'Protein efficiency', data: breakdown?.proteinEfficiency },
    { label: 'Calorie density & goal fit', data: breakdown?.calorieDensityGoalFit },
    { label: 'Carb, fiber & sugar quality', data: breakdown?.carbFiberSugarQuality },
    { label: 'Fat quality & hidden fats', data: breakdown?.fatQualityHiddenFats },
    { label: 'Whole-food & micronutrients', data: breakdown?.wholeFoodMicronutrients },
  ];

  return (
    <div className="space-y-3.5">
      {rows.map(({ label, data }) => {
        if (!data) return null;
        const pct = data.max > 0 ? Math.min(100, (data.score / data.max) * 100) : 0;
        const bar =
          pct >= 75
            ? 'bg-accent-lime'
            : pct >= 55
              ? 'bg-accent-emerald'
              : pct >= 40
                ? 'bg-accent-amber'
                : 'bg-accent-coral';
        return (
          <div key={label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-primary font-medium">{label}</span>
              <span className="font-mono tabular-nums text-ink-secondary">
                {data.score}/{data.max}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-bg-elevated overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-300 ${bar}`} style={{ width: `${pct}%` }} />
            </div>
            {data.reasons?.length > 0 && (
              <p className="text-[11px] text-ink-muted leading-snug">{data.reasons.join(' · ')}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
