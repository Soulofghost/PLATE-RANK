import { Et as createLucideIcon, It as __toESM, Nt as require_react, g as require_jsx_runtime, n as Button, t as BottomSheet } from "./index-Dbbo2TAd.js";
import { t as Trash2 } from "./trash-2-D6kigjx8.js";
import { n as ScoreBadge, r as ScoreBreakdownPanel } from "./MealConfirmSheet-DyXZhhVM.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronLeft = createLucideIcon("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Copy = createLucideIcon("copy", [["rect", {
	width: "14",
	height: "14",
	x: "8",
	y: "8",
	rx: "2",
	ry: "2",
	key: "17jyea"
}], ["path", {
	d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
	key: "zix9uf"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Pencil = createLucideIcon("pencil", [["path", {
	d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
	key: "1a8usu"
}], ["path", {
	d: "m15 5 4 4",
	key: "1mk7zo"
}]]);
// src/components/MealDetailModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function MealDetailModal({ meal, onClose, onEdit, onDuplicate, onDelete }) {
	const [deleting, setDeleting] = import_react.useState(false);
	const [duplicating, setDuplicating] = import_react.useState(false);
	if (!meal) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsx(BottomSheet, {
		open: Boolean(meal),
		onClose,
		title: meal.mealTitle,
		footer: (onDelete || onEdit || onDuplicate) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex flex-wrap justify-between items-center gap-3",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
				className: "text-xs text-ink-muted font-mono tabular-nums",
				children: [
					meal.mealDate,
					" ·",
					" ",
					new Date(meal.loggedAt).toLocaleTimeString([], {
						hour: "2-digit",
						minute: "2-digit"
					})
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					onDuplicate && meal.items && meal.items.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "secondary",
						size: "sm",
						loading: duplicating,
						onClick: async () => {
							setDuplicating(true);
							await onDuplicate(meal);
							setDuplicating(false);
							onClose();
						},
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-3.5 w-3.5" }), " Duplicate"]
					}),
					onEdit && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "secondary",
						size: "sm",
						onClick: () => {
							onClose();
							onEdit(meal);
						},
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Pencil, { className: "h-3.5 w-3.5" }), " Edit"]
					}),
					onDelete && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						variant: "danger",
						size: "sm",
						loading: deleting,
						onClick: async () => {
							setDeleting(true);
							await onDelete(meal.id);
							setDeleting(false);
							onClose();
						},
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-3.5 w-3.5" }), " Delete"]
					})
				]
			})]
		}),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "space-y-4",
			children: [
				meal.imageDataUrl && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: meal.imageDataUrl,
					alt: meal.mealTitle,
					referrerPolicy: "no-referrer",
					className: "w-full h-48 object-cover rounded-control border border-border-subtle"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-2 pb-3 border-b border-border-subtle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xl font-mono font-semibold tabular-nums text-ink-primary",
						children: [meal.totalKcal, " kcal"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-ink-secondary font-mono tabular-nums mt-0.5",
						children: [
							"P ",
							meal.totalProteinG,
							"g · C ",
							meal.totalCarbsG,
							"g · Net ",
							meal.totalNetCarbsG,
							"g · F ",
							meal.totalFatG,
							"g · Fib ",
							meal.totalFiberG,
							"g"
						]
					})] }), /* @__PURE__ */ import_jsx_runtime.jsx(ScoreBadge, {
						score: meal.plateScore,
						grade: meal.plateGrade
					})]
				}),
				(meal.isRestaurantCooked || Number(meal.oilGheeAdjustmentTbsp) > 0) && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs text-accent-amber",
					children: [meal.isRestaurantCooked ? "Restaurant-cooked adjustment applied. " : "", Number(meal.oilGheeAdjustmentTbsp) > 0 ? `+${meal.oilGheeAdjustmentTbsp} tbsp oil/ghee added.` : ""]
				}),
				meal.items && meal.items.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-xs font-semibold text-ink-secondary",
						children: "Logged items"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "divide-y divide-border-subtle border-y border-border-subtle",
						children: meal.items.map((it) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "py-2.5 flex items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-ink-primary font-medium truncate",
									children: it.foodName
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-ink-muted font-mono tabular-nums",
									children: [
										it.householdQty,
										" ",
										it.householdUnit,
										" (",
										it.estimatedGrams,
										"g)"
									]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-right font-mono tabular-nums shrink-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-ink-primary font-medium",
									children: [Math.round(it.kcal), " kcal"]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-ink-muted",
									children: [
										"P",
										it.proteinG,
										" C",
										it.carbsG,
										" F",
										it.fatG
									]
								})]
							})]
						}, it.id))
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-1",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-xs font-semibold text-ink-secondary mb-3",
						children: "Score breakdown"
					}), /* @__PURE__ */ import_jsx_runtime.jsx(ScoreBreakdownPanel, { breakdown: meal.scoreBreakdownJson })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-2 border-t border-border-subtle grid grid-cols-3 sm:grid-cols-5 gap-2 text-xs font-mono tabular-nums",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-muted font-sans",
							children: "Sodium"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-ink-primary",
							children: [Math.round(meal.totalSodiumMg), " mg"]
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-muted font-sans",
							children: "Potassium"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-ink-primary",
							children: [Math.round(meal.totalPotassiumMg), " mg"]
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-muted font-sans",
							children: "Calcium"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-ink-primary",
							children: [Math.round(meal.totalCalciumMg), " mg"]
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-muted font-sans",
							children: "Iron"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-ink-primary",
							children: [meal.totalIronMg, " mg"]
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-muted font-sans",
							children: "Vit C"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-ink-primary",
							children: [meal.totalVitaminCMg, " mg"]
						})] })
					]
				}),
				meal.aiSwapsJson && meal.aiSwapsJson.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-2 border-t border-border-subtle space-y-1.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs font-semibold text-ink-secondary",
						children: "Suggested swaps"
					}), meal.aiSwapsJson.map((s, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "text-xs",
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
								className: "text-[11px] text-ink-secondary",
								children: s.reason
							})
						]
					}, idx))]
				}),
				meal.notes && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs text-ink-secondary",
					children: ["Note: ", meal.notes]
				})
			]
		})
	});
}
export { Copy as n, ChevronLeft as r, MealDetailModal as t };
