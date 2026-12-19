import { useState } from 'react';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import type { MealLogRecord } from '../types/index.ts';
import { BottomSheet, Button } from './ui/Primitives.tsx';
import { ScoreBadge, ScoreBreakdownPanel } from './ScoreBadge.tsx';

interface Props {
  meal: MealLogRecord | null;
  onClose: () => void;
  onEdit?: (meal: MealLogRecord) => void;
  onDuplicate?: (meal: MealLogRecord) => Promise<void> | void;
  onDelete?: (mealId: number) => Promise<void>;
}

export function MealDetailModal({ meal, onClose, onEdit, onDuplicate, onDelete }: Props) {
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState(false);

  if (!meal) return null;

  return (
    <BottomSheet
      open={Boolean(meal)}
      onClose={onClose}
      title={meal.mealTitle}
      footer={
        (onDelete || onEdit || onDuplicate) && (
          <div className="flex flex-wrap justify-between items-center gap-3">
            <span className="text-xs text-ink-muted font-mono tabular-nums">
              {meal.mealDate} ·{' '}
              {new Date(meal.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {onDuplicate && meal.items && meal.items.length > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={duplicating}
                  onClick={async () => {
                    setDuplicating(true);
                    await onDuplicate(meal);
                    setDuplicating(false);
                    onClose();
                  }}
                >
                  <Copy className="h-3.5 w-3.5" /> Duplicate
                </Button>
              )}
              {onEdit && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    onClose();
                    onEdit(meal);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="danger"
                  size="sm"
                  loading={deleting}
                  onClick={async () => {
                    setDeleting(true);
                    await onDelete(meal.id);
                    setDeleting(false);
                    onClose();
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              )}
            </div>
          </div>
        )
      }
    >
      <div className="space-y-4">
        {meal.imageDataUrl && (
          <img
            src={meal.imageDataUrl}
            alt={meal.mealTitle}
            referrerPolicy="no-referrer"
            className="w-full h-48 object-cover rounded-control border border-border-subtle"
          />
        )}

        <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-subtle">
          <div>
            <p className="text-xl font-mono font-semibold tabular-nums text-ink-primary">
              {meal.totalKcal} kcal
            </p>
            <p className="text-xs text-ink-secondary font-mono tabular-nums mt-0.5">
              P {meal.totalProteinG}g · C {meal.totalCarbsG}g · Net {meal.totalNetCarbsG}g · F {meal.totalFatG}g · Fib {meal.totalFiberG}g
            </p>
          </div>
          <ScoreBadge score={meal.plateScore} grade={meal.plateGrade} />
        </div>

        {(meal.isRestaurantCooked || Number(meal.oilGheeAdjustmentTbsp) > 0) && (
          <p className="text-xs text-accent-amber">
            {meal.isRestaurantCooked ? 'Restaurant-cooked adjustment applied. ' : ''}
            {Number(meal.oilGheeAdjustmentTbsp) > 0 ? `+${meal.oilGheeAdjustmentTbsp} tbsp oil/ghee added.` : ''}
          </p>
        )}

        {meal.items && meal.items.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-ink-secondary">Logged items</h3>
            <div className="divide-y divide-border-subtle border-y border-border-subtle">
              {meal.items.map((it) => (
                <div key={it.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="text-ink-primary font-medium truncate">{it.foodName}</p>
                    <p className="text-ink-muted font-mono tabular-nums">
                      {it.householdQty} {it.householdUnit} ({it.estimatedGrams}g)
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <p className="text-ink-primary font-medium">{Math.round(it.kcal)} kcal</p>
                    <p className="text-ink-muted">
                      P{it.proteinG} C{it.carbsG} F{it.fatG}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-1">
          <h3 className="text-xs font-semibold text-ink-secondary mb-3">Score breakdown</h3>
          <ScoreBreakdownPanel breakdown={meal.scoreBreakdownJson} />
        </div>

        <div className="pt-2 border-t border-border-subtle grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs font-mono tabular-nums">
          <div><p className="text-ink-muted font-sans">Sodium</p><p className="text-ink-primary">{Math.round(meal.totalSodiumMg)} mg</p></div>
          <div><p className="text-ink-muted font-sans">Potassium</p><p className="text-ink-primary">{Math.round(meal.totalPotassiumMg)} mg</p></div>
          <div><p className="text-ink-muted font-sans">Calcium</p><p className="text-ink-primary">{Math.round(meal.totalCalciumMg)} mg</p></div>
          <div><p className="text-ink-muted font-sans">Iron</p><p className="text-ink-primary">{meal.totalIronMg} mg</p></div>
          <div><p className="text-ink-muted font-sans">Vit C</p><p className="text-ink-primary">{meal.totalVitaminCMg} mg</p></div>
        </div>

        {meal.aiSwapsJson && meal.aiSwapsJson.length > 0 && (
          <div className="pt-2 border-t border-border-subtle space-y-1.5">
            <p className="text-xs font-semibold text-ink-secondary">Suggested swaps</p>
            {meal.aiSwapsJson.map((s, idx) => (
              <div key={idx} className="text-xs">
                <span className="text-ink-muted">{s.replace}</span>
                <span className="text-accent-lime mx-1.5">→</span>
                <span className="text-ink-primary font-medium">{s.with}</span>
                <p className="text-[11px] text-ink-secondary">{s.reason}</p>
              </div>
            ))}
          </div>
        )}

        {meal.notes && <p className="text-xs text-ink-secondary">Note: {meal.notes}</p>}
      </div>
    </BottomSheet>
  );
}
