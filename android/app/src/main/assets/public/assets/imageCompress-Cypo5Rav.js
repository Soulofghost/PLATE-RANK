import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { c as Input, d as Select, n as BottomSheet, p as Textarea, r as Button } from "./index-D5vo46TO.js";
import { t as require_jsx_runtime } from "./vendor-react-DjRt5kwW.js";
import { m as require_react } from "./vendor-charts-BxCR4jOT.js";
import { P as ImageUp, T as RefreshCw, et as Camera, l as TriangleAlert, v as ShieldCheck, x as Search } from "./vendor-icons-BYmJMzB9.js";
import { n as PRODUCT_CATEGORIES } from "./productAnalysis-DRMeCzrY.js";
import { t as Html5Qrcode } from "./vendor-scanner-DXYZ0r8P.js";
// src/components/BarcodeScanner.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function BarcodeScanner({ onDetected, busy }) {
	const containerId = "platerank-barcode-reader";
	const scannerRef = import_react.useRef(null);
	const fileInputRef = import_react.useRef(null);
	const mountedRef = import_react.useRef(true);
	const [scanning, setScanning] = import_react.useState(false);
	const [facingMode, setFacingMode] = import_react.useState("environment");
	const [manualCode, setManualCode] = import_react.useState("");
	const [error, setError] = import_react.useState(null);
	const stopCamera = async () => {
		const instance = scannerRef.current;
		scannerRef.current = null;
		try {
			if (instance && instance.isScanning) await instance.stop();
		} catch {}
		try {
			instance?.clear();
		} catch {}
		if (mountedRef.current) setScanning(false);
	};
	import_react.useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
			stopCamera();
		};
	}, []);
	const startCamera = async (mode = facingMode) => {
		setError(null);
		await stopCamera();
		try {
			const qr = new Html5Qrcode(containerId);
			scannerRef.current = qr;
			await qr.start({ facingMode: mode }, {
				fps: 10,
				qrbox: (viewfinderWidth, viewfinderHeight) => {
					const minEdge = Math.max(100, Math.min(viewfinderWidth, viewfinderHeight));
					return {
						width: Math.min(240, Math.floor(minEdge * .85)),
						height: Math.min(150, Math.floor(minEdge * .55))
					};
				}
			}, async (decodedText) => {
				await stopCamera();
				onDetected(decodedText.trim());
			}, () => {});
			if (mountedRef.current) setScanning(true);
		} catch (err) {
			const raw = err instanceof Error ? err.message : "";
			if (/NotAllowedError|PermissionDenied|permission/i.test(raw)) setError("Camera permission denied. Allow camera access in your browser or app settings, or use From image / manual entry below.");
			else if (/NotFoundError|DevicesNotFound/i.test(raw)) setError("No camera found on this device. Use From image or manual barcode entry below.");
			else setError(raw ? `Camera unavailable: ${raw}. Use image upload or manual entry below.` : "Unable to start camera scanner.");
			if (mountedRef.current) setScanning(false);
		}
	};
	const toggleCamera = () => {
		const next = facingMode === "environment" ? "user" : "environment";
		setFacingMode(next);
		if (scanning) startCamera(next);
	};
	const handleFile = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setError(null);
		await stopCamera();
		try {
			const qr = new Html5Qrcode(containerId);
			scannerRef.current = qr;
			onDetected((await qr.scanFile(file, false)).trim());
		} catch {
			setError("No barcode found in that image. Try cropping closer or entering the digits manually.");
		} finally {
			e.target.value = "";
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "rounded-card border border-border-subtle bg-bg overflow-hidden min-h-[210px] flex flex-col items-center justify-center relative",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					id: containerId,
					className: "w-full"
				}), !scanning && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "absolute inset-0 flex flex-col items-center justify-center p-4 text-center",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-7 w-7 text-ink-muted mb-2" }),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-ink-secondary mb-3",
							children: "Scan EAN-13, UPC, or packaged food barcodes"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-center gap-2",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								onClick: () => void startCamera(),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-3.5 w-3.5" }), " Start camera"]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								variant: "secondary",
								onClick: () => fileInputRef.current?.click(),
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ImageUp, { className: "h-3.5 w-3.5" }), " From image"]
							})]
						})
					]
				})]
			}),
			scanning && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					variant: "secondary",
					onClick: toggleCamera,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, { className: "h-3.5 w-3.5" }), " Switch camera"]
				}), /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
					size: "sm",
					variant: "danger",
					onClick: () => void stopCamera(),
					children: "Stop"
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				ref: fileInputRef,
				type: "file",
				accept: "image/*",
				className: "hidden",
				onChange: handleFile
			}),
			error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-accent-coral",
				children: error
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
				onSubmit: (e) => {
					e.preventDefault();
					if (manualCode.trim().length >= 4) onDetected(manualCode.trim());
				},
				className: "flex items-end gap-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex-1",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
						label: "Manual barcode entry",
						placeholder: "e.g. 8901058851298",
						value: manualCode,
						onChange: (e) => setManualCode(e.target.value),
						inputMode: "numeric"
					})
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					type: "submit",
					variant: "secondary",
					loading: busy,
					disabled: manualCode.trim().length < 4,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, { className: "h-4 w-4" }), " Lookup"]
				})]
			})
		]
	});
}
// src/components/PacketScanReviewSheet.tsx
function PacketScanReviewSheet({ open, onClose, draft, existingProductId, frontImageDataUrl, nutritionImageDataUrl, ingredientImageDataUrl, saving = false, onConfirm }) {
	const [productName, setProductName] = import_react.useState("");
	const [brand, setBrand] = import_react.useState("");
	const [category, setCategory] = import_react.useState("");
	const [flavour, setFlavour] = import_react.useState("");
	const [variant, setVariant] = import_react.useState("");
	const [barcode, setBarcode] = import_react.useState("");
	const [netQty, setNetQty] = import_react.useState("");
	const [qtyUnit, setQtyUnit] = import_react.useState("g");
	const [servingSize, setServingSize] = import_react.useState("");
	const [servingUnit, setServingUnit] = import_react.useState("g");
	const [servingLabel, setServingLabel] = import_react.useState("");
	const [servingsPerPack, setServingsPerPack] = import_react.useState("");
	const [vegStatus, setVegStatus] = import_react.useState("unknown");
	const [kcal100, setKcal100] = import_react.useState("");
	const [p100, setP100] = import_react.useState("");
	const [c100, setC100] = import_react.useState("");
	const [sug100, setSug100] = import_react.useState("");
	const [addedSug100, setAddedSug100] = import_react.useState("");
	const [fib100, setFib100] = import_react.useState("");
	const [f100, setF100] = import_react.useState("");
	const [sat100, setSat100] = import_react.useState("");
	const [trans100, setTrans100] = import_react.useState("");
	const [sod100, setSod100] = import_react.useState("");
	const [kcalSrv, setKcalSrv] = import_react.useState("");
	const [pSrv, setPSrv] = import_react.useState("");
	const [cSrv, setCSrv] = import_react.useState("");
	const [sugSrv, setSugSrv] = import_react.useState("");
	const [fSrv, setFSrv] = import_react.useState("");
	const [ingredientsText, setIngredientsText] = import_react.useState("");
	const [allergensText, setAllergensText] = import_react.useState("");
	const [tracesText, setTracesText] = import_react.useState("");
	const [fssai, setFssai] = import_react.useState("");
	const [manufacturer, setManufacturer] = import_react.useState("");
	const [country, setCountry] = import_react.useState("");
	const [mrp, setMrp] = import_react.useState("");
	const [batch, setBatch] = import_react.useState("");
	const [bestBefore, setBestBefore] = import_react.useState("");
	const [storage, setStorage] = import_react.useState("");
	const toStr = (v) => v === null || v === void 0 ? "" : String(v);
	const parseOptNum = (s) => {
		const trimmed = s.trim();
		if (!trimmed) return null;
		const n = Number(trimmed);
		return Number.isFinite(n) && n >= 0 ? n : null;
	};
	import_react.useEffect(() => {
		if (!open || !draft) return;
		setProductName(draft.productName ?? "");
		setBrand(draft.brand ?? "");
		setCategory(draft.category ?? "");
		setFlavour(draft.flavour ?? "");
		setVariant(draft.variant ?? "");
		setBarcode(draft.barcode ?? "");
		setNetQty(toStr(draft.netQuantity));
		setQtyUnit(draft.quantityUnit ?? "g");
		setServingSize(toStr(draft.servingSize));
		setServingUnit(draft.servingSizeUnit ?? "g");
		setServingLabel(draft.servingSizeLabel ?? "");
		setServingsPerPack(toStr(draft.servingsPerPack));
		setVegStatus(draft.vegStatus ?? "unknown");
		const n100 = draft.nutritionPer100gJson ?? {};
		setKcal100(toStr(n100.kcal));
		setP100(toStr(n100.protein_g));
		setC100(toStr(n100.carbs_g));
		setSug100(toStr(n100.sugars_g));
		setAddedSug100(toStr(n100.added_sugars_g));
		setFib100(toStr(n100.fiber_g));
		setF100(toStr(n100.fat_g));
		setSat100(toStr(n100.sat_fat_g));
		setTrans100(toStr(n100.trans_fat_g));
		setSod100(toStr(n100.sodium_mg));
		const nsrv = draft.nutritionPerServingJson ?? {};
		setKcalSrv(toStr(nsrv.kcal));
		setPSrv(toStr(nsrv.protein_g));
		setCSrv(toStr(nsrv.carbs_g));
		setSugSrv(toStr(nsrv.sugars_g));
		setFSrv(toStr(nsrv.fat_g));
		setIngredientsText(draft.ingredientsText ?? "");
		setAllergensText((draft.allergensJson ?? []).join(", "));
		setTracesText((draft.tracesJson ?? []).join(", "));
		setFssai(draft.fssaiLicenseNumber ?? "");
		setManufacturer(draft.manufacturer ?? draft.brandOwner ?? "");
		setCountry(draft.countryOfOrigin ?? "");
		setMrp(toStr(draft.mrp));
		setBatch(draft.batchNumber ?? "");
		setBestBefore(draft.bestBeforeDate ?? draft.expiryDate ?? "");
		setStorage(draft.storageInstructions ?? "");
	}, [open, draft]);
	if (!draft) return null;
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!productName.trim()) return;
		await onConfirm({
			existingProductId,
			barcode: barcode.trim() || null,
			productName: productName.trim(),
			brand: brand.trim() || null,
			category: category.trim() || null,
			flavour: flavour.trim() || null,
			variant: variant.trim() || null,
			netQuantity: parseOptNum(netQty),
			quantityUnit: qtyUnit || null,
			servingSize: parseOptNum(servingSize),
			servingSizeUnit: servingUnit || "g",
			servingSizeLabel: servingLabel.trim() || null,
			servingsPerPack: parseOptNum(servingsPerPack),
			nutritionPer100gJson: {
				kcal: parseOptNum(kcal100),
				protein_g: parseOptNum(p100),
				carbs_g: parseOptNum(c100),
				sugars_g: parseOptNum(sug100),
				added_sugars_g: parseOptNum(addedSug100),
				fiber_g: parseOptNum(fib100),
				fat_g: parseOptNum(f100),
				sat_fat_g: parseOptNum(sat100),
				trans_fat_g: parseOptNum(trans100),
				sodium_mg: parseOptNum(sod100)
			},
			nutritionPerServingJson: {
				kcal: parseOptNum(kcalSrv),
				protein_g: parseOptNum(pSrv),
				carbs_g: parseOptNum(cSrv),
				sugars_g: parseOptNum(sugSrv),
				fat_g: parseOptNum(fSrv)
			},
			ingredientsText: ingredientsText.trim() || null,
			allergensJson: allergensText.split(",").map((x) => x.trim()).filter(Boolean),
			tracesJson: tracesText.split(",").map((x) => x.trim()).filter(Boolean),
			vegStatus,
			fssaiLicenseNumber: fssai.trim() || null,
			manufacturer: manufacturer.trim() || null,
			countryOfOrigin: country.trim() || null,
			mrp: parseOptNum(mrp),
			batchNumber: batch.trim() || null,
			bestBeforeDate: bestBefore.trim() || null,
			storageInstructions: storage.trim() || null,
			frontImageDataUrl: frontImageDataUrl ?? null,
			nutritionImageDataUrl: nutritionImageDataUrl ?? null,
			ingredientImageDataUrl: ingredientImageDataUrl ?? null,
			userCorrectionsJson: { reviewedAt: (/* @__PURE__ */ new Date()).toISOString() }
		});
	};
	return /* @__PURE__ */ import_jsx_runtime.jsx(BottomSheet, {
		open,
		onClose,
		title: "Review extracted packet label",
		footer: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-[11px] text-ink-muted",
				children: "Leave unreadable fields blank rather than guessing."
			}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				type: "submit",
				form: "packet-review-form",
				loading: saving,
				disabled: !productName.trim(),
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "h-4 w-4" }), " Confirm & save"]
			})]
		}),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			id: "packet-review-form",
			onSubmit: (e) => void handleSubmit(e),
			className: "space-y-4",
			children: [
				draft.blurOrMissingWarnings && draft.blurOrMissingWarnings.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "rounded-control border border-accent-amber/40 bg-accent-amber/10 p-3 flex items-start gap-2.5 text-xs text-accent-amber",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-4 w-4 shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "font-semibold",
							children: "Some packet details were unclear or missing:"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("ul", {
							className: "list-disc pl-4 space-y-0.5",
							children: draft.blurOrMissingWarnings.map((w, i) => /* @__PURE__ */ import_jsx_runtime.jsx("li", { children: w }, i))
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Product name *",
							required: true,
							value: productName,
							onChange: (e) => setProductName(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Brand",
							value: brand,
							onChange: (e) => setBrand(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Flavour",
							value: flavour,
							onChange: (e) => setFlavour(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Variant",
							value: variant,
							onChange: (e) => setVariant(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
							label: "Category",
							value: category,
							onChange: (e) => setCategory(e.target.value),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: "",
								children: "Select category"
							}), PRODUCT_CATEGORIES.map((c) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: c,
								children: c
							}, c))]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Barcode / GTIN",
							value: barcode,
							onChange: (e) => setBarcode(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(Select, {
							label: "Veg / non-veg symbol",
							value: vegStatus,
							onChange: (e) => setVegStatus(e.target.value),
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "unknown",
									children: "Unknown / not visible"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "vegetarian",
									children: "Vegetarian"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "vegan",
									children: "Vegan"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("option", {
									value: "non_vegetarian",
									children: "Non-vegetarian"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Net quantity",
							type: "number",
							step: "0.1",
							min: "0",
							value: netQty,
							onChange: (e) => setNetQty(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
							label: "Quantity unit",
							value: qtyUnit,
							onChange: (e) => setQtyUnit(e.target.value),
							children: [
								"g",
								"ml",
								"kg",
								"l",
								"tabs",
								"pieces"
							].map((u) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: u,
								children: u
							}, u))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Serving size",
							type: "number",
							step: "0.1",
							min: "0",
							value: servingSize,
							onChange: (e) => setServingSize(e.target.value)
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Select, {
							label: "Serving unit",
							value: servingUnit,
							onChange: (e) => setServingUnit(e.target.value),
							children: [
								"g",
								"ml",
								"scoop",
								"tablet",
								"piece",
								"sachet"
							].map((u) => /* @__PURE__ */ import_jsx_runtime.jsx("option", {
								value: u,
								children: u
							}, u))
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Servings per pack",
							type: "number",
							step: "0.1",
							min: "0",
							value: servingsPerPack,
							onChange: (e) => setServingsPerPack(e.target.value)
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-2 border-t border-border-subtle space-y-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-xs font-semibold text-ink-secondary",
						children: "Nutrition per 100g / 100ml"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-2 sm:grid-cols-5 gap-2",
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
								label: "Sugars (g)",
								type: "number",
								step: "0.1",
								min: "0",
								value: sug100,
								onChange: (e) => setSug100(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Added sug",
								type: "number",
								step: "0.1",
								min: "0",
								value: addedSug100,
								onChange: (e) => setAddedSug100(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Fiber (g)",
								type: "number",
								step: "0.1",
								min: "0",
								value: fib100,
								onChange: (e) => setFib100(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Fat (g)",
								type: "number",
								step: "0.1",
								min: "0",
								value: f100,
								onChange: (e) => setF100(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Sat fat",
								type: "number",
								step: "0.1",
								min: "0",
								value: sat100,
								onChange: (e) => setSat100(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Trans fat",
								type: "number",
								step: "0.1",
								min: "0",
								value: trans100,
								onChange: (e) => setTrans100(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Sodium mg",
								type: "number",
								step: "1",
								min: "0",
								value: sod100,
								onChange: (e) => setSod100(e.target.value)
							})
						]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-2 border-t border-border-subtle space-y-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
						className: "text-xs font-semibold text-ink-secondary",
						children: "Nutrition per serving (if printed)"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-2 sm:grid-cols-5 gap-2",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "kcal",
								type: "number",
								step: "0.1",
								min: "0",
								value: kcalSrv,
								onChange: (e) => setKcalSrv(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Protein (g)",
								type: "number",
								step: "0.1",
								min: "0",
								value: pSrv,
								onChange: (e) => setPSrv(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Carbs (g)",
								type: "number",
								step: "0.1",
								min: "0",
								value: cSrv,
								onChange: (e) => setCSrv(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Sugars (g)",
								type: "number",
								step: "0.1",
								min: "0",
								value: sugSrv,
								onChange: (e) => setSugSrv(e.target.value)
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Fat (g)",
								type: "number",
								step: "0.1",
								min: "0",
								value: fSrv,
								onChange: (e) => setFSrv(e.target.value)
							})
						]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-2 border-t border-border-subtle space-y-3",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Textarea, {
						label: "Ingredients (exact label order)",
						rows: 3,
						value: ingredientsText,
						onChange: (e) => setIngredientsText(e.target.value)
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Declared allergens (comma-separated)",
							value: allergensText,
							onChange: (e) => setAllergensText(e.target.value)
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "May contain / traces",
							value: tracesText,
							onChange: (e) => setTracesText(e.target.value)
						})]
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-2 border-t border-border-subtle space-y-3",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "text-xs font-semibold text-ink-secondary",
							children: "Indian packet & manufacturer details"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "FSSAI License No.",
									value: fssai,
									onChange: (e) => setFssai(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Manufacturer / brand owner",
									value: manufacturer,
									onChange: (e) => setManufacturer(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Country of origin",
									value: country,
									onChange: (e) => setCountry(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "MRP (₹)",
									type: "number",
									step: "0.01",
									min: "0",
									value: mrp,
									onChange: (e) => setMrp(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Batch / lot number",
									value: batch,
									onChange: (e) => setBatch(e.target.value)
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Best before / expiry",
									value: bestBefore,
									onChange: (e) => setBestBefore(e.target.value)
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
							label: "Storage instructions",
							value: storage,
							onChange: (e) => setStorage(e.target.value)
						})
					]
				})
			]
		})
	});
}
// src/lib/imageCompress.ts
var MAX_DIMENSION = 1024;
var THUMB_DIMENSION = 420;
var MAX_BYTES = 4194304;
async function compressMealImage(file) {
	const bitmap = await loadImageBitmap(file);
	try {
		if (!bitmap.width || !bitmap.height) throw new Error("Image dimensions could not be read. Please try another photo.");
		const { width, height } = fitInside(bitmap.width, bitmap.height, MAX_DIMENSION);
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("Canvas 2D context unavailable on this device.");
		ctx.drawImage(bitmap, 0, 0, width, height);
		let mimeType = "image/webp";
		let blob = await canvasToBlob(canvas, mimeType, .78);
		if (!blob || blob.type !== "image/webp") {
			mimeType = "image/jpeg";
			blob = await canvasToBlob(canvas, mimeType, .78);
		}
		if (!blob) throw new Error("Could not encode compressed image.");
		if (blob.size > MAX_BYTES) {
			blob = await canvasToBlob(canvas, "image/jpeg", .62);
			mimeType = "image/jpeg";
		}
		if (!blob || blob.size > MAX_BYTES) throw new Error("Image exceeds the 4 MB limit even after compression.");
		const dataUrl = await blobToDataUrl(blob);
		const base64 = dataUrl.split(",")[1] ?? "";
		const thumb = fitInside(bitmap.width, bitmap.height, THUMB_DIMENSION);
		const thumbCanvas = document.createElement("canvas");
		thumbCanvas.width = thumb.width;
		thumbCanvas.height = thumb.height;
		const tctx = thumbCanvas.getContext("2d");
		let thumbnailDataUrl = "";
		if (tctx) {
			tctx.drawImage(bitmap, 0, 0, thumb.width, thumb.height);
			const thumbBlob = await canvasToBlob(thumbCanvas, "image/jpeg", .62);
			if (thumbBlob) thumbnailDataUrl = await blobToDataUrl(thumbBlob);
		}
		canvas.width = 0;
		canvas.height = 0;
		thumbCanvas.width = 0;
		thumbCanvas.height = 0;
		return {
			base64,
			mimeType,
			blob,
			byteSize: blob.size,
			dataUrl,
			thumbnailDataUrl
		};
	} finally {
		if ("close" in bitmap && typeof bitmap.close === "function") bitmap.close();
	}
}
function fitInside(w, h, maxDim) {
	if (w <= maxDim && h <= maxDim) return {
		width: w,
		height: h
	};
	const scale = maxDim / Math.max(w, h);
	return {
		width: Math.round(w * scale),
		height: Math.round(h * scale)
	};
}
async function loadImageBitmap(file) {
	if (typeof createImageBitmap === "function") try {
		return await createImageBitmap(file);
	} catch {}
	return new Promise((resolve, reject) => {
		const img = new Image();
		const url = URL.createObjectURL(file);
		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve(img);
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(/* @__PURE__ */ new Error("Unsupported or corrupted image file."));
		};
		img.src = url;
	});
}
function canvasToBlob(canvas, mime, quality) {
	return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}
function blobToDataUrl(blob) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => resolve(String(reader.result));
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Failed to read image data."));
		reader.readAsDataURL(blob);
	});
}
export { PacketScanReviewSheet as n, BarcodeScanner as r, compressMealImage as t };
