import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, ChevronDown, ChevronUp, Download, LogOut, Plus, RotateCcw, SlidersHorizontal, Smartphone, Trash2, X } from 'lucide-react';
import { ACTIVITY_LEVELS, GOAL_META, mealsToCsv, suggestTargets } from '../lib/nutrition.ts';
import { DEFAULT_COMPLETION_CRITERIA } from '../lib/personalization.ts';
import { COMMON_ALLERGENS } from '../lib/productAnalysis.ts';
import {
  deleteAccount,
  exportAllAccountData,
  fetchAllMealsForExport,
  fetchUserPreferences,
  resetUserPreferences,
  saveUserPreferences,
  seedStarterFoods,
  updateProfile,
} from '../services/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import type { DietaryPreferences, GoalType, UserPreferencesRecord } from '../types/index.ts';
import { Button, Card, Input, Select } from '../components/ui/Primitives.tsx';

export default function ProfilePage() {
  const { user, profile, setProfile, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [goalType, setGoalType] = useState<GoalType>(profile?.goalType ?? 'recomp');
  const [kcalTarget, setKcalTarget] = useState(profile?.kcalTarget ?? 2200);
  const [restKcal, setRestKcal] = useState(profile?.restDayKcalTarget ?? 2000);
  const [protein, setProtein] = useState(profile?.proteinGTarget ?? 150);
  const [carbs, setCarbs] = useState(profile?.carbsGTarget ?? 220);
  const [restCarbs, setRestCarbs] = useState(profile?.restDayCarbsGTarget ?? 170);
  const [fat, setFat] = useState(profile?.fatGTarget ?? 70);
  const [fiber, setFiber] = useState(profile?.fiberGTarget ?? 30);
  const [waterMl, setWaterMl] = useState(profile?.waterMlTarget ?? 3000);
  const [lowCarbCap, setLowCarbCap] = useState(profile?.lowCarbCeilingG ?? 20);
  const [supplements, setSupplements] = useState<string[]>(
    profile?.supplementChecklist ?? ['Creatine', 'Electrolytes', 'Whey', 'Multivitamin'],
  );
  const [newSupp, setNewSupp] = useState('');
  const [allergies, setAllergies] = useState<string[]>(profile?.allergiesJson ?? []);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportingJson, setExportingJson] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Body metrics recalculator
  const [calcOpen, setCalcOpen] = useState(false);
  const [age, setAge] = useState(profile?.age ?? 26);
  const [sex, setSex] = useState<'male' | 'female'>(profile?.sex ?? 'male');
  const [heightCm, setHeightCm] = useState(profile?.heightCm ?? 175);
  const [weightKg, setWeightKg] = useState(74);
  const [activityLevel, setActivityLevel] = useState(profile?.activityLevel ?? 1.55);
  const [calcPreview, setCalcPreview] = useState<{ bmr: number; tdee: number } | null>(null);

  const pwa = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  // Personalization & Streak Criteria state
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [prefsSaving, setPrefsSaving] = useState(false);
  const [dietType, setDietType] = useState<NonNullable<DietaryPreferences['dietType']>>('any');
  const [cookingAvail, setCookingAvail] = useState<NonNullable<DietaryPreferences['cookingAvailability']>>('moderate');
  const [preferredFoodsText, setPreferredFoodsText] = useState('');
  const [dislikedFoodsText, setDislikedFoodsText] = useState('');
  const [preferredBrandsText, setPreferredBrandsText] = useState('');
  const [dailyBudgetInr, setDailyBudgetInr] = useState('');
  const [recsEnabled, setRecsEnabled] = useState(true);
  const [useMealHistory, setUseMealHistory] = useState(true);
  const [useSavedProducts, setUseSavedProducts] = useState(true);
  const [pauseMode, setPauseMode] = useState(false);
  const [minMeals, setMinMeals] = useState(DEFAULT_COMPLETION_CRITERIA.minMeals);
  const [minKcal, setMinKcal] = useState(DEFAULT_COMPLETION_CRITERIA.minKcal);
  const [reqProteinPct, setReqProteinPct] = useState(DEFAULT_COMPLETION_CRITERIA.requireProteinTargetPct);
  const [reqWater, setReqWater] = useState(DEFAULT_COMPLETION_CRITERIA.requireWaterTarget);

  useEffect(() => {
    let active = true;
    void fetchUserPreferences()
      .then((p) => {
        if (!active) return;
        setDietType(p.dietaryPreferencesJson?.dietType ?? 'any');
        setCookingAvail(p.dietaryPreferencesJson?.cookingAvailability ?? 'moderate');
        setPreferredFoodsText((p.preferredFoodsJson ?? []).join(', '));
        setDislikedFoodsText((p.dislikedFoodsJson ?? []).join(', '));
        setPreferredBrandsText((p.preferredBrandsJson ?? []).join(', '));
        setDailyBudgetInr(
          p.budgetPreferencesJson?.dailyBudgetInr != null ? String(p.budgetPreferencesJson.dailyBudgetInr) : '',
        );
        const rs = p.recommendationSettingsJson ?? {};
        setRecsEnabled(rs.enabled !== false);
        setUseMealHistory(rs.useMealHistory !== false);
        setUseSavedProducts(rs.useSavedProducts !== false);
        setPauseMode(Boolean(rs.pauseMode));
        const cc = rs.completionCriteria ?? DEFAULT_COMPLETION_CRITERIA;
        setMinMeals(cc.minMeals ?? DEFAULT_COMPLETION_CRITERIA.minMeals);
        setMinKcal(cc.minKcal ?? DEFAULT_COMPLETION_CRITERIA.minKcal);
        setReqProteinPct(cc.requireProteinTargetPct ?? 0);
        setReqWater(Boolean(cc.requireWaterTarget));
      })
      .catch(() => {
        // Offline or initial default
      });
    return () => {
      active = false;
    };
  }, []);

  const parseCsvList = (txt: string) =>
    txt
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 30);

  const handleSavePrefs = async () => {
    setPrefsSaving(true);
    try {
      const payload: UserPreferencesRecord = {
        dietaryPreferencesJson: {
          dietType,
          cookingAvailability: cookingAvail,
        },
        allergiesJson: allergies,
        preferredFoodsJson: parseCsvList(preferredFoodsText),
        dislikedFoodsJson: parseCsvList(dislikedFoodsText),
        preferredBrandsJson: parseCsvList(preferredBrandsText),
        budgetPreferencesJson: {
          dailyBudgetInr: dailyBudgetInr.trim() ? Math.max(0, Number(dailyBudgetInr)) : null,
          preferBudgetFriendly: Boolean(dailyBudgetInr.trim()),
        },
        recommendationSettingsJson: {
          enabled: recsEnabled,
          useMealHistory,
          useSavedProducts,
          usePreferences: true,
          pauseMode,
          completionCriteria: {
            minMeals: Math.max(1, Math.min(8, Number(minMeals) || 2)),
            minKcal: Math.max(0, Math.min(6000, Number(minKcal) || 600)),
            requireProteinTargetPct: Math.max(0, Math.min(100, Number(reqProteinPct) || 0)),
            requireWaterTarget: reqWater,
          },
        },
      };
      await saveUserPreferences(payload);
      showToast('Personalization & streak criteria saved.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save preferences', 'error');
    } finally {
      setPrefsSaving(false);
    }
  };

  const handleResetPrefs = async () => {
    setPrefsSaving(true);
    try {
      await resetUserPreferences();
      setDietType('any');
      setCookingAvail('moderate');
      setPreferredFoodsText('');
      setDislikedFoodsText('');
      setPreferredBrandsText('');
      setDailyBudgetInr('');
      setRecsEnabled(true);
      setUseMealHistory(true);
      setUseSavedProducts(true);
      setPauseMode(false);
      setMinMeals(DEFAULT_COMPLETION_CRITERIA.minMeals);
      setMinKcal(DEFAULT_COMPLETION_CRITERIA.minKcal);
      setReqProteinPct(DEFAULT_COMPLETION_CRITERIA.requireProteinTargetPct);
      setReqWater(DEFAULT_COMPLETION_CRITERIA.requireWaterTarget);
      showToast('Personalization reset to defaults.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to reset preferences', 'error');
    } finally {
      setPrefsSaving(false);
    }
  };

  const handleRecalculate = () => {
    if (age < 13 || age > 110 || heightCm < 100 || heightCm > 250 || weightKg < 25 || weightKg > 350) {
      showToast('Enter valid age, height, and weight values.', 'error');
      return;
    }
    const next = suggestTargets({
      age,
      sex,
      heightCm,
      weightKg,
      activityLevel,
      goalType,
      lowCarbCeilingG: goalType === 'low_carb' ? lowCarbCap : undefined,
    });
    setKcalTarget(next.kcalTarget);
    setRestKcal(next.restDayKcalTarget);
    setProtein(next.proteinGTarget);
    setCarbs(next.carbsGTarget);
    setRestCarbs(next.restDayCarbsGTarget);
    setFat(next.fatGTarget);
    setFiber(next.fiberGTarget);
    setWaterMl(next.waterMlTarget);
    setCalcPreview({ bmr: next.bmr, tdee: next.tdee });
    showToast('Targets recalculated — review and click Save targets.', 'info');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile({
        displayName: displayName.trim() || 'Athlete',
        goalType,
        kcalTarget,
        restDayKcalTarget: restKcal,
        proteinGTarget: protein,
        carbsGTarget: carbs,
        restDayCarbsGTarget: restCarbs,
        fatGTarget: fat,
        fiberGTarget: fiber,
        waterMlTarget: waterMl,
        lowCarbCeilingG: goalType === 'low_carb' ? lowCarbCap : null,
        supplementChecklist: supplements,
        allergiesJson: allergies,
        age,
        sex,
        heightCm,
        activityLevel,
      });
      setProfile(updated);
      showToast('Profile targets updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const meals = await fetchAllMealsForExport();
      const csv = mealsToCsv(meals);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `platerank-meals-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${meals.length} meal logs.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Export failed', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleExportJson = async () => {
    setExportingJson(true);
    try {
      const dump = await exportAllAccountData();
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `platerank-account-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Full account backup downloaded.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'JSON export failed', 'error');
    } finally {
      setExportingJson(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      await deleteAccount();
      await signOut();
      showToast('Account and saved records deleted.', 'success');
      navigate('/auth', { replace: true });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Account deletion failed', 'error');
      setDeletingAccount(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const n = await seedStarterFoods();
      showToast(`Ensured ${n} Kerala & gym starter foods are available.`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load starter foods', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const addSupp = () => {
    const trimmed = newSupp.trim();
    if (!trimmed || supplements.includes(trimmed)) return;
    setSupplements((s) => [...s, trimmed]);
    setNewSupp('');
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">Profile</h1>
          <p className="text-xs text-ink-secondary mt-0.5">{user?.email}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void signOut()}>
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </Button>
      </div>

      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            <Select label="Fitness goal" value={goalType} onChange={(e) => setGoalType(e.target.value as GoalType)}>
              {Object.entries(GOAL_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </Select>
          </div>

          {goalType === 'low_carb' && (
            <Input
              label="Low-carb net carb ceiling (g/day)"
              type="number"
              min="5"
              max="100"
              value={lowCarbCap}
              onChange={(e) => setLowCarbCap(Number(e.target.value))}
            />
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Input label="Training kcal" type="number" value={kcalTarget} onChange={(e) => setKcalTarget(Number(e.target.value))} />
            <Input label="Rest-day kcal" type="number" value={restKcal} onChange={(e) => setRestKcal(Number(e.target.value))} />
            <Input label="Protein (g)" type="number" value={protein} onChange={(e) => setProtein(Number(e.target.value))} />
            <Input label="Carbs train (g)" type="number" value={carbs} onChange={(e) => setCarbs(Number(e.target.value))} />
            <Input label="Carbs rest (g)" type="number" value={restCarbs} onChange={(e) => setRestCarbs(Number(e.target.value))} />
            <Input label="Fat (g)" type="number" value={fat} onChange={(e) => setFat(Number(e.target.value))} />
            <Input label="Fiber (g)" type="number" value={fiber} onChange={(e) => setFiber(Number(e.target.value))} />
            <Input label="Water (ml)" type="number" step="100" value={waterMl} onChange={(e) => setWaterMl(Number(e.target.value))} />
          </div>

          <div className="pt-2 border-t border-border-subtle space-y-2.5">
            <span className="text-xs font-medium text-ink-secondary">Supplement checklist</span>
            <div className="flex flex-wrap gap-2">
              {supplements.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSupplements((prev) => prev.filter((x) => x !== s))}
                  className="inline-flex items-center gap-1.5 rounded-control border border-border-subtle bg-bg px-2.5 py-1.5 text-xs text-ink-primary hover:border-accent-coral/50"
                >
                  <span>{s}</span>
                  <X className="h-3 w-3 text-ink-muted" />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input placeholder="Add supplement (e.g. Fish Oil)" value={newSupp} onChange={(e) => setNewSupp(e.target.value)} />
              </div>
              <Button type="button" variant="secondary" onClick={addSupp}>
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </div>

          <div className="pt-2 border-t border-border-subtle space-y-2.5">
            <div>
              <span className="text-xs font-medium text-ink-secondary">Allergy warnings (for Products)</span>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Flagged automatically when a scanned product lists or may contain these allergens.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {COMMON_ALLERGENS.map((allergen) => {
                const active = allergies.includes(allergen);
                return (
                  <button
                    key={allergen}
                    type="button"
                    onClick={() =>
                      setAllergies((prev) =>
                        prev.includes(allergen)
                          ? prev.filter((x) => x !== allergen)
                          : [...prev, allergen],
                      )
                    }
                    className={`rounded-control border px-2.5 py-1.5 text-xs capitalize transition-colors ${
                      active
                        ? 'border-accent-coral/60 bg-accent-coral/15 text-accent-coral font-medium'
                        : 'border-border-subtle bg-bg text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {allergen}
                  </button>
                );
              })}
            </div>
          </div>

          <Button type="submit" loading={saving} className="w-full">
            Save targets
          </Button>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <button
          type="button"
          onClick={() => setCalcOpen((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left"
        >
          <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-primary">
            <Calculator className="h-4 w-4 text-accent-lime" />
            Recalculate targets from body metrics (BMR / TDEE)
          </span>
          {calcOpen ? <ChevronUp className="h-4 w-4 text-ink-muted" /> : <ChevronDown className="h-4 w-4 text-ink-muted" />}
        </button>
        {calcOpen && (
          <div className="border-t border-border-subtle px-5 py-4 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Input label="Age" type="number" min="13" max="110" value={age} onChange={(e) => setAge(Number(e.target.value))} />
              <Select label="Sex" value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </Select>
              <Input label="Height (cm)" type="number" min="100" max="250" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
              <Input label="Weight (kg)" type="number" step="0.5" min="25" max="350" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
              <div className="col-span-2">
                <Select label="Activity level" value={activityLevel} onChange={(e) => setActivityLevel(Number(e.target.value))}>
                  {ACTIVITY_LEVELS.map((lvl) => (
                    <option key={lvl.value} value={lvl.value}>
                      {lvl.label} — {lvl.desc}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {calcPreview ? (
                <p className="text-xs text-ink-secondary font-mono tabular-nums">
                  BMR {calcPreview.bmr} kcal · TDEE {calcPreview.tdee} kcal
                </p>
              ) : (
                <p className="text-xs text-ink-muted">Uses Mifflin-St Jeor equation with your selected goal above.</p>
              )}
              <Button type="button" size="sm" variant="secondary" onClick={handleRecalculate}>
                Calculate & apply
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <button
          type="button"
          onClick={() => setPrefsOpen((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left"
        >
          <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-primary">
            <SlidersHorizontal className="h-4 w-4 text-accent-lime" />
            Personalization &amp; streak criteria
          </span>
          {prefsOpen ? <ChevronUp className="h-4 w-4 text-ink-muted" /> : <ChevronDown className="h-4 w-4 text-ink-muted" />}
        </button>
        {prefsOpen && (
          <div className="border-t border-border-subtle px-5 py-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Select
                label="Diet type"
                value={dietType}
                onChange={(e) => setDietType(e.target.value as NonNullable<DietaryPreferences['dietType']>)}
              >
                <option value="any">Any</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="non_vegetarian">Non-vegetarian</option>
                <option value="vegan">Vegan</option>
              </Select>
              <Select
                label="Cooking access"
                value={cookingAvail}
                onChange={(e) =>
                  setCookingAvail(e.target.value as NonNullable<DietaryPreferences['cookingAvailability']>)
                }
              >
                <option value="minimal">Minimal / quick</option>
                <option value="moderate">Moderate</option>
                <option value="full_kitchen">Full kitchen</option>
              </Select>
              <Input
                label="Daily budget (INR)"
                type="number"
                min="0"
                placeholder="Optional"
                value={dailyBudgetInr}
                onChange={(e) => setDailyBudgetInr(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Preferred foods"
                placeholder="oats, eggs, paneer"
                value={preferredFoodsText}
                onChange={(e) => setPreferredFoodsText(e.target.value)}
              />
              <Input
                label="Disliked foods"
                placeholder="bitter gourd, soy"
                value={dislikedFoodsText}
                onChange={(e) => setDislikedFoodsText(e.target.value)}
              />
              <Input
                label="Preferred brands"
                placeholder="MuscleBlaze, Amul"
                value={preferredBrandsText}
                onChange={(e) => setPreferredBrandsText(e.target.value)}
              />
            </div>

            <div className="pt-2 border-t border-border-subtle space-y-2.5">
              <p className="text-xs font-medium text-ink-secondary">Day-completion streak criteria</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Input
                  label="Min meals / day"
                  type="number"
                  min="1"
                  max="8"
                  value={minMeals}
                  onChange={(e) => setMinMeals(Number(e.target.value))}
                />
                <Input
                  label="Min kcal / day"
                  type="number"
                  min="0"
                  step="50"
                  value={minKcal}
                  onChange={(e) => setMinKcal(Number(e.target.value))}
                />
                <Input
                  label="Protein target % (0=off)"
                  type="number"
                  min="0"
                  max="100"
                  value={reqProteinPct}
                  onChange={(e) => setReqProteinPct(Number(e.target.value))}
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={reqWater}
                  onChange={(e) => setReqWater(e.target.checked)}
                  className="rounded border-border-subtle bg-bg accent-accent-lime"
                />
                Require water target (90%+) for completed day streak
              </label>
            </div>

            <div className="pt-2 border-t border-border-subtle space-y-2">
              <p className="text-xs font-medium text-ink-secondary">Intelligence &amp; protection</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-ink-secondary">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recsEnabled}
                    onChange={(e) => setRecsEnabled(e.target.checked)}
                    className="accent-accent-lime"
                  />
                  Enable personalized insights
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useMealHistory}
                    onChange={(e) => setUseMealHistory(e.target.checked)}
                    className="accent-accent-lime"
                  />
                  Learn from meal history
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useSavedProducts}
                    onChange={(e) => setUseSavedProducts(e.target.checked)}
                    className="accent-accent-lime"
                  />
                  Suggest meals from My Products
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pauseMode}
                    onChange={(e) => setPauseMode(e.target.checked)}
                    className="accent-accent-lime"
                  />
                  Pause streaks (illness / travel)
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle">
              <Button type="button" size="sm" variant="ghost" disabled={prefsSaving} onClick={() => void handleResetPrefs()}>
                <RotateCcw className="h-3.5 w-3.5" /> Reset preferences
              </Button>
              <Button type="button" size="sm" loading={prefsSaving} onClick={() => void handleSavePrefs()}>
                Save preferences
              </Button>
            </div>
          </div>
        )}
      </Card>

      {!pwa.isInstalled && (pwa.isInstallable || pwa.isIOS) && (
        <Card className="p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink-primary">Install PlateRank</p>
            <p className="text-xs text-ink-secondary mt-0.5">Add PlateRank to your home screen for quick gym logging.</p>
          </div>
          {pwa.isInstallable ? (
            <Button size="sm" variant="secondary" onClick={() => void pwa.install()}>
              <Smartphone className="h-3.5 w-3.5" /> Install app
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setShowIosGuide((v) => !v)}>
              <Smartphone className="h-3.5 w-3.5" /> Install on iOS
            </Button>
          )}
          {showIosGuide && pwa.isIOS && (
            <p className="w-full text-xs text-ink-secondary pt-2 border-t border-border-subtle">
              In Safari, tap Share and choose Add to Home Screen.
            </p>
          )}
        </Card>
      )}

      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink-primary">Data & starter foods</p>
            <p className="text-xs text-ink-secondary mt-0.5">Export meal logs (CSV), download a full JSON backup, or load baseline staples.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" loading={seeding} onClick={() => void handleSeed()}>
              Load starter foods
            </Button>
            <Button variant="secondary" size="sm" loading={exporting} onClick={() => void handleExport()}>
              <Download className="h-3.5 w-3.5" /> Export CSV
            </Button>
            <Button variant="secondary" size="sm" loading={exportingJson} onClick={() => void handleExportJson()}>
              <Download className="h-3.5 w-3.5" /> Export JSON
            </Button>
          </div>
        </div>
        <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-accent-coral">Danger zone</p>
            <p className="text-[11px] text-ink-muted mt-0.5">
              Permanently deletes your profile, meal history, check-ins, products, and templates.
            </p>
          </div>
          {!confirmDelete ? (
            <Button variant="ghost" size="sm" className="text-accent-coral hover:bg-accent-coral/10" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete account
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" disabled={deletingAccount} onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                loading={deletingAccount}
                className="bg-accent-coral text-bg hover:bg-accent-coral/90"
                onClick={() => void handleDeleteAccount()}
              >
                Confirm delete
              </Button>
            </div>
          )}
        </div>
      </Card>

      <p className="text-[11px] text-ink-muted leading-relaxed">
        Starter Indian & Kerala food entries are estimated baseline values for convenience. Online barcode and packaged food lookups use Open Food Facts and optional USDA FoodData Central. Nutrition targets and Plate Scores are informational estimates, not medical advice.
      </p>
    </div>
  );
}
