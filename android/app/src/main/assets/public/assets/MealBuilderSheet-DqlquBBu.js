import { $ as saveMealTemplate, Et as createLucideIcon, It as __toESM, J as markMealTemplateUsed, Nt as require_react, Q as saveMealLog, g as require_jsx_runtime, m as useToast, n as Button, s as Input, t as BottomSheet, u as Select } from "./index-Dbbo2TAd.js";
import { t as Plus } from "./plus-xa8DGz2N.js";
import { t as Trash2 } from "./trash-2-D6kigjx8.js";
import { f as todayIsoDate } from "./nutrition-CnF_C6x5.js";
import { c as templateIngredientsToEditableItems, i as matchSavedProducts, l as userProductToTemplateIngredient, r as detectPrepProfile, s as sumTemplateIngredients } from "./personalization-CLY7Q_Rs.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var BookmarkPlus = createLucideIcon("bookmark-plus", [
	["path", {
		d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z",
		key: "1fy3hk"
	}],
	["line", {
		x1: "12",
		x2: "12",
		y1: "7",
		y2: "13",
		key: "1cppfj"
	}],
	["line", {
		x1: "15",
		x2: "9",
		y1: "10",
		y2: "10",
		key: "1gty7f"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Check = createLucideIcon("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]);
// src/components/MealBuilderSheet.tsx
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
function MealBuilderSheet({ open, onClose, userProducts, initialMealType = "breakfast", initialDate, initialTitle = "", initialIngredients = [], initialTemplateId = null, onLogged, onTemplateSaved }) {
	const { showToast } = useToast();
	const [title, setTitle] = import_react.useState(initialTitle || "My Custom Meal");
	const [mealType, setMealType] = import_react.useState(initialMealType);
	const [mealDate, setMealDate] = import_react.useState(initialDate ?? todayIsoDate());
	const [ingredients, setIngredients] = import_react.useState(initialIngredients);
	const [selectedLiquidId, setSelectedLiquidId] = import_react.useState("");
	const [selectedSavedLiquidId, setSelectedSavedLiquidId] = import_react.useState("");
	const [liquidQty, setLiquidQty] = import_react.useState("200");
	const [saving, setSaving] = import_react.useState(false);
	const [savingTemplate, setSavingTemplate] = import_react.useState(false);
	const [customName, setCustomName] = import_react.useState("");
	const [customQty, setCustomQty] = import_react.useState("100");
	const [customKcal100, setCustomKcal100] = import_react.useState("100");
	const [customP100, setCustomP100] = import_react.useState("5");
	const [customC100, setCustomC100] = import_react.useState("15");
	const [customF100, setCustomF100] = import_react.useState("2");
	import_react.useEffect(() => {
		if (!open) return;
		setTitle(initialTitle || "My Oatmeal");
		setMealType(initialMealType);
		setMealDate(initialDate ?? todayIsoDate());
		setIngredients(initialIngredients);
		setSelectedLiquidId("");
		setSelectedSavedLiquidId("");
		setLiquidQty("200");
	}, [
		open,
		initialTitle,
		initialMealType,
		initialDate,
		initialIngredients
	]);
	const activeProducts = import_react.useMemo(() => userProducts.filter((p) => p.isActive), [userProducts]);
	const prepProfile = import_react.useMemo(() => {
		const names = [title, ...ingredients.map((i) => i.name)].join(" ");
		return detectPrepProfile(names);
	}, [title, ingredients]);
	const totals = import_react.useMemo(() => sumTemplateIngredients(ingredients), [ingredients]);
	const addSavedProduct = (up) => {
		setIngredients((prev) => [...prev, userProductToTemplateIngredient(up)]);
	};
	const updateIngredientQty = (id, qty) => {
		const safe = Math.max(0, Number.isFinite(qty) ? qty : 0);
		setIngredients((prev) => prev.map((ing) => ing.id === id ? {
			...ing,
			quantity: safe,
			estimatedGrams: safe
		} : ing));
	};
	const removeIngredient = (id) => {
		setIngredients((prev) => prev.filter((ing) => ing.id !== id));
	};
	const applyLiquid = (liquidId) => {
		setSelectedLiquidId(liquidId);
		if (!prepProfile) return;
		const opt = prepProfile.liquids.find((l) => l.id === liquidId);
		if (!opt) return;
		const withoutPrevLiquid = ingredients.filter((i) => i.preparationRole !== "liquid");
		if (opt.zeroCalorie || !opt.defaultQty || opt.defaultQty <= 0) {
			setIngredients(withoutPrevLiquid);
			if (opt.zeroCalorie && opt.id === "water") showToast("Prepared with water (0 kcal added).", "info");
			return;
		}
		const qty = Number(liquidQty) > 0 ? Number(liquidQty) : opt.defaultQty;
		setLiquidQty(String(qty));
		const matchedSaved = matchSavedProducts(activeProducts, opt.matchCategory, opt.matchKeywords);
		const chosenSaved = selectedSavedLiquidId ? matchedSaved.find((p) => String(p.id) === selectedSavedLiquidId) : matchedSaved[0];
		if (chosenSaved) {
			setSelectedSavedLiquidId(String(chosenSaved.id));
			setIngredients([...withoutPrevLiquid, userProductToTemplateIngredient(chosenSaved, qty, "liquid")]);
		} else if (opt.fallbackPer100g) setIngredients([...withoutPrevLiquid, {
			id: `liq-${opt.id}-${Date.now()}`,
			refType: "custom",
			name: opt.label,
			quantity: qty,
			unit: opt.defaultUnit ?? "ml",
			estimatedGrams: qty,
			preparationRole: "liquid",
			per100g: opt.fallbackPer100g
		}]);
	};
	const addTopping = (toppingId) => {
		if (!prepProfile) return;
		const t = prepProfile.toppings.find((x) => x.id === toppingId);
		if (!t) return;
		const matched = matchSavedProducts(activeProducts, t.matchCategory, t.matchKeywords);
		if (matched.length > 0) {
			setIngredients((prev) => [...prev, userProductToTemplateIngredient(matched[0], t.defaultQty, "topping")]);
			showToast(`Added your saved ${matched[0].customName}.`, "info");
		} else setIngredients((prev) => [...prev, {
			id: `top-${t.id}-${Date.now()}`,
			refType: "custom",
			name: `${t.label} (est.)`,
			quantity: t.defaultQty,
			unit: t.unit,
			estimatedGrams: t.defaultQty,
			preparationRole: "topping",
			per100g: t.fallbackPer100g
		}]);
	};
	const addCustomIngredient = () => {
		if (!customName.trim()) return;
		const qty = Math.max(1, Number(customQty) || 100);
		setIngredients((prev) => [...prev, {
			id: `custom-${Date.now()}`,
			refType: "custom",
			name: customName.trim(),
			quantity: qty,
			unit: "g",
			estimatedGrams: qty,
			per100g: {
				kcal: Math.max(0, Number(customKcal100) || 0),
				proteinG: Math.max(0, Number(customP100) || 0),
				carbsG: Math.max(0, Number(customC100) || 0),
				fiberG: 0,
				sugarG: 0,
				fatG: Math.max(0, Number(customF100) || 0),
				satFatG: 0,
				sodiumMg: 0,
				potassiumMg: 0,
				calciumMg: 0,
				ironMg: 0,
				vitaminCMg: 0,
				isWholeFood: true
			}
		}]);
		setCustomName("");
	};
	const handleSaveAsTemplate = async () => {
		if (!title.trim() || ingredients.length === 0) return;
		setSavingTemplate(true);
		try {
			const saved = await saveMealTemplate({
				name: title.trim(),
				mealType,
				ingredientsJson: ingredients,
				isFavorite: false
			});
			onTemplateSaved?.(saved);
			showToast(`Saved template "${saved.name}".`, "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save template.", "error");
		} finally {
			setSavingTemplate(false);
		}
	};
	const handleLogMeal = async () => {
		if (!title.trim() || ingredients.length === 0) return;
		setSaving(true);
		try {
			const prepLabel = selectedLiquidId ? `prepared with ${selectedLiquidId.replace("_", " ")}` : null;
			const items = templateIngredientsToEditableItems(ingredients, prepLabel);
			await saveMealLog({
				mealTitle: title.trim(),
				mealType,
				mealDate,
				items,
				isRestaurantCooked: false,
				oilGheeTbsp: 0,
				notes: prepLabel ? `Built via Meal Builder (${prepLabel})` : "Built via Meal Builder"
			});
			if (initialTemplateId) await markMealTemplateUsed(initialTemplateId);
			showToast(`Logged ${title.trim()} to ${mealDate}.`, "success");
			onLogged?.();
			onClose();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to log meal.", "error");
		} finally {
			setSaving(false);
		}
	};
	const activeLiquidOpt = prepProfile?.liquids.find((l) => l.id === selectedLiquidId);
	const liquidMatches = activeLiquidOpt ? matchSavedProducts(activeProducts, activeLiquidOpt.matchCategory, activeLiquidOpt.matchKeywords) : [];
	return /* @__PURE__ */ import_jsx_runtime.jsx(BottomSheet, {
		open,
		onClose,
		title: "Build My Meal",
		footer: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "font-mono tabular-nums text-xs",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
					className: "text-accent-lime font-semibold",
					children: [totals.kcal, " kcal"]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
					className: "text-ink-secondary ml-2",
					children: [
						"P",
						totals.proteinG,
						"g · C",
						totals.carbsG,
						"g · F",
						totals.fatG,
						"g"
					]
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					variant: "secondary",
					loading: savingTemplate,
					disabled: ingredients.length === 0 || !title.trim(),
					onClick: () => void handleSaveAsTemplate(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(BookmarkPlus, { className: "h-3.5 w-3.5" }), " Save template"]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					loading: saving,
					disabled: ingredients.length === 0 || !title.trim(),
					onClick: () => void handleLogMeal(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-3.5 w-3.5" }), " Confirm & log"]
				})]
			})]
		}),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Meal name",
							value: title,
							onChange: (e) => setTitle(e.target.value),
							placeholder: "e.g. My Oatmeal"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
							label: "Meal slot",
							value: mealType,
							onChange: (e) => setMealType(e.target.value),
							children: MEAL_SLOTS.map((s) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: s.value,
								children: s.label
							}, s.value))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Log date",
							type: "date",
							value: mealDate,
							onChange: (e) => setMealDate(e.target.value)
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-semibold text-ink-secondary",
						children: "My Products (tap to add your saved brands)"
					}), activeProducts.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-ink-muted",
						children: "No saved products yet. Add your whey, oats, milk, or peanut butter under Products → My Products."
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex flex-wrap gap-1.5",
						children: activeProducts.map((up) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => addSavedProduct(up),
							className: "inline-flex items-center gap-1 rounded-control border border-border-subtle bg-bg px-2.5 py-1.5 text-xs text-ink-primary hover:border-accent-lime/60 transition-colors",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3 w-3 text-accent-lime" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: up.brand ? `${up.brand} ${up.customName}` : up.customName })]
						}, up.id))
					})]
				}),
				prepProfile && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-control border border-border-subtle bg-bg p-3.5 space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-semibold text-accent-lime",
							children: prepProfile.question
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex flex-wrap gap-1.5 mt-2",
							children: prepProfile.liquids.map((liq) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => applyLiquid(liq.id),
								className: `rounded-control border px-2.5 py-1.5 text-xs transition-colors ${selectedLiquidId === liq.id ? "border-accent-lime bg-accent-lime/15 text-accent-lime font-medium" : "border-border-subtle bg-bg-surface text-ink-secondary hover:text-ink-primary"}`,
								children: liq.label
							}, liq.id))
						})] }),
						activeLiquidOpt && !activeLiquidOpt.zeroCalorie && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1",
							children: [liquidMatches.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(Select, {
								label: "Saved brand",
								value: selectedSavedLiquidId,
								onChange: (e) => {
									setSelectedSavedLiquidId(e.target.value);
									const chosen = liquidMatches.find((m) => String(m.id) === e.target.value);
									if (chosen) {
										const qty = Number(liquidQty) || activeLiquidOpt.defaultQty || 200;
										setIngredients((prev) => [...prev.filter((i) => i.preparationRole !== "liquid"), userProductToTemplateIngredient(chosen, qty, "liquid")]);
									}
								},
								children: liquidMatches.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: String(m.id),
									children: m.brand ? `${m.brand} ${m.customName}` : m.customName
								}, m.id))
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: `Quantity (${activeLiquidOpt.defaultUnit ?? "ml"})`,
								type: "number",
								min: "0",
								step: "10",
								value: liquidQty,
								onChange: (e) => {
									setLiquidQty(e.target.value);
									const q = Number(e.target.value);
									if (Number.isFinite(q) && q >= 0) setIngredients((prev) => prev.map((i) => i.preparationRole === "liquid" ? {
										...i,
										quantity: q,
										estimatedGrams: q
									} : i));
								}
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] font-medium text-ink-secondary mb-1.5",
							children: "Optional add-ins (skip any you didn't use):"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex flex-wrap gap-1.5",
							children: prepProfile.toppings.map((t) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => addTopping(t.id),
								className: "inline-flex items-center gap-1 rounded-control border border-border-subtle bg-bg-surface px-2.5 py-1 text-[11px] text-ink-secondary hover:text-ink-primary hover:border-border-strong",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3 w-3" }),
									" ",
									t.label
								]
							}, t.id))
						})] })
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs font-semibold text-ink-secondary",
						children: [
							"Ingredients (",
							ingredients.length,
							")"
						]
					}), ingredients.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-ink-muted py-3 border border-dashed border-border-subtle rounded-control text-center",
						children: "Tap a saved product or add a custom ingredient below."
					}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "divide-y divide-border-subtle rounded-control border border-border-subtle bg-bg",
						children: ingredients.map((ing) => {
							const k = Math.round(ing.per100g.kcal * ing.estimatedGrams / 100);
							const p = Math.round(ing.per100g.proteinG * ing.estimatedGrams / 100 * 10) / 10;
							return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "p-2.5 flex items-center gap-2.5",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex-1 min-w-0",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-xs font-medium text-ink-primary truncate",
											children: ing.name
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
											className: "text-[11px] font-mono tabular-nums text-ink-muted",
											children: [
												k,
												" kcal · ",
												p,
												"g P ",
												ing.preparationRole ? `· ${ing.preparationRole}` : ""
											]
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "w-20 shrink-0",
										children: /* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "number",
											min: "0",
											step: "1",
											"aria-label": `Quantity for ${ing.name}`,
											value: ing.quantity,
											onChange: (e) => updateIngredientQty(ing.id, Number(e.target.value)),
											className: "w-full min-h-[34px] rounded-control border border-border-subtle bg-bg-elevated px-2 text-xs font-mono text-right text-ink-primary"
										})
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-[11px] text-ink-muted w-6 shrink-0",
										children: ing.unit
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => removeIngredient(ing.id),
										"aria-label": `Remove ${ing.name}`,
										className: "p-1 text-ink-muted hover:text-accent-coral",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-3.5 w-3.5" })
									})
								]
							}, ing.id);
						})
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-2 border-t border-border-subtle space-y-2",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-medium text-ink-secondary",
							children: "Add custom ingredient (per 100g)"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 sm:grid-cols-6 gap-2 items-end",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "col-span-2",
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
										placeholder: "e.g. Banana",
										value: customName,
										onChange: (e) => setCustomName(e.target.value)
									})
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Qty (g)",
									type: "number",
									min: "1",
									value: customQty,
									onChange: (e) => setCustomQty(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "kcal/100",
									type: "number",
									min: "0",
									value: customKcal100,
									onChange: (e) => setCustomKcal100(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "P/100",
									type: "number",
									min: "0",
									value: customP100,
									onChange: (e) => setCustomP100(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "secondary",
									onClick: addCustomIngredient,
									disabled: !customName.trim(),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " Add"]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Carbs/100g",
								type: "number",
								min: "0",
								value: customC100,
								onChange: (e) => setCustomC100(e.target.value)
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Fat/100g",
								type: "number",
								min: "0",
								value: customF100,
								onChange: (e) => setCustomF100(e.target.value)
							})]
						})
					]
				})
			]
		})
	});
}
export { Check as n, MealBuilderSheet as t };
