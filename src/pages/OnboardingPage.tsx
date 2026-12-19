import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ACTIVITY_LEVELS, GOAL_META, suggestTargets, todayIsoDate } from '../lib/nutrition.ts';
import { onboardingProfileSchema } from '../lib/schemas.ts';
import { seedStarterFoods, updateProfile, upsertDailyCheckin } from '../services/api.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import type { GoalType } from '../types/index.ts';
import { Button, Card, Input, SegmentedControl, Select } from '../components/ui/Primitives.tsx';

export default function OnboardingPage() {
  const { user, profile, setProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(profile?.displayName || user?.displayName || '');
  const [age, setAge] = useState(25);
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [heightCm, setHeightCm] = useState(174);
  const [weightKg, setWeightKg] = useState(74);
  const [activityLevel, setActivityLevel] = useState(1.55);
  const [goalType, setGoalType] = useState<GoalType>('recomp');
  const [lowCarbCeilingG, setLowCarbCeilingG] = useState(20);

  const computed = useMemo(
    () =>
      suggestTargets({
        weightKg: Math.min(350, Math.max(25, Number(weightKg) || 70)),
        heightCm: Math.min(250, Math.max(100, Number(heightCm) || 170)),
        age: Math.min(110, Math.max(13, Number(age) || 25)),
        sex,
        activityLevel,
        goalType,
        lowCarbCeilingG,
      }),
    [weightKg, heightCm, age, sex, activityLevel, goalType, lowCarbCeilingG],
  );

  const [kcalTarget, setKcalTarget] = useState<number | null>(null);
  const [proteinTarget, setProteinTarget] = useState<number | null>(null);
  const [carbsTarget, setCarbsTarget] = useState<number | null>(null);
  const [fatTarget, setFatTarget] = useState<number | null>(null);
  const [fiberTarget, setFiberTarget] = useState<number | null>(null);
  const [restKcal, setRestKcal] = useState<number | null>(null);
  const [restCarbs, setRestCarbs] = useState<number | null>(null);
  const [waterMl, setWaterMl] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const finalKcal = kcalTarget ?? computed.kcalTarget;
  const finalProtein = proteinTarget ?? computed.proteinGTarget;
  const finalCarbs = carbsTarget ?? computed.carbsGTarget;
  const finalFat = fatTarget ?? computed.fatGTarget;
  const finalFiber = fiberTarget ?? computed.fiberGTarget;
  const finalRestKcal = restKcal ?? computed.restDayKcalTarget;
  const finalRestCarbs = restCarbs ?? computed.restDayCarbsGTarget;
  const finalWater = waterMl ?? computed.waterMlTarget;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const parsed = onboardingProfileSchema.safeParse({
      displayName: name.trim(),
      age,
      sex,
      heightCm,
      currentWeightKg: weightKg,
      activityLevel,
      goalType,
      lowCarbCeilingG: goalType === 'low_carb' ? lowCarbCeilingG : null,
      kcalTarget: finalKcal,
      proteinGTarget: finalProtein,
      carbsGTarget: finalCarbs,
      fatGTarget: finalFat,
      fiberGTarget: finalFiber,
      restDayKcalTarget: finalRestKcal,
      restDayCarbsGTarget: finalRestCarbs,
      waterMlTarget: finalWater,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Check your inputs', 'error');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({
        displayName: parsed.data.displayName,
        age: parsed.data.age,
        sex: parsed.data.sex,
        heightCm: parsed.data.heightCm,
        activityLevel: parsed.data.activityLevel,
        goalType: parsed.data.goalType,
        lowCarbCeilingG: parsed.data.lowCarbCeilingG,
        kcalTarget: parsed.data.kcalTarget,
        proteinGTarget: parsed.data.proteinGTarget,
        carbsGTarget: parsed.data.carbsGTarget,
        fatGTarget: parsed.data.fatGTarget,
        fiberGTarget: parsed.data.fiberGTarget,
        restDayKcalTarget: parsed.data.restDayKcalTarget,
        restDayCarbsGTarget: parsed.data.restDayCarbsGTarget,
        waterMlTarget: parsed.data.waterMlTarget,
        onboardingCompleted: true,
      });
      await upsertDailyCheckin({
        checkinDate: todayIsoDate(),
        weightKg: parsed.data.currentWeightKg,
        waterMl: 0,
        isTrainingDay: true,
        steps: null,
        supplementsTakenJson: [],
        notes: null,
      });
      // Seed baseline Indian/Kerala starter foods once during onboarding
      await seedStarterFoods().catch(() => {});
      setProfile(updated);
      showToast('Targets saved. Welcome to PlateRank.', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save onboarding', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-8 bg-bg">
      <div className="w-full max-w-lg space-y-5">
        <div>
          <p className="text-xs font-medium text-accent-lime">Step {step} of 2</p>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary mt-0.5">
            {step === 1 ? 'Your baseline profile' : 'Customize daily targets'}
          </h1>
          <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
            Calculated targets use the Mifflin-St Jeor equation and can be refined anytime in Profile.
          </p>
        </div>

        <Card className="p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-4">
            {step === 1 ? (
              <>
                <Input
                  label="Display name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Karthik"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Age"
                    type="number"
                    min={13}
                    max={110}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                  />
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-ink-secondary">Sex</span>
                    <SegmentedControl
                      value={sex}
                      onChange={setSex}
                      options={[
                        { value: 'male', label: 'Male' },
                        { value: 'female', label: 'Female' },
                      ]}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Height (cm)"
                    type="number"
                    min={100}
                    max={250}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                  />
                  <Input
                    label="Current weight (kg)"
                    type="number"
                    step="0.1"
                    min={25}
                    max={350}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                  />
                </div>
                <Select
                  label="Activity level"
                  value={String(activityLevel)}
                  onChange={(e) => setActivityLevel(Number(e.target.value))}
                >
                  {ACTIVITY_LEVELS.map((a) => (
                    <option key={a.value} value={String(a.value)}>
                      {a.label} (×{a.value}) — {a.desc}
                    </option>
                  ))}
                </Select>
                <Select
                  label="Fitness goal"
                  value={goalType}
                  onChange={(e) => setGoalType(e.target.value as GoalType)}
                >
                  {Object.entries(GOAL_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label} — {v.desc}
                    </option>
                  ))}
                </Select>
                {goalType === 'low_carb' && (
                  <Input
                    label="Low-carb net carb ceiling (g/day)"
                    type="number"
                    min={5}
                    max={100}
                    value={lowCarbCeilingG}
                    onChange={(e) => setLowCarbCeilingG(Number(e.target.value))}
                  />
                )}
                <Button type="button" className="w-full" onClick={() => setStep(2)} disabled={!name.trim()}>
                  Review calculated targets
                </Button>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 py-3 border-y border-border-subtle text-center font-mono tabular-nums">
                  <div>
                    <p className="text-[11px] font-sans text-ink-muted">Estimated BMR</p>
                    <p className="text-lg font-semibold text-ink-primary mt-0.5">{computed.bmr} kcal</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-sans text-ink-muted">Estimated TDEE</p>
                    <p className="text-lg font-semibold text-accent-lime mt-0.5">{computed.tdee} kcal</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input label="Training-day kcal" type="number" value={finalKcal} onChange={(e) => setKcalTarget(Number(e.target.value))} />
                  <Input label="Rest-day kcal" type="number" value={finalRestKcal} onChange={(e) => setRestKcal(Number(e.target.value))} />
                  <Input label="Protein (g)" type="number" value={finalProtein} onChange={(e) => setProteinTarget(Number(e.target.value))} />
                  <Input label="Carbs training (g)" type="number" value={finalCarbs} onChange={(e) => setCarbsTarget(Number(e.target.value))} />
                  <Input label="Carbs rest day (g)" type="number" value={finalRestCarbs} onChange={(e) => setRestCarbs(Number(e.target.value))} />
                  <Input label="Fat (g)" type="number" value={finalFat} onChange={(e) => setFatTarget(Number(e.target.value))} />
                  <Input label="Fiber (g)" type="number" value={finalFiber} onChange={(e) => setFiberTarget(Number(e.target.value))} />
                  <Input label="Water (ml)" type="number" step="100" value={finalWater} onChange={(e) => setWaterMl(Number(e.target.value))} />
                </div>

                <div className="flex gap-2">
                  <Button type="button" variant="secondary" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button type="submit" loading={saving} className="flex-1">
                    Save & start tracking
                  </Button>
                </div>
              </>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}
