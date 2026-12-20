import { B as fetchProductScanHistory, E as deleteMyProduct, On as require_react, P as fetchFavoriteProducts, R as fetchMyProducts, Sn as useNavigate, _ as addMyProduct, _n as Camera, a as EmptyState, at as seedCuratedProducts, bn as Link, cn as X, d as Skeleton, g as require_jsx_runtime, h as useAuth, hn as History, it as searchProducts, jn as __toESM, l as SegmentedControl, lt as updateMyProduct, m as useToast, n as Button, nt as scanPacketPhotos, o as ErrorState, pn as Package, q as lookupProductBarcode, r as Card, s as Input, st as toggleFavoriteProduct, t as BottomSheet, u as Select, x as confirmProductRecord, yn as createLucideIcon } from "./index-TRKnzsve.js";
import { n as Globe, t as Star } from "./star-6AyZYfpS.js";
import { n as ScanBarcode, t as Search } from "./search-BqcmiArf.js";
import { t as Upload } from "./upload-dMGs_S-Z.js";
import { n as PacketScanReviewSheet, r as BarcodeScanner, t as compressMealImage } from "./imageCompress-Cz0idKgy.js";
import { t as MealBuilderSheet } from "./MealBuilderSheet-fgNvxgf7.js";
import { t as Plus } from "./plus-CEsjX3sh.js";
import { t as Trash2 } from "./trash-2-DhSrsigA.js";
import { l as userProductToTemplateIngredient, n as USER_PRODUCT_CATEGORIES } from "./personalization-CLY7Q_Rs.js";
import { n as STUDIO_CATEGORY_CARDS, t as ProductPhoto } from "./ProductPhoto-BkBCMd6_.js";
import { a as computeProductNutritionViews, n as PRODUCT_CATEGORIES, o as evaluateProductForGoal, r as VERIFICATION_LABELS } from "./productAnalysis-DV1uIwYS.js";
import { t as useDebounce } from "./useDebounce-B0bweDeA.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArchiveRestore = createLucideIcon("archive-restore", [
	["rect", {
		width: "20",
		height: "5",
		x: "2",
		y: "3",
		rx: "1",
		key: "1wp1u1"
	}],
	["path", {
		d: "M4 8v11a2 2 0 0 0 2 2h2",
		key: "tvwodi"
	}],
	["path", {
		d: "M20 8v11a2 2 0 0 1-2 2h-2",
		key: "1gkqxj"
	}],
	["path", {
		d: "m9 15 3-3 3 3",
		key: "1pd0qc"
	}],
	["path", {
		d: "M12 12v9",
		key: "192myk"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Archive = createLucideIcon("archive", [
	["rect", {
		width: "20",
		height: "5",
		x: "2",
		y: "3",
		rx: "1",
		key: "1wp1u1"
	}],
	["path", {
		d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8",
		key: "1s80jp"
	}],
	["path", {
		d: "M10 12h4",
		key: "a56b0p"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Scale = createLucideIcon("scale", [
	["path", {
		d: "m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z",
		key: "7g6ntu"
	}],
	["path", {
		d: "m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z",
		key: "ijws7r"
	}],
	["path", {
		d: "M7 21h10",
		key: "1b0cd5"
	}],
	["path", {
		d: "M12 3v18",
		key: "108xh3"
	}],
	["path", {
		d: "M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2",
		key: "3gwbw2"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var SquareCheckBig = createLucideIcon("square-check-big", [["path", {
	d: "M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344",
	key: "2acyp4"
}], ["path", {
	d: "m9 11 3 3L22 4",
	key: "1pflzl"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Square = createLucideIcon("square", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}]]);
// src/components/MyProductsPanel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function MyProductsPanel({ onBuildWithProduct }) {
	const { showToast } = useToast();
	const [products, setProducts] = import_react.useState([]);
	const [loading, setLoading] = import_react.useState(true);
	const [category, setCategory] = import_react.useState("All");
	const [showArchived, setShowArchived] = import_react.useState(false);
	const [addOpen, setAddOpen] = import_react.useState(false);
	const [saving, setSaving] = import_react.useState(false);
	const [customName, setCustomName] = import_react.useState("");
	const [brand, setBrand] = import_react.useState("");
	const [flavour, setFlavour] = import_react.useState("");
	const [newCat, setNewCat] = import_react.useState("Protein");
	const [servingQty, setServingQty] = import_react.useState("30");
	const [servingUnit, setServingUnit] = import_react.useState("g");
	const [kcal100, setKcal100] = import_react.useState("380");
	const [p100, setP100] = import_react.useState("75");
	const [c100, setC100] = import_react.useState("8");
	const [f100, setF100] = import_react.useState("5");
	const [qtyRemaining, setQtyRemaining] = import_react.useState("");
	const [expiryDate, setExpiryDate] = import_react.useState("");
	const [notes, setNotes] = import_react.useState("");
	const [confirmDeleteId, setConfirmDeleteId] = import_react.useState(null);
	const load = import_react.useCallback(async () => {
		setLoading(true);
		try {
			const list = await fetchMyProducts({
				category,
				includeArchived: showArchived
			});
			setProducts(list);
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to load My Products.", "error");
		} finally {
			setLoading(false);
		}
	}, [
		category,
		showArchived,
		showToast
	]);
	import_react.useEffect(() => {
		load();
	}, [load]);
	const handleAdd = async (e) => {
		e.preventDefault();
		if (!customName.trim()) return;
		setSaving(true);
		try {
			await addMyProduct({
				customName: customName.trim(),
				brand: brand.trim() || null,
				flavour: flavour.trim() || null,
				category: newCat,
				preferredServingQty: Math.max(1, Number(servingQty) || 100),
				preferredServingUnit: servingUnit,
				nutritionPer100gJson: {
					kcal: Number(kcal100) || 0,
					protein_g: Number(p100) || 0,
					carbs_g: Number(c100) || 0,
					fat_g: Number(f100) || 0
				},
				quantityRemaining: qtyRemaining.trim() || null,
				expiryDate: expiryDate.trim() || null,
				personalNotes: notes.trim() || null
			});
			showToast("Product saved to My Products.", "success");
			setAddOpen(false);
			setCustomName("");
			setBrand("");
			setFlavour("");
			setQtyRemaining("");
			setExpiryDate("");
			setNotes("");
			await load();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to add product.", "error");
		} finally {
			setSaving(false);
		}
	};
	const toggleFav = async (p) => {
		try {
			await updateMyProduct(p.id, { isFavorite: !p.isFavorite });
			await load();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update product.", "error");
		}
	};
	const toggleArchive = async (p) => {
		try {
			await updateMyProduct(p.id, { isActive: !p.isActive });
			showToast(p.isActive ? "Archived product." : "Restored product.", "info");
			await load();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update product.", "error");
		}
	};
	const confirmDelete = async (id) => {
		try {
			await deleteMyProduct(id);
			setConfirmDeleteId(null);
			showToast("Product permanently removed.", "success");
			await load();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to delete product.", "error");
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "w-36",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
							"aria-label": "Filter category",
							value: category,
							onChange: (e) => setCategory(e.target.value),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "All",
								children: "All categories"
							}), USER_PRODUCT_CATEGORIES.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: c,
								children: c
							}, c))]
						})
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("label", {
						className: "inline-flex items-center gap-1.5 text-xs text-ink-secondary cursor-pointer",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "checkbox",
							checked: showArchived,
							onChange: (e) => setShowArchived(e.target.checked),
							className: "accent-accent-lime"
						}), "Show archived"]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					onClick: () => setAddOpen(true),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " Add product"]
				})]
			}),
			loading ? /* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-28 w-full" }) : products.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-6 text-center space-y-2",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm font-medium text-ink-primary",
						children: "Your product pantry is empty"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-ink-secondary max-w-sm mx-auto",
						children: "Save the exact whey, oats, milk, or peanut butter brands you regularly use so Build My Meal calculates nutrition instantly."
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "pt-2",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							onClick: () => setAddOpen(true),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " Add first product"]
						})
					})
				]
			}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "space-y-2.5",
				children: products.map((p) => {
					const n = p.nutritionPer100gJson ?? {};
					const srvScale = (p.preferredServingQty || 100) / 100;
					return /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: `p-3.5 flex flex-wrap items-center justify-between gap-3 ${!p.isActive ? "opacity-65" : ""}`,
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-14 w-14 rounded-control border border-border-subtle bg-bg overflow-hidden shrink-0",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(ProductPhoto, {
									src: p.imageUrl,
									alt: p.customName,
									category: p.category,
									brand: p.brand
								})
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-sm font-medium text-ink-primary truncate",
										children: [
											p.brand ? `${p.brand} · ` : "",
											p.customName,
											p.flavour ? ` (${p.flavour})` : ""
										]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-[11px] text-ink-secondary font-mono tabular-nums mt-0.5",
										children: [
											p.category,
											" · ",
											p.preferredServingQty,
											p.preferredServingUnit,
											" serving ·",
											" ",
											n.kcal != null ? `${Math.round(Number(n.kcal) * srvScale)} kcal` : "kcal N/A",
											" ·",
											" ",
											n.protein_g != null ? `${Math.round(Number(n.protein_g) * srvScale * 10) / 10}g P` : "P N/A"
										]
									}),
									(p.quantityRemaining || p.expiryDate || p.personalNotes) && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[11px] text-ink-muted mt-0.5 truncate",
										children: [
											p.quantityRemaining ? `Left: ${p.quantityRemaining}` : null,
											p.expiryDate ? `Exp: ${p.expiryDate}` : null,
											p.personalNotes
										].filter(Boolean).join(" · ")
									})
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-1 shrink-0",
								children: [
									onBuildWithProduct && p.isActive && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "sm",
										variant: "secondary",
										onClick: () => onBuildWithProduct(p),
										children: "Use in meal"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => void toggleFav(p),
										className: "p-1.5 text-ink-muted hover:text-accent-amber",
										"aria-label": "Toggle favorite",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Star, { className: `h-4 w-4 ${p.isFavorite ? "fill-accent-amber text-accent-amber" : ""}` })
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => void toggleArchive(p),
										className: "p-1.5 text-ink-muted hover:text-ink-primary",
										"aria-label": p.isActive ? "Archive" : "Restore",
										children: p.isActive ? /* @__PURE__ */ import_jsx_runtime.jsx(Archive, { className: "h-4 w-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ArchiveRestore, { className: "h-4 w-4" })
									}),
									confirmDeleteId === p.id ? /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "sm",
										variant: "danger",
										onClick: () => void confirmDelete(p.id),
										children: "Confirm"
									}) : /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => setConfirmDeleteId(p.id),
										className: "p-1.5 text-ink-muted hover:text-accent-coral",
										"aria-label": "Remove product",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "h-4 w-4" })
									})
								]
							})
						]
					}, p.id);
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(BottomSheet, {
				open: addOpen,
				onClose: () => setAddOpen(false),
				title: "Add to My Products",
				footer: /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					type: "submit",
					form: "my-product-form",
					loading: saving,
					className: "w-full",
					disabled: !customName.trim(),
					children: "Save product"
				}),
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					id: "my-product-form",
					onSubmit: (e) => void handleAdd(e),
					className: "space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Product name *",
									required: true,
									placeholder: "e.g. Rolled Oats",
									value: customName,
									onChange: (e) => setCustomName(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Brand",
									placeholder: "e.g. Quaker / Pintola / Amul",
									value: brand,
									onChange: (e) => setBrand(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Flavour (optional)",
									value: flavour,
									onChange: (e) => setFlavour(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
									label: "Category",
									value: newCat,
									onChange: (e) => setNewCat(e.target.value),
									children: USER_PRODUCT_CATEGORIES.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: c,
										children: c
									}, c))
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Default serving qty",
									type: "number",
									step: "1",
									min: "1",
									value: servingQty,
									onChange: (e) => setServingQty(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
									label: "Unit",
									value: servingUnit,
									onChange: (e) => setServingUnit(e.target.value),
									children: [
										"g",
										"ml",
										"scoop",
										"piece",
										"tbsp"
									].map((u) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
										value: u,
										children: u
									}, u))
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-medium text-ink-secondary pt-1",
							children: "Nutrition per 100g / 100ml"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "kcal",
									type: "number",
									step: "0.1",
									min: "0",
									value: kcal100,
									onChange: (e) => setKcal100(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Protein (g)",
									type: "number",
									step: "0.1",
									min: "0",
									value: p100,
									onChange: (e) => setP100(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Carbs (g)",
									type: "number",
									step: "0.1",
									min: "0",
									value: c100,
									onChange: (e) => setC100(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Fat (g)",
									type: "number",
									step: "0.1",
									min: "0",
									value: f100,
									onChange: (e) => setF100(e.target.value)
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Remaining qty (optional)",
								placeholder: "e.g. 600g left",
								value: qtyRemaining,
								onChange: (e) => setQtyRemaining(e.target.value)
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Expiry date (optional)",
								type: "date",
								value: expiryDate,
								onChange: (e) => setExpiryDate(e.target.value)
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Personal notes (optional)",
							placeholder: "e.g. Mixes best with cold milk",
							value: notes,
							onChange: (e) => setNotes(e.target.value)
						})
					]
				})
			})
		]
	});
}
// src/components/ProductCompareSheet.tsx
var fmt = (v, unit = "") => typeof v === "number" && Number.isFinite(v) ? `${Math.round(v * 10) / 10}${unit}` : "N/A";
function ProductCompareSheet({ open, onClose, products, goalType, userAllergies, onRemove }) {
	if (products.length === 0) return null;
	const computed = products.map((p) => ({
		product: p,
		views: computeProductNutritionViews(p),
		analysis: evaluateProductForGoal(p, goalType, userAllergies)
	}));
	const rows = [
		{
			label: "Brand",
			render: (c) => c.product.brand ?? "N/A"
		},
		{
			label: "Flavour",
			render: (c) => c.product.flavour ?? "N/A"
		},
		{
			label: "Net quantity",
			render: (c) => c.product.netQuantity ? `${c.product.netQuantity} ${c.product.quantityUnit ?? ""}` : "N/A"
		},
		{
			label: "Serving size",
			render: (c) => c.product.servingSize ? `${c.product.servingSize} ${c.product.servingSizeUnit ?? "g"}` : "N/A"
		},
		{
			label: "Servings / pack",
			render: (c) => fmt(c.views.effectiveServings)
		},
		{
			label: "Calories / serving",
			render: (c) => fmt(c.views.perServing.kcal, " kcal")
		},
		{
			label: "Calories / 100g",
			render: (c) => fmt(c.views.per100.kcal, " kcal")
		},
		{
			label: "Protein / serving",
			render: (c) => fmt(c.views.perServing.protein_g, "g")
		},
		{
			label: "Protein / 100g",
			render: (c) => fmt(c.views.per100.protein_g, "g")
		},
		{
			label: "Protein / 100 kcal",
			render: (c) => fmt(c.analysis.proteinPer100Kcal, "g")
		},
		{
			label: "Carbs / 100g",
			render: (c) => fmt(c.views.per100.carbs_g, "g")
		},
		{
			label: "Sugar / 100g",
			render: (c) => fmt(c.views.per100.sugars_g, "g")
		},
		{
			label: "Added sugar / 100g",
			render: (c) => fmt(c.views.per100.added_sugars_g, "g")
		},
		{
			label: "Fiber / 100g",
			render: (c) => fmt(c.views.per100.fiber_g, "g")
		},
		{
			label: "Fat / 100g",
			render: (c) => fmt(c.views.per100.fat_g, "g")
		},
		{
			label: "Sat fat / 100g",
			render: (c) => fmt(c.views.per100.sat_fat_g, "g")
		},
		{
			label: "Sodium / 100g",
			render: (c) => fmt(c.views.per100.sodium_mg, " mg")
		},
		{
			label: "MRP",
			render: (c) => c.product.mrp ? `₹${c.product.mrp}` : "N/A"
		},
		{
			label: "Allergens",
			render: (c) => c.product.allergensJson?.length ? c.product.allergensJson.join(", ") : "Not declared"
		},
		{
			label: "Additives count",
			render: (c) => String(c.product.additivesJson?.length ?? 0)
		},
		{
			label: "Source status",
			render: (c) => VERIFICATION_LABELS[c.product.verificationStatus] ?? c.product.verificationStatus
		},
		{
			label: `Fit (${goalType.replace("_", " ")})`,
			render: (c) => c.analysis.goalFitLabel
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsx(BottomSheet, {
		open,
		onClose,
		title: `Compare products (${products.length})`,
		footer: /* @__PURE__ */ import_jsx_runtime.jsx("p", {
			className: "text-[11px] text-ink-muted",
			children: "N/A indicates the value was not provided by the verified label or database source. Goal fit considers protein efficiency, sugar, fat, and your active goal — not protein alone."
		}),
		children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "overflow-x-auto -mx-2 px-2",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("table", {
				className: "w-full text-xs border-collapse min-w-[460px]",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("thead", { children: /* @__PURE__ */ import_jsx_runtime.jsxs("tr", {
					className: "border-b border-border-subtle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("th", {
						className: "text-left py-2.5 pr-3 text-ink-muted font-medium w-36",
						children: "Metric"
					}), computed.map(({ product }) => /* @__PURE__ */ import_jsx_runtime.jsxs("th", {
						className: "text-left py-2.5 px-2 align-top min-w-[130px]",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-primary font-semibold line-clamp-2",
							children: product.productName
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							size: "sm",
							variant: "ghost",
							className: "mt-1 px-0 min-h-[26px] text-[11px] text-accent-coral",
							onClick: () => onRemove(product.id),
							children: "Remove"
						})]
					}, product.id))]
				}) }), /* @__PURE__ */ import_jsx_runtime.jsx("tbody", {
					className: "divide-y divide-border-subtle/70",
					children: rows.map((row) => /* @__PURE__ */ import_jsx_runtime.jsxs("tr", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("td", {
						className: "py-2 pr-3 text-ink-secondary whitespace-nowrap",
						children: row.label
					}), computed.map((item) => /* @__PURE__ */ import_jsx_runtime.jsx("td", {
						className: "py-2 px-2 font-mono tabular-nums text-ink-primary",
						children: row.render(item)
					}, item.product.id))] }, row.label))
				})]
			})
		})
	});
}
// src/pages/ProductsPage.tsx
var FILTER_OPTIONS = [
	{
		value: "all",
		label: "All products"
	},
	{
		value: "high_protein",
		label: "High protein"
	},
	{
		value: "low_sugar",
		label: "Low sugar"
	},
	{
		value: "low_calorie",
		label: "Low calorie"
	},
	{
		value: "low_fat",
		label: "Low fat"
	},
	{
		value: "high_fiber",
		label: "High fiber"
	},
	{
		value: "low_sodium",
		label: "Low sodium"
	},
	{
		value: "vegetarian",
		label: "Vegetarian"
	},
	{
		value: "vegan",
		label: "Vegan"
	},
	{
		value: "gluten_free",
		label: "Gluten-free"
	}
];
var OCR_SLOTS = [
	{
		slot: "front",
		title: "Front of pack",
		hint: "Brand, product name, flavour, net qty"
	},
	{
		slot: "nutrition",
		title: "Nutrition facts",
		hint: "Table per 100g/ml and per serving"
	},
	{
		slot: "ingredients",
		title: "Ingredients & allergens",
		hint: "Full list & contains statement"
	},
	{
		slot: "regulatory",
		title: "FSSAI & back panel",
		hint: "License no., MRP, batch, origin"
	}
];
function fmtMacro(v, suffix) {
	if (typeof v !== "number" || !Number.isFinite(v)) return "N/A";
	return `${Math.round(v * 10) / 10}${suffix}`;
}
function ProductsPage() {
	const navigate = useNavigate();
	const { profile } = useAuth();
	const { showToast } = useToast();
	const [tab, setTab] = import_react.useState("search");
	const [query, setQuery] = import_react.useState("");
	const [category, setCategory] = import_react.useState("");
	const [filter, setFilter] = import_react.useState("all");
	const [products, setProducts] = import_react.useState([]);
	const [searchWarnings, setSearchWarnings] = import_react.useState([]);
	const [searchLoading, setSearchLoading] = import_react.useState(false);
	const [searchOnlineLoading, setSearchOnlineLoading] = import_react.useState(false);
	const [searchError, setSearchError] = import_react.useState(null);
	const [hasSearched, setHasSearched] = import_react.useState(false);
	const [seedingCatalog, setSeedingCatalog] = import_react.useState(false);
	const [compareMap, setCompareMap] = import_react.useState({});
	const [compareOpen, setCompareOpen] = import_react.useState(false);
	const [barcodeBusy, setBarcodeBusy] = import_react.useState(false);
	const [barcodeMiss, setBarcodeMiss] = import_react.useState(null);
	const [ocrPhotos, setOcrPhotos] = import_react.useState({});
	const [barcodeHint, setBarcodeHint] = import_react.useState("");
	const [ocrLoading, setOcrLoading] = import_react.useState(false);
	const [ocrError, setOcrError] = import_react.useState(null);
	const [ocrDraft, setOcrDraft] = import_react.useState(null);
	const [reviewOpen, setReviewOpen] = import_react.useState(false);
	const [confirmSaving, setConfirmSaving] = import_react.useState(false);
	const fileRefs = import_react.useRef({});
	const [favorites, setFavorites] = import_react.useState([]);
	const [history, setHistory] = import_react.useState([]);
	const [savedLoading, setSavedLoading] = import_react.useState(false);
	const [savedError, setSavedError] = import_react.useState(null);
	const [myProducts, setMyProducts] = import_react.useState([]);
	const [builderOpen, setBuilderOpen] = import_react.useState(false);
	const [builderTitle, setBuilderTitle] = import_react.useState("");
	const [builderIngredients, setBuilderIngredients] = import_react.useState([]);
	const [searchStatus, setSearchStatus] = import_react.useState(null);
	const searchSeqRef = import_react.useRef(0);
	const debouncedQuery = useDebounce(query, 320);
	const runSearch = import_react.useCallback(async (online, overrides) => {
		const effectiveQ = (overrides?.q ?? query).trim();
		const effectiveCategory = overrides?.category ?? category;
		const effectiveFilter = overrides?.filter ?? filter;
		if (online && effectiveQ.length < 2) {
			showToast("Enter at least 2 characters to search online databases.", "info");
			return;
		}
		const seq = ++searchSeqRef.current;
		if (online) setSearchOnlineLoading(true);
		else setSearchLoading(true);
		setSearchError(null);
		if (online) setSearchStatus("Searching Open Food Facts & USDA...");
		try {
			const res = await searchProducts({
				q: effectiveQ,
				category: effectiveCategory,
				filter: effectiveFilter,
				online
			});
			if (seq !== searchSeqRef.current) return;
			const nextProducts = res.products ?? [];
			const nextWarnings = res.warnings ?? [];
			setProducts(nextProducts);
			setSearchWarnings(nextWarnings);
			setHasSearched(true);
			if (online) {
				const added = res.onlineAdded ?? 0;
				const matched = res.onlineMatched ?? 0;
				if (added > 0) {
					const msg = `Added ${added} new product${added === 1 ? "" : "s"} from online databases.`;
					setSearchStatus(msg);
					showToast(msg, "success");
				} else if (matched > 0) {
					const msg = `Synced ${matched} online match${matched === 1 ? "" : "es"} (already in catalog).`;
					setSearchStatus(msg);
					showToast(msg, "info");
				} else if (nextWarnings.length === 0) {
					const msg = "No extra online matches found for this query.";
					setSearchStatus(msg);
					showToast(msg, "info");
				} else setSearchStatus(null);
			} else setSearchStatus(null);
		} catch (err) {
			if (seq !== searchSeqRef.current) return;
			const msg = err instanceof Error ? err.message : "Failed to search products.";
			setSearchError(msg);
			setSearchStatus(null);
			if (online) showToast(msg, "error");
		} finally {
			if (seq === searchSeqRef.current) {
				setSearchLoading(false);
				setSearchOnlineLoading(false);
			}
		}
	}, [
		query,
		category,
		filter,
		showToast
	]);
	const loadSaved = import_react.useCallback(async () => {
		setSavedLoading(true);
		setSavedError(null);
		try {
			const [favs, scans] = await Promise.all([fetchFavoriteProducts(), fetchProductScanHistory()]);
			setFavorites(favs);
			setHistory(scans);
		} catch (err) {
			setSavedError(err instanceof Error ? err.message : "Failed to load saved products.");
		} finally {
			setSavedLoading(false);
		}
	}, []);
	import_react.useEffect(() => {
		if (tab !== "search") return;
		runSearch(false, {
			q: debouncedQuery,
			category,
			filter
		});
	}, [
		tab,
		debouncedQuery,
		category,
		filter
	]);
	import_react.useEffect(() => {
		if (tab === "saved") loadSaved();
	}, [tab, loadSaved]);
	const handleBuildWithProduct = async (product) => {
		try {
			const list = await fetchMyProducts();
			setMyProducts(list);
		} catch {
			setMyProducts([product]);
		}
		setBuilderTitle(`My ${product.customName}`);
		setBuilderIngredients([userProductToTemplateIngredient(product)]);
		setBuilderOpen(true);
	};
	const compareList = Object.values(compareMap);
	const toggleCompare = (product) => {
		setCompareMap((prev) => {
			if (prev[product.id]) {
				const next = { ...prev };
				delete next[product.id];
				return next;
			}
			if (Object.keys(prev).length >= 4) {
				showToast("You can compare up to 4 products at a time.", "info");
				return prev;
			}
			return {
				...prev,
				[product.id]: product
			};
		});
	};
	const handleToggleFavorite = async (product) => {
		try {
			const nextFav = await toggleFavoriteProduct(product.id);
			setProducts((prev) => prev.map((p) => p.id === product.id ? {
				...p,
				isFavorite: nextFav
			} : p));
			setFavorites((prev) => {
				if (nextFav) return prev.some((p) => p.id === product.id) ? prev : [{
					...product,
					isFavorite: true
				}, ...prev];
				return prev.filter((p) => p.id !== product.id);
			});
			showToast(nextFav ? "Saved to favorite products." : "Removed from favorites.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Could not update favorite.", "error");
		}
	};
	const handleBarcodeDetected = async (code) => {
		setBarcodeBusy(true);
		setBarcodeMiss(null);
		try {
			const res = await lookupProductBarcode(code);
			if (res.found && res.product) {
				showToast(`Found ${res.product.productName}.`, "success");
				navigate(`/products/${res.product.id}`);
				return;
			}
			setBarcodeMiss(code);
			showToast(res.error || "Product not found in databases. Try Packet OCR.", "info");
		} catch (err) {
			setBarcodeMiss(code);
			showToast(err instanceof Error ? err.message : "Barcode lookup failed.", "error");
		} finally {
			setBarcodeBusy(false);
		}
	};
	const handleSlotFile = async (slot, file) => {
		if (!file) return;
		setOcrError(null);
		try {
			const compressed = await compressMealImage(file);
			setOcrPhotos((prev) => ({
				...prev,
				[slot]: compressed
			}));
		} catch (err) {
			setOcrError(err instanceof Error ? err.message : "Could not process image.");
		}
	};
	const handleExtractPacket = async () => {
		const entries = Object.entries(ocrPhotos).filter(([, img]) => Boolean(img?.base64));
		if (entries.length === 0) {
			setOcrError("Upload at least one clear packet photo first.");
			return;
		}
		setOcrLoading(true);
		setOcrError(null);
		try {
			const res = await scanPacketPhotos({
				images: entries.map(([slot, img]) => ({
					slot,
					imageBase64: img.base64,
					mimeType: img.mimeType
				})),
				barcodeHint: barcodeHint.trim() || void 0
			});
			setOcrDraft(res.draft);
			setReviewOpen(true);
			showToast("Packet label extracted — review and confirm before saving.", "info");
		} catch (err) {
			setOcrError(err instanceof Error ? err.message : "Failed to extract label details.");
		} finally {
			setOcrLoading(false);
		}
	};
	const handleConfirmPacket = async (payload) => {
		setConfirmSaving(true);
		try {
			const saved = await confirmProductRecord(payload);
			setReviewOpen(false);
			setOcrDraft(null);
			setOcrPhotos({});
			setBarcodeHint("");
			showToast("Verified product saved.", "success");
			navigate(`/products/${saved.id}`);
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save product.", "error");
		} finally {
			setConfirmSaving(false);
		}
	};
	const renderProductCard = (product) => {
		const views = computeProductNutritionViews(product);
		const inCompare = Boolean(compareMap[product.id]);
		const refNutrition = Object.values(views.perServing).some((v) => typeof v === "number") ? views.perServing : views.per100;
		const refLabel = Object.values(views.perServing).some((v) => typeof v === "number") ? "per srv" : "per 100g";
		return /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
			className: `group p-3.5 sm:p-4 flex gap-3.5 items-stretch transition-colors ${inCompare ? "border-accent-lime/55 bg-accent-lime/[0.03]" : "hover:border-border-strong"}`,
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
				to: `/products/${product.id}`,
				className: "h-20 w-20 sm:h-[84px] sm:w-[84px] rounded-control border border-border-subtle bg-bg overflow-hidden shrink-0 self-center",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(ProductPhoto, {
					src: product.productImagesJson?.[0],
					alt: product.productName,
					category: product.category,
					brand: product.brand,
					className: "group-hover:scale-[1.04]"
				})
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex-1 min-w-0 flex flex-col justify-between gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: `/products/${product.id}`,
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm font-semibold text-ink-primary truncate group-hover:text-accent-lime transition-colors leading-snug",
							children: product.productName
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-ink-secondary truncate mt-0.5",
							children: [
								product.brand,
								product.flavour,
								product.netQuantity ? `${product.netQuantity}${product.quantityUnit ?? ""}` : null
							].filter(Boolean).join(" · ") || "Packaged product"
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center shrink-0 -mr-1 -mt-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => void handleToggleFavorite(product),
							"aria-label": product.isFavorite ? "Remove favorite" : "Add favorite",
							className: "h-9 w-9 flex items-center justify-center rounded-control text-ink-muted hover:text-accent-amber hover:bg-bg-elevated transition-colors",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Star, { className: `h-4 w-4 ${product.isFavorite ? "fill-accent-amber text-accent-amber" : ""}` })
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => toggleCompare(product),
							"aria-label": inCompare ? "Remove from comparison" : "Add to comparison",
							className: `h-9 w-9 flex items-center justify-center rounded-control hover:bg-bg-elevated transition-colors ${inCompare ? "text-accent-lime" : "text-ink-muted hover:text-ink-primary"}`,
							children: inCompare ? /* @__PURE__ */ import_jsx_runtime.jsx(SquareCheckBig, { className: "h-4 w-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Square, { className: "h-4 w-4" })
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] pt-1.5 border-t border-border-subtle/70",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "font-mono tabular-nums text-ink-primary",
						children: [
							fmtMacro(refNutrition.kcal, " kcal"),
							" · P ",
							fmtMacro(refNutrition.protein_g, "g"),
							" · C",
							" ",
							fmtMacro(refNutrition.carbs_g, "g"),
							" · F ",
							fmtMacro(refNutrition.fat_g, "g"),
							" ",
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-ink-muted",
								children: [
									"(",
									refLabel,
									")"
								]
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-ink-muted truncate",
						children: VERIFICATION_LABELS[product.verificationStatus] ?? product.verificationStatus
					})]
				})]
			})]
		}, product.id);
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 pb-20 lg:pb-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
					className: "text-xl font-semibold tracking-tight text-ink-primary",
					children: "Products"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-ink-secondary mt-0.5",
					children: "Scan labels, verify ingredients & FSSAI details, and compare packaged foods"
				})] }), compareList.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					variant: compareList.length >= 2 ? "primary" : "secondary",
					disabled: compareList.length < 2,
					onClick: () => setCompareOpen(true),
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Scale, { className: "h-3.5 w-3.5" }),
						" Compare (",
						compareList.length,
						")"
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(SegmentedControl, {
				className: "w-full overflow-x-auto",
				value: tab,
				onChange: setTab,
				options: [
					{
						value: "search",
						label: "Search"
					},
					{
						value: "my_products",
						label: "My Products"
					},
					{
						value: "barcode",
						label: "Barcode"
					},
					{
						value: "ocr",
						label: "Packet OCR"
					},
					{
						value: "saved",
						label: "Saved"
					}
				]
			}),
			tab === "my_products" && /* @__PURE__ */ import_jsx_runtime.jsx(MyProductsPanel, { onBuildWithProduct: (p) => void handleBuildWithProduct(p) }),
			tab === "search" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-4 space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
							onSubmit: (e) => {
								e.preventDefault();
								runSearch(false);
							},
							className: "flex flex-col sm:flex-row gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "flex-1 min-w-0",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									placeholder: "Search whey, oats, peanut butter, brand...",
									value: query,
									onChange: (e) => setQuery(e.target.value)
								})
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									type: "submit",
									variant: "secondary",
									loading: searchLoading,
									disabled: searchOnlineLoading,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "h-4 w-4" }), " Search"]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									type: "button",
									loading: searchOnlineLoading,
									disabled: searchLoading,
									onClick: () => void runSearch(true),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Globe, { className: "h-4 w-4" }), " Online"]
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
								label: "Category",
								value: category,
								onChange: (e) => setCategory(e.target.value),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "",
									children: "All categories"
								}), PRODUCT_CATEGORIES.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: c,
									children: c
								}, c))]
							}), /* @__PURE__ */ import_jsx_runtime.jsx(Select, {
								label: "Nutrition / dietary filter",
								value: filter,
								onChange: (e) => setFilter(e.target.value),
								children: FILTER_OPTIONS.map((opt) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: opt.value,
									children: opt.label
								}, opt.value))
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5",
						children: STUDIO_CATEGORY_CARDS.map((card) => {
							const active = category === card.categoryValue;
							return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => setCategory((prev) => prev === card.categoryValue ? "" : card.categoryValue),
								className: `group relative aspect-[4/3] rounded-card overflow-hidden border text-left transition-colors focus-visible:outline-none ${active ? "border-accent-lime ring-1 ring-accent-lime/50" : "border-border-subtle hover:border-border-strong"}`,
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("img", {
										src: card.image,
										alt: card.label,
										className: "absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" }),
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: `absolute bottom-2.5 left-3 right-3 text-xs font-semibold leading-tight truncate ${active ? "text-accent-lime" : "text-ink-primary"}`,
										children: card.label
									})
								]
							}, card.categoryValue);
						})
					}),
					searchStatus && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-accent-lime px-0.5",
						children: searchStatus
					}),
					searchWarnings.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "rounded-control border border-accent-amber/40 bg-accent-amber/10 px-3.5 py-2.5 text-xs text-accent-amber space-y-1",
						children: searchWarnings.map((w, i) => /* @__PURE__ */ import_jsx_runtime.jsx("p", { children: w }, i))
					}),
					searchError && /* @__PURE__ */ import_jsx_runtime.jsx(ErrorState, {
						message: searchError,
						onRetry: () => void runSearch(false)
					}),
					(searchLoading || searchOnlineLoading) && products.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 lg:grid-cols-2 gap-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-28 w-full" }),
							/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-28 w-full" }),
							/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-28 w-full" }),
							/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-28 w-full" })
						]
					}),
					!searchLoading && !searchOnlineLoading && !searchError && products.length === 0 && /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
						icon: Package,
						title: "No matching packaged products",
						description: "Load our curated Indian brand catalog, search Open Food Facts & USDA online, or scan your packet.",
						action: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap justify-center gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									loading: seedingCatalog,
									onClick: async () => {
										setSeedingCatalog(true);
										try {
											const r = await seedCuratedProducts();
											showToast(r.inserted > 0 ? `Added ${r.inserted} popular Indian products.` : "Popular Indian products are already loaded.", "success");
											setQuery("");
											setCategory("");
											setFilter("all");
											runSearch(false, {
												q: "",
												category: "",
												filter: "all"
											});
										} catch (err) {
											showToast(err instanceof Error ? err.message : "Could not load catalog.", "error");
										} finally {
											setSeedingCatalog(false);
										}
									},
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Package, { className: "h-3.5 w-3.5" }), " Load Indian brands"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => void runSearch(true),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Globe, { className: "h-3.5 w-3.5" }), " Search online"]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => setTab("ocr"),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-3.5 w-3.5" }), " Scan packet"]
								})
							]
						})
					}),
					products.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted px-0.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "font-mono tabular-nums",
								children: [
									products.length,
									" product",
									products.length === 1 ? "" : "s",
									category ? ` · ${category}` : ""
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Select 2–4 products to compare side by side" })]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-1 lg:grid-cols-2 gap-3",
							children: products.map(renderProductCard)
						})]
					})
				]
			}),
			tab === "barcode" && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-start gap-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ScanBarcode, { className: "h-5 w-5 text-accent-lime shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Barcode & GTIN lookup"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-ink-secondary mt-0.5",
							children: "Checks your local cache first, then Open Food Facts (India) and USDA Branded Foods."
						})] })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(BarcodeScanner, {
						onDetected: (code) => void handleBarcodeDetected(code),
						busy: barcodeBusy
					}),
					barcodeMiss && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-control border border-border-subtle bg-bg p-3.5 flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs text-ink-secondary",
							children: [
								"Barcode ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-mono text-ink-primary",
									children: barcodeMiss
								}),
								" was not found in connected databases."
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							onClick: () => {
								setBarcodeHint(barcodeMiss);
								setTab("ocr");
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-3.5 w-3.5" }), " Scan packet label"]
						})]
					})
				]
			}),
			tab === "ocr" && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-sm font-semibold text-ink-primary",
						children: "Multi-photo packet label scan"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-ink-secondary mt-0.5",
						children: "Upload 1–4 photos of the packet. You will review and confirm every extracted field before it is saved."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: OCR_SLOTS.map(({ slot, title, hint }) => {
							const photo = ocrPhotos[slot];
							return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-card border border-border-subtle bg-bg p-3 flex flex-col gap-2.5",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-xs font-semibold text-ink-primary",
												children: title
											}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-[11px] text-ink-muted mt-0.5",
												children: hint
											})]
										}), photo && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											"aria-label": `Remove ${title}`,
											onClick: () => setOcrPhotos((prev) => {
												const next = { ...prev };
												delete next[slot];
												return next;
											}),
											className: "p-1 text-ink-muted hover:text-accent-coral",
											children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-4 w-4" })
										})]
									}),
									photo ? /* @__PURE__ */ import_jsx_runtime.jsx("img", {
										src: photo.dataUrl,
										alt: title,
										className: "h-32 w-full object-cover rounded-control border border-border-subtle"
									}) : /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => fileRefs.current[slot]?.click(),
										className: "h-24 w-full rounded-control border border-dashed border-border-subtle bg-bg-elevated/50 hover:border-accent-lime/50 flex flex-col items-center justify-center gap-1.5 text-ink-muted hover:text-ink-primary transition-colors",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx(Upload, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-[11px] font-medium",
											children: "Add photo"
										})]
									}),
									/* @__PURE__ */ import_jsx_runtime.jsx("input", {
										ref: (el) => {
											fileRefs.current[slot] = el;
										},
										type: "file",
										accept: "image/*",
										className: "hidden",
										onChange: (e) => {
											const f = e.target.files?.[0];
											e.target.value = "";
											handleSlotFile(slot, f);
										}
									})
								]
							}, slot);
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
						label: "Optional barcode hint",
						placeholder: "e.g. 8901234567890",
						value: barcodeHint,
						onChange: (e) => setBarcodeHint(e.target.value),
						inputMode: "numeric"
					}),
					ocrError && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-accent-coral",
						children: ocrError
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3 pt-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[11px] text-ink-muted",
							children: "Compressed to max 1024px · nothing saves until you confirm"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							loading: ocrLoading,
							disabled: Object.keys(ocrPhotos).length === 0,
							onClick: () => void handleExtractPacket(),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-4 w-4" }), " Extract label details"]
						})]
					})
				]
			}),
			tab === "saved" && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-5",
				children: [
					savedError && /* @__PURE__ */ import_jsx_runtime.jsx(ErrorState, {
						message: savedError,
						onRetry: () => void loadSaved()
					}),
					savedLoading && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-20 w-full" }), /* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-20 w-full" })]
					}),
					!savedLoading && !savedError && /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							className: "text-sm font-semibold text-ink-primary flex items-center gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Star, { className: "h-4 w-4 text-accent-amber" }),
								" Favorites · ",
								favorites.length
							]
						}), favorites.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Card, {
							className: "p-4 text-xs text-ink-secondary",
							children: "No favorite products yet. Tap the star icon on any product to pin it here."
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-1 lg:grid-cols-2 gap-3",
							children: favorites.map(renderProductCard)
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
						className: "space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							className: "text-sm font-semibold text-ink-primary flex items-center gap-2",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "h-4 w-4 text-ink-secondary" }),
								" Recent scans · ",
								history.length
							]
						}), history.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Card, {
							className: "p-4 text-xs text-ink-secondary",
							children: "Scan a barcode or upload a packet photo to see your history here."
						}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "space-y-2",
							children: history.map((scan) => /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
								className: "p-3 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "min-w-0",
									children: [scan.product ? /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
										to: `/products/${scan.product.id}`,
										className: "text-sm font-medium text-ink-primary hover:text-accent-lime truncate block",
										children: scan.product.productName
									}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-sm font-medium text-ink-secondary truncate",
										children: scan.barcode ? `Barcode ${scan.barcode}` : "Unmatched scan"
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-[11px] text-ink-muted mt-0.5",
										children: [
											scan.scanMethod === "packet_ocr" ? "Packet OCR" : "Barcode lookup",
											" ·",
											" ",
											new Date(scan.scannedAt).toLocaleDateString()
										]
									})]
								}), scan.product && /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
									to: `/products/${scan.product.id}`,
									children: /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
										size: "sm",
										variant: "secondary",
										children: "View"
									})
								})]
							}, scan.id))
						})]
					})] })
				]
			}),
			compareList.length >= 2 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-30",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					onClick: () => setCompareOpen(true),
					className: "shadow-lg",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Scale, { className: "h-4 w-4" }),
						" Compare ",
						compareList.length,
						" products"
					]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(PacketScanReviewSheet, {
				open: reviewOpen,
				onClose: () => setReviewOpen(false),
				draft: ocrDraft,
				frontImageDataUrl: ocrPhotos.front?.thumbnailDataUrl ?? null,
				nutritionImageDataUrl: ocrPhotos.nutrition?.thumbnailDataUrl ?? null,
				ingredientImageDataUrl: ocrPhotos.ingredients?.thumbnailDataUrl ?? null,
				saving: confirmSaving,
				onConfirm: handleConfirmPacket
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(ProductCompareSheet, {
				open: compareOpen,
				onClose: () => setCompareOpen(false),
				products: compareList,
				goalType: profile?.goalType ?? "recomp",
				userAllergies: profile?.allergiesJson ?? [],
				onRemove: (id) => setCompareMap((prev) => {
					const next = { ...prev };
					delete next[id];
					return next;
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(MealBuilderSheet, {
				open: builderOpen,
				onClose: () => setBuilderOpen(false),
				userProducts: myProducts,
				initialTitle: builderTitle,
				initialIngredients: builderIngredients,
				onLogged: () => {
					showToast("Meal logged from My Products.", "success");
					navigate("/");
				}
			})
		]
	});
}
export { ProductsPage as default };
