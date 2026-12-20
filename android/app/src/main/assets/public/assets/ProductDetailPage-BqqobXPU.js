import { Cn as useParams, O as enrichProductDetails, On as require_react, Q as saveMealLog, Sn as useNavigate, X as researchProductOnline, _ as addMyProduct, bn as Link, cn as X, d as Skeleton, g as require_jsx_runtime, h as useAuth, jn as __toESM, l as SegmentedControl, m as useToast, mn as Info, n as Button, o as ErrorState, r as Card, s as Input, st as toggleFavoriteProduct, u as Select, un as TriangleAlert, yn as createLucideIcon, z as fetchProductDetail } from "./index-TRKnzsve.js";
import { n as ChevronDown, t as ChevronUp } from "./chevron-up-RL1zh9Vm.js";
import { n as Globe, t as Star } from "./star-6AyZYfpS.js";
import { t as Plus } from "./plus-CEsjX3sh.js";
import { n as RefreshCw, t as ShieldCheck } from "./shield-check-BlN5gZrf.js";
import { t as ProductPhoto } from "./ProductPhoto-BkBCMd6_.js";
import { a as computeProductNutritionViews, c as parseIngredientsList, i as checkUserAllergens, l as productToEditableMealItem, o as evaluateProductForGoal, r as VERIFICATION_LABELS, s as extractAdditives } from "./productAnalysis-DV1uIwYS.js";
import { n as computeProteinValueMetrics } from "./intelligence-Ddgkfmcm.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ArrowLeft = createLucideIcon("arrow-left", [["path", {
	d: "m12 19-7-7 7-7",
	key: "1l729n"
}], ["path", {
	d: "M19 12H5",
	key: "x3x0zl"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Building2 = createLucideIcon("building-2", [
	["path", {
		d: "M10 12h4",
		key: "a56b0p"
	}],
	["path", {
		d: "M10 8h4",
		key: "1sr2af"
	}],
	["path", {
		d: "M14 21v-3a2 2 0 0 0-4 0v3",
		key: "1rgiei"
	}],
	["path", {
		d: "M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2",
		key: "secmi2"
	}],
	["path", {
		d: "M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16",
		key: "16ra0t"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ExternalLink = createLucideIcon("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ZoomIn = createLucideIcon("zoom-in", [
	["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}],
	["line", {
		x1: "21",
		x2: "16.65",
		y1: "21",
		y2: "16.65",
		key: "13gj7c"
	}],
	["line", {
		x1: "11",
		x2: "11",
		y1: "8",
		y2: "14",
		key: "1vmskp"
	}],
	["line", {
		x1: "8",
		x2: "14",
		y1: "11",
		y2: "11",
		key: "durymu"
	}]
]);
// src/pages/ProductDetailPage.tsx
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
var ALL_NUTRITION_FIELDS = [
	{
		key: "kcal",
		label: "Energy",
		unit: " kcal"
	},
	{
		key: "kj",
		label: "Energy (kJ)",
		unit: " kJ"
	},
	{
		key: "protein_g",
		label: "Protein",
		unit: " g"
	},
	{
		key: "carbs_g",
		label: "Carbohydrates",
		unit: " g"
	},
	{
		key: "sugars_g",
		label: "Total sugars",
		unit: " g"
	},
	{
		key: "added_sugars_g",
		label: "Added sugars",
		unit: " g"
	},
	{
		key: "fiber_g",
		label: "Dietary fiber",
		unit: " g"
	},
	{
		key: "fat_g",
		label: "Total fat",
		unit: " g"
	},
	{
		key: "sat_fat_g",
		label: "Saturated fat",
		unit: " g"
	},
	{
		key: "trans_fat_g",
		label: "Trans fat",
		unit: " g"
	},
	{
		key: "mono_fat_g",
		label: "Monounsaturated fat",
		unit: " g"
	},
	{
		key: "poly_fat_g",
		label: "Polyunsaturated fat",
		unit: " g"
	},
	{
		key: "cholesterol_mg",
		label: "Cholesterol",
		unit: " mg"
	},
	{
		key: "sodium_mg",
		label: "Sodium",
		unit: " mg"
	},
	{
		key: "salt_g",
		label: "Salt",
		unit: " g"
	},
	{
		key: "calcium_mg",
		label: "Calcium",
		unit: " mg"
	},
	{
		key: "iron_mg",
		label: "Iron",
		unit: " mg"
	},
	{
		key: "potassium_mg",
		label: "Potassium",
		unit: " mg"
	},
	{
		key: "magnesium_mg",
		label: "Magnesium",
		unit: " mg"
	},
	{
		key: "zinc_mg",
		label: "Zinc",
		unit: " mg"
	},
	{
		key: "phosphorus_mg",
		label: "Phosphorus",
		unit: " mg"
	},
	{
		key: "vitamin_a_ug",
		label: "Vitamin A",
		unit: " µg"
	},
	{
		key: "vitamin_c_mg",
		label: "Vitamin C",
		unit: " mg"
	},
	{
		key: "vitamin_d_ug",
		label: "Vitamin D",
		unit: " µg"
	},
	{
		key: "vitamin_e_mg",
		label: "Vitamin E",
		unit: " mg"
	},
	{
		key: "vitamin_b1_mg",
		label: "Vitamin B1 (Thiamin)",
		unit: " mg"
	},
	{
		key: "vitamin_b2_mg",
		label: "Vitamin B2 (Riboflavin)",
		unit: " mg"
	},
	{
		key: "vitamin_b3_mg",
		label: "Vitamin B3 (Niacin)",
		unit: " mg"
	},
	{
		key: "vitamin_b6_mg",
		label: "Vitamin B6",
		unit: " mg"
	},
	{
		key: "vitamin_b12_ug",
		label: "Vitamin B12",
		unit: " µg"
	},
	{
		key: "folate_ug",
		label: "Folate",
		unit: " µg"
	}
];
var MISSING_COPY = "Not available on the verified label/data source";
function fmtVal(val, unit) {
	if (typeof val !== "number" || !Number.isFinite(val)) return MISSING_COPY;
	return `${Math.round(val * 100) / 100}${unit}`;
}
function fmtShort(val, unit) {
	if (typeof val !== "number" || !Number.isFinite(val)) return "N/A";
	return `${Math.round(val * 10) / 10}${unit}`;
}
function Collapsible({ title, subtitle, defaultOpen = false, children }) {
	const [open, setOpen] = import_react.useState(defaultOpen);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
		className: "overflow-hidden",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
			type: "button",
			onClick: () => setOpen((v) => !v),
			className: "w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-sm font-medium text-ink-primary",
					children: title
				}), subtitle && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-[11px] text-ink-muted mt-0.5 truncate",
					children: subtitle
				})]
			}), open ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "h-4 w-4 text-ink-muted shrink-0" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4 text-ink-muted shrink-0" })]
		}), open && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "border-t border-border-subtle px-4 py-3.5",
			children
		})]
	});
}
function ProductDetailPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { profile } = useAuth();
	const { showToast } = useToast();
	const [product, setProduct] = import_react.useState(null);
	const [loading, setLoading] = import_react.useState(true);
	const [error, setError] = import_react.useState(null);
	const [mode, setMode] = import_react.useState("perServing");
	const [customQty, setCustomQty] = import_react.useState("30");
	const [mealSlot, setMealSlot] = import_react.useState("snack");
	const [logging, setLogging] = import_react.useState(false);
	const [researchLoading, setResearchLoading] = import_react.useState(false);
	const [researchSummary, setResearchSummary] = import_react.useState(null);
	const [researchCitations, setResearchCitations] = import_react.useState([]);
	const [researchAt, setResearchAt] = import_react.useState(null);
	const [researchError, setResearchError] = import_react.useState(null);
	const [enrichLoading, setEnrichLoading] = import_react.useState(false);
	const [enrichFeedback, setEnrichFeedback] = import_react.useState(null);
	const [activeImageIdx, setActiveImageIdx] = import_react.useState(0);
	const [lightboxOpen, setLightboxOpen] = import_react.useState(false);
	const [priceInput, setPriceInput] = import_react.useState("");
	const loadProduct = import_react.useCallback(async () => {
		const productId = Number(id);
		if (!Number.isInteger(productId) || productId <= 0) {
			setError("Invalid product ID.");
			setLoading(false);
			return;
		}
		setLoading(true);
		setError(null);
		try {
			const data = await fetchProductDetail(productId);
			setProduct(data);
			setActiveImageIdx(0);
			setEnrichFeedback(null);
			const savedSummary = typeof data.sourceMetadataJson?.["lastWebResearchSummary"] === "string" ? data.sourceMetadataJson["lastWebResearchSummary"] : null;
			const savedAt = typeof data.sourceMetadataJson?.["lastWebResearchAt"] === "string" ? data.sourceMetadataJson["lastWebResearchAt"] : null;
			if (savedSummary) setResearchSummary(savedSummary);
			if (savedAt) setResearchAt(savedAt);
			if (data.servingSize && data.servingSize > 0) setCustomQty(String(data.servingSize));
			else setCustomQty("100");
			setPriceInput(data.mrp && Number(data.mrp) > 0 ? String(data.mrp) : "");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not load product details.");
		} finally {
			setLoading(false);
		}
	}, [id]);
	import_react.useEffect(() => {
		loadProduct();
	}, [loadProduct]);
	import_react.useEffect(() => {
		if (!lightboxOpen) return;
		const onKeyDown = (e) => {
			if (e.key === "Escape") setLightboxOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [lightboxOpen]);
	const parsedCustomQty = Number(customQty);
	const safeCustomQty = Number.isFinite(parsedCustomQty) && parsedCustomQty > 0 ? parsedCustomQty : 100;
	const views = import_react.useMemo(() => product ? computeProductNutritionViews(product, safeCustomQty) : null, [product, safeCustomQty]);
	const goalAnalysis = import_react.useMemo(() => product ? evaluateProductForGoal(product, profile?.goalType ?? "recomp", profile?.allergiesJson ?? []) : null, [
		product,
		profile?.goalType,
		profile?.allergiesJson
	]);
	const allergenMatches = import_react.useMemo(() => product ? checkUserAllergens(product, profile?.allergiesJson ?? []) : [], [product, profile?.allergiesJson]);
	const ingredients = import_react.useMemo(() => {
		if (!product) return [];
		if (product.ingredientsJson?.length) return product.ingredientsJson;
		return parseIngredientsList(product.ingredientsText);
	}, [product]);
	const additives = import_react.useMemo(() => {
		if (!product) return [];
		if (product.additivesJson?.length) return product.additivesJson;
		return extractAdditives(product.ingredientsText, product.labelsJson ?? []);
	}, [product]);
	const activeMap = import_react.useMemo(() => {
		if (!views) return {};
		if (mode === "per100") return views.per100;
		if (mode === "perServing") return views.perServing;
		if (mode === "perPackage") return views.perPackage;
		return views.forCustom;
	}, [views, mode]);
	const valueMetrics = import_react.useMemo(() => {
		const parsedMrp = Number(priceInput);
		const effectiveMrp = Number.isFinite(parsedMrp) && parsedMrp > 0 ? parsedMrp : product?.mrp ?? null;
		const prot100 = typeof product?.nutritionPer100gJson?.protein_g === "number" ? product.nutritionPer100gJson.protein_g : null;
		return computeProteinValueMetrics({
			mrpInr: effectiveMrp,
			netQuantity: product?.netQuantity ?? null,
			quantityUnit: product?.quantityUnit ?? "g",
			proteinPer100g: prot100,
			servingSizeG: product?.servingSize ?? null
		});
	}, [priceInput, product]);
	const handleAddToMyProducts = async () => {
		if (!product) return;
		try {
			await addMyProduct({
				productId: product.id,
				customName: product.productName,
				brand: product.brand,
				flavour: product.flavour,
				barcode: product.barcode,
				imageUrl: product.productImagesJson?.[0] ?? null,
				source: product.verificationStatus,
				preferredServingQty: product.servingSize && product.servingSize > 0 ? product.servingSize : 100,
				preferredServingUnit: product.servingSizeUnit ?? product.quantityUnit ?? "g",
				nutritionPer100gJson: product.nutritionPer100gJson ?? {},
				category: product.category && {
					"Protein powder": "Protein",
					"Whey isolate": "Protein",
					"Whey concentrate": "Protein",
					"Mass gainer": "Protein",
					"Protein bar": "Protein",
					"Dairy & yogurt": "Dairy",
					"Oats & cereal": "Grains",
					"Peanut butter": "Nut butters",
					"Creatine & supplement": "Supplements",
					"Electrolyte & hydration": "Supplements",
					"Beverage & juice": "Drinks",
					"Biscuits & snacks": "Snacks"
				}[product.category] || "Other"
			});
			showToast("Added to My Products inventory.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Could not add to My Products.", "error");
		}
	};
	const handleToggleFavorite = async () => {
		if (!product) return;
		try {
			const nextFav = await toggleFavoriteProduct(product.id);
			setProduct({
				...product,
				isFavorite: nextFav
			});
			showToast(nextFav ? "Saved to favorites." : "Removed from favorites.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update favorite.", "error");
		}
	};
	const handleLogPortion = async (gramsOrMl, label) => {
		if (!product || !Number.isFinite(gramsOrMl) || gramsOrMl <= 0) return;
		setLogging(true);
		try {
			const item = productToEditableMealItem(product, gramsOrMl, label);
			const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			await saveMealLog({
				mealTitle: product.productName,
				mealType: mealSlot,
				mealDate: today,
				items: [item],
				isRestaurantCooked: false,
				oilGheeTbsp: 0,
				notes: `Logged from Products (${label})`
			});
			showToast(`Logged ${product.productName} (${label}) to ${mealSlot.replace("_", " ")}.`, "success");
			navigate("/");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Could not log product.", "error");
		} finally {
			setLogging(false);
		}
	};
	const handleResearch = async () => {
		if (!product) return;
		setResearchLoading(true);
		setResearchError(null);
		try {
			const res = await researchProductOnline(product.id);
			setResearchSummary(res.summary);
			setResearchCitations(res.sources ?? []);
			setResearchAt(res.retrievedAt);
			setProduct((prev) => {
				if (!prev) return prev;
				if (!res.savedSources?.length) return prev;
				const existing = prev.sources ?? [];
				const seen = new Set(existing.map((s) => s.id));
				const merged = [...res.savedSources.filter((s) => !seen.has(s.id)), ...existing];
				return {
					...prev,
					sources: merged
				};
			});
			showToast("Web research updated with citations.", "success");
		} catch (err) {
			setResearchError(err instanceof Error ? err.message : "Web research failed.");
		} finally {
			setResearchLoading(false);
		}
	};
	const handleEnrich = async () => {
		if (!product) return;
		setEnrichLoading(true);
		setResearchError(null);
		setEnrichFeedback(null);
		try {
			const res = await enrichProductDetails(product.id);
			setProduct(res.product);
			if (res.summary) setResearchSummary(res.summary);
			if (res.sources?.length) setResearchCitations(res.sources);
			setResearchAt(res.retrievedAt);
			if (res.product.mrp && Number(res.product.mrp) > 0 && !priceInput) setPriceInput(String(res.product.mrp));
			const parts = [];
			if (res.imagesAdded > 0) parts.push(`${res.imagesAdded} real photo${res.imagesAdded === 1 ? "" : "s"} added`);
			if (res.fieldsUpdated.length > 0) parts.push(`${res.fieldsUpdated.length} field${res.fieldsUpdated.length === 1 ? "" : "s"} updated`);
			const msg = parts.length > 0 ? `Fetched from ${res.sourcesChecked.join(", ") || "online sources"}: ${parts.join(" · ")}.` : `Checked ${res.sourcesChecked.join(", ") || "online sources"} — no missing fields or new photos found.`;
			setEnrichFeedback(msg);
			showToast(parts.length > 0 ? `Updated: ${parts.join(", ")}.` : "Already up to date.", "success");
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Could not fetch company details and photos.";
			setResearchError(msg);
			showToast(msg, "error");
		} finally {
			setEnrichLoading(false);
		}
	};
	if (loading) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-8 w-32" }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-32 w-full" }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-48 w-full" })
		]
	});
	if (error || !product || !views || !goalAnalysis) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
			to: "/products",
			className: "inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-ink-primary",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "h-3.5 w-3.5" }), " Back to products"]
		}), /* @__PURE__ */ import_jsx_runtime.jsx(ErrorState, {
			message: error ?? "Product not found.",
			onRetry: () => void loadProduct()
		})]
	});
	const unitLabel = product.servingSizeUnit ?? product.quantityUnit ?? "g";
	const baseServingQty = views.servingG ?? 100;
	const modeNote = mode === "per100" ? `Per 100 ${unitLabel === "ml" ? "ml" : "g"}` : mode === "perServing" ? product.servingSize ? `Per serving (${product.servingSize} ${unitLabel}${product.servingSizeLabel ? ` · ${product.servingSizeLabel}` : ""})` : "Per serving (serving size not declared)" : mode === "perPackage" ? product.netQuantity ? `Entire package (${product.netQuantity} ${product.quantityUnit ?? unitLabel})` : "Entire package (net quantity not declared)" : `Custom portion (${safeCustomQty} ${unitLabel})`;
	const fitColor = goalAnalysis.goalFitLabel === "Strong fit" ? "text-accent-lime" : goalAnalysis.goalFitLabel === "Occasional / caution" ? "text-accent-coral" : goalAnalysis.goalFitLabel === "Moderate fit" ? "text-accent-amber" : "text-ink-secondary";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-4 max-w-3xl pb-12",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
					to: "/products",
					className: "inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-ink-primary",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(ArrowLeft, { className: "h-3.5 w-3.5" }), " Back to products"]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => void handleAddToMyProducts(),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " My Products"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => void handleToggleFavorite(),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Star, { className: `h-3.5 w-3.5 ${product.isFavorite ? "fill-accent-amber text-accent-amber" : ""}` }), product.isFavorite ? "Saved" : "Save"]
					})]
				})]
			}),
			(() => {
				const gallery = product.productImagesJson ?? [];
				const safeIdx = gallery.length > 0 ? Math.min(activeImageIdx, gallery.length - 1) : 0;
				const activePhotoUrl = gallery[safeIdx];
				const photoLabels = product.sourceMetadataJson?.["photoLabelsJson"] && typeof product.sourceMetadataJson["photoLabelsJson"] === "object" ? product.sourceMetadataJson["photoLabelsJson"] : {};
				const officialSiteRaw = product.sourceMetadataJson?.["officialWebsiteUrl"];
				const officialSiteUrl = typeof officialSiteRaw === "string" && officialSiteRaw.startsWith("https://") ? officialSiteRaw : null;
				const lastEnrichedAt = typeof product.sourceMetadataJson?.["lastEnrichedAt"] === "string" ? product.sourceMetadataJson["lastEnrichedAt"] : null;
				return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-4 sm:p-5 space-y-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex gap-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => activePhotoUrl && setLightboxOpen(true),
									disabled: !activePhotoUrl,
									"aria-label": activePhotoUrl ? "Inspect product photo full size" : void 0,
									className: `group relative h-24 w-24 sm:h-28 sm:w-28 rounded-card border border-border-subtle bg-bg shrink-0 overflow-hidden ${activePhotoUrl ? "cursor-zoom-in" : "cursor-default"}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(ProductPhoto, {
										src: activePhotoUrl,
										alt: product.productName,
										category: product.category,
										brand: product.brand
									}), activePhotoUrl && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "absolute bottom-1.5 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-bg/85 text-ink-primary border border-border-subtle opacity-90 group-hover:opacity-100",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(ZoomIn, { className: "h-3 w-3" })
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex-1 min-w-0",
									children: [
										product.brand && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-xs font-medium text-accent-lime",
											children: product.brand
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
											className: "text-lg sm:text-xl font-semibold tracking-tight text-ink-primary leading-snug",
											children: product.productName
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("p", {
											className: "text-xs text-ink-secondary mt-1",
											children: [
												product.flavour,
												product.variant,
												product.netQuantity ? `${product.netQuantity} ${product.quantityUnit ?? ""}` : null,
												product.mrp ? `₹${product.mrp} MRP` : null
											].filter(Boolean).join(" · ") || "Packaged product"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted",
											children: [
												/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: "inline-flex items-center gap-1 text-ink-secondary",
													children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "h-3.5 w-3.5 text-accent-lime" }), VERIFICATION_LABELS[product.verificationStatus] ?? product.verificationStatus]
												}),
												product.barcode && /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
													className: "font-mono",
													children: ["GTIN ", product.barcode]
												}),
												product.vegStatus && product.vegStatus !== "unknown" && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "capitalize",
													children: product.vegStatus.replace("_", " ")
												})
											]
										})
									]
								})]
							}),
							gallery.length > 1 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1.5 pt-1 border-t border-border-subtle/70",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center justify-between text-[11px] text-ink-muted",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
										"Real pack & label photos (",
										gallery.length,
										")"
									] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: photoLabels[activePhotoUrl] ?? "Product photo" })]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex gap-2 overflow-x-auto pb-1",
									children: gallery.map((imgUrl, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
										type: "button",
										onClick: () => setActiveImageIdx(idx),
										className: `relative h-16 w-16 rounded-control border shrink-0 overflow-hidden bg-bg transition-colors ${idx === safeIdx ? "border-accent-lime ring-1 ring-accent-lime/60" : "border-border-subtle hover:border-ink-muted"}`,
										title: photoLabels[imgUrl] ?? `Photo ${idx + 1}`,
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
											src: imgUrl,
											alt: `${product.productName} ${photoLabels[imgUrl] ?? idx + 1}`,
											referrerPolicy: "no-referrer",
											className: "h-full w-full object-cover"
										}), photoLabels[imgUrl] && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "absolute inset-x-0 bottom-0 bg-bg/85 px-1 py-0.5 text-[9px] text-ink-primary truncate text-center",
											children: photoLabels[imgUrl].replace(" label", "")
										})]
									}, imgUrl))
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle/70",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-[11px] text-ink-muted min-w-0",
									children: lastEnrichedAt ? /* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: ["Last synced ", new Date(lastEnrichedAt).toLocaleDateString()] }) : /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Pull real pack photos & company info from Open Food Facts, USDA & brand pages." })
								}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									loading: enrichLoading,
									onClick: () => void handleEnrich(),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: `h-3.5 w-3.5 ${enrichLoading ? "animate-spin" : ""}` }), "Fetch company details & photos"]
								})]
							}),
							enrichFeedback && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "rounded-control border border-accent-lime/30 bg-accent-lime/10 px-3 py-2 text-[11px] text-ink-primary",
								children: enrichFeedback
							})
						]
					}),
					(product.manufacturer || product.brandOwner || product.marketer || product.importer || product.customerCare || product.description || officialSiteUrl) && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-4 sm:p-5 space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Building2, { className: "h-4 w-4 text-accent-lime shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("h2", {
										className: "text-sm font-semibold text-ink-primary",
										children: "Official company details"
									})]
								}), officialSiteUrl && /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
									href: officialSiteUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center gap-1 text-xs font-medium text-accent-lime hover:underline",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Visit brand site" }), /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-3 w-3 shrink-0" })]
								})]
							}),
							product.description && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-ink-secondary leading-relaxed",
								children: product.description
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs pt-1",
								children: [
									["Brand owner", product.brandOwner],
									["Manufacturer", product.manufacturer],
									["Marketer", product.marketer],
									["Importer", product.importer],
									["Country of origin", product.countryOfOrigin],
									["Customer care", product.customerCare]
								].filter(([, val]) => Boolean(val)).map(([label, val]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-[11px] text-ink-muted",
										children: label
									}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
										className: "text-ink-primary break-words",
										children: val
									})]
								}, String(label)))
							})
						]
					}),
					lightboxOpen && activePhotoUrl && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4",
						onClick: () => setLightboxOpen(false),
						role: "dialog",
						"aria-modal": "true",
						"aria-label": "Product photo viewer",
						children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "relative max-w-3xl w-full flex flex-col items-center gap-3",
							onClick: (e) => e.stopPropagation(),
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "w-full flex items-center justify-between text-xs text-ink-secondary",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: photoLabels[activePhotoUrl] ?? "Product photo" }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => setLightboxOpen(false),
										className: "inline-flex h-8 w-8 items-center justify-center rounded-control border border-border-subtle bg-surface text-ink-primary hover:bg-bg",
										"aria-label": "Close photo viewer",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-4 w-4" })
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("img", {
									src: activePhotoUrl,
									alt: product.productName,
									referrerPolicy: "no-referrer",
									className: "max-h-[75vh] w-auto rounded-card border border-border-subtle bg-bg object-contain"
								}),
								gallery.length > 1 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "flex gap-2 overflow-x-auto max-w-full py-1",
									children: gallery.map((u, idx) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => setActiveImageIdx(idx),
										className: `h-12 w-12 rounded-control border overflow-hidden shrink-0 ${idx === safeIdx ? "border-accent-lime" : "border-border-subtle opacity-70 hover:opacity-100"}`,
										children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
											src: u,
											alt: `View ${idx + 1}`,
											referrerPolicy: "no-referrer",
											className: "h-full w-full object-cover"
										})
									}, u))
								})
							]
						})
					})
				] });
			})(),
			allergenMatches.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-card border border-accent-coral/50 bg-accent-coral/10 p-3.5 flex items-start gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-5 w-5 text-accent-coral shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "text-xs",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-semibold text-accent-coral",
						children: "Allergy warning based on your profile"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
						className: "mt-1 list-disc pl-4 space-y-0.5 text-ink-primary",
						children: allergenMatches.map((m, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: m }, i))
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Nutrition calculator"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-[11px] text-ink-muted",
							children: modeNote
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(SegmentedControl, {
						className: "w-full overflow-x-auto",
						value: mode,
						onChange: setMode,
						options: [
							{
								value: "per100",
								label: `Per 100${unitLabel === "ml" ? "ml" : "g"}`
							},
							{
								value: "perServing",
								label: "Per serving"
							},
							{
								value: "perPackage",
								label: "Per pack"
							},
							{
								value: "custom",
								label: "Custom"
							}
						]
					}),
					mode === "custom" && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "max-w-[200px]",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: `Custom quantity (${unitLabel})`,
							type: "number",
							step: "1",
							min: "1",
							value: customQty,
							onChange: (e) => setCustomQty(e.target.value)
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
						children: [
							{
								label: "Energy",
								value: fmtShort(activeMap.kcal, " kcal")
							},
							{
								label: "Protein",
								value: fmtShort(activeMap.protein_g, "g")
							},
							{
								label: "Carbs",
								value: fmtShort(activeMap.carbs_g, "g")
							},
							{
								label: "Total fat",
								value: fmtShort(activeMap.fat_g, "g")
							},
							{
								label: "Sugars",
								value: fmtShort(activeMap.sugars_g, "g")
							},
							{
								label: "Added sugar",
								value: fmtShort(activeMap.added_sugars_g, "g")
							},
							{
								label: "Fiber",
								value: fmtShort(activeMap.fiber_g, "g")
							},
							{
								label: "Sodium",
								value: fmtShort(activeMap.sodium_mg, " mg")
							}
						].map((stat) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-control border border-border-subtle bg-bg p-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-ink-muted",
								children: stat.label
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-base font-mono font-semibold tabular-nums text-ink-primary mt-0.5",
								children: stat.value
							})]
						}, stat.label))
					}),
					Object.values(activeMap).every((v) => v === null || v === void 0) && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-ink-muted",
						children: [MISSING_COPY, "."]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 sm:p-5 space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-end justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-sm font-semibold text-ink-primary",
						children: "Add to today's food log"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-[11px] text-ink-muted mt-0.5",
						children: [
							"Uses verified nutrition values scaled by serving weight (",
							baseServingQty,
							" ",
							unitLabel,
							"/serving)."
						]
					})] }), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "w-40",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Select, {
							label: "Meal slot",
							value: mealSlot,
							onChange: (e) => setMealSlot(e.target.value),
							children: MEAL_SLOTS.map((s) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: s.value,
								children: s.label
							}, s.value))
						})
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "secondary",
							loading: logging,
							onClick: () => void handleLogPortion(baseServingQty * .5, `0.5× serving`),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " 0.5× srv"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							loading: logging,
							onClick: () => void handleLogPortion(baseServingQty, `1× serving`),
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }),
								" 1× srv (",
								baseServingQty,
								unitLabel,
								")"
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "secondary",
							loading: logging,
							onClick: () => void handleLogPortion(baseServingQty * 2, `2× serving`),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " 2× srv"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							variant: "secondary",
							loading: logging,
							onClick: () => void handleLogPortion(safeCustomQty, `${safeCustomQty} ${unitLabel}`),
							children: [
								"Log custom (",
								safeCustomQty,
								unitLabel,
								")"
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 sm:p-5 space-y-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-start justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Goal-fit product analysis"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-[11px] text-ink-muted mt-0.5",
							children: [
								"Separate from your meal Plate Score — evaluates this item against your",
								" ",
								(profile?.goalType ?? "recomp").replace("_", " "),
								" goal."
							]
						})] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: `text-sm font-semibold ${fitColor}`,
							children: goalAnalysis.goalFitLabel
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-ink-secondary leading-relaxed",
						children: goalAnalysis.summary
					}),
					goalAnalysis.proteinPer100Kcal !== null && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs font-mono tabular-nums text-ink-primary",
						children: [
							"Protein efficiency: ",
							goalAnalysis.proteinPer100Kcal,
							"g / 100 kcal"
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs",
						children: [goalAnalysis.advantages.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-control border border-border-subtle bg-bg p-3 space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-semibold text-accent-lime",
								children: "Advantages"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
								className: "list-disc pl-4 space-y-0.5 text-ink-secondary",
								children: goalAnalysis.advantages.map((a, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: a }, i))
							})]
						}), goalAnalysis.considerations.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-control border border-border-subtle bg-bg p-3 space-y-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-semibold text-accent-amber",
								children: "Considerations"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
								className: "list-disc pl-4 space-y-0.5 text-ink-secondary",
								children: goalAnalysis.considerations.map((c, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: c }, i))
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 sm:p-5 space-y-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-wrap items-start justify-between gap-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-sm font-semibold text-ink-primary",
						children: "Value for money"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-ink-muted mt-0.5",
						children: product.netQuantity && product.netQuantity > 0 ? `Based on ${product.netQuantity} ${product.quantityUnit ?? "g"} pack weight.` : "Add pack weight or price to calculate protein per ₹100."
					})] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: `text-xs font-semibold ${valueMetrics.valueLabel === "Elite value" || valueMetrics.valueLabel === "Good value" ? "text-accent-lime" : valueMetrics.valueLabel === "Premium" ? "text-accent-amber" : "text-ink-secondary"}`,
						children: valueMetrics.valueLabel
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-4 gap-3 items-end",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Price paid / MRP (₹)",
							type: "number",
							min: "1",
							step: "1",
							placeholder: "e.g. 1999",
							value: priceInput,
							onChange: (e) => setPriceInput(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-control border border-border-subtle bg-bg px-3 py-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[10px] text-ink-muted",
								children: "Protein / ₹100"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-mono font-semibold tabular-nums text-ink-primary mt-0.5",
								children: valueMetrics.proteinPer100Inr !== null ? `${valueMetrics.proteinPer100Inr}g` : "—"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-control border border-border-subtle bg-bg px-3 py-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[10px] text-ink-muted",
								children: "Cost / 25g protein"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-mono font-semibold tabular-nums text-ink-primary mt-0.5",
								children: valueMetrics.inrPer25gProtein !== null ? `₹${valueMetrics.inrPer25gProtein}` : "—"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-control border border-border-subtle bg-bg px-3 py-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[10px] text-ink-muted",
								children: "Cost / serving"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-mono font-semibold tabular-nums text-ink-primary mt-0.5",
								children: valueMetrics.costPerServingInr !== null ? `₹${valueMetrics.costPerServingInr}` : "—"
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Collapsible, {
				title: "Full macro & micronutrient table",
				subtitle: modeNote,
				defaultOpen: false,
				children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "divide-y divide-border-subtle/70 text-xs",
					children: ALL_NUTRITION_FIELDS.map((field) => {
						const val = activeMap[field.key];
						const missing = typeof val !== "number" || !Number.isFinite(val);
						return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "py-2 flex items-start justify-between gap-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-ink-secondary",
								children: field.label
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: `text-right ${missing ? "text-ink-muted text-[11px]" : "font-mono tabular-nums text-ink-primary"}`,
								children: fmtVal(val, field.unit)
							})]
						}, field.key);
					})
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Collapsible, {
				title: "Ingredients breakdown",
				subtitle: ingredients.length > 0 ? `${ingredients.length} listed in label order` : "Not declared",
				defaultOpen: true,
				children: product.ingredientsText ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-3 text-xs",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-ink-secondary leading-relaxed",
						children: product.ingredientsText
					}), ingredients.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "divide-y divide-border-subtle/70 border-t border-border-subtle pt-1",
						children: ingredients.map((ing, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "py-2 space-y-0.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-baseline justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "font-medium text-ink-primary",
										children: [
											i + 1,
											". ",
											ing.name
										]
									}), ing.category && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-[11px] text-ink-muted",
										children: ing.category
									})]
								}),
								ing.purpose && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-ink-secondary",
									children: ing.purpose
								}),
								ing.note && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-accent-amber",
									children: ing.note
								})
							]
						}, i))
					})]
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "text-xs text-ink-muted",
					children: [MISSING_COPY, "."]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Collapsible, {
				title: "Additives & INS / E-numbers",
				subtitle: additives.length > 0 ? `${additives.length} detected` : "None identified in label text",
				children: additives.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "divide-y divide-border-subtle/70 text-xs",
					children: additives.map((ad) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "py-2 space-y-0.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-ink-primary font-medium",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-mono text-accent-lime mr-2",
								children: ad.code
							}), ad.name]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-[11px] text-ink-secondary",
							children: [
								ad.function,
								" — ",
								ad.purpose
							]
						})]
					}, ad.code))
				}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "text-xs text-ink-muted",
					children: "No INS/E-number additive codes were detected on the available label text."
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Collapsible, {
				title: "Allergens & dietary labels",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-3 text-xs",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-semibold text-ink-primary mb-1",
							children: "Contains (declared)"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-secondary",
							children: product.allergensJson?.length ? product.allergensJson.join(", ") : "Unknown / not declared on source"
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-semibold text-ink-primary mb-1",
							children: "May contain / traces"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-secondary",
							children: product.tracesJson?.length ? product.tracesJson.join(", ") : "Not declared"
						})] }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-semibold text-ink-primary mb-1",
							children: "Labels & tags"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-ink-secondary",
							children: product.labelsJson?.length ? product.labelsJson.join(", ") : "None listed"
						})] })
					]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Collapsible, {
				title: "Indian packet & FSSAI regulatory details",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-3 text-xs",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-control border border-border-subtle bg-bg p-2.5 flex items-start gap-2 text-[11px] text-ink-secondary",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Info, { className: "h-3.5 w-3.5 text-ink-muted shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Displaying a printed FSSAI license number only records what appears on the label or source — it does not verify active registration or certify legal compliance." })]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "divide-y divide-border-subtle/70",
						children: [
							["FSSAI License No.", product.fssaiLicenseNumber],
							["Manufacturer", product.manufacturer],
							["Brand owner", product.brandOwner],
							["Marketer", product.marketer],
							["Importer", product.importer],
							["Address", product.manufacturerAddress],
							["Country of origin", product.countryOfOrigin],
							["MRP", product.mrp ? `₹${product.mrp}` : null],
							["Batch / lot no.", product.batchNumber],
							["Mfg date", product.manufacturingDate],
							["Packing date", product.packagingDate],
							["Best before", product.bestBeforeDate],
							["Expiry date", product.expiryDate],
							["Customer care", product.customerCare]
						].map(([label, val]) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "py-2 flex items-start justify-between gap-4",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-ink-secondary shrink-0",
								children: label
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: `text-right ${val ? "text-ink-primary font-mono" : "text-ink-muted text-[11px]"}`,
								children: val ?? MISSING_COPY
							})]
						}, String(label)))
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Collapsible, {
				title: "Packaging, storage & preparation",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2.5 text-xs",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-semibold text-ink-primary",
						children: "Storage instructions"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-ink-secondary mt-0.5",
						children: product.storageInstructions ?? MISSING_COPY
					})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "font-semibold text-ink-primary",
						children: "Preparation instructions"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-ink-secondary mt-0.5",
						children: product.preparationInstructions ?? MISSING_COPY
					})] })]
				})
			}),
			product.conflictsJson && product.conflictsJson.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(Collapsible, {
				title: `Source conflicts detected (${product.conflictsJson.length})`,
				subtitle: "Differences recorded between sources",
				defaultOpen: true,
				children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "space-y-2.5 text-xs",
					children: product.conflictsJson.map((c, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-control border border-accent-amber/40 bg-accent-amber/10 p-3 space-y-1",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-semibold text-accent-amber",
								children: c.label
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-ink-primary font-mono",
								children: [
									c.existingSource,
									": ",
									c.existingValue ?? "N/A",
									" vs. ",
									c.incomingSource,
									": ",
									c.incomingValue ?? "N/A"
								]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[11px] text-ink-muted",
								children: ["Recorded ", new Date(c.detectedAt).toLocaleString()]
							})
						]
					}, i))
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 sm:p-5 space-y-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Web research & source history"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-ink-muted mt-0.5",
							children: "Searches public brand and regulator pages with clickable citations."
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							loading: researchLoading,
							onClick: () => void handleResearch(),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Globe, { className: "h-3.5 w-3.5" }), " Research online"]
						})]
					}),
					researchError && /* @__PURE__ */ import_jsx_runtime.jsx(ErrorState, {
						message: researchError,
						onRetry: () => void handleResearch()
					}),
					researchSummary && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-control border border-border-subtle bg-bg p-3.5 space-y-2.5 text-xs",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-primary whitespace-pre-wrap leading-relaxed",
								children: researchSummary
							}),
							researchCitations.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "pt-2 border-t border-border-subtle space-y-1.5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-semibold text-ink-secondary",
									children: "Citations"
								}), researchCitations.map((cit, i) => /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
									href: cit.url,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "flex items-center gap-1.5 text-accent-lime hover:underline break-all",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-3 w-3 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: cit.title || cit.url })]
								}, `${cit.url}-${i}`))]
							}),
							researchAt && /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[11px] text-ink-muted",
								children: ["Retrieved ", new Date(researchAt).toLocaleString()]
							})
						]
					}),
					product.sources && product.sources.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "divide-y divide-border-subtle/70 text-xs pt-1",
						children: product.sources.map((src) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "py-2 flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [src.sourceUrl ? /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
									href: src.sourceUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center gap-1 font-medium text-accent-lime hover:underline break-all",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: src.sourceName }), /* @__PURE__ */ import_jsx_runtime.jsx(ExternalLink, { className: "h-3 w-3 shrink-0" })]
								}) : /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "font-medium text-ink-primary",
									children: src.sourceName
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-ink-muted mt-0.5 capitalize",
									children: src.sourceType.replace("_", " ")
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-[11px] text-ink-muted font-mono shrink-0",
								children: new Date(src.retrievedAt).toLocaleDateString()
							})]
						}, src.id))
					})
				]
			})
		]
	});
}
export { ProductDetailPage as default };
