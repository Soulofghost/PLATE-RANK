import { A as fetchAllMealsForExport, Ct as CircleCheck, Dt as Link, Et as createLucideIcon, F as fetchHistoryCalendar, G as importWeightsCsv, H as fetchStreaksOverview, I as fetchMealsForDate, It as __toESM, M as fetchDailyCheckin, Nt as require_react, T as deleteMealLog, W as importMealsCsv, _t as TriangleAlert, ct as updateMealLog, d as Skeleton, dt as updateStreakDay, ft as upsertDailyCheckin, g as require_jsx_runtime, h as useAuth, j as fetchCheckinsInRange, l as SegmentedControl, m as useToast, n as Button, o as ErrorState, r as Card, s as Input, t as BottomSheet, y as buildGoalContext } from "./index-Dbbo2TAd.js";
import { r as ChevronLeft, t as MealDetailModal } from "./MealDetailModal-fhO7EoIY.js";
import { n as ChevronRight, t as Flame } from "./flame-FJ33G7O2.js";
import { t as Plus } from "./plus-xa8DGz2N.js";
import { t as Upload } from "./upload-X5fbk7qR.js";
import { a as parseMealsCsv, o as parseWeightsCsv } from "./personalization-CLY7Q_Rs.js";
import { n as ScoreBadge, t as MealConfirmSheet } from "./MealConfirmSheet-DyXZhhVM.js";
import { f as todayIsoDate, l as offsetIsoDate } from "./nutrition-CnF_C6x5.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Award = createLucideIcon("award", [["path", {
	d: "m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526",
	key: "1yiouv"
}], ["circle", {
	cx: "12",
	cy: "8",
	r: "6",
	key: "1vp47v"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Calendar = createLucideIcon("calendar", [
	["path", {
		d: "M8 2v4",
		key: "1cmpym"
	}],
	["path", {
		d: "M16 2v4",
		key: "4m81vk"
	}],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "4",
		rx: "2",
		key: "1hopcy"
	}],
	["path", {
		d: "M3 10h18",
		key: "8toen8"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CirclePause = createLucideIcon("circle-pause", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["line", {
		x1: "10",
		x2: "10",
		y1: "15",
		y2: "9",
		key: "c1nkhi"
	}],
	["line", {
		x1: "14",
		x2: "14",
		y1: "15",
		y2: "9",
		key: "h65svq"
	}]
]);
// src/components/CsvImportSheet.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function CsvImportSheet({ open, onClose, existingMealKeys, existingWeightDates, onImported }) {
	const { showToast } = useToast();
	const [mode, setMode] = import_react.useState("meals");
	const [mealRows, setMealRows] = import_react.useState([]);
	const [weightRows, setWeightRows] = import_react.useState([]);
	const [errors, setErrors] = import_react.useState([]);
	const [skipDuplicates, setSkipDuplicates] = import_react.useState(true);
	const [importing, setImporting] = import_react.useState(false);
	const handleFile = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const text = await file.text();
		if (mode === "meals") {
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
		e.target.value = "";
	};
	const handleImport = async () => {
		setImporting(true);
		try {
			if (mode === "meals") {
				const res = await importMealsCsv(mealRows, skipDuplicates);
				showToast(`Imported ${res.imported} meal${res.imported === 1 ? "" : "s"} (${res.skipped} skipped).`, "success");
			} else {
				const res = await importWeightsCsv(weightRows, skipDuplicates);
				showToast(`Imported ${res.imported} weight entr${res.imported === 1 ? "y" : "ies"} (${res.skipped} skipped).`, "success");
			}
			setMealRows([]);
			setWeightRows([]);
			setErrors([]);
			onImported();
			onClose();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Import failed.", "error");
		} finally {
			setImporting(false);
		}
	};
	const activeCount = mode === "meals" ? mealRows.length : weightRows.length;
	const dupCount = mode === "meals" ? mealRows.filter((r) => r.isDuplicate).length : weightRows.filter((r) => r.isDuplicate).length;
	return /* @__PURE__ */ import_jsx_runtime.jsx(BottomSheet, {
		open,
		onClose,
		title: "Import historical CSV",
		footer: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
				className: "inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						type: "checkbox",
						checked: skipDuplicates,
						onChange: (e) => setSkipDuplicates(e.target.checked),
						className: "accent-accent-lime"
					}),
					"Skip duplicates (",
					dupCount,
					")"
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				size: "sm",
				loading: importing,
				disabled: activeCount === 0,
				onClick: () => void handleImport(),
				children: ["Import ", activeCount > 0 ? `(${skipDuplicates ? activeCount - dupCount : activeCount})` : ""]
			})]
		}),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx(SegmentedControl, {
					value: mode,
					onChange: (v) => {
						setMode(v);
						setMealRows([]);
						setWeightRows([]);
						setErrors([]);
					},
					options: [{
						value: "meals",
						label: "Meal logs CSV"
					}, {
						value: "weights",
						label: "Weight history CSV"
					}]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-ink-secondary leading-relaxed",
					children: mode === "meals" ? "Supports PlateRank exported CSVs or custom files with columns: date (YYYY-MM-DD), meal_type, meal_title, kcal, protein_g, carbs_g, fat_g." : "Columns required: date (YYYY-MM-DD), weight_kg. Optional: steps, notes."
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
					className: "flex flex-col items-center justify-center gap-2 rounded-control border border-dashed border-border-subtle bg-bg py-6 px-4 cursor-pointer hover:border-accent-lime/50 transition-colors",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Upload, { className: "h-5 w-5 text-accent-lime" }),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-xs font-medium text-ink-primary",
							children: "Choose CSV file"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "file",
							accept: ".csv,text/csv",
							className: "hidden",
							onChange: (e) => void handleFile(e)
						})
					]
				}),
				errors.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-control border border-accent-amber/40 bg-accent-amber/10 p-3 text-xs text-accent-amber space-y-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-1.5 font-semibold",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-3.5 w-3.5" }), " Validation warnings"]
					}), errors.slice(0, 5).map((err, i) => /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: err }, i))]
				}),
				activeCount > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "overflow-x-auto rounded-control border border-border-subtle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("table", {
						className: "w-full text-xs",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", {
							className: "bg-bg-elevated text-ink-muted",
							children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "text-left p-2",
									children: "Date"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "text-left p-2",
									children: mode === "meals" ? "Meal" : "Weight"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "text-right p-2",
									children: mode === "meals" ? "kcal" : "Steps"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("th", {
									className: "text-right p-2",
									children: "Status"
								})
							] })
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("tbody", {
							className: "divide-y divide-border-subtle",
							children: [mode === "meals" && mealRows.slice(0, 12).map((r, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "p-2 font-mono",
									children: r.date
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "p-2 truncate max-w-[160px]",
									children: r.mealTitle
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "p-2 text-right font-mono",
									children: r.kcal
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: `p-2 text-right ${r.isDuplicate ? "text-accent-amber" : "text-accent-lime"}`,
									children: r.isDuplicate ? "Duplicate" : "New"
								})
							] }, i)), mode === "weights" && weightRows.slice(0, 12).map((r, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "p-2 font-mono",
									children: r.date
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("td", {
									className: "p-2 font-mono",
									children: [r.weightKg, " kg"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: "p-2 text-right font-mono",
									children: r.steps ?? "—"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("td", {
									className: `p-2 text-right ${r.isDuplicate ? "text-accent-amber" : "text-accent-lime"}`,
									children: r.isDuplicate ? "Duplicate" : "New"
								})
							] }, i))]
						})]
					}), activeCount > 12 && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "p-2 text-[11px] text-ink-muted text-center border-t border-border-subtle",
						children: [
							"Showing first 12 of ",
							activeCount,
							" rows"
						]
					})]
				})
			]
		})
	});
}
// src/pages/HistoryPage.tsx
var STREAK_LABELS = {
	food_logged: "Food logging",
	nutrition_completed: "Day completed",
	protein_target: "Protein target",
	water_target: "Water target"
};
function statusCellClass(status, isSelected) {
	const base = isSelected ? "ring-2 ring-accent-lime " : "";
	if (status === "complete") return `${base}bg-accent-lime/25 border-accent-lime/50 text-ink-primary`;
	if (status === "partial") return `${base}bg-accent-amber/20 border-accent-amber/40 text-ink-primary`;
	if (status === "rest") return `${base}bg-accent-sky/15 border-accent-sky/40 text-ink-secondary`;
	if (status === "paused") return `${base}bg-bg-elevated border-border-strong text-ink-muted`;
	return `${base}bg-bg border-border-subtle text-ink-secondary hover:bg-bg-elevated`;
}
function HistoryPage() {
	const { profile } = useAuth();
	const { showToast } = useToast();
	const today = todayIsoDate();
	const [monthCursor, setMonthCursor] = import_react.useState(() => today.slice(0, 7));
	const [selectedDate, setSelectedDate] = import_react.useState(today);
	const [viewMode, setViewMode] = import_react.useState("calendar");
	const [calendarDays, setCalendarDays] = import_react.useState([]);
	const [streaks, setStreaks] = import_react.useState(null);
	const [loading, setLoading] = import_react.useState(true);
	const [error, setError] = import_react.useState(null);
	const [dayMeals, setDayMeals] = import_react.useState([]);
	const [dayCheckin, setDayCheckin] = import_react.useState(null);
	const [dayLoading, setDayLoading] = import_react.useState(false);
	const [selectedMeal, setSelectedMeal] = import_react.useState(null);
	const [editingMeal, setEditingMeal] = import_react.useState(null);
	const [savingEdit, setSavingEdit] = import_react.useState(false);
	const [weightInput, setWeightInput] = import_react.useState("");
	const [waterInput, setWaterInput] = import_react.useState("");
	const [savingCheckin, setSavingCheckin] = import_react.useState(false);
	const [importOpen, setImportOpen] = import_react.useState(false);
	const [existingMealKeys, setExistingMealKeys] = import_react.useState(/* @__PURE__ */ new Set());
	const [existingWeightDates, setExistingWeightDates] = import_react.useState(/* @__PURE__ */ new Set());
	const monthBounds = import_react.useMemo(() => {
		const [y, m] = monthCursor.split("-").map(Number);
		const first = new Date(y, m - 1, 1);
		const last = new Date(y, m, 0);
		const pad = (n) => String(n).padStart(2, "0");
		return {
			year: y,
			month: m,
			daysInMonth: last.getDate(),
			startWeekday: first.getDay(),
			from: `${y}-${pad(m)}-01`,
			to: `${y}-${pad(m)}-${pad(last.getDate())}`,
			label: first.toLocaleDateString(void 0, {
				month: "long",
				year: "numeric"
			})
		};
	}, [monthCursor]);
	const loadOverview = import_react.useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const [days, streakData] = await Promise.all([fetchHistoryCalendar(monthBounds.from, monthBounds.to), fetchStreaksOverview(today)]);
			setCalendarDays(days);
			setStreaks(streakData);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load history.");
		} finally {
			setLoading(false);
		}
	}, [
		monthBounds.from,
		monthBounds.to,
		today
	]);
	const loadSelectedDay = import_react.useCallback(async () => {
		setDayLoading(true);
		try {
			const [m, c] = await Promise.all([fetchMealsForDate(selectedDate), fetchDailyCheckin(selectedDate)]);
			setDayMeals(m);
			setDayCheckin(c);
			setWeightInput(c?.weightKg != null ? String(c.weightKg) : "");
			setWaterInput(c?.waterMl != null ? String(c.waterMl) : "");
		} catch {
			setDayMeals([]);
		} finally {
			setDayLoading(false);
		}
	}, [selectedDate]);
	import_react.useEffect(() => {
		loadOverview();
	}, [loadOverview]);
	import_react.useEffect(() => {
		loadSelectedDay();
	}, [loadSelectedDay]);
	const dayMap = import_react.useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const d of calendarDays) map.set(d.date, d);
		return map;
	}, [calendarDays]);
	const editingItems = import_react.useMemo(() => {
		if (!editingMeal?.items) return [];
		return editingMeal.items.map((it) => ({
			id: String(it.id),
			name: it.foodName,
			localName: it.localName,
			householdUnit: it.householdUnit || "g",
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
			source: it.source || "manual"
		}));
	}, [editingMeal]);
	const goalContext = import_react.useMemo(() => profile ? buildGoalContext(profile, dayCheckin?.isTrainingDay ?? true) : {
		goalType: "recomp",
		kcalTarget: 2200,
		proteinGTarget: 150,
		carbsGTarget: 220,
		fatGTarget: 70,
		fiberGTarget: 30,
		lowCarbCeilingG: null,
		isTrainingDay: true
	}, [profile, dayCheckin?.isTrainingDay]);
	const heatmapDates = import_react.useMemo(() => {
		const out = [];
		for (let i = 83; i >= 0; i--) out.push(offsetIsoDate(today, -i));
		return out;
	}, [today]);
	const streakRecordMap = import_react.useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const r of streaks?.calendarDays ?? []) map.set(r.activityDate, r.completionStatus);
		return map;
	}, [streaks]);
	const shiftMonth = (delta) => {
		const [y, m] = monthCursor.split("-").map(Number);
		const next = new Date(y, m - 1 + delta, 1);
		setMonthCursor(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`);
	};
	const openImport = async () => {
		try {
			const [allMeals, allCheckins] = await Promise.all([fetchAllMealsForExport(), fetchCheckinsInRange("2000-01-01")]);
			setExistingMealKeys(new Set(allMeals.map((m) => `${m.mealDate}|${m.mealType}|${m.mealTitle.toLowerCase()}|${Math.round(m.totalKcal)}`)));
			setExistingWeightDates(new Set(allCheckins.filter((c) => c.weightKg != null).map((c) => c.checkinDate)));
		} catch {
			setExistingMealKeys(/* @__PURE__ */ new Set());
			setExistingWeightDates(/* @__PURE__ */ new Set());
		}
		setImportOpen(true);
	};
	const handleSaveHistoricalCheckin = async (e) => {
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
				notes: dayCheckin?.notes ?? null
			});
			setDayCheckin(saved);
			showToast(`Saved check-in for ${selectedDate}.`, "success");
			await loadOverview();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save check-in.", "error");
		} finally {
			setSavingCheckin(false);
		}
	};
	const handleDayStreakToggle = async (patch) => {
		try {
			const next = await updateStreakDay({
				activityDate: selectedDate,
				today,
				...patch
			});
			setStreaks(next);
			await loadOverview();
			showToast("Day status updated & streaks recalculated.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update day status.", "error");
		}
	};
	const handleSaveEdit = async (payload) => {
		if (!editingMeal) return;
		setSavingEdit(true);
		try {
			await updateMealLog(editingMeal.id, payload);
			setEditingMeal(null);
			showToast("Historical meal updated & streaks recalculated.", "success");
			await Promise.all([loadSelectedDay(), loadOverview()]);
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update meal.", "error");
		} finally {
			setSavingEdit(false);
		}
	};
	const handleDeleteMeal = async (mealId) => {
		try {
			await deleteMealLog(mealId);
			setSelectedMeal(null);
			showToast("Meal deleted.", "success");
			await Promise.all([loadSelectedDay(), loadOverview()]);
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to delete meal.", "error");
		}
	};
	const dayTotals = dayMeals.reduce((acc, m) => ({
		kcal: acc.kcal + m.totalKcal,
		protein: Math.round((acc.protein + Number(m.totalProteinG)) * 10) / 10,
		carbs: Math.round((acc.carbs + Number(m.totalCarbsG)) * 10) / 10,
		fat: Math.round((acc.fat + Number(m.totalFatG)) * 10) / 10
	}), {
		kcal: 0,
		protein: 0,
		carbs: 0,
		fat: 0
	});
	const selectedStatus = dayMap.get(selectedDate)?.status ?? streakRecordMap.get(selectedDate) ?? "none";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-semibold tracking-tight text-ink-primary",
					children: "History & streaks"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-ink-secondary mt-0.5",
					children: "Log past dates, inspect consistency, and import CSV records"
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					variant: "secondary",
					onClick: () => void openImport(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Upload, { className: "h-3.5 w-3.5" }), " Import CSV"]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(SegmentedControl, {
				value: viewMode,
				onChange: setViewMode,
				options: [{
					value: "calendar",
					label: "Calendar"
				}, {
					value: "streaks",
					label: "Streaks & milestones"
				}]
			}),
			error && /* @__PURE__ */ import_jsx_runtime.jsx(ErrorState, {
				message: error,
				onRetry: () => void loadOverview()
			}),
			loading && !streaks && /* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-64 w-full" }),
			viewMode === "calendar" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-5 gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "p-4 lg:col-span-3 space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => shiftMonth(-1),
									"aria-label": "Previous month",
									className: "p-1.5 rounded-control border border-border-subtle bg-bg text-ink-secondary hover:text-ink-primary",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2 text-sm font-semibold text-ink-primary",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Calendar, { className: "h-4 w-4 text-accent-lime" }), monthBounds.label]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									onClick: () => shiftMonth(1),
									"aria-label": "Next month",
									className: "p-1.5 rounded-control border border-border-subtle bg-bg text-ink-secondary hover:text-ink-primary",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4" })
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-7 gap-1 text-[10px] text-ink-muted text-center font-medium",
							children: [
								"Sun",
								"Mon",
								"Tue",
								"Wed",
								"Thu",
								"Fri",
								"Sat"
							].map((d) => /* @__PURE__ */ import_jsx_runtime.jsx("div", { children: d }, d))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-7 gap-1",
							children: [Array.from({ length: monthBounds.startWeekday }).map((_, i) => /* @__PURE__ */ import_jsx_runtime.jsx("div", {}, `empty-${i}`)), Array.from({ length: monthBounds.daysInMonth }).map((_, idx) => {
								const dayNum = idx + 1;
								const iso = `${monthBounds.year}-${String(monthBounds.month).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
								const info = dayMap.get(iso);
								const status = info?.status ?? "none";
								return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => setSelectedDate(iso),
									className: `min-h-[54px] rounded-control border p-1 flex flex-col items-start justify-between text-left transition-colors ${statusCellClass(status, iso === selectedDate)}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-[11px] font-mono leading-none",
										children: dayNum
									}), info && info.mealCount > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-[9px] font-mono leading-tight truncate w-full text-ink-primary",
										children: info.kcal
									}) : info?.weightKg != null ? /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "text-[9px] font-mono text-ink-muted truncate w-full",
										children: [info.weightKg, "kg"]
									}) : null]
								}, iso);
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-3 text-[10px] text-ink-muted pt-1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-2.5 w-2.5 rounded-sm bg-accent-lime/40" }), " Complete"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-2.5 w-2.5 rounded-sm bg-accent-amber/40" }), " Partial"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-2.5 w-2.5 rounded-sm bg-accent-sky/30" }), " Rest day"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-1",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { className: "h-2.5 w-2.5 rounded-sm bg-bg-elevated border border-border-strong" }), " Paused"]
								})
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "p-4 lg:col-span-2 space-y-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "text-sm font-semibold text-ink-primary font-mono",
								children: selectedDate
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[11px] text-ink-muted capitalize mt-0.5",
								children: ["Status: ", selectedStatus === "none" ? "No logs" : selectedStatus]
							})] }), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
								to: `/log?date=${selectedDate}`,
								children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " Add meal"]
								})
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-4 gap-2 text-center",
							children: [
								{
									label: "kcal",
									val: dayTotals.kcal
								},
								{
									label: "P (g)",
									val: dayTotals.protein
								},
								{
									label: "C (g)",
									val: dayTotals.carbs
								},
								{
									label: "F (g)",
									val: dayTotals.fat
								}
							].map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-control border border-border-subtle bg-bg py-2 px-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[10px] text-ink-muted",
									children: s.label
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs font-mono font-semibold tabular-nums text-ink-primary mt-0.5",
									children: s.val
								})]
							}, s.label))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								variant: "secondary",
								onClick: () => void handleDayStreakToggle({ manuallyConfirmed: true }),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, { className: "h-3.5 w-3.5 text-accent-lime" }), " Mark complete"]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								variant: "secondary",
								onClick: () => void handleDayStreakToggle({ isRestDay: selectedStatus !== "rest" }),
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(CirclePause, { className: "h-3.5 w-3.5 text-accent-sky" }),
									" ",
									selectedStatus === "rest" ? "Clear rest" : "Rest day"
								]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
							onSubmit: (e) => void handleSaveHistoricalCheckin(e),
							className: "grid grid-cols-3 gap-2 items-end pt-2 border-t border-border-subtle",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Weight (kg)",
									type: "number",
									step: "0.1",
									value: weightInput,
									onChange: (e) => setWeightInput(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Water (ml)",
									type: "number",
									step: "100",
									value: waterInput,
									onChange: (e) => setWaterInput(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
									size: "sm",
									type: "submit",
									variant: "secondary",
									loading: savingCheckin,
									children: "Save"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-2 pt-2 border-t border-border-subtle",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-xs font-semibold text-ink-secondary",
								children: [
									"Logged meals (",
									dayMeals.length,
									")"
								]
							}), dayLoading ? /* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-16 w-full" }) : dayMeals.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-xs text-ink-muted",
								children: [
									"No meals recorded for ",
									selectedDate,
									". Tap \"Add meal\" to enter past meals."
								]
							}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "divide-y divide-border-subtle rounded-control border border-border-subtle bg-bg",
								children: dayMeals.map((m) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => setSelectedMeal(m),
									className: "w-full p-2.5 flex items-center justify-between gap-2 text-left hover:bg-bg-elevated/60",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-xs font-medium text-ink-primary truncate",
											children: m.mealTitle
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "text-[11px] text-ink-muted font-mono",
											children: [
												m.mealType.replace("_", " "),
												" · ",
												m.totalKcal,
												" kcal · P",
												m.totalProteinG
											]
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx(ScoreBadge, {
										score: m.plateScore,
										grade: m.plateGrade,
										size: "sm"
									})]
								}, m.id))
							})]
						})
					]
				})]
			}),
			viewMode === "streaks" && streaks && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
						children: streaks.summaries.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "p-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[11px] text-ink-muted flex items-center gap-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Flame, { className: "h-3.5 w-3.5 text-accent-lime" }),
										" ",
										STREAK_LABELS[s.streakType] ?? s.streakType
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-2xl font-mono font-semibold tabular-nums text-ink-primary mt-1",
									children: [s.currentStreak, "d"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[10px] text-ink-muted font-mono mt-1",
									children: [
										"Best ",
										s.longestStreak,
										"d · Total ",
										s.totalCompletedDays,
										"d"
									]
								})
							]
						}, s.streakType))
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "p-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-ink-secondary",
									children: "Weekly consistency (7 days)"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-2xl font-mono font-semibold tabular-nums text-accent-lime mt-1",
									children: [streaks.weeklyCompletionPct, "%"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[11px] text-ink-muted font-mono",
									children: [
										streaks.weeklyCompletedDays,
										"/",
										streaks.weeklyTrackedDays,
										" active days"
									]
								})
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "p-4",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-ink-secondary",
									children: "Monthly consistency (30 days)"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-2xl font-mono font-semibold tabular-nums text-accent-emerald mt-1",
									children: [streaks.monthlyCompletionPct, "%"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-[11px] text-ink-muted font-mono",
									children: [
										streaks.monthlyCompletedDays,
										"/",
										streaks.monthlyTrackedDays,
										" active days"
									]
								})
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-4 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Activity heatmap (12 weeks)"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-12 gap-1.5",
							children: heatmapDates.map((iso) => {
								const st = streakRecordMap.get(iso) ?? "none";
								const color = st === "complete" ? "bg-accent-lime" : st === "partial" ? "bg-accent-amber/70" : st === "rest" ? "bg-accent-sky/50" : st === "paused" ? "bg-border-strong" : "bg-bg-elevated";
								return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
									type: "button",
									title: `${iso}: ${st}`,
									onClick: () => {
										setSelectedDate(iso);
										setViewMode("calendar");
									},
									className: `h-4 rounded-[3px] ${color}`
								}, iso);
							})
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-4 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							className: "text-sm font-semibold text-ink-primary flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Award, { className: "h-4 w-4 text-accent-amber" }), " Milestones"]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
							children: streaks.milestones.map((m) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: `rounded-control border px-3 py-2.5 text-xs ${m.achieved ? "border-accent-lime/40 bg-accent-lime/10 text-ink-primary" : "border-border-subtle bg-bg text-ink-muted"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-mono font-semibold",
									children: m.label
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[10px] mt-0.5",
									children: m.achieved ? "Achieved" : "Locked"
								})]
							}, m.days))
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(MealDetailModal, {
				meal: selectedMeal,
				onClose: () => setSelectedMeal(null),
				onEdit: (m) => setEditingMeal(m),
				onDelete: handleDeleteMeal
			}),
			editingMeal && /* @__PURE__ */ import_jsx_runtime.jsx(MealConfirmSheet, {
				open: Boolean(editingMeal),
				onClose: () => setEditingMeal(null),
				sheetTitle: "Edit historical meal",
				confirmLabel: "Save changes",
				initialTitle: editingMeal.mealTitle,
				initialMealType: editingMeal.mealType,
				initialItems: editingItems,
				initialIsRestaurantCooked: editingMeal.isRestaurantCooked,
				initialOilGheeTbsp: Number(editingMeal.oilGheeAdjustmentTbsp ?? 0),
				initialNotes: editingMeal.notes ?? "",
				previewDataUrl: editingMeal.imageDataUrl,
				goalContext,
				saving: savingEdit,
				onConfirm: handleSaveEdit
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(CsvImportSheet, {
				open: importOpen,
				onClose: () => setImportOpen(false),
				existingMealKeys,
				existingWeightDates,
				onImported: () => void Promise.all([loadOverview(), loadSelectedDay()])
			})
		]
	});
}
export { HistoryPage as default };
