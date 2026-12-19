// src/lib/intelligence.ts
/**
* Estimates real-world maintenance calories (Adaptive TDEE) from logged intake
* and weight trend over the trailing 14–28 days (7,700 kcal ≈ 1 kg bodyweight).
* Applies safe, conservative ±150 kcal maximum nudges with a 1,200 kcal floor.
*/
function computeAdaptiveTdee(params) {
	const byDay = /* @__PURE__ */ new Map();
	for (const m of params.meals) byDay.set(m.mealDate, (byDay.get(m.mealDate) ?? 0) + Number(m.totalKcal ?? 0));
	const validIntakeDays = Array.from(byDay.values()).filter((k) => k >= 600);
	const avgIntakeKcal = validIntakeDays.length > 0 ? Math.round(validIntakeDays.reduce((a, b) => a + b, 0) / validIntakeDays.length) : null;
	const weights = params.checkins.filter((c) => typeof c.weightKg === "number" && Number(c.weightKg) >= 25 && Number(c.weightKg) <= 350).map((c) => ({
		date: c.checkinDate,
		w: Number(c.weightKg)
	})).sort((a, b) => a.date.localeCompare(b.date));
	const target = Math.max(1200, Math.round(params.currentTargetKcal));
	if (validIntakeDays.length < 5 || weights.length < 3) return {
		ready: false,
		daysAnalyzed: validIntakeDays.length,
		weighInCount: weights.length,
		avgIntakeKcal,
		weightDeltaKgPerWeek: null,
		estimatedTdeeKcal: null,
		currentTargetKcal: target,
		suggestedTargetKcal: null,
		adjustmentKcal: 0,
		headline: "Building your real TDEE baseline",
		detail: `Log at least 5 meal days (${validIntakeDays.length}/5) and 3 weigh-ins (${weights.length}/3) over 14–28 days to unlock adaptive calorie coaching.`
	};
	const first = weights[0];
	const last = weights[weights.length - 1];
	const spanDays = Math.max(1, Math.round(((/* @__PURE__ */ new Date(`${last.date}T12:00:00Z`)).getTime() - (/* @__PURE__ */ new Date(`${first.date}T12:00:00Z`)).getTime()) / 864e5));
	if (spanDays < 6) return {
		ready: false,
		daysAnalyzed: validIntakeDays.length,
		weighInCount: weights.length,
		avgIntakeKcal,
		weightDeltaKgPerWeek: null,
		estimatedTdeeKcal: null,
		currentTargetKcal: target,
		suggestedTargetKcal: null,
		adjustmentKcal: 0,
		headline: "Need a wider weigh-in window",
		detail: `Your weigh-ins span ${spanDays} days. Keep logging for at least 7 days so daily water fluctuations smooth out.`
	};
	const sliceSize = Math.max(1, Math.min(3, Math.floor(weights.length / 3)));
	const startAvg = weights.slice(0, sliceSize).reduce((s, x) => s + x.w, 0) / sliceSize;
	const deltaKg = weights.slice(-sliceSize).reduce((s, x) => s + x.w, 0) / sliceSize - startAvg;
	const weightDeltaKgPerWeek = Math.round(deltaKg / spanDays * 7 * 100) / 100;
	const dailyBalanceKcal = Math.round(deltaKg * 7700 / spanDays);
	const estimatedTdeeKcal = Math.max(1100, Math.min(5500, Math.round((avgIntakeKcal ?? target) - dailyBalanceKcal)));
	let idealDelta = 0;
	if (params.goalType === "cut") idealDelta = -400;
	else if (params.goalType === "lean_bulk") idealDelta = 220;
	else idealDelta = 0;
	const rawDiff = Math.max(1200, Math.round((estimatedTdeeKcal + idealDelta) / 25) * 25) - target;
	const adjustmentKcal = Math.abs(rawDiff) < 75 ? 0 : Math.max(-150, Math.min(150, Math.round(rawDiff / 25) * 25));
	const suggestedTargetKcal = Math.max(1200, target + adjustmentKcal);
	const trendText = `${weightDeltaKgPerWeek >= 0 ? "+" : ""}${weightDeltaKgPerWeek} kg/wk`;
	if (adjustmentKcal === 0) return {
		ready: true,
		daysAnalyzed: validIntakeDays.length,
		weighInCount: weights.length,
		avgIntakeKcal,
		weightDeltaKgPerWeek,
		estimatedTdeeKcal,
		currentTargetKcal: target,
		suggestedTargetKcal: target,
		adjustmentKcal: 0,
		headline: `Dialed in · Real TDEE ~${estimatedTdeeKcal} kcal`,
		detail: `Weight trend is ${trendText} on ${avgIntakeKcal} kcal/day average — your current ${target} kcal target looks spot on.`
	};
	return {
		ready: true,
		daysAnalyzed: validIntakeDays.length,
		weighInCount: weights.length,
		avgIntakeKcal,
		weightDeltaKgPerWeek,
		estimatedTdeeKcal,
		currentTargetKcal: target,
		suggestedTargetKcal,
		adjustmentKcal,
		headline: `Estimated real TDEE: ${estimatedTdeeKcal} kcal`,
		detail: `Weight trend is ${trendText} averaging ${avgIntakeKcal} kcal/day. A gentle ${adjustmentKcal > 0 ? `+${adjustmentKcal}` : adjustmentKcal} kcal nudge to ${suggestedTargetKcal} kcal fits your ${params.goalType.replace("_", " ")} goal.`
	};
}
/**
* Indian gym-staple value calculator: protein per ₹100, cost per 25g protein,
* and cost per scoop/serving from MRP, net pack weight, and protein/100g.
*/
function computeProteinValueMetrics(params) {
	const mrp = Number(params.mrpInr ?? 0);
	let netG = Number(params.netQuantity ?? 0);
	const unit = (params.quantityUnit ?? "g").toLowerCase();
	if (unit === "kg" || unit === "l" || unit === "ltr") netG *= 1e3;
	const prot100 = Number(params.proteinPer100g ?? 0);
	if (!(mrp > 0) || !(netG > 0) || !(prot100 > 0)) return {
		proteinPer100Inr: null,
		inrPer25gProtein: null,
		costPerServingInr: null,
		totalProteinInPackG: null,
		valueLabel: "Add price"
	};
	const totalProteinInPackG = Math.round(netG / 100 * prot100);
	const proteinPer100Inr = Math.round(totalProteinInPackG / mrp * 100 * 10) / 10;
	const inrPer25gProtein = totalProteinInPackG > 0 ? Math.round(mrp / (totalProteinInPackG / 25) * 10) / 10 : null;
	const costPerServingInr = params.servingSizeG && params.servingSizeG > 0 ? Math.round(mrp / (netG / params.servingSizeG) * 10) / 10 : null;
	let valueLabel = "Average";
	if (proteinPer100Inr >= 40) valueLabel = "Elite value";
	else if (proteinPer100Inr >= 28) valueLabel = "Good value";
	else if (proteinPer100Inr < 18) valueLabel = "Premium";
	return {
		proteinPer100Inr,
		inrPer25gProtein,
		costPerServingInr,
		totalProteinInPackG,
		valueLabel
	};
}
export { computeProteinValueMetrics as n, computeAdaptiveTdee as t };
