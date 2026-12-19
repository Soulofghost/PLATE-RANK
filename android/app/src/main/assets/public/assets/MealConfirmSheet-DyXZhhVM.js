import { Et as createLucideIcon, It as __toESM, Nt as require_react, g as require_jsx_runtime, n as Button, pt as safeRandomId, s as Input, t as BottomSheet, u as Select } from "./index-Dbbo2TAd.js";
import { n as ChevronDown, t as ChevronUp } from "./chevron-up-BQo9hMrS.js";
import { t as Plus } from "./plus-xa8DGz2N.js";
import { t as Trash2 } from "./trash-2-D6kigjx8.js";
import { i as calculatePlateScore, u as scaleFoodItem } from "./nutrition-CnF_C6x5.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var UtensilsCrossed = createLucideIcon("utensils-crossed", [
	["path", {
		d: "m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8",
		key: "n7qcjb"
	}],
	["path", {
		d: "M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7",
		key: "d0u48b"
	}],
	["path", {
		d: "m2.1 21.8 6.4-6.3",
		key: "yn04lh"
	}],
	["path", {
		d: "m19 5-7 7",
		key: "194lzd"
	}]
]);
// src/components/ScoreBadge.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function gradeTextColor(grade) {
	switch (grade) {
		case "S":
		case "A": return "text-accent-lime";
		case "B": return "text-accent-emerald";
		case "C": return "text-accent-amber";
		default: return "text-accent-coral";
	}
}
/** Clean unboxed tabular score readout obeying zero-pill discipline */
function ScoreBadge({ score, grade, size = "md" }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
		className: `inline-flex items-baseline gap-1 font-mono tabular-nums font-semibold shrink-0 whitespace-nowrap ${gradeTextColor(grade)} ${size === "sm" ? "text-xs" : "text-sm"}`,
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: grade }),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-ink-muted font-normal",
				children: "·"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: score })
		]
	});
}
function ScoreBreakdownPanel({ breakdown }) {
	const rows = [
		{
			label: "Protein efficiency",
			data: breakdown?.proteinEfficiency
		},
		{
			label: "Calorie density & goal fit",
			data: breakdown?.calorieDensityGoalFit
		},
		{
			label: "Carb, fiber & sugar quality",
			data: breakdown?.carbFiberSugarQuality
		},
		{
			label: "Fat quality & hidden fats",
			data: breakdown?.fatQualityHiddenFats
		},
		{
			label: "Whole-food & micronutrients",
			data: breakdown?.wholeFoodMicronutrients
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "space-y-3.5",
		children: rows.map(({ label, data }) => {
			if (!data) return null;
			const pct = data.max > 0 ? Math.min(100, data.score / data.max * 100) : 0;
			const bar = pct >= 75 ? "bg-accent-lime" : pct >= 55 ? "bg-accent-emerald" : pct >= 40 ? "bg-accent-amber" : "bg-accent-coral";
			return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-1",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-ink-primary font-medium",
							children: label
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono tabular-nums text-ink-secondary",
							children: [
								data.score,
								"/",
								data.max
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-1.5 rounded-full bg-bg-elevated overflow-hidden",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: `h-full rounded-full transition-all duration-300 ${bar}`,
							style: { width: `${pct}%` }
						})
					}),
					data.reasons?.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-ink-muted leading-snug",
						children: data.reasons.join(" · ")
					})
				]
			}, label);
		})
	});
}
// src/components/MealConfirmSheet.tsx
var UNITS = [
	"katori",
	"cup",
	"piece",
	"bowl",
	"tbsp",
	"tsp",
	"scoop",
	"g",
	"ml"
];
var MEAL_TYPES = [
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
function MealConfirmSheet({ open, onClose, initialTitle, initialMealType, initialItems, goalContext, swaps = [], hiddenFatNote = "", previewDataUrl, saving = false, sheetTitle = "Review & confirm meal", confirmLabel = "Save meal", initialIsRestaurantCooked = false, initialOilGheeTbsp = 0, initialNotes = "", onConfirm }) {
	const [mealTitle, setMealTitle] = import_react.useState(initialTitle);
	const [mealType, setMealType] = import_react.useState(initialMealType);
	const [items, setItems] = import_react.useState(initialItems);
	const [oilTbsp, setOilTbsp] = import_react.useState(initialOilGheeTbsp);
	const [isRestaurant, setIsRestaurant] = import_react.useState(initialIsRestaurantCooked);
	const [notes, setNotes] = import_react.useState(initialNotes);
	const [showBreakdown, setShowBreakdown] = import_react.useState(false);
	const [showMicros, setShowMicros] = import_react.useState(false);
	import_react.useEffect(() => {
		if (open) {
			setMealTitle(initialTitle);
			setMealType(initialMealType);
			setItems(initialItems);
			setOilTbsp(initialOilGheeTbsp);
			setIsRestaurant(initialIsRestaurantCooked);
			setNotes(initialNotes);
		}
	}, [
		open,
		initialTitle,
		initialMealType,
		initialItems,
		initialOilGheeTbsp,
		initialIsRestaurantCooked,
		initialNotes
	]);
	const scoreResult = import_react.useMemo(() => calculatePlateScore(items, goalContext, {
		oilGheeTbsp: oilTbsp,
		isRestaurantCooked: isRestaurant
	}), [
		items,
		goalContext,
		oilTbsp,
		isRestaurant
	]);
	const updateItem = (id, patch) => {
		setItems((prev) => prev.map((it) => it.id === id ? {
			...it,
			...patch
		} : it));
	};
	const handleGramsChange = (id, newGrams) => {
		setItems((prev) => prev.map((it) => it.id === id ? scaleFoodItem(it, newGrams) : it));
	};
	const removeItem = (id) => {
		setItems((prev) => prev.filter((it) => it.id !== id));
	};
	const addBlankItem = () => {
		setItems((prev) => [...prev, {
			id: safeRandomId("custom"),
			name: "Added food item",
			householdUnit: "katori",
			householdQty: 1,
			estimatedGrams: 100,
			kcal: 116,
			proteinG: 5,
			carbsG: 15,
			fiberG: 2,
			sugarG: 1,
			fatG: 4,
			satFatG: 1,
			sodiumMg: 150,
			potassiumMg: 120,
			calciumMg: 20,
			ironMg: .8,
			vitaminCMg: 2,
			isWholeFood: true,
			confidence: "medium",
			source: "manual"
		}]);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(BottomSheet, {
		open,
		onClose,
		title: sheetTitle,
		footer: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2.5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "text-base font-mono font-semibold tabular-nums text-ink-primary",
							children: [scoreResult.totals.kcal, " kcal"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-ink-muted",
							children: "·"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(ScoreBadge, {
							score: scoreResult.score,
							grade: scoreResult.grade,
							size: "sm"
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-[11px] text-ink-secondary font-mono tabular-nums truncate mt-0.5",
					children: [
						"P ",
						scoreResult.totals.proteinG,
						"g · C ",
						scoreResult.totals.carbsG,
						"g · F ",
						scoreResult.totals.fatG,
						"g · Fib ",
						scoreResult.totals.fiberG,
						"g"
					]
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				loading: saving,
				disabled: items.length === 0 || !mealTitle.trim(),
				onClick: () => onConfirm({
					mealTitle: mealTitle.trim(),
					mealType,
					items,
					isRestaurantCooked: isRestaurant,
					oilGheeTbsp: oilTbsp,
					notes
				}),
				children: confirmLabel
			})]
		}),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-4",
			children: [
				previewDataUrl && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: previewDataUrl,
					alt: "Meal preview",
					referrerPolicy: "no-referrer",
					className: "w-full h-40 object-cover rounded-control border border-border-subtle"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "sm:col-span-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Meal title",
							value: mealTitle,
							onChange: (e) => setMealTitle(e.target.value)
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsx(Select, {
						label: "Meal slot",
						value: mealType,
						onChange: (e) => setMealType(e.target.value),
						children: MEAL_TYPES.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
							value: m.value,
							children: m.label
						}, m.value))
					})]
				}),
				hiddenFatNote && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-control border border-accent-amber/30 bg-accent-amber/10 px-3.5 py-2.5 text-xs text-accent-amber leading-relaxed",
					children: ["Hidden oil or sugar note: ", hiddenFatNote]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							size: "sm",
							variant: "secondary",
							onClick: () => setOilTbsp((v) => Math.round((v + .33) * 100) / 100),
							children: "+1 tsp oil/ghee"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							size: "sm",
							variant: "secondary",
							onClick: () => setOilTbsp((v) => Math.round((v + 1) * 100) / 100),
							children: "+1 tbsp oil/ghee"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: isRestaurant ? "danger" : "secondary",
							onClick: () => setIsRestaurant((v) => !v),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(UtensilsCrossed, { className: "h-3.5 w-3.5" }), isRestaurant ? "Restaurant-cooked" : "Mark restaurant"]
						}),
						oilTbsp > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setOilTbsp(0),
							className: "text-xs text-ink-muted hover:text-ink-primary underline ml-auto font-mono tabular-nums",
							children: [
								"Reset +",
								oilTbsp,
								" tbsp"
							]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h3", {
							className: "text-xs font-semibold text-ink-secondary",
							children: [
								"Food items (",
								items.length,
								")"
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "ghost",
							onClick: addBlankItem,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " Add item"]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "divide-y divide-border-subtle border-y border-border-subtle",
						children: items.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "py-3 space-y-2.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex-1 min-w-0",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											className: "w-full bg-transparent text-sm font-medium text-ink-primary border-b border-transparent focus:border-accent-lime/50 pb-0.5",
											value: item.name,
											onChange: (e) => updateItem(item.id, { name: e.target.value }),
											"aria-label": "Food name"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-ink-muted",
											children: [
												item.localName && /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: item.localName }),
												item.localName && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													"aria-hidden": "true",
													children: "·"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: item.confidence === "high" ? "text-accent-emerald" : item.confidence === "medium" ? "text-accent-amber" : "text-accent-coral",
													children: [item.confidence, " confidence"]
												}),
												/* @__PURE__ */ import_jsx_runtime.jsx("span", {
													"aria-hidden": "true",
													children: "·"
												}),
												/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: "font-mono tabular-nums",
													children: [
														item.kcal,
														" kcal · P",
														item.proteinG,
														" C",
														item.carbsG,
														" F",
														item.fatG
													]
												})
											]
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => removeItem(item.id),
										className: "text-ink-muted hover:text-accent-coral p-1.5 min-h-[36px] min-w-[36px] flex items-center justify-center",
										"aria-label": `Remove ${item.name}`,
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" })
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-3 gap-2",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "Qty",
											type: "number",
											step: "0.25",
											min: "0",
											value: item.householdQty,
											onChange: (e) => updateItem(item.id, { householdQty: Math.max(0, Number(e.target.value)) })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
											label: "Unit",
											value: item.householdUnit,
											onChange: (e) => updateItem(item.id, { householdUnit: e.target.value }),
											children: UNITS.map((u) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
												value: u,
												children: u
											}, u))
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "Grams",
											type: "number",
											min: "0",
											step: "5",
											value: item.estimatedGrams,
											onChange: (e) => handleGramsChange(item.id, Math.max(0, Number(e.target.value)))
										})
									]
								}),
								item.source === "manual" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "grid grid-cols-4 gap-2 pt-1",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "P (g)",
											type: "number",
											min: "0",
											step: "0.5",
											value: item.proteinG,
											onChange: (e) => updateItem(item.id, { proteinG: Math.max(0, Number(e.target.value)) })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "C (g)",
											type: "number",
											min: "0",
											step: "0.5",
											value: item.carbsG,
											onChange: (e) => updateItem(item.id, { carbsG: Math.max(0, Number(e.target.value)) })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "F (g)",
											type: "number",
											min: "0",
											step: "0.5",
											value: item.fatG,
											onChange: (e) => updateItem(item.id, { fatG: Math.max(0, Number(e.target.value)) })
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
											label: "Fib (g)",
											type: "number",
											min: "0",
											step: "0.5",
											value: item.fiberG,
											onChange: (e) => updateItem(item.id, { fiberG: Math.max(0, Number(e.target.value)) })
										})
									]
								})
							]
						}, item.id))
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "border-b border-border-subtle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						className: "w-full flex items-center justify-between py-2.5 text-xs font-medium text-ink-primary",
						onClick: () => setShowBreakdown((v) => !v),
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "flex items-center gap-2.5",
							children: ["Plate Score breakdown", /* @__PURE__ */ import_jsx_runtime.jsx(ScoreBadge, {
								score: scoreResult.score,
								grade: scoreResult.grade,
								size: "sm"
							})]
						}), showBreakdown ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "h-4 w-4 text-ink-muted" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4 text-ink-muted" })]
					}), showBreakdown && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "pb-3.5 pt-1",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(ScoreBreakdownPanel, { breakdown: scoreResult.breakdown })
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "border-b border-border-subtle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						className: "w-full flex items-center justify-between py-2.5 text-xs font-medium text-ink-primary",
						onClick: () => setShowMicros((v) => !v),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Micronutrients & sodium" }), showMicros ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "h-4 w-4 text-ink-muted" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4 text-ink-muted" })]
					}), showMicros && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "pb-3.5 pt-1 grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs font-mono tabular-nums",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-muted font-sans",
								children: "Sodium"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-ink-primary font-medium",
								children: [scoreResult.totals.sodiumMg, " mg"]
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-muted font-sans",
								children: "Potassium"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-ink-primary font-medium",
								children: [scoreResult.totals.potassiumMg, " mg"]
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-muted font-sans",
								children: "Calcium"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-ink-primary font-medium",
								children: [scoreResult.totals.calciumMg, " mg"]
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-muted font-sans",
								children: "Iron"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-ink-primary font-medium",
								children: [scoreResult.totals.ironMg, " mg"]
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-muted font-sans",
								children: "Vit C"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-ink-primary font-medium",
								children: [scoreResult.totals.vitaminCMg, " mg"]
							})] })
						]
					})]
				}),
				swaps.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2 pt-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-semibold text-ink-secondary",
						children: "Goal-aligned swaps"
					}), swaps.map((s, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "text-xs pb-2 border-b border-border-subtle/50 last:border-b-0",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-ink-muted",
								children: s.replace
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-accent-lime mx-1.5",
								children: "→"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-ink-primary font-medium",
								children: s.with
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-ink-secondary mt-0.5",
								children: s.reason
							})
						]
					}, i))]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
					label: "Notes (optional)",
					placeholder: "e.g. Home-cooked with minimal coconut oil",
					value: notes,
					onChange: (e) => setNotes(e.target.value)
				})
			]
		})
	});
}
export { ScoreBadge as n, ScoreBreakdownPanel as r, MealConfirmSheet as t };
