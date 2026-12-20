import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { a as XAxis, c as Line, d as Tooltip, f as ResponsiveContainer, i as YAxis, l as CartesianGrid, m as require_react, n as BarChart, o as Bar, r as LineChart, s as Area, t as AreaChart, u as ReferenceLine } from "./vendor-charts-BxCR4jOT.js";
import { r as Link, t as require_jsx_runtime } from "./vendor-react-DjRt5kwW.js";
import { nt as CalendarDays, u as TrendingUp, z as Gauge } from "./vendor-icons-BYmJMzB9.js";
import { L as fetchMealsInRange, c as Input, f as Skeleton, ft as upsertDailyCheckin, g as useAuth, h as useToast, i as Card, j as fetchCheckinsInRange, o as EmptyState, r as Button, s as ErrorState, t as AnimatedNumber, u as SegmentedControl, ut as updateProfile } from "./index-D5vo46TO.js";
import { t as computeAdaptiveTdee } from "./intelligence-Ddgkfmcm.js";
import { a as computeAdherenceStreak, f as todayIsoDate, l as offsetIsoDate, o as computeRollingWeightAverage } from "./nutrition-CnF_C6x5.js";
// src/pages/ProgressPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function ProgressPage() {
	const { profile, setProfile } = useAuth();
	const { showToast } = useToast();
	const today = todayIsoDate();
	const [rangeDays, setRangeDays] = import_react.useState("14");
	const [meals, setMeals] = import_react.useState([]);
	const [checkins, setCheckins] = import_react.useState([]);
	const [loading, setLoading] = import_react.useState(true);
	const [loadError, setLoadError] = import_react.useState(null);
	const [weightInput, setWeightInput] = import_react.useState("");
	const [stepsInput, setStepsInput] = import_react.useState("");
	const [savingCheckin, setSavingCheckin] = import_react.useState(false);
	const [applyingTarget, setApplyingTarget] = import_react.useState(false);
	const fromDate = offsetIsoDate(today, -Number(rangeDays));
	const loadData = import_react.useCallback(async () => {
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
			const message = err instanceof Error ? err.message : "Failed to load progress";
			setLoadError(message);
			showToast(message, "error");
		} finally {
			setLoading(false);
		}
	}, [
		fromDate,
		today,
		showToast
	]);
	import_react.useEffect(() => {
		loadData();
	}, [loadData]);
	const dailySeries = import_react.useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const m of meals) {
			const prev = map.get(m.mealDate) ?? {
				date: m.mealDate,
				kcal: 0,
				protein: 0,
				scoreSum: 0,
				count: 0
			};
			map.set(m.mealDate, {
				date: m.mealDate,
				kcal: prev.kcal + m.totalKcal,
				protein: prev.protein + Number(m.totalProteinG),
				scoreSum: prev.scoreSum + m.plateScore,
				count: prev.count + 1
			});
		}
		return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date)).map((d) => ({
			date: d.date.slice(5),
			kcal: d.kcal,
			protein: Math.round(d.protein),
			avgScore: Math.round(d.scoreSum / d.count)
		}));
	}, [meals]);
	const weightSeries = import_react.useMemo(() => {
		const entries = checkins.filter((c) => c.weightKg != null && Number(c.weightKg) > 0).map((c) => ({
			date: c.checkinDate,
			weightKg: Number(c.weightKg)
		}));
		return computeRollingWeightAverage(entries).map((x) => ({
			...x,
			label: x.date.slice(5)
		}));
	}, [checkins]);
	const avgScore = import_react.useMemo(() => {
		if (meals.length === 0) return 0;
		return Math.round(meals.reduce((s, m) => s + m.plateScore, 0) / meals.length);
	}, [meals]);
	const avgProtein = import_react.useMemo(() => {
		if (dailySeries.length === 0) return 0;
		return Math.round(dailySeries.reduce((s, d) => s + d.protein, 0) / dailySeries.length);
	}, [dailySeries]);
	const microAverages = import_react.useMemo(() => {
		const days = dailySeries.length;
		if (days === 0) return null;
		const sum = meals.reduce((acc, m) => ({
			potassium: acc.potassium + Number(m.totalPotassiumMg ?? 0),
			calcium: acc.calcium + Number(m.totalCalciumMg ?? 0),
			iron: acc.iron + Number(m.totalIronMg ?? 0),
			vitaminC: acc.vitaminC + Number(m.totalVitaminCMg ?? 0),
			sodium: acc.sodium + Number(m.totalSodiumMg ?? 0),
			fiber: acc.fiber + Number(m.totalFiberG ?? 0)
		}), {
			potassium: 0,
			calcium: 0,
			iron: 0,
			vitaminC: 0,
			sodium: 0,
			fiber: 0
		});
		return {
			potassium: Math.round(sum.potassium / days),
			calcium: Math.round(sum.calcium / days),
			iron: Math.round(sum.iron / days * 10) / 10,
			vitaminC: Math.round(sum.vitaminC / days * 10) / 10,
			sodium: Math.round(sum.sodium / days),
			fiber: Math.round(sum.fiber / days * 10) / 10
		};
	}, [meals, dailySeries.length]);
	const streak = import_react.useMemo(() => computeAdherenceStreak(meals, profile?.kcalTarget ?? 2200, profile?.proteinGTarget ?? 150), [meals, profile]);
	const adaptive = import_react.useMemo(() => computeAdaptiveTdee({
		meals,
		checkins,
		currentTargetKcal: profile?.kcalTarget ?? 2200,
		goalType: profile?.goalType ?? "recomp"
	}), [
		meals,
		checkins,
		profile?.kcalTarget,
		profile?.goalType
	]);
	const handleApplyAdaptiveTarget = async () => {
		if (!adaptive.ready || !adaptive.suggestedTargetKcal || adaptive.adjustmentKcal === 0) return;
		setApplyingTarget(true);
		try {
			const updated = await updateProfile({ kcalTarget: adaptive.suggestedTargetKcal });
			setProfile(updated);
			showToast(`Daily calorie target updated to ${adaptive.suggestedTargetKcal} kcal.`, "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update target", "error");
		} finally {
			setApplyingTarget(false);
		}
	};
	const handleSaveCheckin = async (e) => {
		e.preventDefault();
		const existing = checkins.find((c) => c.checkinDate === today);
		const weightKg = weightInput.trim() ? Number(weightInput) : existing?.weightKg ?? null;
		const steps = stepsInput.trim() ? Math.round(Number(stepsInput)) : existing?.steps ?? null;
		if (weightKg != null && (weightKg < 25 || weightKg > 350)) {
			showToast("Enter a valid weight between 25 and 350 kg.", "error");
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
				notes: existing?.notes ?? null
			});
			showToast("Check-in saved.", "success");
			await loadData();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save check-in", "error");
		} finally {
			setSavingCheckin(false);
		}
	};
	if (loading) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-10 w-48" }),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-20" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-20" }),
					/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-20" })
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-64 w-full" })
		]
	});
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-semibold tracking-tight text-ink-primary",
					children: "Progress"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-ink-secondary mt-0.5",
					children: "Adherence trends, Plate Score history, and body weight."
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: "/history",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "secondary",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(CalendarDays, { className: "h-3.5 w-3.5" }), " History"]
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsx(SegmentedControl, {
						value: rangeDays,
						onChange: setRangeDays,
						options: [{
							value: "14",
							label: "14 days"
						}, {
							value: "30",
							label: "30 days"
						}]
					})]
				})]
			}),
			loadError && /* @__PURE__ */ import_jsx_runtime.jsx(ErrorState, {
				message: loadError,
				onRetry: () => void loadData()
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-4 animate-pr-card",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-ink-muted",
							children: "Adherence streak"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-2xl font-mono font-semibold tabular-nums text-accent-lime mt-1",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(AnimatedNumber, {
								value: streak,
								suffix: "d"
							})
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-4 animate-pr-card pr-delay-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-ink-muted",
							children: "Avg Plate Score"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-2xl font-mono font-semibold tabular-nums text-ink-primary mt-1",
							children: meals.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(AnimatedNumber, { value: avgScore }) : "—"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-4 animate-pr-card pr-delay-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-ink-muted",
							children: "Avg Protein / day"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-2xl font-mono font-semibold tabular-nums text-ink-primary mt-1",
							children: dailySeries.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(AnimatedNumber, {
								value: avgProtein,
								suffix: "g"
							}) : "—"
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
				className: "p-5",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: handleSaveCheckin,
					className: "grid grid-cols-1 sm:grid-cols-3 gap-3 items-end",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Today's weight (kg)",
							type: "number",
							step: "0.1",
							min: "25",
							max: "350",
							placeholder: "e.g. 74.2",
							value: weightInput,
							onChange: (e) => setWeightInput(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Steps (optional)",
							type: "number",
							min: "0",
							max: "150000",
							placeholder: "e.g. 8500",
							value: stepsInput,
							onChange: (e) => setStepsInput(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							type: "submit",
							loading: savingCheckin,
							children: "Log check-in"
						})
					]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-1 min-w-0",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Gauge, { className: "h-4 w-4 text-accent-lime shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
								className: "text-sm font-semibold text-ink-primary",
								children: adaptive.headline
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-ink-secondary leading-relaxed",
							children: adaptive.detail
						}),
						adaptive.ready && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] font-mono tabular-nums text-ink-muted",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
									"Avg intake: ",
									adaptive.avgIntakeKcal,
									" kcal"
								] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
									"Trend:",
									" ",
									adaptive.weightDeltaKgPerWeek != null ? `${adaptive.weightDeltaKgPerWeek >= 0 ? "+" : ""}${adaptive.weightDeltaKgPerWeek} kg/wk` : "—"
								] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
									"Current target: ",
									adaptive.currentTargetKcal,
									" kcal"
								] })
							]
						})
					]
				}), adaptive.ready && adaptive.adjustmentKcal !== 0 && adaptive.suggestedTargetKcal !== null && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					loading: applyingTarget,
					className: "shrink-0",
					onClick: () => void handleApplyAdaptiveTarget(),
					children: [
						"Apply ",
						adaptive.suggestedTargetKcal,
						" kcal"
					]
				})]
			}),
			dailySeries.length === 0 && weightSeries.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Card, { children: /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
				icon: TrendingUp,
				title: "Not enough history yet",
				description: "Log meals and daily weigh-ins to unlock calorie adherence, Plate Score, and 7-day rolling weight charts."
			}) }) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-4",
				children: [
					dailySeries.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-5 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Calories vs target"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-56 w-full",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs(BarChart, {
									data: dailySeries,
									margin: {
										top: 8,
										right: 8,
										left: -16,
										bottom: 0
									},
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "#242930",
											vertical: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(XAxis, {
											dataKey: "date",
											tick: {
												fill: "#9CA6B2",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(YAxis, {
											tick: {
												fill: "#9CA6B2",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Tooltip, { contentStyle: {
											background: "#1A1E22",
											border: "1px solid #323942",
											borderRadius: 8,
											fontSize: 12
										} }),
										/* @__PURE__ */ import_jsx_runtime.jsx(ReferenceLine, {
											y: profile?.kcalTarget ?? 2200,
											stroke: "#A3E635",
											strokeDasharray: "4 4"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Bar, {
											dataKey: "kcal",
											fill: "#A3E635",
											radius: [
												4,
												4,
												0,
												0
											]
										})
									]
								})
							})
						})]
					}),
					dailySeries.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-5 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Average Plate Score"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-56 w-full",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs(AreaChart, {
									data: dailySeries,
									margin: {
										top: 8,
										right: 8,
										left: -16,
										bottom: 0
									},
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "#242930",
											vertical: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(XAxis, {
											dataKey: "date",
											tick: {
												fill: "#9CA6B2",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(YAxis, {
											domain: [0, 100],
											tick: {
												fill: "#9CA6B2",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Tooltip, { contentStyle: {
											background: "#1A1E22",
											border: "1px solid #323942",
											borderRadius: 8,
											fontSize: 12
										} }),
										/* @__PURE__ */ import_jsx_runtime.jsx(Area, {
											type: "monotone",
											dataKey: "avgScore",
											stroke: "#10B981",
											fill: "#10B981",
											fillOpacity: .18,
											strokeWidth: 2
										})
									]
								})
							})
						})]
					}),
					dailySeries.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-5 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Protein vs target"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-56 w-full",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs(BarChart, {
									data: dailySeries,
									margin: {
										top: 8,
										right: 8,
										left: -16,
										bottom: 0
									},
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "#242930",
											vertical: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(XAxis, {
											dataKey: "date",
											tick: {
												fill: "#9CA6B2",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(YAxis, {
											tick: {
												fill: "#9CA6B2",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Tooltip, { contentStyle: {
											background: "#1A1E22",
											border: "1px solid #323942",
											borderRadius: 8,
											fontSize: 12
										} }),
										/* @__PURE__ */ import_jsx_runtime.jsx(ReferenceLine, {
											y: profile?.proteinGTarget ?? 150,
											stroke: "#38BDF8",
											strokeDasharray: "4 4"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Bar, {
											dataKey: "protein",
											name: "Protein (g)",
											fill: "#38BDF8",
											radius: [
												4,
												4,
												0,
												0
											]
										})
									]
								})
							})
						})]
					}),
					microAverages && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-5 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Daily micronutrient & sodium averages"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-[11px] text-ink-muted mt-0.5",
							children: [
								"Averaged across ",
								dailySeries.length,
								" logged day",
								dailySeries.length === 1 ? "" : "s"
							]
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 pt-1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-ink-muted",
									children: "Potassium"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-base font-mono font-semibold tabular-nums text-ink-primary",
									children: [
										microAverages.potassium,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-xs font-normal text-ink-muted",
											children: "mg"
										})
									]
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-ink-muted",
									children: "Calcium"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-base font-mono font-semibold tabular-nums text-ink-primary",
									children: [
										microAverages.calcium,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-xs font-normal text-ink-muted",
											children: "mg"
										})
									]
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-ink-muted",
									children: "Iron"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-base font-mono font-semibold tabular-nums text-ink-primary",
									children: [
										microAverages.iron,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-xs font-normal text-ink-muted",
											children: "mg"
										})
									]
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-ink-muted",
									children: "Vitamin C"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-base font-mono font-semibold tabular-nums text-ink-primary",
									children: [
										microAverages.vitaminC,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-xs font-normal text-ink-muted",
											children: "mg"
										})
									]
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-ink-muted",
									children: "Sodium"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-base font-mono font-semibold tabular-nums text-ink-primary",
									children: [
										microAverages.sodium,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-xs font-normal text-ink-muted",
											children: "mg"
										})
									]
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-ink-muted",
									children: "Fiber"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-base font-mono font-semibold tabular-nums text-ink-primary",
									children: [
										microAverages.fiber,
										" ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-xs font-normal text-ink-muted",
											children: "g"
										})
									]
								})] })
							]
						})]
					}),
					weightSeries.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-5 space-y-3 lg:col-span-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Body weight & 7-day rolling average"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "h-60 w-full",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ResponsiveContainer, {
								width: "100%",
								height: "100%",
								children: /* @__PURE__ */ import_jsx_runtime.jsxs(LineChart, {
									data: weightSeries,
									margin: {
										top: 8,
										right: 12,
										left: -16,
										bottom: 0
									},
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(CartesianGrid, {
											strokeDasharray: "3 3",
											stroke: "#242930",
											vertical: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(XAxis, {
											dataKey: "label",
											tick: {
												fill: "#9CA6B2",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(YAxis, {
											domain: ["auto", "auto"],
											tick: {
												fill: "#9CA6B2",
												fontSize: 11
											},
											axisLine: false,
											tickLine: false
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Tooltip, { contentStyle: {
											background: "#1A1E22",
											border: "1px solid #323942",
											borderRadius: 8,
											fontSize: 12
										} }),
										/* @__PURE__ */ import_jsx_runtime.jsx(Line, {
											type: "monotone",
											dataKey: "weightKg",
											name: "Daily kg",
											stroke: "#6C7684",
											dot: { r: 3 },
											strokeWidth: 1.5
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Line, {
											type: "monotone",
											dataKey: "avg7d",
											name: "7d avg",
											stroke: "#A3E635",
											dot: false,
											strokeWidth: 2.5
										})
									]
								})
							})
						})]
					})
				]
			})
		]
	});
}
export { ProgressPage as default };
