import React, { useState } from 'react';
import { AlertTriangle, Upload } from 'lucide-react';
import { parseMealsCsv, parseWeightsCsv, type ParsedMealCsvRow, type ParsedWeightCsvRow } from '../lib/personalization.ts';
import { importMealsCsv, importWeightsCsv } from '../services/api.ts';
import { useToast } from '../contexts/ToastContext.tsx';
import { BottomSheet, Button, SegmentedControl } from './ui/Primitives.tsx';

interface Props {
  open: boolean;
  onClose: () => void;
  existingMealKeys: Set<string>;
  existingWeightDates: Set<string>;
  onImported: () => void;
}

export function CsvImportSheet({
  open,
  onClose,
  existingMealKeys,
  existingWeightDates,
  onImported,
}: Props) {
  const { showToast } = useToast();
  const [mode, setMode] = useState<'meals' | 'weights'>('meals');
  const [mealRows, setMealRows] = useState<ParsedMealCsvRow[]>([]);
  const [weightRows, setWeightRows] = useState<ParsedWeightCsvRow[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [importing, setImporting] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (mode === 'meals') {
      const parsed = parseMealsCsv(text, existingMealKeys);
      setMealRows(parsed.rows);
      setWeightRows([]);
      setErrors(parsed.errors);
    } else {
      const parsed = parseWeightsCsv(text, existingWeightDates);
      setWeightRows(parsed.rows);
      setMealRows([]);
      setErrors(parsed.errors);
    }
    e.target.value = '';
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      if (mode === 'meals') {
        const res = await importMealsCsv(mealRows as unknown as Array<Record<string, unknown>>, skipDuplicates);
        showToast(`Imported ${res.imported} meal${res.imported === 1 ? '' : 's'} (${res.skipped} skipped).`, 'success');
      } else {
        const res = await importWeightsCsv(weightRows as unknown as Array<Record<string, unknown>>, skipDuplicates);
        showToast(`Imported ${res.imported} weight entr${res.imported === 1 ? 'y' : 'ies'} (${res.skipped} skipped).`, 'success');
      }
      setMealRows([]);
      setWeightRows([]);
      setErrors([]);
      onImported();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Import failed.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const activeCount = mode === 'meals' ? mealRows.length : weightRows.length;
  const dupCount =
    mode === 'meals'
      ? mealRows.filter((r) => r.isDuplicate).length
      : weightRows.filter((r) => r.isDuplicate).length;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Import historical CSV"
      footer={
        <div className="flex items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={skipDuplicates}
              onChange={(e) => setSkipDuplicates(e.target.checked)}
              className="accent-accent-lime"
            />
            Skip duplicates ({dupCount})
          </label>
          <Button
            size="sm"
            loading={importing}
            disabled={activeCount === 0}
            onClick={() => void handleImport()}
          >
            Import {activeCount > 0 ? `(${skipDuplicates ? activeCount - dupCount : activeCount})` : ''}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <SegmentedControl
          value={mode}
          onChange={(v) => {
            setMode(v);
            setMealRows([]);
            setWeightRows([]);
            setErrors([]);
          }}
          options={[
            { value: 'meals', label: 'Meal logs CSV' },
            { value: 'weights', label: 'Weight history CSV' },
          ]}
        />

        <p className="text-xs text-ink-secondary leading-relaxed">
          {mode === 'meals'
            ? 'Supports PlateRank exported CSVs or custom files with columns: date (YYYY-MM-DD), meal_type, meal_title, kcal, protein_g, carbs_g, fat_g.'
            : 'Columns required: date (YYYY-MM-DD), weight_kg. Optional: steps, notes.'}
        </p>

        <label className="flex flex-col items-center justify-center gap-2 rounded-control border border-dashed border-border-subtle bg-bg py-6 px-4 cursor-pointer hover:border-accent-lime/50 transition-colors">
          <Upload className="h-5 w-5 text-accent-lime" />
          <span className="text-xs font-medium text-ink-primary">Choose CSV file</span>
          <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => void handleFile(e)} />
        </label>

        {errors.length > 0 && (
          <div className="rounded-control border border-accent-amber/40 bg-accent-amber/10 p-3 text-xs text-accent-amber space-y-1">
            <div className="flex items-center gap-1.5 font-semibold">
              <AlertTriangle className="h-3.5 w-3.5" /> Validation warnings
            </div>
            {errors.slice(0, 5).map((err, i) => (
              <p key={i}>{err}</p>
            ))}
          </div>
        )}

        {activeCount > 0 && (
          <div className="overflow-x-auto rounded-control border border-border-subtle">
            <table className="w-full text-xs">
              <thead className="bg-bg-elevated text-ink-muted">
                <tr>
                  <th className="text-left p-2">Date</th>
                  <th className="text-left p-2">{mode === 'meals' ? 'Meal' : 'Weight'}</th>
                  <th className="text-right p-2">{mode === 'meals' ? 'kcal' : 'Steps'}</th>
                  <th className="text-right p-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {mode === 'meals' &&
                  mealRows.slice(0, 12).map((r, i) => (
                    <tr key={i}>
                      <td className="p-2 font-mono">{r.date}</td>
                      <td className="p-2 truncate max-w-[160px]">{r.mealTitle}</td>
                      <td className="p-2 text-right font-mono">{r.kcal}</td>
                      <td className={`p-2 text-right ${r.isDuplicate ? 'text-accent-amber' : 'text-accent-lime'}`}>
                        {r.isDuplicate ? 'Duplicate' : 'New'}
                      </td>
                    </tr>
                  ))}
                {mode === 'weights' &&
                  weightRows.slice(0, 12).map((r, i) => (
                    <tr key={i}>
                      <td className="p-2 font-mono">{r.date}</td>
                      <td className="p-2 font-mono">{r.weightKg} kg</td>
                      <td className="p-2 text-right font-mono">{r.steps ?? '—'}</td>
                      <td className={`p-2 text-right ${r.isDuplicate ? 'text-accent-amber' : 'text-accent-lime'}`}>
                        {r.isDuplicate ? 'Duplicate' : 'New'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {activeCount > 12 && (
              <p className="p-2 text-[11px] text-ink-muted text-center border-t border-border-subtle">
                Showing first 12 of {activeCount} rows
              </p>
            )}
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
