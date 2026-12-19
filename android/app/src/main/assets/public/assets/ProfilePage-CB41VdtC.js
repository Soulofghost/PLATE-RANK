import { A as fetchAllMealsForExport, C as deleteAccount, Et as createLucideIcon, It as __toESM, Nt as require_react, U as fetchUserPreferences, Z as resetUserPreferences, g as require_jsx_runtime, h as useAuth, ht as X, k as exportAllAccountData, kt as useNavigate, m as useToast, n as Button, ot as seedStarterFoods, r as Card, s as Input, tt as saveUserPreferences, u as Select, ut as updateProfile, yt as RotateCcw } from "./index-Dbbo2TAd.js";
import { n as ChevronDown, t as ChevronUp } from "./chevron-up-BQo9hMrS.js";
import { t as Download } from "./download-DrCctwJf.js";
import { t as LogOut } from "./log-out-D0UGqJb7.js";
import { t as Plus } from "./plus-xa8DGz2N.js";
import { t as Trash2 } from "./trash-2-D6kigjx8.js";
import { c as mealsToCsv, d as suggestTargets, n as GOAL_META, t as ACTIVITY_LEVELS } from "./nutrition-CnF_C6x5.js";
import { t as DEFAULT_COMPLETION_CRITERIA } from "./personalization-CLY7Q_Rs.js";
import { t as COMMON_ALLERGENS } from "./productAnalysis-DEM_iM9M.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Calculator = createLucideIcon("calculator", [
	["rect", {
		width: "16",
		height: "20",
		x: "4",
		y: "2",
		rx: "2",
		key: "1nb95v"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "6",
		y2: "6",
		key: "x4nwl0"
	}],
	["line", {
		x1: "16",
		x2: "16",
		y1: "14",
		y2: "18",
		key: "wjye3r"
	}],
	["path", {
		d: "M16 10h.01",
		key: "1m94wz"
	}],
	["path", {
		d: "M12 10h.01",
		key: "1nrarc"
	}],
	["path", {
		d: "M8 10h.01",
		key: "19clt8"
	}],
	["path", {
		d: "M12 14h.01",
		key: "1etili"
	}],
	["path", {
		d: "M8 14h.01",
		key: "6423bh"
	}],
	["path", {
		d: "M12 18h.01",
		key: "mhygvu"
	}],
	["path", {
		d: "M8 18h.01",
		key: "lrp35t"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var SlidersHorizontal = createLucideIcon("sliders-horizontal", [
	["path", {
		d: "M10 5H3",
		key: "1qgfaw"
	}],
	["path", {
		d: "M12 19H3",
		key: "yhmn1j"
	}],
	["path", {
		d: "M14 3v4",
		key: "1sua03"
	}],
	["path", {
		d: "M16 17v4",
		key: "1q0r14"
	}],
	["path", {
		d: "M21 12h-9",
		key: "1o4lsq"
	}],
	["path", {
		d: "M21 19h-5",
		key: "1rlt1p"
	}],
	["path", {
		d: "M21 5h-7",
		key: "1oszz2"
	}],
	["path", {
		d: "M8 10v4",
		key: "tgpxqk"
	}],
	["path", {
		d: "M8 12H3",
		key: "a7s4jb"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Smartphone = createLucideIcon("smartphone", [["rect", {
	width: "14",
	height: "20",
	x: "5",
	y: "2",
	rx: "2",
	ry: "2",
	key: "1yt0o3"
}], ["path", {
	d: "M12 18h.01",
	key: "mhygvu"
}]]);
// src/hooks/usePWAInstall.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function usePWAInstall() {
	const [deferredPrompt, setDeferredPrompt] = import_react.useState(null);
	const [isInstalled, setIsInstalled] = import_react.useState(false);
	const [isIOS, setIsIOS] = import_react.useState(false);
	import_react.useEffect(() => {
		const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
		setIsInstalled(isStandalone);
		const ua = window.navigator.userAgent.toLowerCase();
		setIsIOS(/iphone|ipad|ipod/.test(ua));
		const handlePrompt = (e) => {
			e.preventDefault();
			setDeferredPrompt(e);
		};
		const handleInstalled = () => {
			setIsInstalled(true);
			setDeferredPrompt(null);
		};
		window.addEventListener("beforeinstallprompt", handlePrompt);
		window.addEventListener("appinstalled", handleInstalled);
		return () => {
			window.removeEventListener("beforeinstallprompt", handlePrompt);
			window.removeEventListener("appinstalled", handleInstalled);
		};
	}, []);
	const install = async () => {
		if (!deferredPrompt) return false;
		await deferredPrompt.prompt();
		const { outcome } = await deferredPrompt.userChoice;
		if (outcome === "accepted") {
			setIsInstalled(true);
			setDeferredPrompt(null);
			return true;
		}
		return false;
	};
	return {
		isInstallable: Boolean(deferredPrompt),
		isInstalled,
		isIOS,
		install
	};
}
// src/pages/ProfilePage.tsx
var import_jsx_runtime = require_jsx_runtime();
function ProfilePage() {
	const { user, profile, setProfile, signOut } = useAuth();
	const { showToast } = useToast();
	const navigate = useNavigate();
	const [displayName, setDisplayName] = import_react.useState(profile?.displayName ?? "");
	const [goalType, setGoalType] = import_react.useState(profile?.goalType ?? "recomp");
	const [kcalTarget, setKcalTarget] = import_react.useState(profile?.kcalTarget ?? 2200);
	const [restKcal, setRestKcal] = import_react.useState(profile?.restDayKcalTarget ?? 2e3);
	const [protein, setProtein] = import_react.useState(profile?.proteinGTarget ?? 150);
	const [carbs, setCarbs] = import_react.useState(profile?.carbsGTarget ?? 220);
	const [restCarbs, setRestCarbs] = import_react.useState(profile?.restDayCarbsGTarget ?? 170);
	const [fat, setFat] = import_react.useState(profile?.fatGTarget ?? 70);
	const [fiber, setFiber] = import_react.useState(profile?.fiberGTarget ?? 30);
	const [waterMl, setWaterMl] = import_react.useState(profile?.waterMlTarget ?? 3e3);
	const [lowCarbCap, setLowCarbCap] = import_react.useState(profile?.lowCarbCeilingG ?? 20);
	const [supplements, setSupplements] = import_react.useState(profile?.supplementChecklist ?? [
		"Creatine",
		"Electrolytes",
		"Whey",
		"Multivitamin"
	]);
	const [newSupp, setNewSupp] = import_react.useState("");
	const [allergies, setAllergies] = import_react.useState(profile?.allergiesJson ?? []);
	const [saving, setSaving] = import_react.useState(false);
	const [exporting, setExporting] = import_react.useState(false);
	const [exportingJson, setExportingJson] = import_react.useState(false);
	const [seeding, setSeeding] = import_react.useState(false);
	const [confirmDelete, setConfirmDelete] = import_react.useState(false);
	const [deletingAccount, setDeletingAccount] = import_react.useState(false);
	const [calcOpen, setCalcOpen] = import_react.useState(false);
	const [age, setAge] = import_react.useState(profile?.age ?? 26);
	const [sex, setSex] = import_react.useState(profile?.sex ?? "male");
	const [heightCm, setHeightCm] = import_react.useState(profile?.heightCm ?? 175);
	const [weightKg, setWeightKg] = import_react.useState(74);
	const [activityLevel, setActivityLevel] = import_react.useState(profile?.activityLevel ?? 1.55);
	const [calcPreview, setCalcPreview] = import_react.useState(null);
	const pwa = usePWAInstall();
	const [showIosGuide, setShowIosGuide] = import_react.useState(false);
	const [prefsOpen, setPrefsOpen] = import_react.useState(false);
	const [prefsSaving, setPrefsSaving] = import_react.useState(false);
	const [dietType, setDietType] = import_react.useState("any");
	const [cookingAvail, setCookingAvail] = import_react.useState("moderate");
	const [preferredFoodsText, setPreferredFoodsText] = import_react.useState("");
	const [dislikedFoodsText, setDislikedFoodsText] = import_react.useState("");
	const [preferredBrandsText, setPreferredBrandsText] = import_react.useState("");
	const [dailyBudgetInr, setDailyBudgetInr] = import_react.useState("");
	const [recsEnabled, setRecsEnabled] = import_react.useState(true);
	const [useMealHistory, setUseMealHistory] = import_react.useState(true);
	const [useSavedProducts, setUseSavedProducts] = import_react.useState(true);
	const [pauseMode, setPauseMode] = import_react.useState(false);
	const [minMeals, setMinMeals] = import_react.useState(DEFAULT_COMPLETION_CRITERIA.minMeals);
	const [minKcal, setMinKcal] = import_react.useState(DEFAULT_COMPLETION_CRITERIA.minKcal);
	const [reqProteinPct, setReqProteinPct] = import_react.useState(DEFAULT_COMPLETION_CRITERIA.requireProteinTargetPct);
	const [reqWater, setReqWater] = import_react.useState(DEFAULT_COMPLETION_CRITERIA.requireWaterTarget);
	import_react.useEffect(() => {
		let active = true;
		fetchUserPreferences().then((p) => {
			if (!active) return;
			setDietType(p.dietaryPreferencesJson?.dietType ?? "any");
			setCookingAvail(p.dietaryPreferencesJson?.cookingAvailability ?? "moderate");
			setPreferredFoodsText((p.preferredFoodsJson ?? []).join(", "));
			setDislikedFoodsText((p.dislikedFoodsJson ?? []).join(", "));
			setPreferredBrandsText((p.preferredBrandsJson ?? []).join(", "));
			setDailyBudgetInr(p.budgetPreferencesJson?.dailyBudgetInr != null ? String(p.budgetPreferencesJson.dailyBudgetInr) : "");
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
		}).catch(() => {});
		return () => {
			active = false;
		};
	}, []);
	const parseCsvList = (txt) => txt.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30);
	const handleSavePrefs = async () => {
		setPrefsSaving(true);
		try {
			const payload = {
				dietaryPreferencesJson: {
					dietType,
					cookingAvailability: cookingAvail
				},
				allergiesJson: allergies,
				preferredFoodsJson: parseCsvList(preferredFoodsText),
				dislikedFoodsJson: parseCsvList(dislikedFoodsText),
				preferredBrandsJson: parseCsvList(preferredBrandsText),
				budgetPreferencesJson: {
					dailyBudgetInr: dailyBudgetInr.trim() ? Math.max(0, Number(dailyBudgetInr)) : null,
					preferBudgetFriendly: Boolean(dailyBudgetInr.trim())
				},
				recommendationSettingsJson: {
					enabled: recsEnabled,
					useMealHistory,
					useSavedProducts,
					usePreferences: true,
					pauseMode,
					completionCriteria: {
						minMeals: Math.max(1, Math.min(8, Number(minMeals) || 2)),
						minKcal: Math.max(0, Math.min(6e3, Number(minKcal) || 600)),
						requireProteinTargetPct: Math.max(0, Math.min(100, Number(reqProteinPct) || 0)),
						requireWaterTarget: reqWater
					}
				}
			};
			await saveUserPreferences(payload);
			showToast("Personalization & streak criteria saved.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save preferences", "error");
		} finally {
			setPrefsSaving(false);
		}
	};
	const handleResetPrefs = async () => {
		setPrefsSaving(true);
		try {
			await resetUserPreferences();
			setDietType("any");
			setCookingAvail("moderate");
			setPreferredFoodsText("");
			setDislikedFoodsText("");
			setPreferredBrandsText("");
			setDailyBudgetInr("");
			setRecsEnabled(true);
			setUseMealHistory(true);
			setUseSavedProducts(true);
			setPauseMode(false);
			setMinMeals(DEFAULT_COMPLETION_CRITERIA.minMeals);
			setMinKcal(DEFAULT_COMPLETION_CRITERIA.minKcal);
			setReqProteinPct(DEFAULT_COMPLETION_CRITERIA.requireProteinTargetPct);
			setReqWater(DEFAULT_COMPLETION_CRITERIA.requireWaterTarget);
			showToast("Personalization reset to defaults.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to reset preferences", "error");
		} finally {
			setPrefsSaving(false);
		}
	};
	const handleRecalculate = () => {
		if (age < 13 || age > 110 || heightCm < 100 || heightCm > 250 || weightKg < 25 || weightKg > 350) {
			showToast("Enter valid age, height, and weight values.", "error");
			return;
		}
		const next = suggestTargets({
			age,
			sex,
			heightCm,
			weightKg,
			activityLevel,
			goalType,
			lowCarbCeilingG: goalType === "low_carb" ? lowCarbCap : void 0
		});
		setKcalTarget(next.kcalTarget);
		setRestKcal(next.restDayKcalTarget);
		setProtein(next.proteinGTarget);
		setCarbs(next.carbsGTarget);
		setRestCarbs(next.restDayCarbsGTarget);
		setFat(next.fatGTarget);
		setFiber(next.fiberGTarget);
		setWaterMl(next.waterMlTarget);
		setCalcPreview({
			bmr: next.bmr,
			tdee: next.tdee
		});
		showToast("Targets recalculated — review and click Save targets.", "info");
	};
	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		try {
			const updated = await updateProfile({
				displayName: displayName.trim() || "Athlete",
				goalType,
				kcalTarget,
				restDayKcalTarget: restKcal,
				proteinGTarget: protein,
				carbsGTarget: carbs,
				restDayCarbsGTarget: restCarbs,
				fatGTarget: fat,
				fiberGTarget: fiber,
				waterMlTarget: waterMl,
				lowCarbCeilingG: goalType === "low_carb" ? lowCarbCap : null,
				supplementChecklist: supplements,
				allergiesJson: allergies,
				age,
				sex,
				heightCm,
				activityLevel
			});
			setProfile(updated);
			showToast("Profile targets updated.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update profile", "error");
		} finally {
			setSaving(false);
		}
	};
	const handleExport = async () => {
		setExporting(true);
		try {
			const meals = await fetchAllMealsForExport();
			const csv = mealsToCsv(meals);
			const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `platerank-meals-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`;
			a.click();
			URL.revokeObjectURL(url);
			showToast(`Exported ${meals.length} meal logs.`, "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Export failed", "error");
		} finally {
			setExporting(false);
		}
	};
	const handleExportJson = async () => {
		setExportingJson(true);
		try {
			const dump = await exportAllAccountData();
			const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json;charset=utf-8;" });
			const url = URL.createObjectURL(blob);
			const a = document.createElement("a");
			a.href = url;
			a.download = `platerank-account-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
			a.click();
			URL.revokeObjectURL(url);
			showToast("Full account backup downloaded.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "JSON export failed", "error");
		} finally {
			setExportingJson(false);
		}
	};
	const handleDeleteAccount = async () => {
		setDeletingAccount(true);
		try {
			await deleteAccount();
			await signOut();
			showToast("Account and saved records deleted.", "success");
			navigate("/auth", { replace: true });
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Account deletion failed", "error");
			setDeletingAccount(false);
		}
	};
	const handleSeed = async () => {
		setSeeding(true);
		try {
			const n = await seedStarterFoods();
			showToast(`Ensured ${n} Kerala & gym starter foods are available.`, "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to load starter foods", "error");
		} finally {
			setSeeding(false);
		}
	};
	const addSupp = () => {
		const trimmed = newSupp.trim();
		if (!trimmed || supplements.includes(trimmed)) return;
		setSupplements((s) => [...s, trimmed]);
		setNewSupp("");
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 max-w-2xl",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-semibold tracking-tight text-ink-primary",
					children: "Profile"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-ink-secondary mt-0.5",
					children: user?.email
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					variant: "secondary",
					size: "sm",
					onClick: () => void signOut(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(LogOut, { className: "h-3.5 w-3.5" }), " Sign out"]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Card, {
				className: "p-5 sm:p-6",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: handleSave,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Display name",
								value: displayName,
								onChange: (e) => setDisplayName(e.target.value)
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Select, {
								label: "Fitness goal",
								value: goalType,
								onChange: (e) => setGoalType(e.target.value),
								children: Object.entries(GOAL_META).map(([k, v]) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: k,
									children: v.label
								}, k))
							})]
						}),
						goalType === "low_carb" && /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Low-carb net carb ceiling (g/day)",
							type: "number",
							min: "5",
							max: "100",
							value: lowCarbCap,
							onChange: (e) => setLowCarbCap(Number(e.target.value))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Training kcal",
									type: "number",
									value: kcalTarget,
									onChange: (e) => setKcalTarget(Number(e.target.value))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Rest-day kcal",
									type: "number",
									value: restKcal,
									onChange: (e) => setRestKcal(Number(e.target.value))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Protein (g)",
									type: "number",
									value: protein,
									onChange: (e) => setProtein(Number(e.target.value))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Carbs train (g)",
									type: "number",
									value: carbs,
									onChange: (e) => setCarbs(Number(e.target.value))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Carbs rest (g)",
									type: "number",
									value: restCarbs,
									onChange: (e) => setRestCarbs(Number(e.target.value))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Fat (g)",
									type: "number",
									value: fat,
									onChange: (e) => setFat(Number(e.target.value))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Fiber (g)",
									type: "number",
									value: fiber,
									onChange: (e) => setFiber(Number(e.target.value))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Water (ml)",
									type: "number",
									step: "100",
									value: waterMl,
									onChange: (e) => setWaterMl(Number(e.target.value))
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "pt-2 border-t border-border-subtle space-y-2.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-xs font-medium text-ink-secondary",
									children: "Supplement checklist"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex flex-wrap gap-2",
									children: supplements.map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => setSupplements((prev) => prev.filter((x) => x !== s)),
										className: "inline-flex items-center gap-1.5 rounded-control border border-border-subtle bg-bg px-2.5 py-1.5 text-xs text-ink-primary hover:border-accent-coral/50",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: s }), /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-3 w-3 text-ink-muted" })]
									}, s))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "flex-1",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											placeholder: "Add supplement (e.g. Fish Oil)",
											value: newSupp,
											onChange: (e) => setNewSupp(e.target.value)
										})
									}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
										type: "button",
										variant: "secondary",
										onClick: addSupp,
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-4 w-4" }), " Add"]
									})]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "pt-2 border-t border-border-subtle space-y-2.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-xs font-medium text-ink-secondary",
								children: "Allergy warnings (for Products)"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-ink-muted mt-0.5",
								children: "Flagged automatically when a scanned product lists or may contain these allergens."
							})] }), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex flex-wrap gap-2",
								children: COMMON_ALLERGENS.map((allergen) => {
									const active = allergies.includes(allergen);
									return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => setAllergies((prev) => prev.includes(allergen) ? prev.filter((x) => x !== allergen) : [...prev, allergen]),
										className: `rounded-control border px-2.5 py-1.5 text-xs capitalize transition-colors ${active ? "border-accent-coral/60 bg-accent-coral/15 text-accent-coral font-medium" : "border-border-subtle bg-bg text-ink-secondary hover:text-ink-primary"}`,
										children: allergen
									}, allergen);
								})
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							type: "submit",
							loading: saving,
							className: "w-full",
							children: "Save targets"
						})
					]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "overflow-hidden",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => setCalcOpen((v) => !v),
					className: "w-full px-5 py-3.5 flex items-center justify-between text-left",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "inline-flex items-center gap-2 text-sm font-medium text-ink-primary",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Calculator, { className: "h-4 w-4 text-accent-lime" }), "Recalculate targets from body metrics (BMR / TDEE)"]
					}), calcOpen ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "h-4 w-4 text-ink-muted" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4 text-ink-muted" })]
				}), calcOpen && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "border-t border-border-subtle px-5 py-4 space-y-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Age",
								type: "number",
								min: "13",
								max: "110",
								value: age,
								onChange: (e) => setAge(Number(e.target.value))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
								label: "Sex",
								value: sex,
								onChange: (e) => setSex(e.target.value),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "male",
									children: "Male"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "female",
									children: "Female"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Height (cm)",
								type: "number",
								min: "100",
								max: "250",
								value: heightCm,
								onChange: (e) => setHeightCm(Number(e.target.value))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Weight (kg)",
								type: "number",
								step: "0.5",
								min: "25",
								max: "350",
								value: weightKg,
								onChange: (e) => setWeightKg(Number(e.target.value))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "col-span-2",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Select, {
									label: "Activity level",
									value: activityLevel,
									onChange: (e) => setActivityLevel(Number(e.target.value)),
									children: ACTIVITY_LEVELS.map((lvl) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
										value: lvl.value,
										children: [
											lvl.label,
											" — ",
											lvl.desc
										]
									}, lvl.value))
								})
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3 pt-1",
						children: [calcPreview ? /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs text-ink-secondary font-mono tabular-nums",
							children: [
								"BMR ",
								calcPreview.bmr,
								" kcal · TDEE ",
								calcPreview.tdee,
								" kcal"
							]
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-ink-muted",
							children: "Uses Mifflin-St Jeor equation with your selected goal above."
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							type: "button",
							size: "sm",
							variant: "secondary",
							onClick: handleRecalculate,
							children: "Calculate & apply"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "overflow-hidden",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: () => setPrefsOpen((v) => !v),
					className: "w-full px-5 py-3.5 flex items-center justify-between text-left",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "inline-flex items-center gap-2 text-sm font-medium text-ink-primary",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(SlidersHorizontal, { className: "h-4 w-4 text-accent-lime" }), "Personalization & streak criteria"]
					}), prefsOpen ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "h-4 w-4 text-ink-muted" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4 text-ink-muted" })]
				}), prefsOpen && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "border-t border-border-subtle px-5 py-4 space-y-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
									label: "Diet type",
									value: dietType,
									onChange: (e) => setDietType(e.target.value),
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "any",
											children: "Any"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "vegetarian",
											children: "Vegetarian"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "eggetarian",
											children: "Eggetarian"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "non_vegetarian",
											children: "Non-vegetarian"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "vegan",
											children: "Vegan"
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
									label: "Cooking access",
									value: cookingAvail,
									onChange: (e) => setCookingAvail(e.target.value),
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "minimal",
											children: "Minimal / quick"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "moderate",
											children: "Moderate"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "full_kitchen",
											children: "Full kitchen"
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Daily budget (INR)",
									type: "number",
									min: "0",
									placeholder: "Optional",
									value: dailyBudgetInr,
									onChange: (e) => setDailyBudgetInr(e.target.value)
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Preferred foods",
									placeholder: "oats, eggs, paneer",
									value: preferredFoodsText,
									onChange: (e) => setPreferredFoodsText(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Disliked foods",
									placeholder: "bitter gourd, soy",
									value: dislikedFoodsText,
									onChange: (e) => setDislikedFoodsText(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Preferred brands",
									placeholder: "MuscleBlaze, Amul",
									value: preferredBrandsText,
									onChange: (e) => setPreferredBrandsText(e.target.value)
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "pt-2 border-t border-border-subtle space-y-2.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs font-medium text-ink-secondary",
									children: "Day-completion streak criteria"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "Min meals / day",
											type: "number",
											min: "1",
											max: "8",
											value: minMeals,
											onChange: (e) => setMinMeals(Number(e.target.value))
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "Min kcal / day",
											type: "number",
											min: "0",
											step: "50",
											value: minKcal,
											onChange: (e) => setMinKcal(Number(e.target.value))
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "Protein target % (0=off)",
											type: "number",
											min: "0",
											max: "100",
											value: reqProteinPct,
											onChange: (e) => setReqProteinPct(Number(e.target.value))
										})
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									className: "flex items-center gap-2 text-xs text-ink-secondary cursor-pointer",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										type: "checkbox",
										checked: reqWater,
										onChange: (e) => setReqWater(e.target.checked),
										className: "rounded border-border-subtle bg-bg accent-accent-lime"
									}), "Require water target (90%+) for completed day streak"]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "pt-2 border-t border-border-subtle space-y-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-medium text-ink-secondary",
								children: "Intelligence & protection"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-ink-secondary",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
										className: "flex items-center gap-2 cursor-pointer",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "checkbox",
											checked: recsEnabled,
											onChange: (e) => setRecsEnabled(e.target.checked),
											className: "accent-accent-lime"
										}), "Enable personalized insights"]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
										className: "flex items-center gap-2 cursor-pointer",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "checkbox",
											checked: useMealHistory,
											onChange: (e) => setUseMealHistory(e.target.checked),
											className: "accent-accent-lime"
										}), "Learn from meal history"]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
										className: "flex items-center gap-2 cursor-pointer",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "checkbox",
											checked: useSavedProducts,
											onChange: (e) => setUseSavedProducts(e.target.checked),
											className: "accent-accent-lime"
										}), "Suggest meals from My Products"]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
										className: "flex items-center gap-2 cursor-pointer",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "checkbox",
											checked: pauseMode,
											onChange: (e) => setPauseMode(e.target.checked),
											className: "accent-accent-lime"
										}), "Pause streaks (illness / travel)"]
									})
								]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								disabled: prefsSaving,
								onClick: () => void handleResetPrefs(),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "h-3.5 w-3.5" }), " Reset preferences"]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								type: "button",
								size: "sm",
								loading: prefsSaving,
								onClick: () => void handleSavePrefs(),
								children: "Save preferences"
							})]
						})
					]
				})]
			}),
			!pwa.isInstalled && (pwa.isInstallable || pwa.isIOS) && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-5 flex flex-wrap items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm font-medium text-ink-primary",
						children: "Install PlateRank"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-ink-secondary mt-0.5",
						children: "Add PlateRank to your home screen for quick gym logging."
					})] }),
					pwa.isInstallable ? /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => void pwa.install(),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Smartphone, { className: "h-3.5 w-3.5" }), " Install app"]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => setShowIosGuide((v) => !v),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Smartphone, { className: "h-3.5 w-3.5" }), " Install on iOS"]
					}),
					showIosGuide && pwa.isIOS && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "w-full text-xs text-ink-secondary pt-2 border-t border-border-subtle",
						children: "In Safari, tap Share and choose Add to Home Screen."
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-5 space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm font-medium text-ink-primary",
						children: "Data & starter foods"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-ink-secondary mt-0.5",
						children: "Export meal logs (CSV), download a full JSON backup, or load baseline staples."
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								variant: "secondary",
								size: "sm",
								loading: seeding,
								onClick: () => void handleSeed(),
								children: "Load starter foods"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								variant: "secondary",
								size: "sm",
								loading: exporting,
								onClick: () => void handleExport(),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-3.5 w-3.5" }), " Export CSV"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								variant: "secondary",
								size: "sm",
								loading: exportingJson,
								onClick: () => void handleExportJson(),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-3.5 w-3.5" }), " Export JSON"]
							})
						]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-medium text-accent-coral",
						children: "Danger zone"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-ink-muted mt-0.5",
						children: "Permanently deletes your profile, meal history, check-ins, products, and templates."
					})] }), !confirmDelete ? /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "ghost",
						size: "sm",
						className: "text-accent-coral hover:bg-accent-coral/10",
						onClick: () => setConfirmDelete(true),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-3.5 w-3.5" }), " Delete account"]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							variant: "ghost",
							size: "sm",
							disabled: deletingAccount,
							onClick: () => setConfirmDelete(false),
							children: "Cancel"
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							size: "sm",
							loading: deletingAccount,
							className: "bg-accent-coral text-bg hover:bg-accent-coral/90",
							onClick: () => void handleDeleteAccount(),
							children: "Confirm delete"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-[11px] text-ink-muted leading-relaxed",
				children: "Starter Indian & Kerala food entries are estimated baseline values for convenience. Online barcode and packaged food lookups use Open Food Facts and optional USDA FoodData Central. Nutrition targets and Plate Scores are informational estimates, not medical advice."
			})
		]
	});
}
export { ProfilePage as default };
