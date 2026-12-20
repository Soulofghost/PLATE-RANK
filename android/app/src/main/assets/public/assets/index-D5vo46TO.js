const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-firebase-CkfJi0AN.js","assets/rolldown-runtime-nwr4M8im.js","assets/vendor-capacitor-9rcs1U6g.js","assets/AuthPage-IdF0D020.js","assets/vendor-charts-BxCR4jOT.js","assets/vendor-react-DjRt5kwW.js","assets/vendor-icons-BYmJMzB9.js","assets/OnboardingPage-CRGtLV1z.js","assets/nutrition-CnF_C6x5.js","assets/TodayPage-mA5KbRdA.js","assets/MealConfirmSheet-DsWxod7t.js","assets/MealDetailModal-ItRSiUiX.js","assets/MealBuilderSheet-DHJA2PYP.js","assets/personalization-CLY7Q_Rs.js","assets/ScanPage-BPMCKCy3.js","assets/imageCompress-Cypo5Rav.js","assets/productAnalysis-DRMeCzrY.js","assets/vendor-scanner-DXYZ0r8P.js","assets/LogPage-B7USFbL-.js","assets/useDebounce-Dxe4Kvi2.js","assets/ProductsPage-DieqMsxz.js","assets/ProductPhoto-C13cAgz_.js","assets/ProductDetailPage-CQwUoPdZ.js","assets/intelligence-Ddgkfmcm.js","assets/HistoryPage-ITTF-X8v.js","assets/ProgressPage-B5C4l14O.js","assets/ProfilePage-C2udjjQA.js","assets/MePage-Dp5axwEP.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { a as Navigate, c as Routes, i as NavLink, l as useLocation, n as BrowserRouter, o as Outlet, p as require_client, s as Route, t as require_jsx_runtime, u as useNavigate } from "./vendor-react-DjRt5kwW.js";
import { a as __vitePreload, i as App$1, n as Style, o as Capacitor, r as SplashScreen, t as StatusBar } from "./vendor-capacitor-9rcs1U6g.js";
import { m as require_react } from "./vendor-charts-BxCR4jOT.js";
import { I as History, J as CircleAlert, M as LoaderCircle, N as Info, O as Package, et as Camera, l as TriangleAlert, n as X, nt as CalendarDays, o as User, ot as BookOpen, q as CircleCheck, r as WifiOff, u as TrendingUp, w as RotateCcw } from "./vendor-icons-BYmJMzB9.js";
import { a as onAuthStateChanged, c as signInWithRedirect, d as getApps, f as initializeApp, i as getRedirectResult, l as signOut, n as GoogleAuthProvider, o as signInWithCredential, r as getAuth, s as signInWithPopup, u as getApp } from "./vendor-firebase-CkfJi0AN.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// firebase-applet-config.json
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_client = require_client();
// src/lib/firebase.ts
var app = getApps().length ? getApp() : initializeApp({
	projectId: "reliable-now-glhpf",
	appId: "1:442993684029:web:b5e9afd2f51c9bfab70454",
	apiKey: "AIzaSyBNqedlpN6CoGNw1mjvzY9xz1rWPuVdF90",
	authDomain: "reliable-now-glhpf.firebaseapp.com",
	firestoreDatabaseId: "ai-studio-platerank-4ace0119-aca8-4557-bcf3-daae854f4f36",
	storageBucket: "reliable-now-glhpf.firebasestorage.app",
	messagingSenderId: "442993684029",
	measurementId: "",
	oAuthClientId: "442993684029-5q9l89lvrcvjvirbsqjhccs221d7mdes.apps.googleusercontent.com",
	recaptchaSiteKey: ""
});
var auth = getAuth(app);
var googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: "select_account" });
function resolveApiUrl(input) {
	if (/^https?:\/\//i.test(input)) return input;
	const base = "https://platerank-442993684029.asia-southeast1.run.app".trim().replace(/\/+$/, "") || (Capacitor.isNativePlatform() ? "https://platerank-442993684029.asia-southeast1.run.app" : "");
	if (!base) return input;
	return `${base}${input.startsWith("/") ? input : `/${input}`}`;
}
function isEmbeddedAndroidWebView() {
	if (Capacitor.isNativePlatform()) return false;
	if (typeof navigator === "undefined") return false;
	const ua = navigator.userAgent || "";
	return /Android/i.test(ua) && (/;\s*wv\)/i.test(ua) || /\bVersion\/[\d.]+\b.*Chrome\//i.test(ua));
}
function isStandalonePwa() {
	if (Capacitor.isNativePlatform()) return false;
	if (typeof window === "undefined") return false;
	return window.matchMedia?.("(display-mode: standalone)").matches === true || Boolean(navigator.standalone);
}
function formatAuthError(err) {
	const code = err && typeof err === "object" && "code" in err && typeof err.code === "string" ? err.code : "";
	const msg = err instanceof Error ? err.message : "";
	if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request" || /cancel/i.test(msg)) return "Sign-in cancelled. Tap Continue with Google to try again.";
	if (code === "auth/popup-blocked") return "Pop-up was blocked by your browser. Redirecting or try opening PlateRank in Chrome.";
	if (code === "auth/network-request-failed" || /network error|failed to fetch/i.test(msg)) return "Network error during sign-in. Check your internet connection and try again.";
	if (code === "auth/unauthorized-domain") return "This domain is not authorized in Firebase Authentication settings yet.";
	if (Capacitor.isNativePlatform()) {
		if (code === "CREDENTIAL_NOT_AVAILABLE" || /no credential|credential not available/i.test(msg)) return "No Google account available for Sign-In. Add a Google account in Android settings or verify your SHA-1 fingerprint and google-services.json in Firebase Console.";
		if (/developer error|10:|sha-?1|google-services/i.test(msg)) return "Android Google Sign-In is not configured for this build signature yet. Add this APK SHA-1 fingerprint and google-services.json in Firebase Console.";
		return msg || "Native Google Sign-In failed. Please try again.";
	}
	if (/disallowed_useragent/i.test(msg) || isEmbeddedAndroidWebView()) return "Google blocks sign-in inside embedded Android WebViews. Copy the link below and open PlateRank in Chrome to sign in and install the app.";
	return msg || "Google Sign-In failed. Please try again.";
}
async function completeRedirectSignIn() {
	if (Capacitor.isNativePlatform()) return null;
	try {
		await getRedirectResult(auth);
		return null;
	} catch (err) {
		return formatAuthError(err);
	}
}
async function signInWithGoogle() {
	if (Capacitor.isNativePlatform()) {
		const { FirebaseAuthentication } = await __vitePreload(async () => {
			const { FirebaseAuthentication } = await import("./vendor-firebase-CkfJi0AN.js").then((n) => n.t);
			return { FirebaseAuthentication };
		}, __vite__mapDeps([0,1,2]));
		const idToken = (await FirebaseAuthentication.signInWithGoogle({ useCredentialManager: true })).credential?.idToken;
		if (!idToken) throw new Error("Native Google Sign-In did not return an ID token. Verify google-services.json and SHA-1 configuration in Firebase Console.");
		const credential = GoogleAuthProvider.credential(idToken);
		await signInWithCredential(auth, credential);
		return "native";
	}
	if (isStandalonePwa()) {
		await signInWithRedirect(auth, googleAuthProvider);
		return "redirect";
	}
	try {
		await signInWithPopup(auth, googleAuthProvider);
		return "popup";
	} catch (err) {
		const code = err && typeof err === "object" && "code" in err && typeof err.code === "string" ? err.code : "";
		if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
			await signInWithRedirect(auth, googleAuthProvider);
			return "redirect";
		}
		throw err;
	}
}
async function logOut() {
	if (Capacitor.isNativePlatform()) try {
		const { FirebaseAuthentication } = await __vitePreload(async () => {
			const { FirebaseAuthentication } = await import("./vendor-firebase-CkfJi0AN.js").then((n) => n.t);
			return { FirebaseAuthentication };
		}, __vite__mapDeps([0,1,2]));
		await FirebaseAuthentication.signOut();
	} catch {}
	await signOut(auth);
}
var DEFAULT_FETCH_TIMEOUT_MS = 25e3;
async function authFetch(input, init = {}) {
	await auth.authStateReady();
	const user = auth.currentUser;
	if (!user) throw new Error("User must be signed in.");
	const token = await user.getIdToken();
	const headers = new Headers(init.headers);
	headers.set("Authorization", `Bearer ${token}`);
	try {
		const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
		if (tz) headers.set("x-user-timezone", tz);
	} catch {}
	if (typeof init.body === "string" && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
	const controller = Boolean(init.signal) ? null : new AbortController();
	const timeoutId = controller ? setTimeout(() => controller.abort(), DEFAULT_FETCH_TIMEOUT_MS) : null;
	const targetUrl = resolveApiUrl(input);
	try {
		return await fetch(targetUrl, {
			...init,
			headers,
			signal: init.signal ?? controller?.signal
		});
	} catch (err) {
		if (controller?.signal.aborted && err instanceof Error && err.name === "AbortError") throw new Error("Request timed out. Please check your connection and try again.");
		if (err instanceof TypeError && !navigator.onLine) throw new Error("You appear to be offline. Check your connection and try again.");
		throw err;
	} finally {
		if (timeoutId !== null) clearTimeout(timeoutId);
	}
}
// src/lib/id.ts
/**
* Generate a collision-resistant identifier without crashing in environments
* where global `crypto` or `crypto.randomUUID` is unavailable.
*/
function safeRandomId(prefix = "id") {
	try {
		if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
	} catch {}
	return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
// src/services/api.ts
async function parseJson(res) {
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
	return data;
}
async function fetchProfile() {
	return (await parseJson(await authFetch("/api/profile"))).profile;
}
async function updateProfile(patch) {
	return (await parseJson(await authFetch("/api/profile", {
		method: "PATCH",
		body: JSON.stringify(patch)
	}))).profile;
}
async function analyzePlatePhoto(params) {
	const data = await parseJson(await authFetch("/api/analyze-plate", {
		method: "POST",
		body: JSON.stringify(params)
	}));
	const items = (data.items ?? []).map((it, idx) => ({
		id: safeRandomId(`ai-${idx}`),
		name: String(it["name"] ?? "Food item"),
		localName: it["localName"] ? String(it["localName"]) : "",
		householdUnit: it["householdUnit"] ?? "g",
		householdQty: Number(it["householdQty"] ?? 1),
		estimatedGrams: Number(it["estimatedGrams"] ?? 100),
		kcal: Number(it["kcal"] ?? 0),
		proteinG: Number(it["proteinG"] ?? 0),
		carbsG: Number(it["carbsG"] ?? 0),
		fiberG: Number(it["fiberG"] ?? 0),
		sugarG: Number(it["sugarG"] ?? 0),
		fatG: Number(it["fatG"] ?? 0),
		satFatG: Number(it["satFatG"] ?? 0),
		sodiumMg: Number(it["sodiumMg"] ?? 0),
		potassiumMg: Number(it["potassiumMg"] ?? 0),
		calciumMg: Number(it["calciumMg"] ?? 0),
		ironMg: Number(it["ironMg"] ?? 0),
		vitaminCMg: Number(it["vitaminCMg"] ?? 0),
		isWholeFood: Boolean(it["isWholeFood"] ?? true),
		confidence: it["confidence"] ?? "medium",
		notes: String(it["notes"] ?? ""),
		source: "ai"
	}));
	return {
		mealTitle: data.mealTitle,
		detectedCuisine: data.detectedCuisine,
		likelyHiddenOilOrSugar: data.likelyHiddenOilOrSugar,
		hiddenFatNote: data.hiddenFatNote,
		items,
		swaps: data.swaps ?? [],
		modelUsed: data.modelUsed
	};
}
async function searchFoods(query, includeOnline = false) {
	const qs = new URLSearchParams();
	if (query.trim()) qs.set("q", query.trim());
	if (includeOnline) qs.set("online", "true");
	return parseJson(await authFetch(`/api/foods/search?${qs.toString()}`));
}
async function lookupBarcode(barcode) {
	const res = await authFetch("/api/foods/barcode", {
		method: "POST",
		body: JSON.stringify({ barcode })
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) return {
		found: false,
		error: data.error || "Barcode not found."
	};
	return {
		found: Boolean(data.found),
		food: data.food
	};
}
async function createCustomFood(food) {
	return (await parseJson(await authFetch("/api/foods/custom", {
		method: "POST",
		body: JSON.stringify(food)
	}))).food;
}
async function deleteCustomFood(foodId) {
	await parseJson(await authFetch(`/api/foods/custom/${foodId}`, { method: "DELETE" }));
}
async function seedStarterFoods() {
	return (await parseJson(await authFetch("/api/seed-starters", { method: "POST" }))).seeded;
}
function cachedFoodToEditableItem(food, grams) {
	const m = food.per100gMacrosJson ?? {};
	const micro = food.per100gMicrosJson ?? {};
	const servingG = grams ?? food.servingSizeG ?? 100;
	const effectiveScale = food.isRawEntry && food.cookedYieldFactor > 1 ? servingG / 100 / food.cookedYieldFactor : servingG / 100;
	return {
		id: safeRandomId("food"),
		name: food.name,
		localName: food.localName,
		householdUnit: food.householdUnit || "g",
		householdQty: Math.round(servingG / (food.servingSizeG || 100) * 10) / 10 || 1,
		estimatedGrams: servingG,
		kcal: Math.round((m.kcal ?? 0) * effectiveScale),
		proteinG: Math.round((m.protein_g ?? 0) * effectiveScale * 10) / 10,
		carbsG: Math.round((m.carbs_g ?? 0) * effectiveScale * 10) / 10,
		fiberG: Math.round((m.fiber_g ?? 0) * effectiveScale * 10) / 10,
		sugarG: Math.round((m.sugar_g ?? 0) * effectiveScale * 10) / 10,
		fatG: Math.round((m.fat_g ?? 0) * effectiveScale * 10) / 10,
		satFatG: Math.round((m.sat_fat_g ?? 0) * effectiveScale * 10) / 10,
		sodiumMg: Math.round((m.sodium_mg ?? 0) * effectiveScale),
		potassiumMg: Math.round((micro.potassium_mg ?? 0) * effectiveScale),
		calciumMg: Math.round((micro.calcium_mg ?? 0) * effectiveScale),
		ironMg: Math.round((micro.iron_mg ?? 0) * effectiveScale * 10) / 10,
		vitaminCMg: Math.round((micro.vitamin_c_mg ?? 0) * effectiveScale * 10) / 10,
		isWholeFood: m.is_whole_food !== false && (food.novaGroup == null || food.novaGroup <= 2),
		confidence: food.isEstimatedBaseline ? "medium" : "high",
		notes: food.isRawEntry && food.cookedYieldFactor > 1 ? `Adjusted with ${food.cookedYieldFactor}× cooked yield factor` : food.isEstimatedBaseline ? "Estimated baseline nutrition" : void 0,
		source: food.source
	};
}
async function saveMealLog(params) {
	return (await parseJson(await authFetch("/api/meals", {
		method: "POST",
		body: JSON.stringify(params)
	}))).meal;
}
async function fetchMealsForDate(mealDate) {
	return (await parseJson(await authFetch(`/api/meals?date=${encodeURIComponent(mealDate)}`))).meals;
}
async function fetchMealsInRange(fromDate, toDate) {
	return (await parseJson(await authFetch(`/api/meals?from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}`))).meals;
}
async function fetchAllMealsForExport() {
	return (await parseJson(await authFetch("/api/meals?export=true"))).meals;
}
async function updateMealLog(mealId, params) {
	return (await parseJson(await authFetch(`/api/meals/${mealId}`, {
		method: "PATCH",
		body: JSON.stringify(params)
	}))).meal;
}
async function deleteMealLog(mealId) {
	await parseJson(await authFetch(`/api/meals/${mealId}`, { method: "DELETE" }));
}
async function fetchDailyCheckin(date) {
	return (await parseJson(await authFetch(`/api/checkins?date=${encodeURIComponent(date)}`))).checkin;
}
async function fetchCheckinsInRange(fromDate) {
	return (await parseJson(await authFetch(`/api/checkins?from=${encodeURIComponent(fromDate)}`))).checkins;
}
async function upsertDailyCheckin(checkin) {
	return (await parseJson(await authFetch("/api/checkins", {
		method: "PUT",
		body: JSON.stringify(checkin)
	}))).checkin;
}
async function fetchSavedRecipes() {
	return (await parseJson(await authFetch("/api/recipes"))).recipes;
}
async function saveRecipe(recipe) {
	return (await parseJson(await authFetch("/api/recipes", {
		method: "POST",
		body: JSON.stringify(recipe)
	}))).recipe;
}
async function deleteRecipe(id) {
	await parseJson(await authFetch(`/api/recipes/${id}`, { method: "DELETE" }));
}
function buildGoalContext(profile, isTrainingDay) {
	return {
		goalType: profile.goalType,
		kcalTarget: isTrainingDay ? profile.kcalTarget : profile.restDayKcalTarget,
		proteinGTarget: profile.proteinGTarget,
		carbsGTarget: isTrainingDay ? profile.carbsGTarget : profile.restDayCarbsGTarget,
		fatGTarget: profile.fatGTarget,
		fiberGTarget: profile.fiberGTarget,
		lowCarbCeilingG: profile.lowCarbCeilingG,
		isTrainingDay
	};
}
async function searchProducts(params) {
	const qs = new URLSearchParams();
	if (params.q?.trim()) qs.set("q", params.q.trim());
	if (params.category?.trim()) qs.set("category", params.category.trim());
	if (params.filter && params.filter !== "all") qs.set("filter", params.filter);
	if (params.online) qs.set("online", "true");
	return parseJson(await authFetch(`/api/products/search?${qs.toString()}`));
}
async function lookupProductBarcode(barcode) {
	const res = await authFetch("/api/products/barcode", {
		method: "POST",
		body: JSON.stringify({ barcode })
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) return {
		found: false,
		error: data.error || "Product not found for this barcode."
	};
	return {
		found: Boolean(data.found),
		product: data.product
	};
}
async function scanPacketPhotos(params) {
	return parseJson(await authFetch("/api/products/scan-packet", {
		method: "POST",
		body: JSON.stringify(params)
	}));
}
async function confirmProductRecord(payload) {
	return (await parseJson(await authFetch("/api/products/confirm", {
		method: "POST",
		body: JSON.stringify(payload)
	}))).product;
}
async function researchProductOnline(productId) {
	return parseJson(await authFetch(`/api/products/${productId}/research`, {
		method: "POST",
		body: JSON.stringify({})
	}));
}
async function enrichProductDetails(productId) {
	return parseJson(await authFetch(`/api/products/${productId}/enrich`, {
		method: "POST",
		body: JSON.stringify({})
	}));
}
async function fetchProductDetail(productId) {
	return (await parseJson(await authFetch(`/api/products/${productId}`))).product;
}
async function seedCuratedProducts() {
	return parseJson(await authFetch("/api/products/seed-curated", { method: "POST" }));
}
async function fetchFavoriteProducts() {
	return (await parseJson(await authFetch("/api/products/favorites"))).products;
}
async function toggleFavoriteProduct(productId) {
	return (await parseJson(await authFetch(`/api/products/${productId}/favorite`, { method: "POST" }))).isFavorite;
}
async function fetchProductScanHistory() {
	return (await parseJson(await authFetch("/api/products/history"))).scans;
}
async function fetchMyProducts(params) {
	const qs = new URLSearchParams();
	if (params?.category && params.category !== "All") qs.set("category", params.category);
	if (params?.includeArchived) qs.set("archived", "true");
	return (await parseJson(await authFetch(`/api/personal/products?${qs.toString()}`))).products;
}
async function addMyProduct(payload) {
	return (await parseJson(await authFetch("/api/personal/products", {
		method: "POST",
		body: JSON.stringify(payload)
	}))).product;
}
async function updateMyProduct(id, patch) {
	return (await parseJson(await authFetch(`/api/personal/products/${id}`, {
		method: "PATCH",
		body: JSON.stringify(patch)
	}))).product;
}
async function deleteMyProduct(id) {
	await parseJson(await authFetch(`/api/personal/products/${id}`, { method: "DELETE" }));
}
async function saveMealTemplate(payload) {
	return (await parseJson(await authFetch("/api/personal/templates", {
		method: "POST",
		body: JSON.stringify(payload)
	}))).template;
}
async function markMealTemplateUsed(id) {
	await authFetch(`/api/personal/templates/${id}/used`, { method: "POST" }).catch(() => {});
}
async function fetchUserPreferences() {
	return (await parseJson(await authFetch("/api/personal/preferences"))).preferences;
}
async function saveUserPreferences(payload) {
	return (await parseJson(await authFetch("/api/personal/preferences", {
		method: "PUT",
		body: JSON.stringify(payload)
	}))).preferences;
}
async function resetUserPreferences() {
	await parseJson(await authFetch("/api/personal/preferences/reset", { method: "POST" }));
}
async function fetchStreaksOverview(today) {
	return (await parseJson(await authFetch(`/api/personal/streaks?today=${encodeURIComponent(today)}`))).overview;
}
async function updateStreakDay(payload) {
	return (await parseJson(await authFetch("/api/personal/streaks/day", {
		method: "PATCH",
		body: JSON.stringify(payload)
	}))).overview;
}
async function fetchHistoryCalendar(from, to) {
	return (await parseJson(await authFetch(`/api/personal/history/calendar?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`))).days;
}
async function importMealsCsv(rows, skipDuplicates = true) {
	return parseJson(await authFetch("/api/personal/import/meals", {
		method: "POST",
		body: JSON.stringify({
			rows,
			skipDuplicates
		})
	}));
}
async function importWeightsCsv(rows, skipDuplicates = true) {
	return parseJson(await authFetch("/api/personal/import/weights", {
		method: "POST",
		body: JSON.stringify({
			rows,
			skipDuplicates
		})
	}));
}
async function fetchDashboard(date, today) {
	return parseJson(await authFetch(`/api/personal/dashboard?${new URLSearchParams({
		date,
		today
	}).toString()}`));
}
async function parseMealText(params) {
	const data = await parseJson(await authFetch("/api/ai/parse-meal-text", {
		method: "POST",
		body: JSON.stringify(params)
	}));
	const items = (data.items ?? []).map((it, idx) => ({
		id: safeRandomId(`txt-${idx}`),
		name: String(it["name"] ?? "Food item"),
		localName: it["localName"] ? String(it["localName"]) : "",
		householdUnit: it["householdUnit"] ?? "g",
		householdQty: Number(it["householdQty"] ?? 1),
		estimatedGrams: Number(it["estimatedGrams"] ?? 100),
		kcal: Number(it["kcal"] ?? 0),
		proteinG: Number(it["proteinG"] ?? 0),
		carbsG: Number(it["carbsG"] ?? 0),
		fiberG: Number(it["fiberG"] ?? 0),
		sugarG: Number(it["sugarG"] ?? 0),
		fatG: Number(it["fatG"] ?? 0),
		satFatG: Number(it["satFatG"] ?? 0),
		sodiumMg: Number(it["sodiumMg"] ?? 0),
		potassiumMg: Number(it["potassiumMg"] ?? 0),
		calciumMg: Number(it["calciumMg"] ?? 0),
		ironMg: Number(it["ironMg"] ?? 0),
		vitaminCMg: Number(it["vitaminCMg"] ?? 0),
		isWholeFood: Boolean(it["isWholeFood"] ?? true),
		confidence: it["confidence"] ?? "medium",
		notes: String(it["notes"] ?? ""),
		source: "ai"
	}));
	return {
		mealTitle: data.mealTitle,
		detectedCuisine: data.detectedCuisine,
		likelyHiddenOilOrSugar: data.likelyHiddenOilOrSugar,
		hiddenFatNote: data.hiddenFatNote,
		items,
		swaps: data.swaps ?? [],
		modelUsed: data.modelUsed
	};
}
async function exportAllAccountData() {
	return parseJson(await authFetch("/api/account/export"));
}
async function deleteAccount() {
	await parseJson(await authFetch("/api/account", { method: "DELETE" }));
}
// src/contexts/AuthContext.tsx
var import_jsx_runtime = require_jsx_runtime();
var AuthContext = import_react.createContext({
	user: null,
	profile: null,
	loading: true,
	authError: null,
	clearAuthError: () => {},
	profileError: null,
	refreshProfile: async () => {},
	setProfile: () => {},
	signOut: async () => {}
});
function AuthProvider({ children }) {
	const [user, setUser] = import_react.useState(null);
	const [profile, setProfile] = import_react.useState(null);
	const [loading, setLoading] = import_react.useState(true);
	const [authError, setAuthError] = import_react.useState(null);
	const [profileError, setProfileError] = import_react.useState(null);
	const loadProfile = import_react.useCallback(async () => {
		setProfileError(null);
		try {
			const p = await fetchProfile();
			setProfile(p);
			try {
				localStorage.setItem("pr_profile", JSON.stringify(p));
			} catch {}
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Unable to load profile";
			setProfileError(msg);
			try {
				const cached = localStorage.getItem("pr_profile");
				if (cached) {
					const parsed = JSON.parse(cached);
					if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) setProfile(parsed);
				}
			} catch {}
		}
	}, []);
	import_react.useEffect(() => {
		let mounted = true;
		completeRedirectSignIn().then((redirectErr) => {
			if (mounted && redirectErr) setAuthError(redirectErr);
		});
		const unsub = onAuthStateChanged(auth, async (nextUser) => {
			if (!mounted) return;
			setUser(nextUser);
			if (nextUser) {
				setAuthError(null);
				await loadProfile();
			} else {
				setProfile(null);
				setProfileError(null);
				try {
					localStorage.removeItem("pr_profile");
				} catch {}
			}
			if (mounted) setLoading(false);
		});
		return () => {
			mounted = false;
			unsub();
		};
	}, [loadProfile]);
	const clearAuthError = import_react.useCallback(() => setAuthError(null), []);
	const refreshProfile = import_react.useCallback(async () => {
		if (auth.currentUser) await loadProfile();
	}, [loadProfile]);
	const signOut = import_react.useCallback(async () => {
		try {
			await logOut();
		} catch {}
		setProfile(null);
		setUser(null);
		try {
			localStorage.removeItem("pr_profile");
		} catch {}
	}, []);
	return /* @__PURE__ */ import_jsx_runtime.jsx(AuthContext.Provider, {
		value: {
			user,
			profile,
			loading,
			authError,
			clearAuthError,
			profileError,
			refreshProfile,
			setProfile,
			signOut
		},
		children
	});
}
var useAuth = () => import_react.useContext(AuthContext);
// src/contexts/ToastContext.tsx
var ToastContext = import_react.createContext({ showToast: () => {} });
function ToastProvider({ children }) {
	const [toasts, setToasts] = import_react.useState([]);
	const dismiss = import_react.useCallback((id) => {
		setToasts((prev) => prev.filter((t) => t.id !== id));
	}, []);
	const showToast = import_react.useCallback((message, variant = "info") => {
		const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
		setToasts((prev) => [...prev.slice(-2), {
			id,
			message,
			variant
		}]);
		setTimeout(() => dismiss(id), 3600);
	}, [dismiss]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(ToastContext.Provider, {
		value: { showToast },
		children: [children, /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "fixed top-4 right-4 left-4 sm:left-auto sm:w-80 z-[100] flex flex-col gap-2 pointer-events-none",
			"aria-live": "polite",
			children: toasts.map((t) => {
				const Icon = t.variant === "success" ? CircleCheck : t.variant === "error" ? TriangleAlert : Info;
				const tone = t.variant === "success" ? "border-accent-emerald/40 text-accent-emerald" : t.variant === "error" ? "border-accent-coral/40 text-accent-coral" : "border-border-strong text-ink-secondary";
				return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: `animate-pr-toast pointer-events-auto flex items-start gap-2.5 rounded-control border bg-bg-elevated px-3.5 py-2.5 text-sm shadow-lg ${tone}`,
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "h-4 w-4 shrink-0 mt-0.5" }),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "flex-1 text-ink-primary leading-snug text-xs",
							children: t.message
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => dismiss(t.id),
							className: "text-ink-muted hover:text-ink-primary",
							"aria-label": "Dismiss notification",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-3.5 w-3.5" })
						})
					]
				}, t.id);
			})
		})]
	});
}
var useToast = () => import_react.useContext(ToastContext);
// src/components/ErrorBoundary.tsx
var ErrorBoundary = class extends import_react.Component {
	constructor(..._args) {
		super(..._args);
		this.state = {
			hasError: false,
			message: ""
		};
		this.handleRetry = () => {
			this.setState({
				hasError: false,
				message: ""
			});
		};
		this.handleReload = () => {
			window.location.reload();
		};
	}
	static getDerivedStateFromError(error) {
		return {
			hasError: true,
			message: error?.message || "An unexpected display error occurred."
		};
	}
	componentDidCatch(error) {
		console.error("PlateRank UI error boundary caught:", error);
	}
	render() {
		if (this.state.hasError) {
			const isChunkError = /dynamically imported module|ChunkLoadError|Loading chunk/i.test(this.state.message);
			return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "min-h-dvh bg-bg text-ink-primary flex items-center justify-center p-6",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "w-full max-w-md rounded-card border border-border-subtle bg-bg-surface p-6 text-center space-y-4",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "mx-auto h-11 w-11 rounded-full bg-accent-coral/15 border border-accent-coral/30 flex items-center justify-center text-accent-coral",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "text-lg font-semibold tracking-tight",
								children: "Something went wrong"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-ink-secondary leading-relaxed",
								children: isChunkError ? "A fresh update is ready—tap Reload PlateRank to continue." : this.state.message
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-center gap-2",
							children: [!isChunkError && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: this.handleRetry,
								className: "inline-flex items-center justify-center gap-2 rounded-control border border-border-subtle bg-bg text-ink-primary font-medium text-sm px-4 min-h-[42px] hover:bg-bg-elevated transition-colors",
								children: "Try again"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: this.handleReload,
								className: "inline-flex items-center justify-center gap-2 rounded-control bg-accent-lime text-bg font-semibold text-sm px-4 min-h-[42px] hover:bg-accent-lime/90 transition-colors",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "h-4 w-4" }), "Reload PlateRank"]
							})]
						})
					]
				})
			});
		}
		return this.props.children;
	}
};
// src/hooks/useOnlineStatus.ts
function useOnlineStatus() {
	const [online, setOnline] = import_react.useState(() => typeof navigator !== "undefined" ? navigator.onLine : true);
	import_react.useEffect(() => {
		const on = () => setOnline(true);
		const off = () => setOnline(false);
		window.addEventListener("online", on);
		window.addEventListener("offline", off);
		return () => {
			window.removeEventListener("online", on);
			window.removeEventListener("offline", off);
		};
	}, []);
	return online;
}
// src/hooks/useCountUp.ts
function prefersReducedMotion() {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/**
* Smoothly animates a numeric value using requestAnimationFrame with an ease-out cubic curve.
* Immediately snaps when prefers-reduced-motion is active or when the target delta is zero.
*/
function useCountUp(target, durationMs = 420) {
	const safeTarget = Number.isFinite(target) ? target : 0;
	const [display, setDisplay] = import_react.useState(safeTarget);
	const previousRef = import_react.useRef(safeTarget);
	import_react.useEffect(() => {
		const startVal = previousRef.current;
		if (startVal === safeTarget || prefersReducedMotion() || durationMs <= 0) {
			previousRef.current = safeTarget;
			setDisplay(safeTarget);
			return;
		}
		let rafId = 0;
		const startTime = performance.now();
		const delta = safeTarget - startVal;
		const tick = (now) => {
			const elapsed = now - startTime;
			const t = Math.min(1, elapsed / durationMs);
			const eased = 1 - (1 - t) ** 3;
			const current = startVal + delta * eased;
			setDisplay(current);
			if (t < 1) rafId = window.requestAnimationFrame(tick);
			else {
				previousRef.current = safeTarget;
				setDisplay(safeTarget);
			}
		};
		rafId = window.requestAnimationFrame(tick);
		return () => {
			window.cancelAnimationFrame(rafId);
			previousRef.current = safeTarget;
		};
	}, [safeTarget, durationMs]);
	return display;
}
// src/components/ui/Primitives.tsx
function AnimatedNumber({ value, decimals = 0, prefix = "", suffix = "", durationMs = 420, className = "" }) {
	const animated = useCountUp(value, durationMs);
	const formatted = decimals > 0 ? animated.toFixed(decimals) : String(Math.round(animated));
	return /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
		className: `tabular-nums ${className}`,
		children: [
			prefix,
			formatted,
			suffix
		]
	});
}
function Button({ variant = "primary", size = "md", loading = false, className = "", children, disabled, ...props }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
		className: `inline-flex items-center justify-center gap-2 font-medium rounded-control transition-colors duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap shrink-0 ${{
			primary: "bg-accent-lime text-bg hover:bg-accent-lime/90 font-semibold",
			secondary: "bg-bg-elevated text-ink-primary border border-border-subtle hover:bg-bg-hover",
			ghost: "text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated",
			danger: "bg-accent-coral/15 text-accent-coral border border-accent-coral/30 hover:bg-accent-coral/25"
		}[variant]} ${{
			sm: "text-xs px-3 min-h-[36px]",
			md: "text-sm px-4 min-h-[42px]",
			lg: "text-sm px-5 min-h-[46px] font-semibold"
		}[size]} ${className}`,
		disabled: disabled || loading,
		...props,
		children: [loading && /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-4 w-4 animate-spin" }), children]
	});
}
function IconButton({ className = "", children, ...props }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
		className: `inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-control text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated transition-colors duration-150 active:scale-[0.96] disabled:opacity-40 ${className}`,
		...props,
		children
	});
}
function Card({ className = "", children, ...props }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: `rounded-card border border-border-subtle bg-bg-surface ${className}`,
		...props,
		children
	});
}
function Input({ label, error, className = "", id, ...props }) {
	const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-col gap-1.5 min-w-0",
		children: [
			label && /* @__PURE__ */ import_jsx_runtime.jsx("label", {
				htmlFor: inputId,
				className: "text-xs font-medium text-ink-secondary",
				children: label
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("input", {
				id: inputId,
				className: `w-full min-h-[42px] rounded-control border border-border-subtle bg-bg-elevated px-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-lime/60 transition-colors ${error ? "border-accent-coral/60" : ""} ${className}`,
				...props
			}),
			error && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-xs text-accent-coral",
				children: error
			})
		]
	});
}
function Select({ label, className = "", id, children, ...props }) {
	const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-col gap-1.5 min-w-0",
		children: [label && /* @__PURE__ */ import_jsx_runtime.jsx("label", {
			htmlFor: selectId,
			className: "text-xs font-medium text-ink-secondary",
			children: label
		}), /* @__PURE__ */ import_jsx_runtime.jsx("select", {
			id: selectId,
			className: `w-full min-h-[42px] rounded-control border border-border-subtle bg-bg-elevated px-3 text-sm text-ink-primary focus:border-accent-lime/60 ${className}`,
			...props,
			children
		})]
	});
}
function Textarea({ label, className = "", id, ...props }) {
	const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-col gap-1.5 min-w-0",
		children: [label && /* @__PURE__ */ import_jsx_runtime.jsx("label", {
			htmlFor: textareaId,
			className: "text-xs font-medium text-ink-secondary",
			children: label
		}), /* @__PURE__ */ import_jsx_runtime.jsx("textarea", {
			id: textareaId,
			className: `w-full rounded-control border border-border-subtle bg-bg-elevated px-3 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-accent-lime/60 ${className}`,
			...props
		})]
	});
}
function SegmentedControl({ options, value, onChange, className = "" }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: `inline-flex rounded-control border border-border-subtle bg-bg p-0.5 ${className}`,
		role: "tablist",
		children: options.map((opt) => {
			const active = opt.value === value;
			return /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				role: "tab",
				"aria-selected": active,
				onClick: () => onChange(opt.value),
				className: `flex-1 rounded-[6px] px-3 py-1.5 min-h-[34px] text-xs font-medium transition-all duration-150 active:scale-[0.97] whitespace-nowrap shrink-0 ${active ? "bg-bg-elevated text-ink-primary border border-border-subtle" : "text-ink-secondary hover:text-ink-primary border border-transparent"}`,
				children: opt.label
			}, opt.value);
		})
	});
}
function ProgressBar({ label, value, max, unit = "g", colorClass = "bg-accent-lime", warnOver = false }) {
	const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
	const over = max > 0 && value > max * 1.05;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex items-baseline justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-ink-secondary font-medium truncate",
				children: label
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
				className: "font-mono tabular-nums text-ink-primary font-medium shrink-0",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(AnimatedNumber, { value }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
					className: "text-ink-muted font-normal",
					children: [
						"/",
						Math.round(max),
						unit
					]
				})]
			})]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "h-1.5 w-full rounded-full bg-bg-elevated overflow-hidden",
			children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: `h-full w-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${warnOver && over ? "bg-accent-coral" : colorClass}`,
				style: { transform: `scaleX(${ratio})` }
			})
		})]
	});
}
function CircularProgress({ value, max, size = 140, stroke = 10, centerTop, centerBottom }) {
	const r = (size - stroke) / 2;
	const c = 2 * Math.PI * r;
	const ratio = max > 0 ? Math.min(1, value / max) : 0;
	const over = max > 0 && value > max * 1.05;
	const dashOffset = c * (1 - ratio);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "relative inline-flex items-center justify-center shrink-0",
		style: {
			width: size,
			height: size
		},
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("svg", {
			width: size,
			height: size,
			className: "-rotate-90",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: size / 2,
				cy: size / 2,
				r,
				fill: "none",
				stroke: "#22272D",
				strokeWidth: stroke
			}), /* @__PURE__ */ import_jsx_runtime.jsx("circle", {
				cx: size / 2,
				cy: size / 2,
				r,
				fill: "none",
				stroke: over ? "#F87171" : "#A3E635",
				strokeWidth: stroke,
				strokeLinecap: "round",
				strokeDasharray: c,
				strokeDashoffset: dashOffset,
				className: "transition-[stroke-dashoffset,stroke] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
			})]
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "absolute inset-0 flex flex-col items-center justify-center text-center px-2",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-2xl font-mono font-semibold tabular-nums tracking-tight text-ink-primary leading-none",
				children: centerTop
			}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
				className: "text-[11px] text-ink-secondary mt-1.5",
				children: centerBottom
			})]
		})]
	});
}
function BottomSheet({ open, onClose, title, children, footer, maxWidthClass = "sm:max-w-2xl" }) {
	import_react.useEffect(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape") onClose();
		};
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = "";
			window.removeEventListener("keydown", onKey);
		};
	}, [open, onClose]);
	if (!open) return null;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": title,
		children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "animate-pr-fade absolute inset-0 bg-black/75 backdrop-blur-[2px]",
			onClick: onClose
		}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: `animate-pr-sheet relative z-10 w-full ${maxWidthClass} max-h-[92dvh] flex flex-col rounded-t-2xl sm:rounded-card border border-border-subtle bg-bg-surface`,
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-3 shrink-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-sm font-semibold text-ink-primary truncate",
						children: title
					}), /* @__PURE__ */ import_jsx_runtime.jsx(IconButton, {
						onClick: onClose,
						"aria-label": "Close",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "h-4 w-4" })
					})]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "flex-1 overflow-y-auto px-5 py-4",
					children
				}),
				footer && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "border-t border-border-subtle px-5 py-3 pb-safe bg-bg-surface shrink-0",
					children: footer
				})
			]
		})]
	});
}
function Skeleton({ className = "" }) {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", { className: `animate-pulse rounded-control bg-bg-elevated ${className}` });
}
function EmptyState({ icon: Icon, title, description, action }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "flex flex-col items-center justify-center text-center py-10 px-4",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "h-10 w-10 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center text-ink-muted mb-3",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "h-5 w-5" })
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm font-medium text-ink-primary",
				children: title
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-ink-secondary mt-1 max-w-xs leading-relaxed",
				children: description
			}),
			action && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "mt-4",
				children: action
			})
		]
	});
}
function ErrorState({ message, onRetry }) {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "rounded-card border border-accent-coral/30 bg-accent-coral/10 p-4 flex items-start gap-3",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleAlert, { className: "h-4 w-4 text-accent-coral shrink-0 mt-0.5" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex-1 min-w-0",
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-sm text-ink-primary",
				children: message
			}), onRetry && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
				variant: "secondary",
				size: "sm",
				onClick: onRetry,
				className: "mt-2.5",
				children: "Retry"
			})]
		})]
	});
}
function OfflineBanner() {
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "bg-accent-amber/15 border-b border-accent-amber/30 px-4 py-1.5 text-xs text-accent-amber flex items-center justify-center gap-2",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(WifiOff, { className: "h-3.5 w-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Offline mode — showing cached records. Cloud sync paused." })]
	});
}
// src/layouts/AppLayout.tsx
var DESKTOP_NAV = [
	{
		to: "/",
		label: "Today",
		icon: CalendarDays,
		end: true
	},
	{
		to: "/scan",
		label: "Scan",
		icon: Camera,
		end: false
	},
	{
		to: "/log",
		label: "Log",
		icon: BookOpen,
		end: false
	},
	{
		to: "/products",
		label: "Products",
		icon: Package,
		end: false
	},
	{
		to: "/history",
		label: "History",
		icon: History,
		end: false
	},
	{
		to: "/progress",
		label: "Progress",
		icon: TrendingUp,
		end: false
	},
	{
		to: "/profile",
		label: "Profile",
		icon: User,
		end: false
	}
];
function AppLayout() {
	const online = useOnlineStatus();
	const location = useLocation();
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-dvh flex flex-col md:flex-row bg-bg",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("aside", {
				className: "hidden md:flex md:flex-col md:w-56 lg:w-60 shrink-0 border-r border-border-subtle bg-bg-surface sticky top-0 h-dvh",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2.5 px-5 h-16 border-b border-border-subtle",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
						src: "/icons/logo.png",
						alt: "PlateRank",
						className: "h-7 w-7 rounded-md shrink-0 object-cover"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "font-semibold tracking-tight text-ink-primary whitespace-nowrap shrink-0",
						children: "PlateRank"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsx("nav", {
					className: "flex-1 p-3 space-y-1",
					"aria-label": "Primary navigation",
					children: DESKTOP_NAV.map(({ to, label, icon: Icon, end }) => /* @__PURE__ */ import_jsx_runtime.jsxs(NavLink, {
						to,
						end,
						className: ({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-control text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${isActive ? "bg-bg-elevated text-accent-lime border border-border-subtle" : "text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated/60 border border-transparent"}`,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Icon, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: label })]
					}, to))
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex-1 min-w-0 flex flex-col",
				children: [!online && /* @__PURE__ */ import_jsx_runtime.jsx(OfflineBanner, {}), /* @__PURE__ */ import_jsx_runtime.jsx("main", {
					className: "flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-[max(1.25rem,env(safe-area-inset-top))] pb-24 md:pb-10",
					children: /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "animate-pr-page",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(Outlet, {})
					}, location.pathname)
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("nav", {
				"aria-label": "Mobile navigation",
				className: "md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border-subtle bg-bg-surface/95 backdrop-blur-md pb-safe",
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-5 items-end relative",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs(NavLink, {
							to: "/",
							end: true,
							className: ({ isActive }) => `flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors min-h-[56px] ${isActive ? "text-accent-lime" : "text-ink-muted hover:text-ink-primary"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(CalendarDays, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Today" })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(NavLink, {
							to: "/log",
							className: ({ isActive }) => `flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors min-h-[56px] ${isActive ? "text-accent-lime" : "text-ink-muted hover:text-ink-primary"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(BookOpen, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Log" })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "flex justify-center",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(NavLink, {
								to: "/scan",
								"aria-label": "Scan plate, barcode, or packet",
								className: ({ isActive }) => `-mt-5 flex h-13 w-13 flex-col items-center justify-center rounded-2xl border shadow-lg transition-transform active:scale-95 ${isActive ? "bg-accent-lime text-bg border-accent-lime" : "bg-accent-lime/95 text-bg border-bg-surface hover:bg-accent-lime"}`,
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-5 w-5" })
							})
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(NavLink, {
							to: "/products",
							className: ({ isActive }) => `flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors min-h-[56px] ${isActive ? "text-accent-lime" : "text-ink-muted hover:text-ink-primary"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Package, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Products" })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs(NavLink, {
							to: "/me",
							className: ({ isActive }) => `flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors min-h-[56px] ${isActive ? "text-accent-lime" : "text-ink-muted hover:text-ink-primary"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(User, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Me" })]
						})
					]
				})
			})
		]
	});
}
// src/lib/native.ts
var shellInitialized = false;
function initNativeShell() {
	if (shellInitialized || !Capacitor.isNativePlatform()) return;
	shellInitialized = true;
	(async () => {
		try {
			await StatusBar.setOverlaysWebView({ overlay: false });
			await StatusBar.setBackgroundColor({ color: "#0B0D0F" });
			await StatusBar.setStyle({ style: Style.Dark });
		} catch {}
		try {
			await new Promise((resolve) => requestAnimationFrame(() => resolve()));
			await SplashScreen.hide({ fadeOutDuration: 200 });
		} catch {}
	})();
}
/**
* Handles the Android hardware back button: closes open dialogs first,
* navigates back through router history, and exits only from root routes.
*/
function NativeBackButtonHandler() {
	const navigate = useNavigate();
	const location = useLocation();
	import_react.useEffect(() => {
		if (!Capacitor.isNativePlatform()) return;
		let active = true;
		const handlePromise = App$1.addListener("backButton", ({ canGoBack }) => {
			if (!active) return;
			if (document.querySelector("[role=\"dialog\"]")) {
				window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
				return;
			}
			if (location.pathname === "/" || location.pathname === "/auth") {
				App$1.exitApp();
				return;
			}
			if (canGoBack) navigate(-1);
			else navigate("/", { replace: true });
		});
		return () => {
			active = false;
			handlePromise.then((handle) => handle.remove()).catch(() => {});
		};
	}, [location.pathname, navigate]);
	return null;
}
// src/App.tsx
function lazyWithRetry(factory, retries = 2) {
	return import_react.lazy(async () => {
		let lastError;
		for (let attempt = 0; attempt <= retries; attempt++) try {
			return await factory();
		} catch (err) {
			lastError = err;
			if (attempt < retries) await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
		}
		throw lastError;
	});
}
var AuthPage = lazyWithRetry(() => __vitePreload(() => import("./AuthPage-IdF0D020.js"), __vite__mapDeps([3,1,4,5,6])));
var OnboardingPage = lazyWithRetry(() => __vitePreload(() => import("./OnboardingPage-CRGtLV1z.js"), __vite__mapDeps([7,1,4,5,8])));
var TodayPage = lazyWithRetry(() => __vitePreload(() => import("./TodayPage-mA5KbRdA.js"), __vite__mapDeps([9,1,4,5,6,8,10,11,12,13])));
var ScanPage = lazyWithRetry(() => __vitePreload(() => import("./ScanPage-BPMCKCy3.js"), __vite__mapDeps([14,1,4,5,6,15,16,17,8,10])));
var LogPage = lazyWithRetry(() => __vitePreload(() => import("./LogPage-B7USFbL-.js"), __vite__mapDeps([18,1,4,5,6,8,13,19,10,12])));
var ProductsPage = lazyWithRetry(() => __vitePreload(() => import("./ProductsPage-DieqMsxz.js"), __vite__mapDeps([20,1,4,5,6,15,16,17,12,8,13,21,19])));
var ProductDetailPage = lazyWithRetry(() => __vitePreload(() => import("./ProductDetailPage-CQwUoPdZ.js"), __vite__mapDeps([22,1,4,5,6,21,16,23])));
var HistoryPage = lazyWithRetry(() => __vitePreload(() => import("./HistoryPage-ITTF-X8v.js"), __vite__mapDeps([24,1,4,5,6,13,8,11,10])));
var ProgressPage = lazyWithRetry(() => __vitePreload(() => import("./ProgressPage-B5C4l14O.js"), __vite__mapDeps([25,1,4,5,6,23,8])));
var ProfilePage = lazyWithRetry(() => __vitePreload(() => import("./ProfilePage-C2udjjQA.js"), __vite__mapDeps([26,1,4,5,6,8,13,16])));
var MePage = lazyWithRetry(() => __vitePreload(() => import("./MePage-Dp5axwEP.js"), __vite__mapDeps([27,1,5,4,6,8])));
function FullScreenSpinner() {
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "min-h-dvh flex items-center justify-center bg-bg",
		children: /* @__PURE__ */ import_jsx_runtime.jsx(LoaderCircle, { className: "h-6 w-6 animate-spin text-accent-lime" })
	});
}
function ProtectedRoute({ children, allowIncompleteOnboarding = false }) {
	const { user, profile, loading } = useAuth();
	if (loading) return /* @__PURE__ */ import_jsx_runtime.jsx(FullScreenSpinner, {});
	if (!user) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
		to: "/auth",
		replace: true
	});
	if (!allowIncompleteOnboarding && profile && !profile.onboardingCompleted) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
		to: "/onboarding",
		replace: true
	});
	return /* @__PURE__ */ import_jsx_runtime.jsx(import_jsx_runtime.Fragment, { children });
}
function App() {
	return /* @__PURE__ */ import_jsx_runtime.jsx(ErrorBoundary, { children: /* @__PURE__ */ import_jsx_runtime.jsx(ToastProvider, { children: /* @__PURE__ */ import_jsx_runtime.jsx(AuthProvider, { children: /* @__PURE__ */ import_jsx_runtime.jsxs(BrowserRouter, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(NativeBackButtonHandler, {}), /* @__PURE__ */ import_jsx_runtime.jsx(import_react.Suspense, {
		fallback: /* @__PURE__ */ import_jsx_runtime.jsx(FullScreenSpinner, {}),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs(Routes, { children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
				path: "/auth",
				element: /* @__PURE__ */ import_jsx_runtime.jsx(AuthPage, {})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
				path: "/onboarding",
				element: /* @__PURE__ */ import_jsx_runtime.jsx(ProtectedRoute, {
					allowIncompleteOnboarding: true,
					children: /* @__PURE__ */ import_jsx_runtime.jsx(OnboardingPage, {})
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Route, {
				element: /* @__PURE__ */ import_jsx_runtime.jsx(ProtectedRoute, { children: /* @__PURE__ */ import_jsx_runtime.jsx(AppLayout, {}) }),
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(TodayPage, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/scan",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(ScanPage, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/log",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(LogPage, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/products",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(ProductsPage, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/products/:id",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(ProductDetailPage, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/history",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(HistoryPage, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/progress",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(ProgressPage, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/profile",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(ProfilePage, {})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
						path: "/me",
						element: /* @__PURE__ */ import_jsx_runtime.jsx(MePage, {})
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(Route, {
				path: "*",
				element: /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
					to: "/",
					replace: true
				})
			})
		] })
	})] }) }) }) });
}
// src/main.tsx
import_client.createRoot(document.getElementById("root")).render(/* @__PURE__ */ import_jsx_runtime.jsx(App, {}));
initNativeShell();
if (!Capacitor.isNativePlatform() && "serviceWorker" in navigator && true) window.addEventListener("load", () => {
	navigator.serviceWorker.register("/sw.js").catch(() => {});
});
export { saveMealTemplate as $, fetchAllMealsForExport as A, fetchProductScanHistory as B, deleteAccount as C, deleteRecipe as D, deleteMyProduct as E, fetchHistoryCalendar as F, importWeightsCsv as G, fetchStreaksOverview as H, fetchMealsForDate as I, markMealTemplateUsed as J, lookupBarcode as K, fetchMealsInRange as L, fetchDailyCheckin as M, fetchDashboard as N, enrichProductDetails as O, fetchFavoriteProducts as P, saveMealLog as Q, fetchMyProducts as R, createCustomFood as S, deleteMealLog as T, fetchUserPreferences as U, fetchSavedRecipes as V, importMealsCsv as W, researchProductOnline as X, parseMealText as Y, resetUserPreferences as Z, addMyProduct as _, CircularProgress as a, seedCuratedProducts as at, cachedFoodToEditableItem as b, Input as c, updateMealLog as ct, Select as d, updateStreakDay as dt, saveRecipe as et, Skeleton as f, upsertDailyCheckin as ft, useAuth as g, signInWithGoogle as gt, useToast as h, isEmbeddedAndroidWebView as ht, Card as i, searchProducts as it, fetchCheckinsInRange as j, exportAllAccountData as k, ProgressBar as l, updateMyProduct as lt, useOnlineStatus as m, formatAuthError as mt, BottomSheet as n, scanPacketPhotos as nt, EmptyState as o, seedStarterFoods as ot, Textarea as p, safeRandomId as pt, lookupProductBarcode as q, Button as r, searchFoods as rt, ErrorState as s, toggleFavoriteProduct as st, AnimatedNumber as t, saveUserPreferences as tt, SegmentedControl as u, updateProfile as ut, analyzePlatePhoto as v, deleteCustomFood as w, confirmProductRecord as x, buildGoalContext as y, fetchProductDetail as z };
