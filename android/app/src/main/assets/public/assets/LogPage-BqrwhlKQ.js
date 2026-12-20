import { D as deleteRecipe, On as require_react, Q as saveMealLog, R as fetchMyProducts, S as createCustomFood, Sn as useNavigate, V as fetchSavedRecipes, a as EmptyState, b as cachedFoodToEditableItem, bn as Link, d as Skeleton, et as saveRecipe, g as require_jsx_runtime, h as useAuth, jn as __toESM, l as SegmentedControl, m as useToast, n as Button, ot as seedStarterFoods, pt as safeRandomId, r as Card, rt as searchFoods, s as Input, u as Select, w as deleteCustomFood, wn as useSearchParams, y as buildGoalContext } from "./index-TRKnzsve.js";
import { n as Globe, t as Star } from "./star-6AyZYfpS.js";
import { t as Plus } from "./plus-CEsjX3sh.js";
import { n as ScanBarcode, t as Search } from "./search-BqcmiArf.js";
import { t as Sparkles } from "./sparkles-CzoHADsc.js";
import { t as Trash2 } from "./trash-2-DhSrsigA.js";
import { t as Utensils } from "./utensils-neruyJ73.js";
import { f as todayIsoDate } from "./nutrition-CnF_C6x5.js";
import { l as userProductToTemplateIngredient } from "./personalization-CLY7Q_Rs.js";
import { t as useDebounce } from "./useDebounce-B0bweDeA.js";
import { t as MealConfirmSheet } from "./MealConfirmSheet-BcGHQwzd.js";
import { t as MealBuilderSheet } from "./MealBuilderSheet-fgNvxgf7.js";
// src/pages/LogPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var MEAL_SLOTS = [
	{
		value: "breakfast",
		label: "Breakfast"
	},
	{
		value: "lunch",
		label: "Lunch"
	},
	{
		value: "dinner",
		label: "Dinner"
	},
	{
		value: "snack",
		label: "Snack"
	},
	{
		value: "pre_workout",
		label: "Pre-workout"
	},
	{
		value: "post_workout",
		label: "Post-workout"
	}
];
function LogPage() {
	const { profile } = useAuth();
	const { showToast } = useToast();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const initialDateParam = searchParams.get("date");
	const [tab, setTab] = import_react.useState("search");
	const [logDate, setLogDate] = import_react.useState(initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam) ? initialDateParam : todayIsoDate());
	const [myProducts, setMyProducts] = import_react.useState([]);
	const [builderOpen, setBuilderOpen] = import_react.useState(false);
	const [builderInitialIngredients, setBuilderInitialIngredients] = import_react.useState([]);
	const [builderTitle, setBuilderTitle] = import_react.useState("My Oatmeal");
	const [query, setQuery] = import_react.useState("");
	const debouncedQuery = useDebounce(query, 280);
	const [foods, setFoods] = import_react.useState([]);
	const [loadingFoods, setLoadingFoods] = import_react.useState(true);
	const [searchingOnline, setSearchingOnline] = import_react.useState(false);
	const [warnings, setWarnings] = import_react.useState([]);
	const [draftItems, setDraftItems] = import_react.useState([]);
	const [draftTitle, setDraftTitle] = import_react.useState("Logged Meal");
	const [draftType, setDraftType] = import_react.useState("lunch");
	const [sheetOpen, setSheetOpen] = import_react.useState(false);
	const [saving, setSaving] = import_react.useState(false);
	const [recipes, setRecipes] = import_react.useState([]);
	const [loadingRecipes, setLoadingRecipes] = import_react.useState(false);
	const [customName, setCustomName] = import_react.useState("");
	const [customLocal, setCustomLocal] = import_react.useState("");
	const [customServingG, setCustomServingG] = import_react.useState(100);
	const [customUnit, setCustomUnit] = import_react.useState("katori");
	const [customKcal, setCustomKcal] = import_react.useState(150);
	const [customP, setCustomP] = import_react.useState(8);
	const [customC, setCustomC] = import_react.useState(18);
	const [customFib, setCustomFib] = import_react.useState(2);
	const [customF, setCustomF] = import_react.useState(5);
	const [creatingCustom, setCreatingCustom] = import_react.useState(false);
	const [recipeName, setRecipeName] = import_react.useState("");
	const [recipeServings, setRecipeServings] = import_react.useState(2);
	const [recipeDraft, setRecipeDraft] = import_react.useState([]);
	const goalContext = import_react.useMemo(() => {
		if (!profile) return {
			goalType: "recomp",
			kcalTarget: 2200,
			proteinGTarget: 150,
			carbsGTarget: 220,
			fatGTarget: 70,
			fiberGTarget: 30,
			lowCarbCeilingG: null,
			isTrainingDay: true
		};
		return buildGoalContext(profile, true);
	}, [profile]);
	const foodSearchSeqRef = import_react.useRef(0);
	const runLocalSearch = import_react.useCallback(async (q) => {
		const seq = ++foodSearchSeqRef.current;
		setLoadingFoods(true);
		setWarnings([]);
		try {
			const res = await searchFoods(q, false);
			if (seq !== foodSearchSeqRef.current) return;
			setFoods(res.foods ?? []);
		} catch (err) {
			if (seq !== foodSearchSeqRef.current) return;
			showToast(err instanceof Error ? err.message : "Search failed", "error");
		} finally {
			if (seq === foodSearchSeqRef.current) setLoadingFoods(false);
		}
	}, [showToast]);
	import_react.useEffect(() => {
		runLocalSearch(debouncedQuery);
	}, [debouncedQuery, runLocalSearch]);
	import_react.useEffect(() => {
		fetchMyProducts().then(setMyProducts).catch(() => {});
	}, []);
	const handleOnlineSearch = async () => {
		if (query.trim().length < 2) {
			showToast("Enter at least 2 characters to search online.", "info");
			return;
		}
		const seq = ++foodSearchSeqRef.current;
		setSearchingOnline(true);
		setWarnings([]);
		try {
			const res = await searchFoods(query.trim(), true);
			if (seq !== foodSearchSeqRef.current) return;
			setFoods(res.foods ?? []);
			const nextWarnings = res.warnings ?? [];
			setWarnings(nextWarnings);
			const found = res.onlineFound ?? 0;
			if (found > 0) showToast(`Added ${found} online food${found === 1 ? "" : "s"}.`, "success");
			else if (nextWarnings.length === 0) showToast("No new online foods found for this search.", "info");
		} catch (err) {
			if (seq !== foodSearchSeqRef.current) return;
			showToast(err instanceof Error ? err.message : "Online lookup failed", "error");
		} finally {
			if (seq === foodSearchSeqRef.current) setSearchingOnline(false);
		}
	};
	const handleSeedStarters = async () => {
		try {
			const count = await seedStarterFoods();
			showToast(`Loaded ${count} Kerala & gym starter foods`, "success");
			await runLocalSearch("");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to load starter foods", "error");
		}
	};
	const loadRecipes = import_react.useCallback(async () => {
		setLoadingRecipes(true);
		try {
			const list = await fetchSavedRecipes();
			setRecipes(list);
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Could not load recipes", "error");
		} finally {
			setLoadingRecipes(false);
		}
	}, [showToast]);
	import_react.useEffect(() => {
		if (tab === "recipes") loadRecipes();
	}, [tab, loadRecipes]);
	const openWithFood = (food) => {
		const item = cachedFoodToEditableItem(food);
		setDraftItems((prev) => {
			const next = [...prev, item];
			if (next.length === 1) setDraftTitle(food.name.slice(0, 60));
			return next;
		});
		setSheetOpen(true);
	};
	const addFoodToRecipeDraft = (food) => {
		const m = food.per100gMacrosJson ?? {};
		const micro = food.per100gMicrosJson ?? {};
		setRecipeDraft((prev) => [...prev, {
			foodId: food.id,
			name: food.name,
			grams: food.servingSizeG || 100,
			per100g: {
				kcal: Number(m.kcal ?? 0),
				proteinG: Number(m.protein_g ?? 0),
				carbsG: Number(m.carbs_g ?? 0),
				fiberG: Number(m.fiber_g ?? 0),
				sugarG: Number(m.sugar_g ?? 0),
				fatG: Number(m.fat_g ?? 0),
				satFatG: Number(m.sat_fat_g ?? 0),
				sodiumMg: Number(m.sodium_mg ?? 0),
				potassiumMg: Number(micro.potassium_mg ?? 0),
				calciumMg: Number(micro.calcium_mg ?? 0),
				ironMg: Number(micro.iron_mg ?? 0),
				vitaminCMg: Number(micro.vitamin_c_mg ?? 0),
				isWholeFood: m.is_whole_food !== false
			}
		}]);
		showToast(`Added ${food.name} to recipe draft`, "info");
	};
	const handleCreateCustomFood = async (e) => {
		e.preventDefault();
		if (!customName.trim()) return;
		setCreatingCustom(true);
		try {
			const food = await createCustomFood({
				name: customName.trim(),
				localName: customLocal.trim() || void 0,
				servingSizeG: customServingG,
				householdUnit: customUnit,
				kcal: customKcal,
				proteinG: customP,
				carbsG: customC,
				fiberG: customFib,
				sugarG: 0,
				fatG: customF,
				satFatG: 0,
				sodiumMg: 0
			});
			showToast(`Saved custom food: ${food.name}`, "success");
			setCustomName("");
			setCustomLocal("");
			await runLocalSearch("");
			openWithFood(food);
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to create food", "error");
		} finally {
			setCreatingCustom(false);
		}
	};
	const handleSaveRecipe = async () => {
		if (!recipeName.trim() || recipeDraft.length === 0) return;
		try {
			await saveRecipe({
				name: recipeName.trim(),
				servings: Math.max(.5, recipeServings),
				isFavorite: false,
				itemsJson: recipeDraft
			});
			showToast("Recipe saved", "success");
			setRecipeName("");
			setRecipeDraft([]);
			await loadRecipes();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save recipe", "error");
		}
	};
	const handleToggleFavoriteRecipe = async (r) => {
		try {
			await saveRecipe({
				id: r.id,
				name: r.name,
				servings: r.servings,
				isFavorite: !r.isFavorite,
				itemsJson: r.itemsJson
			});
			await loadRecipes();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update favorite", "error");
		}
	};
	const handleDeleteCustomFood = async (food) => {
		if (typeof food.id !== "number") return;
		try {
			await deleteCustomFood(food.id);
			setFoods((prev) => prev.filter((item) => item.id !== food.id));
			showToast(`Deleted custom food: ${food.name}`, "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to delete custom food", "error");
		}
	};
	const logRecipe = (r) => {
		const scale = 1 / Math.max(.5, r.servings);
		const items = (r.itemsJson ?? []).map((ing, idx) => {
			const g = Math.round(ing.grams * scale * 10) / 10;
			const factor = g / 100;
			const p = ing.per100g;
			return {
				id: safeRandomId(`rec-${idx}`),
				name: ing.name,
				householdUnit: "g",
				householdQty: g,
				estimatedGrams: g,
				kcal: Math.round(p.kcal * factor),
				proteinG: Math.round(p.proteinG * factor * 10) / 10,
				carbsG: Math.round(p.carbsG * factor * 10) / 10,
				fiberG: Math.round(p.fiberG * factor * 10) / 10,
				sugarG: Math.round(p.sugarG * factor * 10) / 10,
				fatG: Math.round(p.fatG * factor * 10) / 10,
				satFatG: Math.round(p.satFatG * factor * 10) / 10,
				sodiumMg: Math.round(p.sodiumMg * factor),
				potassiumMg: Math.round(p.potassiumMg * factor),
				calciumMg: Math.round(p.calciumMg * factor),
				ironMg: Math.round(p.ironMg * factor * 10) / 10,
				vitaminCMg: Math.round(p.vitaminCMg * factor * 10) / 10,
				isWholeFood: p.isWholeFood,
				confidence: "high",
				source: "manual"
			};
		});
		setDraftTitle(`${r.name} (1 serving)`);
		setDraftItems(items);
		setSheetOpen(true);
	};
	const handleConfirmMeal = async (payload) => {
		setSaving(true);
		try {
			await saveMealLog({
				mealTitle: payload.mealTitle,
				mealType: payload.mealType,
				mealDate: logDate,
				items: payload.items,
				isRestaurantCooked: payload.isRestaurantCooked,
				oilGheeTbsp: payload.oilGheeTbsp,
				notes: payload.notes || null
			});
			setSheetOpen(false);
			setDraftItems([]);
			showToast(`Meal logged for ${logDate}.`, "success");
			navigate("/");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to log meal", "error");
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-semibold tracking-tight text-ink-primary",
					children: "Log food"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-ink-secondary mt-0.5",
					children: "Search regional staples, scan barcodes, or log saved recipes."
				})] }), draftItems.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					onClick: () => setSheetOpen(true),
					children: [
						"Review plate (",
						draftItems.length,
						")"
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(SegmentedControl, {
					className: "w-full sm:w-auto",
					value: tab,
					onChange: setTab,
					options: [{
						value: "search",
						label: "Search"
					}, {
						value: "recipes",
						label: "Recipes & custom"
					}]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							"aria-label": "Log date",
							type: "date",
							value: logDate,
							onChange: (e) => setLogDate(e.target.value || todayIsoDate()),
							className: "w-40"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
							"aria-label": "Target meal slot",
							value: draftType,
							onChange: (e) => setDraftType(e.target.value),
							children: MEAL_SLOTS.map((slot) => /* @__PURE__ */ import_jsx_runtime.jsxs("option", {
								value: slot.value,
								children: ["Slot: ", slot.label]
							}, slot.value))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: `/scan?mode=barcode&date=${encodeURIComponent(logDate)}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								variant: "secondary",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ScanBarcode, { className: "h-3.5 w-3.5" }), " Barcode"]
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "secondary",
							onClick: () => {
								setBuilderTitle("My Oatmeal");
								setBuilderInitialIngredients([]);
								setBuilderOpen(true);
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "h-3.5 w-3.5 text-accent-lime" }), " Build My Meal"]
						})
					]
				})]
			}),
			myProducts.length > 0 && tab === "search" && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-3.5 space-y-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-[11px] font-semibold uppercase tracking-wide text-ink-muted",
					children: "My Products (quick add)"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex flex-wrap gap-1.5",
					children: myProducts.slice(0, 8).map((up) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => {
							setBuilderTitle(up.customName);
							setBuilderInitialIngredients([userProductToTemplateIngredient(up)]);
							setBuilderOpen(true);
						},
						className: "inline-flex items-center gap-1 rounded-control border border-border-subtle bg-bg px-2.5 py-1.5 text-xs text-ink-primary hover:border-accent-lime/60 transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3 w-3 text-accent-lime" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: up.brand ? `${up.brand} ${up.customName}` : up.customName })]
					}, up.id))
				})]
			}),
			tab === "search" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col sm:flex-row gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex-1",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								placeholder: "Search dosa, matta rice, paneer, whey, oats...",
								value: query,
								onChange: (e) => setQuery(e.target.value),
								"aria-label": "Search foods"
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							variant: "secondary",
							loading: searchingOnline,
							onClick: () => void handleOnlineSearch(),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Globe, { className: "h-4 w-4" }), " Search online"]
						})]
					}),
					warnings.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-accent-amber",
						children: warnings.join(" ")
					}),
					loadingFoods ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-14 w-full" }),
							/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-14 w-full" }),
							/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-14 w-full" })
						]
					}) : foods.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Card, { children: /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
						icon: Search,
						title: "No matching foods found",
						description: "Load the 20 baseline Indian/Kerala starter foods, search online via Open Food Facts, or create a custom food.",
						action: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap justify-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								size: "sm",
								onClick: () => void handleSeedStarters(),
								children: "Load starter foods"
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								size: "sm",
								variant: "secondary",
								onClick: () => setTab("recipes"),
								children: "Create custom"
							})]
						})
					}) }) : /* @__PURE__ */ import_jsx_runtime.jsx(Card, {
						className: "divide-y divide-border-subtle",
						children: foods.map((f) => {
							const m = f.per100gMacrosJson ?? {};
							return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "px-4 py-3 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => openWithFood(f),
									className: "flex-1 min-w-0 text-left hover:opacity-90 transition-opacity",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm font-medium text-ink-primary truncate",
										children: f.name
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-xs text-ink-secondary font-mono tabular-nums mt-0.5 truncate",
										children: [
											Math.round(Number(m.kcal ?? 0)),
											" kcal · P",
											Number(m.protein_g ?? 0),
											" C",
											Number(m.carbs_g ?? 0),
											" F",
											Number(m.fat_g ?? 0),
											" /100g",
											f.localName ? ` · ${f.localName}` : "",
											f.isEstimatedBaseline ? " · est. baseline" : ` · ${f.source}`
										]
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-1.5 shrink-0",
									children: [
										f.source === "custom" && typeof f.id === "number" && f.createdByUserId === profile?.id && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => void handleDeleteCustomFood(f),
											className: "text-ink-muted hover:text-accent-coral p-1.5",
											"aria-label": `Delete custom food ${f.name}`,
											children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-3.5 w-3.5" })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => addFoodToRecipeDraft(f),
											"aria-label": "Add to recipe",
											children: "+ Recipe"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											variant: "secondary",
											onClick: () => openWithFood(f),
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " Add"]
										})
									]
								})]
							}, String(f.id));
						})
					})
				]
			}),
			tab === "recipes" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Saved recipes"
						}),
						loadingRecipes ? /* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-28 w-full" }) : recipes.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Card, { children: /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
							icon: Utensils,
							title: "No saved recipes",
							description: "Add ingredients from the Search tab using '+ Recipe' to build a reusable dish."
						}) }) : /* @__PURE__ */ import_jsx_runtime.jsx(Card, {
							className: "divide-y divide-border-subtle",
							children: recipes.map((r) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "px-4 py-3 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm font-medium text-ink-primary truncate",
										children: r.name
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-xs text-ink-muted font-mono tabular-nums",
										children: [
											r.servings,
											" servings · ",
											r.itemsJson.length,
											" items"
										]
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => void handleToggleFavoriteRecipe(r),
											className: `p-1.5 transition-colors ${r.isFavorite ? "text-accent-amber" : "text-ink-muted hover:text-ink-primary"}`,
											"aria-label": r.isFavorite ? `Unfavorite ${r.name}` : `Favorite ${r.name}`,
											children: /* @__PURE__ */ import_jsx_runtime.jsx(Star, {
												className: "h-4 w-4",
												fill: r.isFavorite ? "currentColor" : "none"
											})
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
											size: "sm",
											variant: "secondary",
											onClick: () => logRecipe(r),
											children: "Log 1 srv"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: async () => {
												await deleteRecipe(r.id);
												await loadRecipes();
											},
											className: "text-ink-muted hover:text-accent-coral p-1.5",
											"aria-label": `Delete ${r.name}`,
											children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" })
										})
									]
								})]
							}, r.id))
						}),
						recipeDraft.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "p-4 space-y-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs font-semibold text-ink-secondary",
									children: [
										"Recipe draft (",
										recipeDraft.length,
										" items)"
									]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-3 gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "col-span-2",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "Recipe name",
											placeholder: "e.g. Post-workout oats",
											value: recipeName,
											onChange: (e) => setRecipeName(e.target.value)
										})
									}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										label: "Servings",
										type: "number",
										min: "0.5",
										step: "0.5",
										value: recipeServings,
										onChange: (e) => setRecipeServings(Number(e.target.value))
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("ul", {
									className: "text-xs text-ink-secondary space-y-1 divide-y divide-border-subtle",
									children: recipeDraft.map((ing, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("li", {
										className: "py-1.5 flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "truncate",
											children: ing.name
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
											className: "font-mono tabular-nums text-ink-muted shrink-0",
											children: [ing.grams, "g"]
										})]
									}, i))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "sm",
										variant: "secondary",
										onClick: () => setRecipeDraft([]),
										children: "Clear"
									}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "sm",
										className: "flex-1",
										onClick: () => void handleSaveRecipe(),
										disabled: !recipeName.trim(),
										children: "Save recipe"
									})]
								})
							]
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
					className: "p-5 space-y-4",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-sm font-semibold text-ink-primary",
						children: "Create custom food (per 100g)"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
						onSubmit: handleCreateCustomFood,
						className: "space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Food name",
									required: true,
									placeholder: "e.g. Home Beef Roast",
									value: customName,
									onChange: (e) => setCustomName(e.target.value)
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Local name (optional)",
									placeholder: "e.g. Beef Ularthiyathu",
									value: customLocal,
									onChange: (e) => setCustomLocal(e.target.value)
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Default serving (g)",
									type: "number",
									min: "1",
									value: customServingG,
									onChange: (e) => setCustomServingG(Number(e.target.value))
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Select, {
									label: "Household unit",
									value: customUnit,
									onChange: (e) => setCustomUnit(e.target.value),
									children: [
										"katori",
										"cup",
										"piece",
										"bowl",
										"tbsp",
										"tsp",
										"scoop",
										"g",
										"ml"
									].map((u) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: u,
										children: u
									}, u))
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										label: "kcal / 100g",
										type: "number",
										min: "0",
										value: customKcal,
										onChange: (e) => setCustomKcal(Number(e.target.value))
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										label: "Protein (g)",
										type: "number",
										min: "0",
										step: "0.1",
										value: customP,
										onChange: (e) => setCustomP(Number(e.target.value))
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										label: "Carbs (g)",
										type: "number",
										min: "0",
										step: "0.1",
										value: customC,
										onChange: (e) => setCustomC(Number(e.target.value))
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										label: "Fiber (g)",
										type: "number",
										min: "0",
										step: "0.1",
										value: customFib,
										onChange: (e) => setCustomFib(Number(e.target.value))
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										label: "Fat (g)",
										type: "number",
										min: "0",
										step: "0.1",
										value: customF,
										onChange: (e) => setCustomF(Number(e.target.value))
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								type: "submit",
								loading: creatingCustom,
								className: "w-full",
								children: "Save & add to plate"
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(MealConfirmSheet, {
				open: sheetOpen,
				onClose: () => setSheetOpen(false),
				initialTitle: draftTitle,
				initialMealType: draftType,
				initialItems: draftItems,
				goalContext,
				saving,
				onConfirm: handleConfirmMeal
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(MealBuilderSheet, {
				open: builderOpen,
				onClose: () => setBuilderOpen(false),
				userProducts: myProducts,
				initialMealType: draftType,
				initialDate: logDate,
				initialTitle: builderTitle,
				initialIngredients: builderInitialIngredients,
				onLogged: () => navigate("/")
			})
		]
	});
}
export { LogPage as default };
