import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { m as require_react } from "./vendor-charts-BxCR4jOT.js";
import { t as require_jsx_runtime } from "./vendor-react-DjRt5kwW.js";
// src/assets/images/prod_whey_protein_1797674796258.jpg
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var prod_whey_protein_1797674796258_default = "/assets/prod_whey_protein_1797674796258-DsM8J5tA.jpg";
// src/assets/images/prod_peanut_butter_1797674795248.jpg
var prod_peanut_butter_1797674795248_default = "/assets/prod_peanut_butter_1797674795248-DB6sxWXR.jpg";
// src/assets/images/prod_oats_cereal_1797674796031.jpg
var prod_oats_cereal_1797674796031_default = "/assets/prod_oats_cereal_1797674796031-CMCTMRA2.jpg";
// src/assets/images/prod_protein_bar_1797674796275.jpg
var prod_protein_bar_1797674796275_default = "/assets/prod_protein_bar_1797674796275-DhZSB72s.jpg";
// src/assets/images/prod_dairy_yogurt_1797674797209.jpg
var prod_dairy_yogurt_1797674797209_default = "/assets/prod_dairy_yogurt_1797674797209-DerBjddf.jpg";
// src/assets/images/prod_supplement_tub_1797674797684.jpg
var prod_supplement_tub_1797674797684_default = "/assets/prod_supplement_tub_1797674797684-CGLsWXmb.jpg";
// src/lib/productImages.ts
var STUDIO_CATEGORY_CARDS = [
	{
		label: "Whey & Protein",
		categoryValue: "Protein powder",
		image: prod_whey_protein_1797674796258_default
	},
	{
		label: "Peanut Butter",
		categoryValue: "Peanut butter",
		image: prod_peanut_butter_1797674795248_default
	},
	{
		label: "Oats & Cereal",
		categoryValue: "Oats & cereal",
		image: prod_oats_cereal_1797674796031_default
	},
	{
		label: "Bars & Snacks",
		categoryValue: "Protein bar",
		image: prod_protein_bar_1797674796275_default
	},
	{
		label: "Dairy & Yogurt",
		categoryValue: "Dairy & yogurt",
		image: prod_dairy_yogurt_1797674797209_default
	},
	{
		label: "Supplements",
		categoryValue: "Creatine & supplement",
		image: prod_supplement_tub_1797674797684_default
	}
];
function getProductStudioFallback(meta) {
	const hay = `${meta.productName ?? ""} ${meta.category ?? ""} ${meta.brand ?? ""}`.toLowerCase();
	if (/(peanut|nut butter|almond butter|cashew butter|spread|tahini)/.test(hay)) return prod_peanut_butter_1797674795248_default;
	if (/(oat|muesli|granola|cereal|porridge|cornflake|bran|millet)/.test(hay)) return prod_oats_cereal_1797674796031_default;
	if (/(bar|cookie|biscuit|wafer|chip|crisp|puff|cracker|brownie|bite)/.test(hay)) return prod_protein_bar_1797674796275_default;
	if (/(yogurt|yoghurt|curd|dahi|paneer|milk|cheese|kefir|lassi|dairy|buttermilk)/.test(hay)) return prod_dairy_yogurt_1797674797209_default;
	if (/(creatine|electrolyte|ors|bcaa|eaa|pre-workout|preworkout|glutamine|vitamin|omega|capsule|tablet|hydration)/.test(hay)) return prod_supplement_tub_1797674797684_default;
	if (/(whey|protein|isolate|concentrate|casein|gainer|mass|shake)/.test(hay)) return prod_whey_protein_1797674796258_default;
	return prod_supplement_tub_1797674797684_default;
}
// src/components/ProductPhoto.tsx
var import_jsx_runtime = require_jsx_runtime();
function ProductPhoto({ src, alt, category, brand, className = "" }) {
	const [failed, setFailed] = import_react.useState(false);
	import_react.useEffect(() => {
		setFailed(false);
	}, [src]);
	const fallback = getProductStudioFallback({
		productName: alt,
		category,
		brand
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx("img", {
		src: src && !failed ? src : fallback,
		alt,
		loading: "lazy",
		referrerPolicy: "no-referrer",
		onError: () => {
			if (!failed) setFailed(true);
		},
		className: `h-full w-full object-cover transition-transform duration-300 ${!src || failed ? "brightness-[0.98] contrast-[1.03]" : ""} ${className}`
	});
}
export { STUDIO_CATEGORY_CARDS as n, ProductPhoto as t };
