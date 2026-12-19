// src/lib/nutrition.ts
var ACTIVITY_LEVELS = [
	{
		value: 1.2,
		label: "Sedentary",
		desc: "Desk job, little or no exercise"
	},
	{
		value: 1.375,
		label: "Light",
		desc: "Light training 1–3 days/week"
	},
	{
		value: 1.55,
		label: "Moderate",
		desc: "Gym training 3–5 days/week"
	},
	{
		value: 1.725,
		label: "Active",
		desc: "Hard training 6–7 days/week"
	},
	{
		value: 1.9,
		label: "Extremely active",
		desc: "Physical job + daily training"
	}
];
var GOAL_META = {
	cut: {
		label: "Cut",
		desc: "Fat loss deficit with high protein retention"
	},
	lean_bulk: {
		label: "Lean Bulk",
		desc: "Controlled surplus for muscle gain"
	},
	recomp: {
		label: "Recomposition",
		desc: "Build muscle & trim fat near maintenance"
	},
	maintenance: {
		label: "Maintenance",
		desc: "Hold weight & fuel performance"
	},
	high_protein: {
		label: "High Protein",
		desc: "Aggressive protein priority at maintenance"
	},
	low_carb: {
		label: "Low Carb",
		desc: "Tracks net carbs against daily ceiling"
	}
};
var round1 = (n) => Math.round(n * 10) / 10;
var clamp = (n, min, max) => Math.max(min, Math.min(max, n));
/** Mifflin-St Jeor Basal Metabolic Rate */
function calculateBMR(params) {
	const base = 10 * params.weightKg + 6.25 * params.heightCm - 5 * params.age;
	return Math.round(params.sex === "male" ? base + 5 : base - 161);
}
/** TDEE = BMR × Activity Factor */
function calculateTDEE(bmr, activityLevel) {
	return Math.round(bmr * activityLevel);
}
function suggestTargets(params) {
	const bmr = calculateBMR(params);
	const tdee = calculateTDEE(bmr, params.activityLevel);
	let kcalTarget = tdee;
	let proteinPerKg = 1.8;
	let fatShare = .25;
	switch (params.goalType) {
		case "cut":
			kcalTarget = Math.max(1200, Math.round(tdee * .82));
			proteinPerKg = 2.1;
			fatShare = .25;
			break;
		case "lean_bulk":
			kcalTarget = Math.round(tdee * 1.1);
			proteinPerKg = 1.8;
			fatShare = .24;
			break;
		case "recomp":
			kcalTarget = tdee;
			proteinPerKg = 2;
			fatShare = .26;
			break;
		case "high_protein":
			kcalTarget = tdee;
			proteinPerKg = 2.3;
			fatShare = .24;
			break;
		case "low_carb":
			kcalTarget = Math.max(1300, Math.round(tdee * .92));
			proteinPerKg = 2;
			fatShare = .55;
			break;
		default:
			kcalTarget = tdee;
			proteinPerKg = 1.7;
			fatShare = .27;
	}
	const proteinGTarget = Math.round(clamp(params.weightKg * proteinPerKg, 60, 320));
	const proteinKcal = proteinGTarget * 4;
	let carbsGTarget;
	let fatGTarget;
	if (params.goalType === "low_carb") {
		const netCap = params.lowCarbCeilingG ?? 20;
		carbsGTarget = netCap + 25;
		const remainingKcal = Math.max(400, kcalTarget - proteinKcal - netCap * 4);
		fatGTarget = Math.round(remainingKcal / 9);
	} else {
		fatGTarget = Math.max(35, Math.round(kcalTarget * fatShare / 9));
		const remainingKcal = Math.max(0, kcalTarget - proteinKcal - fatGTarget * 9);
		carbsGTarget = Math.round(remainingKcal / 4);
	}
	const fiberGTarget = Math.round(clamp(kcalTarget / 1e3 * 14, 22, 45));
	const restDayKcalTarget = Math.max(1200, Math.round(kcalTarget - (params.goalType === "low_carb" ? 100 : 200)));
	const restDayCarbsGTarget = params.goalType === "low_carb" ? carbsGTarget : Math.max(30, carbsGTarget - Math.round((kcalTarget - restDayKcalTarget) / 4));
	const waterMlTarget = Math.round(clamp(params.weightKg * 38, 2200, 5e3) / 100) * 100;
	return {
		bmr,
		tdee,
		kcalTarget,
		proteinGTarget,
		carbsGTarget,
		fatGTarget,
		fiberGTarget,
		restDayKcalTarget,
		restDayCarbsGTarget,
		waterMlTarget
	};
}
/** Net carbs = max(0, total carbs - fiber) */
function calculateNetCarbs(carbsG, fiberG) {
	return round1(Math.max(0, carbsG - fiberG));
}
/** Macro-consistent energy calculation (4/4/9 with fiber at ~2 kcal/g) */
function calculateMacroKcal(proteinG, carbsG, fatG, fiberG = 0) {
	const safeFiber = Math.min(Math.max(0, fiberG), Math.max(0, carbsG));
	const digestibleCarbs = Math.max(0, carbsG - safeFiber);
	return Math.round(proteinG * 4 + digestibleCarbs * 4 + safeFiber * 2 + fatG * 9);
}
/** Scale an item proportionally when grams change */
function scaleFoodItem(item, newGrams) {
	const safeNew = Math.max(0, newGrams);
	const ratio = item.estimatedGrams > 0 ? safeNew / item.estimatedGrams : 0;
	if (ratio === 0 && item.estimatedGrams === 0) return {
		...item,
		estimatedGrams: safeNew
	};
	const proteinG = round1(item.proteinG * ratio);
	const carbsG = round1(item.carbsG * ratio);
	const fiberG = round1(item.fiberG * ratio);
	const fatG = round1(item.fatG * ratio);
	return {
		...item,
		estimatedGrams: round1(safeNew),
		householdQty: item.householdQty > 0 ? round1(item.householdQty * ratio) : 1,
		kcal: calculateMacroKcal(proteinG, carbsG, fatG, fiberG),
		proteinG,
		carbsG,
		fiberG,
		sugarG: round1(item.sugarG * ratio),
		fatG,
		satFatG: round1(item.satFatG * ratio),
		sodiumMg: Math.round(item.sodiumMg * ratio),
		potassiumMg: Math.round(item.potassiumMg * ratio),
		calciumMg: Math.round(item.calciumMg * ratio),
		ironMg: round1(item.ironMg * ratio),
		vitaminCMg: round1(item.vitaminCMg * ratio)
	};
}
/** Recompute nutrition totals from items + oil/ghee/restaurant adjustments */
function computeMealTotals(items, options) {
	const totalAddedOilTbsp = Math.max(0, options?.oilGheeTbsp ?? 0) + (options?.isRestaurantCooked ? 1 : 0);
	const addedFatG = round1(totalAddedOilTbsp * 13.5);
	const addedSatFatG = round1(totalAddedOilTbsp * 4.2);
	let proteinG = 0;
	let carbsG = 0;
	let fiberG = 0;
	let sugarG = 0;
	let fatG = addedFatG;
	let satFatG = addedSatFatG;
	let sodiumMg = options?.isRestaurantCooked ? 220 : 0;
	let potassiumMg = 0;
	let calciumMg = 0;
	let ironMg = 0;
	let vitaminCMg = 0;
	let totalGrams = round1(totalAddedOilTbsp * 14);
	for (const item of items) {
		proteinG += item.proteinG;
		carbsG += item.carbsG;
		fiberG += item.fiberG;
		sugarG += item.sugarG;
		fatG += item.fatG;
		satFatG += item.satFatG;
		sodiumMg += item.sodiumMg;
		potassiumMg += item.potassiumMg;
		calciumMg += item.calciumMg;
		ironMg += item.ironMg;
		vitaminCMg += item.vitaminCMg;
		totalGrams += item.estimatedGrams;
	}
	proteinG = round1(proteinG);
	carbsG = round1(carbsG);
	fiberG = round1(fiberG);
	sugarG = round1(sugarG);
	fatG = round1(fatG);
	satFatG = round1(satFatG);
	sodiumMg = Math.round(sodiumMg);
	potassiumMg = Math.round(potassiumMg);
	calciumMg = Math.round(calciumMg);
	ironMg = round1(ironMg);
	vitaminCMg = round1(vitaminCMg);
	totalGrams = round1(totalGrams);
	const kcal = calculateMacroKcal(proteinG, carbsG, fatG, fiberG);
	const netCarbsG = calculateNetCarbs(carbsG, fiberG);
	return {
		kcal,
		proteinG,
		carbsG,
		fiberG,
		netCarbsG,
		sugarG,
		fatG,
		satFatG,
		sodiumMg,
		potassiumMg,
		calciumMg,
		ironMg,
		vitaminCMg,
		totalGrams
	};
}
function gradeFromScore(score) {
	if (score >= 93) return "S";
	if (score >= 85) return "A";
	if (score >= 70) return "B";
	if (score >= 55) return "C";
	if (score >= 40) return "D";
	return "F";
}
/** Deterministic Plate Score Engine (0–100) — shared between server & client */
function calculatePlateScore(items, goalContext, options) {
	const totals = computeMealTotals(items, options);
	const mealShare = options?.mealShareOfDay ?? .3;
	if (items.length === 0 || totals.kcal <= 0) {
		const empty = {
			score: 0,
			max: 0,
			reasons: ["No food items logged"]
		};
		return {
			score: 0,
			grade: "F",
			totals,
			breakdown: {
				proteinEfficiency: {
					...empty,
					max: 30
				},
				calorieDensityGoalFit: {
					...empty,
					max: 20
				},
				carbFiberSugarQuality: {
					...empty,
					max: 20
				},
				fatQualityHiddenFats: {
					...empty,
					max: 15
				},
				wholeFoodMicronutrients: {
					...empty,
					max: 15
				}
			}
		};
	}
	const proteinPer100 = totals.proteinG / totals.kcal * 100;
	const targetProteinDensity = goalContext.goalType === "cut" || goalContext.goalType === "high_protein" ? 9 : goalContext.goalType === "lean_bulk" ? 6.5 : 7.5;
	const mealProteinTarget = Math.max(18, goalContext.proteinGTarget * mealShare);
	const densityPts = clamp(proteinPer100 / targetProteinDensity * 18, 0, 18);
	const mealTargetPts = clamp(totals.proteinG / mealProteinTarget * 12, 0, 12);
	const pScore = Math.round(densityPts + mealTargetPts);
	const pReasons = [];
	if (proteinPer100 >= targetProteinDensity) pReasons.push(`Strong protein density (${round1(proteinPer100)}g / 100 kcal)`);
	else pReasons.push(`Protein density ${round1(proteinPer100)}g vs ${targetProteinDensity}g target / 100 kcal`);
	if (totals.proteinG >= mealProteinTarget) pReasons.push(`Hits meal protein target (~${Math.round(mealProteinTarget)}g)`);
	else pReasons.push(`${Math.round(mealProteinTarget - totals.proteinG)}g below suggested meal protein target`);
	const kcalPer100g = totals.totalGrams > 0 ? totals.kcal / totals.totalGrams * 100 : 150;
	const mealKcalTarget = goalContext.kcalTarget * mealShare;
	let cScore = 10;
	const cReasons = [];
	if (goalContext.goalType === "cut") {
		cScore = (kcalPer100g <= 130 ? 10 : kcalPer100g <= 175 ? 8 : kcalPer100g <= 230 ? 5 : 2) + (totals.kcal <= mealKcalTarget * 1.1 ? 10 : totals.kcal <= mealKcalTarget * 1.3 ? 6 : 2);
		cReasons.push(`Calorie density: ${Math.round(kcalPer100g)} kcal/100g`);
		cReasons.push(totals.kcal <= mealKcalTarget * 1.1 ? `Fits cut budget (${totals.kcal} vs ~${Math.round(mealKcalTarget)} kcal)` : `Over cut meal target (${totals.kcal} vs ~${Math.round(mealKcalTarget)} kcal)`);
	} else if (goalContext.goalType === "lean_bulk") {
		cScore = (totals.kcal >= mealKcalTarget * .85 && totals.kcal <= mealKcalTarget * 1.25 ? 14 : totals.kcal < mealKcalTarget * .6 ? 5 : 9) + (kcalPer100g >= 110 && kcalPer100g <= 280 ? 6 : 4);
		cReasons.push(totals.kcal < mealKcalTarget * .7 ? `Too light for lean bulk (${totals.kcal} vs ~${Math.round(mealKcalTarget)} kcal)` : `Supports lean bulk energy (${totals.kcal} kcal)`);
	} else {
		const ratio = mealKcalTarget > 0 ? totals.kcal / mealKcalTarget : 1;
		cScore = (ratio >= .6 && ratio <= 1.25 ? 12 : ratio <= 1.45 ? 7 : 4) + (kcalPer100g <= 180 ? 8 : kcalPer100g <= 240 ? 5 : 3);
		cReasons.push(`Energy density ${Math.round(kcalPer100g)} kcal/100g (${totals.kcal} kcal total)`);
	}
	let qScore = 10;
	const qReasons = [];
	const fiberPts = clamp(totals.fiberG / totals.kcal * 1e3 / 14 * 11, 0, 11);
	const sugarPct = totals.sugarG * 4 / totals.kcal * 100;
	qScore = Math.round(fiberPts + (sugarPct <= 5 ? 9 : sugarPct <= 10 ? 7 : sugarPct <= 18 ? 4 : 1));
	if (totals.fiberG >= 6) qReasons.push(`Good fiber (${totals.fiberG}g)`);
	else qReasons.push(`Low fiber (${totals.fiberG}g — add veggies or legumes)`);
	if (sugarPct > 12) qReasons.push(`Elevated sugar (${Math.round(sugarPct)}% of meal kcal)`);
	if (goalContext.goalType === "low_carb") {
		const ceiling = goalContext.lowCarbCeilingG ?? 20;
		const mealNetCap = Math.max(5, Math.round(ceiling * .4));
		if (totals.netCarbsG > mealNetCap) {
			const over = totals.netCarbsG - mealNetCap;
			const penalty = Math.min(12, Math.round(over * .8));
			qScore = Math.max(0, qScore - penalty);
			qReasons.push(`Net carbs ${totals.netCarbsG}g exceed low-carb meal cap (${mealNetCap}g) (-${penalty})`);
		} else qReasons.push(`Within low-carb net cap (${totals.netCarbsG}g ≤ ${mealNetCap}g)`);
	}
	let fScore = 15;
	const fReasons = [];
	const satFatPct = totals.satFatG * 9 / totals.kcal * 100;
	const totalFatPct = totals.fatG * 9 / totals.kcal * 100;
	if (satFatPct > 15) {
		fScore -= 5;
		fReasons.push(`High saturated fat (${Math.round(satFatPct)}% of kcal)`);
	} else if (satFatPct > 10) {
		fScore -= 2;
		fReasons.push(`Moderate saturated fat (${Math.round(satFatPct)}% of kcal)`);
	} else fReasons.push(`Controlled saturated fat (${Math.round(satFatPct)}% of kcal)`);
	if (goalContext.goalType !== "low_carb" && totalFatPct > 42) {
		fScore -= 3;
		fReasons.push(`High fat share (${Math.round(totalFatPct)}% of kcal)`);
	}
	const oilTbsp = options?.oilGheeTbsp ?? 0;
	if (oilTbsp > 0) {
		const oilPenalty = Math.min(4, Math.ceil(oilTbsp * 1.5));
		fScore -= oilPenalty;
		fReasons.push(`Added oil/ghee (${oilTbsp} tbsp) adjusted (-${oilPenalty})`);
	}
	if (options?.isRestaurantCooked) {
		fScore -= 3;
		fReasons.push("Restaurant-cooked hidden oil/sodium adjustment (-3)");
	}
	if (items.some((i) => /fried|deep.?fried|pakora|bhatura|vada|parotta|chips/i.test(i.name))) {
		fScore -= 2;
		fReasons.push("Fried or refined flatbread detected (-2)");
	}
	fScore = clamp(Math.round(fScore), 0, 15);
	const wholeGrams = items.reduce((acc, i) => acc + (i.isWholeFood ? i.estimatedGrams : 0), 0);
	const itemsTotalGrams = items.reduce((acc, i) => acc + i.estimatedGrams, 0);
	const wholeRatio = itemsTotalGrams > 0 ? wholeGrams / itemsTotalGrams : 0;
	const wholePts = clamp(wholeRatio * 8, 0, 8);
	const microHits = (totals.potassiumMg >= 350 ? 1 : 0) + (totals.calciumMg >= 120 ? 1 : 0) + (totals.ironMg >= 2 ? 1 : 0) + (totals.vitaminCMg >= 12 ? 1 : 0);
	const microPts = microHits * 1.75;
	const mScore = Math.round(clamp(wholePts + microPts, 0, 15));
	const mReasons = [`${Math.round(wholeRatio * 100)}% whole foods by weight`, `${microHits}/4 micronutrient thresholds met (K, Ca, Fe, Vit C)`];
	const totalScore = clamp(pScore + cScore + qScore + fScore + mScore, 0, 100);
	return {
		score: totalScore,
		grade: gradeFromScore(totalScore),
		totals,
		breakdown: {
			proteinEfficiency: {
				score: pScore,
				max: 30,
				reasons: pReasons
			},
			calorieDensityGoalFit: {
				score: cScore,
				max: 20,
				reasons: cReasons
			},
			carbFiberSugarQuality: {
				score: qScore,
				max: 20,
				reasons: qReasons
			},
			fatQualityHiddenFats: {
				score: fScore,
				max: 15,
				reasons: fReasons
			},
			wholeFoodMicronutrients: {
				score: mScore,
				max: 15,
				reasons: mReasons
			}
		}
	};
}
function computeRollingWeightAverage(entries) {
	const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
	return sorted.map((entry, idx) => {
		const start = Math.max(0, idx - 6);
		const window = sorted.slice(start, idx + 1);
		const avg = window.reduce((sum, w) => sum + w.weightKg, 0) / window.length;
		return {
			date: entry.date,
			weightKg: round1(entry.weightKg),
			avg7d: round1(avg)
		};
	});
}
function computeAdherenceStreak(meals, kcalTarget, proteinTarget) {
	const byDate = /* @__PURE__ */ new Map();
	for (const m of meals) {
		const prev = byDate.get(m.mealDate) ?? {
			kcal: 0,
			protein: 0
		};
		byDate.set(m.mealDate, {
			kcal: prev.kcal + m.totalKcal,
			protein: prev.protein + Number(m.totalProteinG)
		});
	}
	const dates = Array.from(byDate.keys()).sort((a, b) => b.localeCompare(a));
	let streak = 0;
	for (const d of dates) {
		const day = byDate.get(d);
		const kcalOk = day.kcal >= kcalTarget * .75 && day.kcal <= kcalTarget * 1.15;
		const proteinOk = day.protein >= proteinTarget * .85;
		if (kcalOk && proteinOk) streak++;
		else break;
	}
	return streak;
}
function mealsToCsv(meals) {
	const header = [
		"date",
		"meal_type",
		"meal_title",
		"kcal",
		"protein_g",
		"carbs_g",
		"fiber_g",
		"net_carbs_g",
		"sugar_g",
		"fat_g",
		"sat_fat_g",
		"sodium_mg",
		"plate_score",
		"plate_grade",
		"restaurant_cooked",
		"oil_ghee_tbsp",
		"logged_at"
	];
	const esc = (v) => `"${String(v ?? "").replace(/"/g, "\"\"")}"`;
	const rows = meals.map((m) => [
		m.mealDate,
		m.mealType,
		m.mealTitle,
		m.totalKcal,
		m.totalProteinG,
		m.totalCarbsG,
		m.totalFiberG,
		m.totalNetCarbsG,
		m.totalSugarG,
		m.totalFatG,
		m.totalSatFatG,
		m.totalSodiumMg,
		m.plateScore,
		m.plateGrade,
		m.isRestaurantCooked,
		m.oilGheeAdjustmentTbsp,
		m.loggedAt
	].map(esc).join(","));
	return [header.join(","), ...rows].join("\n");
}
function todayIsoDate() {
	const d = /* @__PURE__ */ new Date();
	const off = d.getTimezoneOffset() * 6e4;
	return new Date(d.getTime() - off).toISOString().slice(0, 10);
}
function offsetIsoDate(isoDate, days) {
	const d = /* @__PURE__ */ new Date(`${isoDate}T12:00:00`);
	d.setDate(d.getDate() + days);
	const off = d.getTimezoneOffset() * 6e4;
	return new Date(d.getTime() - off).toISOString().slice(0, 10);
}
export { computeAdherenceStreak as a, mealsToCsv as c, suggestTargets as d, todayIsoDate as f, calculatePlateScore as i, offsetIsoDate as l, GOAL_META as n, computeRollingWeightAverage as o, calculateMacroKcal as r, gradeFromScore as s, ACTIVITY_LEVELS as t, scaleFoodItem as u };
