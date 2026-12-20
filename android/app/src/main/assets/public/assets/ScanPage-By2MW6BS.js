import { K as lookupBarcode, On as require_react, Q as saveMealLog, Sn as useNavigate, _n as Camera, b as cachedFoodToEditableItem, fn as RotateCcw, g as require_jsx_runtime, h as useAuth, jn as __toESM, l as SegmentedControl, m as useToast, n as Button, nt as scanPacketPhotos, q as lookupProductBarcode, r as Card, s as Input, u as Select, v as analyzePlatePhoto, wn as useSearchParams, x as confirmProductRecord, y as buildGoalContext, yn as createLucideIcon } from "./index-TRKnzsve.js";
import { i as ImageUp, n as PacketScanReviewSheet, r as BarcodeScanner, t as compressMealImage } from "./imageCompress-Cz0idKgy.js";
import { n as ScanBarcode } from "./search-BqcmiArf.js";
import { t as Upload } from "./upload-dMGs_S-Z.js";
import { f as todayIsoDate } from "./nutrition-CnF_C6x5.js";
import { t as MealConfirmSheet } from "./MealConfirmSheet-BcGHQwzd.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var FileText = createLucideIcon("file-text", [
	["path", {
		d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
		key: "1rqfz7"
	}],
	["path", {
		d: "M14 2v4a2 2 0 0 0 2 2h4",
		key: "tnqrlb"
	}],
	["path", {
		d: "M10 9H8",
		key: "b1mrlr"
	}],
	["path", {
		d: "M16 13H8",
		key: "t4e002"
	}],
	["path", {
		d: "M16 17H8",
		key: "z1uh3a"
	}]
]);
// src/pages/ScanPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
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
var OCR_SLOTS = [
	{
		slot: "front",
		title: "Front of pack"
	},
	{
		slot: "nutrition",
		title: "Nutrition facts"
	},
	{
		slot: "ingredients",
		title: "Ingredients"
	},
	{
		slot: "regulatory",
		title: "FSSAI / back"
	}
];
function ScanPage() {
	const { profile } = useAuth();
	const { showToast } = useToast();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const initialModeParam = searchParams.get("mode");
	const initialDateParam = searchParams.get("date");
	const [mode, setMode] = import_react.useState(initialModeParam === "barcode" || initialModeParam === "packet" ? initialModeParam : "plate");
	const cameraRef = import_react.useRef(null);
	const uploadRef = import_react.useRef(null);
	const ocrFileRefs = import_react.useRef({});
	const [mealType, setMealType] = import_react.useState("lunch");
	const [mealDate, setMealDate] = import_react.useState(initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam) ? initialDateParam : todayIsoDate());
	const [hintText, setHintText] = import_react.useState("");
	const [compressed, setCompressed] = import_react.useState(null);
	const [analyzing, setAnalyzing] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const [analysis, setAnalysis] = import_react.useState(null);
	const [sheetOpen, setSheetOpen] = import_react.useState(false);
	const [saving, setSaving] = import_react.useState(false);
	const [barcodeBusy, setBarcodeBusy] = import_react.useState(false);
	const [barcodeMiss, setBarcodeMiss] = import_react.useState(null);
	const [ocrPhotos, setOcrPhotos] = import_react.useState({});
	const [barcodeHint, setBarcodeHint] = import_react.useState("");
	const [ocrLoading, setOcrLoading] = import_react.useState(false);
	const [ocrError, setOcrError] = import_react.useState(null);
	const [ocrDraft, setOcrDraft] = import_react.useState(null);
	const [reviewOpen, setReviewOpen] = import_react.useState(false);
	const [confirmSaving, setConfirmSaving] = import_react.useState(false);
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
	const handleFile = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setError(null);
		setAnalysis(null);
		try {
			const c = await compressMealImage(file);
			setCompressed(c);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to process image.");
		} finally {
			e.target.value = "";
		}
	};
	const handleAnalyze = async () => {
		if (!compressed) return;
		setError(null);
		setAnalyzing(true);
		try {
			const res = await analyzePlatePhoto({
				imageBase64: compressed.base64,
				mimeType: compressed.mimeType,
				userGoalContext: goalContext,
				mealType,
				hintText: hintText.trim() || void 0
			});
			setAnalysis(res);
			setSheetOpen(true);
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Analysis failed. Please retry or log manually.";
			setError(msg);
			showToast(msg, "error");
		} finally {
			setAnalyzing(false);
		}
	};
	const handleConfirm = async (payload) => {
		setSaving(true);
		try {
			await saveMealLog({
				mealTitle: payload.mealTitle,
				mealType: payload.mealType,
				mealDate,
				items: payload.items,
				isRestaurantCooked: payload.isRestaurantCooked,
				oilGheeTbsp: payload.oilGheeTbsp,
				imageDataUrl: compressed?.thumbnailDataUrl || null,
				aiSwaps: analysis?.swaps ?? [],
				modelUsed: analysis?.modelUsed ?? null,
				notes: payload.notes || null
			});
			setSheetOpen(false);
			showToast("Meal saved.", "success");
			navigate("/");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save meal", "error");
		} finally {
			setSaving(false);
		}
	};
	const handleBarcodeDetected = async (code) => {
		setBarcodeBusy(true);
		setBarcodeMiss(null);
		try {
			const prodRes = await lookupProductBarcode(code);
			if (prodRes.found && prodRes.product) {
				showToast(`Found ${prodRes.product.productName}.`, "success");
				navigate(`/products/${prodRes.product.id}`);
				return;
			}
			const foodRes = await lookupBarcode(code);
			if (foodRes.found && foodRes.food) {
				const item = cachedFoodToEditableItem(foodRes.food);
				setAnalysis({
					mealTitle: foodRes.food.name,
					detectedCuisine: "Packaged",
					likelyHiddenOilOrSugar: false,
					hiddenFatNote: "",
					items: [item],
					swaps: []
				});
				setSheetOpen(true);
				return;
			}
			setBarcodeMiss(code);
			showToast("Barcode not found. Scan the packet label instead.", "info");
		} catch {
			setBarcodeMiss(code);
			showToast("Barcode lookup failed. Try Packet OCR.", "error");
		} finally {
			setBarcodeBusy(false);
		}
	};
	const handleSlotFile = async (slot, file) => {
		if (!file) return;
		setOcrError(null);
		try {
			const c = await compressMealImage(file);
			setOcrPhotos((prev) => ({
				...prev,
				[slot]: c
			}));
		} catch (err) {
			setOcrError(err instanceof Error ? err.message : "Could not process photo.");
		}
	};
	const handleExtractPacket = async () => {
		const entries = Object.entries(ocrPhotos).filter(([, img]) => Boolean(img?.base64));
		if (entries.length === 0) {
			setOcrError("Add at least one packet photo first.");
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
		} catch (err) {
			setOcrError(err instanceof Error ? err.message : "Label extraction failed.");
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
			showToast("Verified product saved.", "success");
			navigate(`/products/${saved.id}`);
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save product.", "error");
		} finally {
			setConfirmSaving(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 max-w-2xl",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
				className: "text-xl font-semibold tracking-tight text-ink-primary",
				children: "Scan"
			}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-ink-secondary mt-0.5",
				children: "One scanner for meal plates, product barcodes, and nutrition labels."
			})] }),
			/* @__PURE__ */ import_jsx_runtime.jsx(SegmentedControl, {
				value: mode,
				onChange: setMode,
				options: [
					{
						value: "plate",
						label: "Plate AI"
					},
					{
						value: "barcode",
						label: "Barcode"
					},
					{
						value: "packet",
						label: "Packet OCR"
					}
				]
			}),
			mode === "plate" && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-5 space-y-4",
				children: [
					!compressed ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "rounded-control border border-dashed border-border-strong bg-bg px-6 py-12 flex flex-col items-center text-center",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "h-12 w-12 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center text-accent-lime mb-3",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-6 w-6" })
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-medium text-ink-primary",
								children: "Snap your meal from above"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-ink-secondary mt-1 max-w-sm",
								children: "Works for dosa, idli, puttu, matta rice, Kerala curries, thalis, and gym meal prep."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex flex-wrap items-center justify-center gap-2.5 mt-5",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									onClick: () => cameraRef.current?.click(),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-4 w-4" }), " Take photo"]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									variant: "secondary",
									onClick: () => uploadRef.current?.click(),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(ImageUp, { className: "h-4 w-4" }), " Upload"]
								})]
							})
						]
					}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "relative rounded-control overflow-hidden border border-border-subtle bg-bg",
							children: /* @__PURE__ */ import_jsx_runtime.jsx("img", {
								src: compressed.dataUrl,
								alt: "Selected meal",
								referrerPolicy: "no-referrer",
								className: "w-full max-h-80 object-cover"
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between text-xs text-ink-muted font-mono tabular-nums",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", { children: [
								"Compressed · ",
								Math.round(compressed.byteSize / 1024),
								" KB"
							] }), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => {
									setCompressed(null);
									setAnalysis(null);
									setError(null);
								},
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "h-3.5 w-3.5" }), " Retake"]
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						ref: cameraRef,
						type: "file",
						accept: "image/*",
						capture: "environment",
						className: "hidden",
						onChange: handleFile
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("input", {
						ref: uploadRef,
						type: "file",
						accept: "image/*",
						className: "hidden",
						onChange: handleFile
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Log date",
								type: "date",
								value: mealDate,
								onChange: (e) => setMealDate(e.target.value || todayIsoDate())
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
								label: "Meal slot",
								value: mealType,
								onChange: (e) => setMealType(e.target.value),
								children: MEAL_TYPES.map((m) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: m.value,
									children: m.label
								}, m.value))
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Optional hint",
								placeholder: "e.g. 2 cups matta rice",
								value: hintText,
								onChange: (e) => setHintText(e.target.value)
							})
						]
					}),
					error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-accent-coral leading-relaxed",
						children: error
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						className: "w-full",
						disabled: !compressed,
						loading: analyzing,
						onClick: () => void handleAnalyze(),
						children: "Analyze plate"
					})
				]
			}),
			mode === "barcode" && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-5 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-start gap-2.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(ScanBarcode, { className: "h-5 w-5 text-accent-lime shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Unified barcode scanner"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-ink-secondary mt-0.5",
							children: "Checks your local cache, Open Food Facts India, and USDA Branded Foods in one scan."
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
								"No match for ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-mono text-ink-primary",
									children: barcodeMiss
								}),
								"."
							]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							onClick: () => {
								setBarcodeHint(barcodeMiss);
								setMode("packet");
							},
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(FileText, { className: "h-3.5 w-3.5" }), " Scan packet label"]
						})]
					})
				]
			}),
			mode === "packet" && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-5 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-sm font-semibold text-ink-primary",
						children: "Packet nutrition & label OCR"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-ink-secondary mt-0.5",
						children: "Snap 1–4 panels of any packet. You review every extracted field before saving."
					})] }),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "grid grid-cols-2 gap-3",
						children: OCR_SLOTS.map(({ slot, title }) => {
							const photo = ocrPhotos[slot];
							return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "space-y-1.5",
								children: [photo ? /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => ocrFileRefs.current[slot]?.click(),
									className: "relative block w-full group rounded-control overflow-hidden border border-border-subtle",
									"aria-label": `Replace ${title} photo`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
										src: photo.dataUrl,
										alt: title,
										className: "h-28 w-full object-cover"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "absolute inset-x-0 bottom-0 bg-black/65 px-2 py-1 text-[10px] font-medium text-white text-center",
										children: "Tap to replace"
									})]
								}) : /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => ocrFileRefs.current[slot]?.click(),
									className: "h-24 w-full rounded-control border border-dashed border-border-subtle bg-bg hover:border-accent-lime/50 flex flex-col items-center justify-center gap-1 text-ink-muted hover:text-ink-primary transition-colors",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Upload, { className: "h-4 w-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-[11px] font-medium",
										children: title
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									ref: (el) => {
										ocrFileRefs.current[slot] = el;
									},
									type: "file",
									accept: "image/*",
									className: "hidden",
									onChange: (e) => {
										const f = e.target.files?.[0];
										e.target.value = "";
										handleSlotFile(slot, f);
									}
								})]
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
					/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
						className: "w-full",
						loading: ocrLoading,
						disabled: Object.keys(ocrPhotos).length === 0,
						onClick: () => void handleExtractPacket(),
						children: "Extract label details"
					})
				]
			}),
			analysis && /* @__PURE__ */ import_jsx_runtime.jsx(MealConfirmSheet, {
				open: sheetOpen,
				onClose: () => setSheetOpen(false),
				sheetTitle: "Review & score meal",
				confirmLabel: "Save meal",
				initialTitle: analysis.mealTitle,
				initialMealType: mealType,
				initialItems: analysis.items,
				initialIsRestaurantCooked: analysis.likelyHiddenOilOrSugar,
				initialOilGheeTbsp: 0,
				initialNotes: analysis.hiddenFatNote || "",
				previewDataUrl: compressed?.thumbnailDataUrl ?? null,
				goalContext,
				swaps: analysis.swaps,
				saving,
				onConfirm: handleConfirm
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
			})
		]
	});
}
export { ScanPage as default };
