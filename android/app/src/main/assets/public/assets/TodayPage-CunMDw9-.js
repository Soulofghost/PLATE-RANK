import { N as fetchDashboard, On as require_react, Q as saveMealLog, T as deleteMealLog, Y as parseMealText, _n as Camera, a as EmptyState, bn as Link, c as ProgressBar, ct as updateMealLog, d as Skeleton, dt as updateStreakDay, fn as RotateCcw, ft as upsertDailyCheckin, g as require_jsx_runtime, h as useAuth, i as CircularProgress, jn as __toESM, l as SegmentedControl, m as useToast, n as Button, o as ErrorState, p as useOnlineStatus, pt as safeRandomId, r as Card, s as Input, t as BottomSheet, vn as CalendarDays, y as buildGoalContext, yn as createLucideIcon } from "./index-TRKnzsve.js";
import { n as Check, t as MealBuilderSheet } from "./MealBuilderSheet-fgNvxgf7.js";
import { n as ChevronDown, t as ChevronUp } from "./chevron-up-RL1zh9Vm.js";
import { n as ChevronLeft, t as MealDetailModal } from "./MealDetailModal-B9FSPWUO.js";
import { n as ChevronRight, t as Flame } from "./flame-CBRCedPU.js";
import { t as Plus } from "./plus-CEsjX3sh.js";
import { t as Sparkles } from "./sparkles-CzoHADsc.js";
import { t as Utensils } from "./utensils-neruyJ73.js";
import { f as todayIsoDate, l as offsetIsoDate, n as GOAL_META, s as gradeFromScore } from "./nutrition-CnF_C6x5.js";
import { n as ScoreBadge, t as MealConfirmSheet } from "./MealConfirmSheet-BcGHQwzd.js";
import { t as Copy } from "./copy-Bxx61riF.js";
import { t as Download } from "./download-Cl9G3nVI.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Droplets = createLucideIcon("droplets", [["path", {
	d: "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z",
	key: "1ptgy4"
}], ["path", {
	d: "M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97",
	key: "1sl1rz"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Hammer = createLucideIcon("hammer", [
	["path", {
		d: "m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9",
		key: "1hayfq"
	}],
	["path", {
		d: "m18 15 4-4",
		key: "16gjal"
	}],
	["path", {
		d: "m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5",
		key: "15ts47"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ImagePlus = createLucideIcon("image-plus", [
	["path", {
		d: "M16 5h6",
		key: "1vod17"
	}],
	["path", {
		d: "M19 2v6",
		key: "4bpg5p"
	}],
	["path", {
		d: "M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5",
		key: "1ue2ih"
	}],
	["path", {
		d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",
		key: "1xmnt7"
	}],
	["circle", {
		cx: "9",
		cy: "9",
		r: "2",
		key: "af1f0g"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var MicOff = createLucideIcon("mic-off", [
	["path", {
		d: "M12 19v3",
		key: "npa21l"
	}],
	["path", {
		d: "M15 9.34V5a3 3 0 0 0-5.68-1.33",
		key: "1gzdoj"
	}],
	["path", {
		d: "M16.95 16.95A7 7 0 0 1 5 12v-2",
		key: "cqa7eg"
	}],
	["path", {
		d: "M18.89 13.23A7 7 0 0 0 19 12v-2",
		key: "16hl24"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}],
	["path", {
		d: "M9 9v3a3 3 0 0 0 5.12 2.12",
		key: "r2i35w"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Mic = createLucideIcon("mic", [
	["path", {
		d: "M12 19v3",
		key: "npa21l"
	}],
	["path", {
		d: "M19 10v2a7 7 0 0 1-14 0v-2",
		key: "1vc78b"
	}],
	["rect", {
		x: "9",
		y: "2",
		width: "6",
		height: "13",
		rx: "3",
		key: "s6n7sd"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Share2 = createLucideIcon("share-2", [
	["circle", {
		cx: "18",
		cy: "5",
		r: "3",
		key: "gq8acd"
	}],
	["circle", {
		cx: "6",
		cy: "12",
		r: "3",
		key: "w7nqdw"
	}],
	["circle", {
		cx: "18",
		cy: "19",
		r: "3",
		key: "1xt0gg"
	}],
	["line", {
		x1: "8.59",
		x2: "15.42",
		y1: "13.51",
		y2: "17.49",
		key: "47mynk"
	}],
	["line", {
		x1: "15.41",
		x2: "8.59",
		y1: "6.51",
		y2: "10.49",
		key: "1n3mei"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Undo2 = createLucideIcon("undo-2", [["path", {
	d: "M9 14 4 9l5-5",
	key: "102s5s"
}], ["path", {
	d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
	key: "f3b9sd"
}]]);
// src/lib/offlineCache.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var MEALS_PREFIX = "pr_meals_";
var CHECKIN_PREFIX = "pr_checkin_";
var CHECKIN_QUEUE_KEY = "pr_pending_checkins_v1";
var MAX_CACHED_DAYS = 14;
function pruneDatedKeys(prefix) {
	try {
		const keys = [];
		for (let i = 0; i < localStorage.length; i++) {
			const k = localStorage.key(i);
			if (k && k.startsWith(prefix)) keys.push(k);
		}
		if (keys.length <= MAX_CACHED_DAYS) return;
		keys.sort();
		const dropCount = keys.length - MAX_CACHED_DAYS;
		for (let i = 0; i < dropCount; i++) localStorage.removeItem(keys[i]);
	} catch {}
}
function cacheDayMeals(date, meals) {
	try {
		localStorage.setItem(`${MEALS_PREFIX}${date}`, JSON.stringify(meals));
		pruneDatedKeys(MEALS_PREFIX);
	} catch {
		pruneDatedKeys(MEALS_PREFIX);
	}
}
function getCachedDayMeals(date) {
	try {
		const raw = localStorage.getItem(`${MEALS_PREFIX}${date}`);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function cacheCheckin(date, checkin) {
	try {
		localStorage.setItem(`${CHECKIN_PREFIX}${date}`, JSON.stringify(checkin));
		pruneDatedKeys(CHECKIN_PREFIX);
	} catch {
		pruneDatedKeys(CHECKIN_PREFIX);
	}
}
function getCachedCheckin(date) {
	try {
		const raw = localStorage.getItem(`${CHECKIN_PREFIX}${date}`);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
	} catch {
		return null;
	}
}
function getPendingCheckinQueue() {
	try {
		const raw = localStorage.getItem(CHECKIN_QUEUE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function enqueueOfflineCheckin(checkin) {
	try {
		const queue = getPendingCheckinQueue().filter((c) => c.checkinDate !== checkin.checkinDate);
		queue.push(checkin);
		localStorage.setItem(CHECKIN_QUEUE_KEY, JSON.stringify(queue.slice(-14)));
	} catch {}
}
function removePendingCheckin(date) {
	try {
		const queue = getPendingCheckinQueue().filter((c) => c.checkinDate !== date);
		if (queue.length === 0) localStorage.removeItem(CHECKIN_QUEUE_KEY);
		else localStorage.setItem(CHECKIN_QUEUE_KEY, JSON.stringify(queue));
	} catch {}
}
async function flushPendingCheckins(uploader) {
	const queue = getPendingCheckinQueue();
	if (queue.length === 0) return 0;
	let synced = 0;
	for (const item of queue) try {
		await uploader(item);
		removePendingCheckin(item.checkinDate);
		synced++;
	} catch {
		break;
	}
	return synced;
}
// src/components/QuickTextLogBar.tsx
var import_jsx_runtime = require_jsx_runtime();
function QuickTextLogBar({ mealType, goalContext, exampleChips, onParsed }) {
	const { showToast } = useToast();
	const [text, setText] = import_react.useState("");
	const [busy, setBusy] = import_react.useState(false);
	const [listening, setListening] = import_react.useState(false);
	const recRef = import_react.useRef(null);
	import_react.useEffect(() => {
		return () => {
			try {
				recRef.current?.stop();
			} catch {}
		};
	}, []);
	const speechSupported = typeof window !== "undefined" && Boolean(window["SpeechRecognition"] || window["webkitSpeechRecognition"]);
	const toggleVoice = () => {
		if (listening && recRef.current) {
			recRef.current.stop();
			setListening(false);
			return;
		}
		const w = window;
		const Ctor = w["SpeechRecognition"] || w["webkitSpeechRecognition"];
		if (!Ctor) return;
		try {
			const rec = new Ctor();
			rec.lang = "en-IN";
			rec.interimResults = false;
			rec.maxAlternatives = 1;
			rec.onresult = (ev) => {
				const transcript = ev.results?.[0]?.[0]?.transcript ?? "";
				if (transcript) setText((prev) => prev ? `${prev} ${transcript}` : transcript);
			};
			rec.onerror = () => setListening(false);
			rec.onend = () => setListening(false);
			recRef.current = rec;
			setListening(true);
			rec.start();
		} catch {
			setListening(false);
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		const trimmed = text.trim();
		if (trimmed.length < 2) return;
		setBusy(true);
		try {
			const parsed = await parseMealText({
				text: trimmed,
				mealType,
				userGoalContext: goalContext
			});
			setText("");
			onParsed(parsed);
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Could not parse meal text.", "error");
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
			onSubmit: handleSubmit,
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex-1 min-w-0 relative flex items-center",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
					type: "text",
					maxLength: 500,
					value: text,
					onChange: (e) => setText(e.target.value),
					placeholder: "Quick log: \"2 boiled eggs, 1 scoop whey in water\"",
					className: "w-full h-10 rounded-control border border-border-subtle bg-bg px-3 pr-9 text-xs text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent-lime"
				}), speechSupported && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
					type: "button",
					onClick: toggleVoice,
					"aria-label": listening ? "Stop voice input" : "Dictate meal",
					className: `absolute right-2 p-1 rounded-md transition-colors ${listening ? "text-accent-coral" : "text-ink-muted hover:text-ink-primary"}`,
					children: listening ? /* @__PURE__ */ import_jsx_runtime.jsx(MicOff, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ import_jsx_runtime.jsx(Mic, { className: "h-3.5 w-3.5" })
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
				type: "submit",
				size: "sm",
				loading: busy,
				disabled: text.trim().length < 2,
				className: "h-10 shrink-0",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "h-3.5 w-3.5" }), " Log"]
			})]
		}), exampleChips && exampleChips.length > 0 && !text && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "flex flex-wrap gap-1.5",
			children: exampleChips.map((chip) => /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				onClick: () => setText(chip),
				className: "rounded-control border border-border-subtle bg-bg-surface px-2.5 py-1 text-[11px] text-ink-secondary hover:text-ink-primary hover:border-accent-lime/40 transition-colors",
				children: chip
			}, chip))
		})]
	});
}
// src/lib/posterRenderer.ts
var POSTER_FORMATS = [
	{
		id: "feed",
		label: "Feed",
		ratio: "4:5",
		width: 1080,
		height: 1350
	},
	{
		id: "story",
		label: "Story",
		ratio: "9:16",
		width: 1080,
		height: 1920
	},
	{
		id: "square",
		label: "Square",
		ratio: "1:1",
		width: 1080,
		height: 1080
	}
];
var POSTER_THEMES = {
	obsidian: {
		id: "obsidian",
		name: "Obsidian",
		bg: "#0B0D0F",
		bgAlt: "#14191D",
		surface: "#12161A",
		border: "rgba(243, 245, 248, 0.11)",
		textPrimary: "#F3F5F8",
		textSecondary: "#A8B1BC",
		textMuted: "#6E7886",
		accent: "#A3E635",
		accentSoft: "rgba(163, 230, 53, 0.14)",
		proteinColor: "#A3E635",
		carbsColor: "#38BDF8",
		fatColor: "#F59E0B",
		fiberColor: "#10B981",
		trackBg: "rgba(243, 245, 248, 0.08)",
		swatch: ["#0B0D0F", "#A3E635"],
		isLight: false
	},
	chalk: {
		id: "chalk",
		name: "Chalk",
		bg: "#F4F3EE",
		bgAlt: "#E9E7DF",
		surface: "#FFFFFF",
		border: "rgba(17, 19, 21, 0.12)",
		textPrimary: "#111315",
		textSecondary: "#4A5058",
		textMuted: "#737A84",
		accent: "#059669",
		accentSoft: "rgba(5, 150, 105, 0.12)",
		proteinColor: "#059669",
		carbsColor: "#0284C7",
		fatColor: "#D97706",
		fiberColor: "#16A34A",
		trackBg: "rgba(17, 19, 21, 0.08)",
		swatch: ["#F4F3EE", "#059669"],
		isLight: true
	},
	trackside: {
		id: "trackside",
		name: "Trackside",
		bg: "#0E1512",
		bgAlt: "#16211C",
		surface: "#131C18",
		border: "rgba(244, 242, 236, 0.12)",
		textPrimary: "#F4F2EC",
		textSecondary: "#B3BDB5",
		textMuted: "#77857B",
		accent: "#F59E0B",
		accentSoft: "rgba(245, 158, 11, 0.14)",
		proteinColor: "#F59E0B",
		carbsColor: "#34D399",
		fatColor: "#FB7185",
		fiberColor: "#38BDF8",
		trackBg: "rgba(244, 242, 236, 0.09)",
		swatch: ["#0E1512", "#F59E0B"],
		isLight: false
	},
	carbon: {
		id: "carbon",
		name: "Carbon",
		bg: "#0C1118",
		bgAlt: "#15202D",
		surface: "#111822",
		border: "rgba(226, 234, 244, 0.11)",
		textPrimary: "#F1F5F9",
		textSecondary: "#A3B2C2",
		textMuted: "#6A7B8E",
		accent: "#38BDF8",
		accentSoft: "rgba(56, 189, 248, 0.15)",
		proteinColor: "#38BDF8",
		carbsColor: "#A3E635",
		fatColor: "#FBBF24",
		fiberColor: "#2DD4BF",
		trackBg: "rgba(226, 234, 244, 0.09)",
		swatch: ["#0C1118", "#38BDF8"],
		isLight: false
	}
};
var SANS_STACK = "\"Manrope\", system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
var MONO_STACK = "\"JetBrains Mono\", ui-monospace, SFMono-Regular, Menlo, monospace";
function getInitials(name) {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "PR";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}
function formatPosterDate(isoDate) {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
	if (!match) return isoDate;
	const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
	if (Number.isNaN(d.getTime())) return isoDate;
	return d.toLocaleDateString("en-US", {
		weekday: "short",
		month: "short",
		day: "numeric",
		year: "numeric"
	});
}
function loadPosterAvatar(src) {
	if (!src) return Promise.resolve(null);
	return new Promise((resolve) => {
		const img = new Image();
		let settled = false;
		const finish = (value) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			resolve(value);
		};
		const timer = setTimeout(() => finish(null), 4500);
		if (!src.startsWith("data:") && !src.startsWith("blob:")) {
			img.crossOrigin = "anonymous";
			img.referrerPolicy = "no-referrer";
		}
		img.onload = () => finish(img.naturalWidth > 0 ? img : null);
		img.onerror = () => finish(null);
		img.src = src;
	});
}
async function waitForPosterFonts() {
	if (typeof document === "undefined" || !("fonts" in document)) return;
	try {
		await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 1200))]);
	} catch {}
}
function roundRectPath(ctx, x, y, w, h, r) {
	const radius = Math.min(r, w / 2, h / 2);
	ctx.beginPath();
	ctx.moveTo(x + radius, y);
	ctx.arcTo(x + w, y, x + w, y + h, radius);
	ctx.arcTo(x + w, y + h, x, y + h, radius);
	ctx.arcTo(x, y + h, x, y, radius);
	ctx.arcTo(x, y, x + w, y, radius);
	ctx.closePath();
}
function truncateToWidth(ctx, text, maxWidth) {
	const clean = text.trim();
	if (!clean) return "";
	if (ctx.measureText(clean).width <= maxWidth) return clean;
	let out = clean;
	while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1);
	return `${out.trimEnd()}…`;
}
function drawProgressBar(ctx, x, y, w, h, pct, trackColor, fillColor) {
	roundRectPath(ctx, x, y, w, h, h / 2);
	ctx.fillStyle = trackColor;
	ctx.fill();
	const clamped = Math.max(0, Math.min(1, pct));
	if (clamped > .005) {
		roundRectPath(ctx, x, y, Math.max(h, w * clamped), h, h / 2);
		ctx.fillStyle = fillColor;
		ctx.fill();
	}
}
function drawAvatar(ctx, cx, cy, radius, img, displayName, theme) {
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
	ctx.strokeStyle = theme.accent;
	ctx.lineWidth = 3;
	ctx.stroke();
	ctx.beginPath();
	ctx.arc(cx, cy, radius, 0, Math.PI * 2);
	ctx.clip();
	if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
		const iw = img.naturalWidth;
		const ih = img.naturalHeight;
		const size = radius * 2;
		const scale = Math.max(size / iw, size / ih);
		const dw = iw * scale;
		const dh = ih * scale;
		ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
	} else {
		const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
		grad.addColorStop(0, theme.bgAlt);
		grad.addColorStop(1, theme.surface);
		ctx.fillStyle = grad;
		ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
		const initials = getInitials(displayName);
		ctx.fillStyle = theme.accent;
		ctx.font = `700 ${Math.round(radius * .72)}px ${SANS_STACK}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(initials, cx, cy + 2);
	}
	ctx.restore();
	ctx.textAlign = "left";
	ctx.textBaseline = "alphabetic";
}
function drawBackdrop(ctx, w, h, theme) {
	ctx.fillStyle = theme.bg;
	ctx.fillRect(0, 0, w, h);
	if (theme.id === "obsidian") {
		const g1 = ctx.createRadialGradient(w * .88, h * .1, 20, w * .88, h * .1, w * .72);
		g1.addColorStop(0, "rgba(163, 230, 53, 0.17)");
		g1.addColorStop(1, "rgba(11, 13, 15, 0)");
		ctx.fillStyle = g1;
		ctx.fillRect(0, 0, w, h);
		const g2 = ctx.createRadialGradient(w * .1, h * .9, 10, w * .1, h * .9, w * .55);
		g2.addColorStop(0, "rgba(56, 189, 248, 0.08)");
		g2.addColorStop(1, "rgba(11, 13, 15, 0)");
		ctx.fillStyle = g2;
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = "rgba(243, 245, 248, 0.045)";
		for (let x = 48; x < w; x += 56) for (let y = 48; y < h; y += 56) ctx.fillRect(x, y, 2, 2);
	} else if (theme.id === "chalk") {
		const g = ctx.createLinearGradient(0, 0, w, h);
		g.addColorStop(0, "#F8F7F2");
		g.addColorStop(1, "#EBE9E0");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
		ctx.strokeStyle = "rgba(17, 19, 21, 0.04)";
		ctx.lineWidth = 1;
		for (let y = 96; y < h; y += 120) {
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(w, y);
			ctx.stroke();
		}
	} else if (theme.id === "trackside") {
		const g1 = ctx.createRadialGradient(w * .15, h * .12, 20, w * .15, h * .12, w * .78);
		g1.addColorStop(0, "rgba(245, 158, 11, 0.16)");
		g1.addColorStop(1, "rgba(14, 21, 18, 0)");
		ctx.fillStyle = g1;
		ctx.fillRect(0, 0, w, h);
		const g2 = ctx.createRadialGradient(w * .9, h * .88, 20, w * .9, h * .88, w * .65);
		g2.addColorStop(0, "rgba(52, 211, 153, 0.10)");
		g2.addColorStop(1, "rgba(14, 21, 18, 0)");
		ctx.fillStyle = g2;
		ctx.fillRect(0, 0, w, h);
		ctx.strokeStyle = "rgba(244, 242, 236, 0.045)";
		ctx.lineWidth = 2;
		for (let i = 0; i < 6; i++) {
			ctx.beginPath();
			ctx.arc(w + 60, 80, 180 + i * 44, Math.PI * .5, Math.PI * 1.15);
			ctx.stroke();
		}
	} else {
		const g1 = ctx.createLinearGradient(0, 0, 0, h);
		g1.addColorStop(0, "#0F1926");
		g1.addColorStop(.55, "#0C1118");
		g1.addColorStop(1, "#090D12");
		ctx.fillStyle = g1;
		ctx.fillRect(0, 0, w, h);
		const g2 = ctx.createRadialGradient(w * .82, h * .2, 20, w * .82, h * .2, w * .65);
		g2.addColorStop(0, "rgba(56, 189, 248, 0.18)");
		g2.addColorStop(1, "rgba(12, 17, 24, 0)");
		ctx.fillStyle = g2;
		ctx.fillRect(0, 0, w, h);
		ctx.strokeStyle = "rgba(226, 234, 244, 0.035)";
		ctx.lineWidth = 1;
		for (let x = 108; x < w; x += 108) {
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, h);
			ctx.stroke();
		}
	}
	const inset = 42;
	roundRectPath(ctx, inset, inset, w - 84, h - 84, 28);
	ctx.strokeStyle = theme.border;
	ctx.lineWidth = 2;
	ctx.stroke();
}
function drawBrandMark(ctx, x, y, theme, size = 28) {
	ctx.save();
	roundRectPath(ctx, x, y - size + 4, size, size, 7);
	ctx.fillStyle = theme.accent;
	ctx.fill();
	ctx.beginPath();
	ctx.arc(x + size / 2, y - size / 2 + 4, size * .27, -Math.PI * .15, Math.PI * 1.15);
	ctx.strokeStyle = theme.isLight ? "#FFFFFF" : "#0B0D0F";
	ctx.lineWidth = Math.max(2.5, size * .1);
	ctx.lineCap = "round";
	ctx.stroke();
	ctx.fillStyle = theme.textPrimary;
	ctx.font = `700 ${Math.round(size * .88)}px ${SANS_STACK}`;
	ctx.textAlign = "left";
	ctx.textBaseline = "alphabetic";
	ctx.fillText("PlateRank", x + size + 12, y - 1);
	ctx.restore();
}
function drawCalorieRing(ctx, cx, cy, radius, thickness, kcal, kcalTarget, theme) {
	const ratio = kcal / Math.max(1, kcalTarget);
	const clamped = Math.max(0, Math.min(1, ratio));
	const over = ratio > 1.02;
	const ringColor = over ? "#F87171" : theme.accent;
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, radius, 0, Math.PI * 2);
	ctx.strokeStyle = theme.trackBg;
	ctx.lineWidth = thickness;
	ctx.stroke();
	if (clamped > .005) {
		ctx.beginPath();
		ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + clamped * Math.PI * 2);
		ctx.strokeStyle = ringColor;
		ctx.lineWidth = thickness;
		ctx.lineCap = "round";
		ctx.stroke();
	}
	const pct = Math.round(ratio * 100);
	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = theme.textPrimary;
	ctx.font = `700 ${Math.round(radius * .44)}px ${MONO_STACK}`;
	ctx.fillText(`${pct}%`, cx, cy + radius * .08);
	ctx.fillStyle = theme.textSecondary;
	ctx.font = `600 ${Math.round(radius * .16)}px ${SANS_STACK}`;
	ctx.fillText(over ? "Over goal" : "Of goal", cx, cy + radius * .34);
	ctx.restore();
	ctx.textAlign = "left";
}
function drawMacroSplitBar(ctx, x, y, w, data, theme, compact) {
	const pKcal = Math.max(0, data.proteinG) * 4;
	const cKcal = Math.max(0, data.carbsG) * 4;
	const fKcal = Math.max(0, data.fatG) * 9;
	const sum = pKcal + cKcal + fKcal;
	const pPct = sum > 0 ? Math.round(pKcal / sum * 100) : 0;
	const cPct = sum > 0 ? Math.round(cKcal / sum * 100) : 0;
	const fPct = sum > 0 ? Math.max(0, 100 - pPct - cPct) : 0;
	ctx.fillStyle = theme.textSecondary;
	ctx.font = `600 ${compact ? 19 : 21}px ${SANS_STACK}`;
	ctx.fillText("Macro energy split", x, y);
	ctx.textAlign = "right";
	ctx.font = `500 ${compact ? 18 : 20}px ${MONO_STACK}`;
	ctx.fillStyle = theme.textMuted;
	ctx.fillText(sum > 0 ? `P ${pPct}% · C ${cPct}% · F ${fPct}%` : "No macros logged yet", x + w, y);
	ctx.textAlign = "left";
	const barY = y + 14;
	const barH = compact ? 14 : 18;
	roundRectPath(ctx, x, barY, w, barH, barH / 2);
	ctx.fillStyle = theme.trackBg;
	ctx.fill();
	if (sum > 0) {
		ctx.save();
		roundRectPath(ctx, x, barY, w, barH, barH / 2);
		ctx.clip();
		const pW = pKcal / sum * w;
		const cW = cKcal / sum * w;
		const fW = Math.max(0, w - pW - cW);
		ctx.fillStyle = theme.proteinColor;
		ctx.fillRect(x, barY, pW, barH);
		ctx.fillStyle = theme.carbsColor;
		ctx.fillRect(x + pW, barY, cW, barH);
		ctx.fillStyle = theme.fatColor;
		ctx.fillRect(x + pW + cW, barY, fW, barH);
		ctx.restore();
	}
	return barY + barH;
}
function renderNutritionPoster(canvas, data, options, avatarImg) {
	const fmt = POSTER_FORMATS.find((f) => f.id === options.format) ?? POSTER_FORMATS[0];
	const theme = POSTER_THEMES[options.themeId] ?? POSTER_THEMES.obsidian;
	const w = fmt.width;
	const h = fmt.height;
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	drawBackdrop(ctx, w, h, theme);
	const isStory = options.format === "story";
	const isSquare = options.format === "square";
	const padX = isStory ? 84 : 88;
	const topY = isStory ? 132 : isSquare ? 82 : 96;
	const bottomY = isStory ? h - 126 : isSquare ? h - 82 : h - 92;
	const innerW = w - padX * 2;
	const displayName = options.displayName.trim() || "Athlete";
	const rawHandle = options.handle.trim();
	const formattedHandle = rawHandle ? rawHandle.startsWith("@") ? rawHandle : `@${rawHandle}` : "";
	let headerRightLimit = w - padX;
	if (options.showMeta) {
		ctx.textAlign = "right";
		ctx.fillStyle = theme.textPrimary;
		ctx.font = `600 ${isSquare ? 22 : 24}px ${SANS_STACK}`;
		ctx.fillText(formatPosterDate(data.dateLabel), w - padX, topY + 26);
		const subMetaParts = [data.isTrainingDay ? "Training day" : "Rest day", data.streakDays > 0 ? `${data.streakDays}d streak` : null].filter(Boolean);
		ctx.fillStyle = theme.accent;
		ctx.font = `600 ${isSquare ? 18 : 20}px ${MONO_STACK}`;
		ctx.fillText(subMetaParts.join(" · "), w - padX, topY + 56);
		ctx.textAlign = "left";
		headerRightLimit = w - padX - 280;
	}
	const avatarRadius = isSquare ? 36 : isStory ? 46 : 42;
	let nameX = padX;
	if (options.showAvatar) {
		drawAvatar(ctx, padX + avatarRadius, topY + avatarRadius, avatarRadius, avatarImg, displayName, theme);
		nameX = padX + avatarRadius * 2 + 22;
	}
	const nameMaxW = Math.max(200, headerRightLimit - nameX);
	ctx.fillStyle = theme.textPrimary;
	ctx.font = `700 ${isSquare ? 32 : isStory ? 40 : 36}px ${SANS_STACK}`;
	ctx.fillText(truncateToWidth(ctx, displayName, nameMaxW), nameX, topY + (formattedHandle ? 34 : avatarRadius + 10));
	if (formattedHandle) {
		ctx.fillStyle = theme.textSecondary;
		ctx.font = `500 ${isSquare ? 20 : 23}px ${MONO_STACK}`;
		ctx.fillText(truncateToWidth(ctx, formattedHandle, nameMaxW), nameX, topY + 66);
	} else if (data.goalLabel) {
		ctx.fillStyle = theme.textSecondary;
		ctx.font = `500 ${isSquare ? 20 : 22}px ${SANS_STACK}`;
		ctx.fillText(truncateToWidth(ctx, data.goalLabel, nameMaxW), nameX, topY + 65);
	}
	const div1Y = topY + avatarRadius * 2 + (isSquare ? 28 : isStory ? 46 : 36);
	ctx.strokeStyle = theme.border;
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(padX, div1Y);
	ctx.lineTo(w - padX, div1Y);
	ctx.stroke();
	const heroCenterY = isStory ? div1Y + 235 : isSquare ? div1Y + 150 : div1Y + 185;
	const ringRadius = isStory ? 132 : isSquare ? 104 : 118;
	const ringThickness = isStory ? 24 : 20;
	ctx.fillStyle = theme.textSecondary;
	ctx.font = `600 ${isSquare ? 22 : 24}px ${SANS_STACK}`;
	ctx.fillText("Daily calories", padX, heroCenterY - (isStory ? 90 : isSquare ? 68 : 78));
	const kcalRounded = Math.round(data.kcal);
	const kcalTargetRounded = Math.max(0, Math.round(data.kcalTarget));
	const delta = kcalTargetRounded - kcalRounded;
	ctx.fillStyle = theme.textPrimary;
	ctx.font = `700 ${isStory ? 142 : isSquare ? 114 : 132}px ${MONO_STACK}`;
	ctx.fillText(kcalRounded.toLocaleString("en-US"), padX - 4, heroCenterY + (isStory ? 44 : isSquare ? 36 : 42));
	const subHeroLine = options.showTargets ? `of ${kcalTargetRounded.toLocaleString("en-US")} kcal · ${delta >= 0 ? `${delta.toLocaleString("en-US")} left` : `${Math.abs(delta).toLocaleString("en-US")} over`}` : `${data.mealsCount} meal${data.mealsCount === 1 ? "" : "s"} logged`;
	ctx.fillStyle = theme.textSecondary;
	ctx.font = `500 ${isSquare ? 23 : 26}px ${MONO_STACK}`;
	ctx.fillText(subHeroLine, padX, heroCenterY + (isStory ? 94 : isSquare ? 78 : 90));
	if (options.showScore) {
		const scoreText = data.avgScore > 0 ? `Plate Score ${data.avgScore} · Grade ${data.grade}` : "Plate Score ready";
		ctx.fillStyle = theme.accent;
		ctx.font = `600 ${isSquare ? 22 : 24}px ${SANS_STACK}`;
		ctx.fillText(scoreText, padX, heroCenterY + (isStory ? 138 : isSquare ? 116 : 132));
	}
	drawCalorieRing(ctx, w - padX - ringRadius - 6, heroCenterY + (isStory ? 6 : 0), ringRadius, ringThickness, kcalRounded, kcalTargetRounded, theme);
	const div2Y = heroCenterY + (isStory ? 196 : isSquare ? 152 : 178);
	ctx.strokeStyle = theme.border;
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(padX, div2Y);
	ctx.lineTo(w - padX, div2Y);
	ctx.stroke();
	const macros = [
		{
			label: "Protein",
			value: Math.round(data.proteinG),
			target: Math.round(data.proteinTargetG),
			unit: "g",
			color: theme.proteinColor
		},
		{
			label: "Carbs",
			value: Math.round(data.carbsG),
			target: Math.round(data.carbsTargetG),
			unit: "g",
			color: theme.carbsColor
		},
		{
			label: "Fat",
			value: Math.round(data.fatG),
			target: Math.round(data.fatTargetG),
			unit: "g",
			color: theme.fatColor
		},
		{
			label: "Fiber",
			value: Math.round(data.fiberG),
			target: Math.round(data.fiberTargetG),
			unit: "g",
			color: theme.fiberColor
		}
	];
	const macrosTopY = div2Y + (isStory ? 44 : isSquare ? 28 : 36);
	const gap = isSquare ? 20 : 24;
	let afterMacrosY = macrosTopY;
	if (isStory) {
		const cardH = 148;
		const rowGap = 22;
		macros.forEach((m, idx) => {
			const cy = macrosTopY + idx * 170;
			roundRectPath(ctx, padX, cy, innerW, cardH, 20);
			ctx.fillStyle = theme.surface;
			ctx.fill();
			ctx.strokeStyle = theme.border;
			ctx.lineWidth = 1.5;
			ctx.stroke();
			ctx.fillStyle = theme.textSecondary;
			ctx.font = `600 24px ${SANS_STACK}`;
			ctx.fillText(m.label, padX + 32, cy + 48);
			ctx.fillStyle = theme.textPrimary;
			ctx.font = `700 54px ${MONO_STACK}`;
			ctx.textAlign = "right";
			ctx.fillText(`${m.value}${m.unit}`, w - padX - 32, cy + 60);
			if (options.showTargets && m.target > 0) {
				const pct = Math.round(m.value / m.target * 100);
				ctx.fillStyle = theme.textMuted;
				ctx.font = `500 21px ${MONO_STACK}`;
				ctx.fillText(`Goal ${m.target}${m.unit} · ${pct}%`, w - padX - 32, cy + 92);
			}
			ctx.textAlign = "left";
			const pctRatio = m.target > 0 ? m.value / m.target : 0;
			drawProgressBar(ctx, padX + 32, cy + 112, innerW - 64, 12, pctRatio, theme.trackBg, m.color);
		});
		afterMacrosY = macrosTopY + macros.length * cardH + (macros.length - 1) * rowGap;
	} else {
		const cardW = (innerW - gap) / 2;
		const cardH = isSquare ? 148 : 176;
		macros.forEach((m, idx) => {
			const col = idx % 2;
			const row = Math.floor(idx / 2);
			const cx = padX + col * (cardW + gap);
			const cy = macrosTopY + row * (cardH + gap);
			roundRectPath(ctx, cx, cy, cardW, cardH, 18);
			ctx.fillStyle = theme.surface;
			ctx.fill();
			ctx.strokeStyle = theme.border;
			ctx.lineWidth = 1.5;
			ctx.stroke();
			ctx.fillStyle = theme.textSecondary;
			ctx.font = `600 ${isSquare ? 21 : 23}px ${SANS_STACK}`;
			ctx.fillText(m.label, cx + 28, cy + (isSquare ? 42 : 48));
			ctx.fillStyle = theme.textPrimary;
			ctx.font = `700 ${isSquare ? 48 : 58}px ${MONO_STACK}`;
			ctx.fillText(`${m.value}${m.unit}`, cx + 28, cy + (isSquare ? 96 : 112));
			if (options.showTargets && m.target > 0) {
				const pct = Math.round(m.value / m.target * 100);
				ctx.textAlign = "right";
				ctx.fillStyle = theme.textMuted;
				ctx.font = `500 ${isSquare ? 18 : 20}px ${MONO_STACK}`;
				ctx.fillText(`/ ${m.target}${m.unit} (${pct}%)`, cx + cardW - 26, cy + (isSquare ? 42 : 48));
				ctx.textAlign = "left";
			}
			const pctRatio = m.target > 0 ? m.value / m.target : 0;
			drawProgressBar(ctx, cx + 28, cy + cardH - 30, cardW - 56, 10, pctRatio, theme.trackBg, m.color);
		});
		afterMacrosY = macrosTopY + cardH * 2 + gap;
	}
	const afterSplitY = drawMacroSplitBar(ctx, padX, afterMacrosY + (isStory ? 56 : isSquare ? 36 : 44), innerW, data, theme, isSquare);
	const caption = options.caption.trim();
	if (caption) {
		const capY = isStory ? afterSplitY + 72 : isSquare ? Math.min(bottomY - 68, afterSplitY + 46) : Math.min(bottomY - 82, afterSplitY + 56);
		ctx.fillStyle = theme.textPrimary;
		ctx.font = `600 ${isStory ? 34 : isSquare ? 24 : 28}px ${SANS_STACK}`;
		ctx.fillText(truncateToWidth(ctx, `“${caption}”`, innerW), padX, capY);
	}
	if (isStory) {
		const stripY = bottomY - 196;
		ctx.strokeStyle = theme.border;
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(padX, stripY);
		ctx.lineTo(w - padX, stripY);
		ctx.stroke();
		const metaCols = [
			{
				label: "Meals logged",
				val: `${data.mealsCount}`
			},
			{
				label: "Current streak",
				val: data.streakDays > 0 ? `${data.streakDays} days` : "Day 1"
			},
			{
				label: "Goal",
				val: data.goalLabel || "Recomp"
			}
		];
		const colW = innerW / metaCols.length;
		metaCols.forEach((mc, i) => {
			const mx = padX + i * colW;
			ctx.fillStyle = theme.textMuted;
			ctx.font = `500 21px ${SANS_STACK}`;
			ctx.fillText(mc.label, mx, stripY + 46);
			ctx.fillStyle = theme.textPrimary;
			ctx.font = `700 32px ${MONO_STACK}`;
			ctx.fillText(truncateToWidth(ctx, mc.val, colW - 20), mx, stripY + 90);
		});
	}
	ctx.strokeStyle = theme.border;
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(padX, bottomY - 54);
	ctx.lineTo(w - padX, bottomY - 54);
	ctx.stroke();
	drawBrandMark(ctx, padX, bottomY - 6, theme, isSquare ? 26 : 28);
	ctx.textAlign = "right";
	ctx.fillStyle = theme.textMuted;
	ctx.font = `500 ${isSquare ? 19 : 21}px ${SANS_STACK}`;
	ctx.fillText("Daily nutrition summary", w - padX, bottomY - 10);
	ctx.textAlign = "left";
}
function canvasToPngBlob(canvas) {
	return new Promise((resolve) => {
		try {
			canvas.toBlob((blob) => resolve(blob), "image/png");
		} catch {
			resolve(null);
		}
	});
}
// src/components/ShareFlexCard.tsx
var PREFS_KEY = "pr_poster_prefs_v1";
function loadSavedPrefs() {
	try {
		const raw = localStorage.getItem(PREFS_KEY);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
		const obj = parsed;
		return {
			format: obj.format === "feed" || obj.format === "story" || obj.format === "square" ? obj.format : void 0,
			themeId: obj.themeId === "obsidian" || obj.themeId === "chalk" || obj.themeId === "trackside" || obj.themeId === "carbon" ? obj.themeId : void 0,
			handle: typeof obj.handle === "string" ? obj.handle.slice(0, 40) : void 0
		};
	} catch {
		return {};
	}
}
function savePrefs(prefs) {
	try {
		localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
	} catch {}
}
function ShareFlexCard(props) {
	const { showToast } = useToast();
	const canvasRef = import_react.useRef(null);
	const avatarInputRef = import_react.useRef(null);
	const initialPrefs = import_react.useMemo(() => loadSavedPrefs(), []);
	const [open, setOpen] = import_react.useState(false);
	const [format, setFormat] = import_react.useState(initialPrefs.format ?? "feed");
	const [themeId, setThemeId] = import_react.useState(initialPrefs.themeId ?? "obsidian");
	const [displayName, setDisplayName] = import_react.useState(props.displayName || "Athlete");
	const [handle, setHandle] = import_react.useState(initialPrefs.handle ?? "");
	const [caption, setCaption] = import_react.useState("");
	const [customAvatarUrl, setCustomAvatarUrl] = import_react.useState(null);
	const [loadedAvatar, setLoadedAvatar] = import_react.useState(null);
	const [remoteAvatarBlocked, setRemoteAvatarBlocked] = import_react.useState(false);
	const [showAvatar, setShowAvatar] = import_react.useState(true);
	const [showScore, setShowScore] = import_react.useState(true);
	const [showTargets, setShowTargets] = import_react.useState(true);
	const [showMeta, setShowMeta] = import_react.useState(true);
	const [fontsReady, setFontsReady] = import_react.useState(false);
	const [busyAction, setBusyAction] = import_react.useState(null);
	import_react.useEffect(() => {
		if (!open && props.displayName) setDisplayName(props.displayName);
	}, [open, props.displayName]);
	import_react.useEffect(() => {
		savePrefs({
			format,
			themeId,
			handle
		});
	}, [
		format,
		themeId,
		handle
	]);
	import_react.useEffect(() => {
		if (!open || fontsReady) return;
		let active = true;
		waitForPosterFonts().then(() => {
			if (active) setFontsReady(true);
		});
		return () => {
			active = false;
		};
	}, [open, fontsReady]);
	const effectiveAvatarSrc = customAvatarUrl ?? props.photoUrl ?? null;
	import_react.useEffect(() => {
		if (!open) return;
		let active = true;
		setRemoteAvatarBlocked(false);
		if (!effectiveAvatarSrc || !showAvatar) {
			setLoadedAvatar(null);
			return;
		}
		loadPosterAvatar(effectiveAvatarSrc).then((img) => {
			if (!active) return;
			setLoadedAvatar(img);
			if (!img && !customAvatarUrl && props.photoUrl) setRemoteAvatarBlocked(true);
		});
		return () => {
			active = false;
		};
	}, [
		open,
		effectiveAvatarSrc,
		showAvatar,
		customAvatarUrl,
		props.photoUrl
	]);
	const posterData = import_react.useMemo(() => ({
		dateLabel: props.dateLabel,
		kcal: props.kcal,
		kcalTarget: props.kcalTarget,
		proteinG: props.proteinG,
		proteinTargetG: props.proteinTargetG,
		carbsG: props.carbsG,
		carbsTargetG: props.carbsTargetG,
		fatG: props.fatG,
		fatTargetG: props.fatTargetG,
		fiberG: props.fiberG,
		fiberTargetG: props.fiberTargetG,
		avgScore: props.avgScore,
		grade: props.grade,
		streakDays: props.streakDays,
		mealsCount: props.mealsCount,
		isTrainingDay: props.isTrainingDay,
		goalLabel: props.goalLabel
	}), [
		props.dateLabel,
		props.kcal,
		props.kcalTarget,
		props.proteinG,
		props.proteinTargetG,
		props.carbsG,
		props.carbsTargetG,
		props.fatG,
		props.fatTargetG,
		props.fiberG,
		props.fiberTargetG,
		props.avgScore,
		props.grade,
		props.streakDays,
		props.mealsCount,
		props.isTrainingDay,
		props.goalLabel
	]);
	import_react.useEffect(() => {
		if (!open || !canvasRef.current) return;
		renderNutritionPoster(canvasRef.current, posterData, {
			format,
			themeId,
			displayName,
			handle,
			caption,
			avatarSrc: effectiveAvatarSrc,
			showAvatar,
			showScore,
			showTargets,
			showMeta
		}, loadedAvatar);
	}, [
		open,
		posterData,
		format,
		themeId,
		displayName,
		handle,
		caption,
		effectiveAvatarSrc,
		showAvatar,
		showScore,
		showTargets,
		showMeta,
		loadedAvatar,
		fontsReady
	]);
	const handleAvatarUpload = (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			showToast("Please choose an image file for your avatar.", "error");
			return;
		}
		if (file.size > 0xa00000) {
			showToast("Avatar image must be under 10 MB.", "error");
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") {
				setCustomAvatarUrl(reader.result);
				setShowAvatar(true);
				setRemoteAvatarBlocked(false);
			}
		};
		reader.onerror = () => {
			showToast("Could not read the selected image.", "error");
		};
		reader.readAsDataURL(file);
	};
	const getExportBlob = import_react.useCallback(async () => {
		await waitForPosterFonts();
		const canvas = canvasRef.current;
		if (!canvas) throw new Error("Poster preview is not ready.");
		renderNutritionPoster(canvas, posterData, {
			format,
			themeId,
			displayName,
			handle,
			caption,
			avatarSrc: effectiveAvatarSrc,
			showAvatar,
			showScore,
			showTargets,
			showMeta
		}, loadedAvatar);
		const blob = await canvasToPngBlob(canvas);
		if (!blob) throw new Error("Could not export poster image.");
		return blob;
	}, [
		posterData,
		format,
		themeId,
		displayName,
		handle,
		caption,
		effectiveAvatarSrc,
		showAvatar,
		showScore,
		showTargets,
		showMeta,
		loadedAvatar
	]);
	const triggerDownload = (blob) => {
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `platerank-${format}-${props.dateLabel}.png`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1e3);
	};
	const handleDownload = async () => {
		setBusyAction("download");
		try {
			const blob = await getExportBlob();
			triggerDownload(blob);
			showToast("Poster saved as PNG.", "success");
		} catch {
			showToast("Could not download poster.", "error");
		} finally {
			setBusyAction(null);
		}
	};
	const handleShare = async () => {
		setBusyAction("share");
		try {
			const blob = await getExportBlob();
			const file = new File([blob], `platerank-${format}-${props.dateLabel}.png`, { type: "image/png" });
			const nav = navigator;
			if (nav.share && nav.canShare?.({ files: [file] })) {
				await nav.share({
					files: [file],
					title: `${displayName || "PlateRank"} · Daily Nutrition`,
					text: `${Math.round(props.kcal)} kcal · ${Math.round(props.proteinG)}g protein`
				});
				showToast("Poster shared.", "success");
				return;
			}
			triggerDownload(blob);
			showToast("Direct sharing is unavailable here — poster downloaded instead.", "info");
		} catch (err) {
			if (err?.name !== "AbortError") showToast("Could not share poster.", "error");
		} finally {
			setBusyAction(null);
		}
	};
	const handleCopy = async () => {
		setBusyAction("copy");
		try {
			const blob = await getExportBlob();
			if (typeof ClipboardItem !== "undefined" && navigator.clipboard && typeof navigator.clipboard.write === "function") {
				await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
				showToast("Poster copied to clipboard.", "success");
			} else {
				triggerDownload(blob);
				showToast("Clipboard copy unavailable — poster downloaded instead.", "info");
			}
		} catch {
			showToast("Could not copy image. Try Download PNG instead.", "error");
		} finally {
			setBusyAction(null);
		}
	};
	const activeFormatMeta = POSTER_FORMATS.find((f) => f.id === format) ?? POSTER_FORMATS[0];
	const aspectStyle = format === "story" ? "aspect-[9/16]" : format === "square" ? "aspect-square" : "aspect-[4/5]";
	const canNativeShare = typeof navigator !== "undefined" && "share" in navigator;
	const toggles = [
		{
			key: "avatar",
			label: "Avatar",
			checked: showAvatar,
			onToggle: () => setShowAvatar((v) => !v)
		},
		{
			key: "score",
			label: "Plate Score",
			checked: showScore,
			onToggle: () => setShowScore((v) => !v)
		},
		{
			key: "targets",
			label: "Targets",
			checked: showTargets,
			onToggle: () => setShowTargets((v) => !v)
		},
		{
			key: "meta",
			label: "Date & streak",
			checked: showMeta,
			onToggle: () => setShowMeta((v) => !v)
		}
	];
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
		size: "sm",
		variant: "ghost",
		onClick: () => setOpen(true),
		title: "Design and share nutrition poster",
		children: [/* @__PURE__ */ import_jsx_runtime.jsx(Share2, { className: "h-3.5 w-3.5" }), "Share"]
	}), /* @__PURE__ */ import_jsx_runtime.jsx(BottomSheet, {
		open,
		onClose: () => setOpen(false),
		title: "Share poster",
		maxWidthClass: "sm:max-w-4xl",
		footer: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "flex flex-wrap items-center justify-between gap-2.5",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
				className: "hidden sm:block text-xs text-ink-muted font-mono tabular-nums",
				children: [
					activeFormatMeta.width,
					" × ",
					activeFormatMeta.height,
					" px · PNG"
				]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center gap-2 w-full sm:w-auto justify-end",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						variant: "secondary",
						loading: busyAction === "copy",
						disabled: busyAction !== null && busyAction !== "copy",
						onClick: () => void handleCopy(),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-3.5 w-3.5" }), "Copy"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						variant: "secondary",
						loading: busyAction === "download",
						disabled: busyAction !== null && busyAction !== "download",
						onClick: () => void handleDownload(),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "h-3.5 w-3.5" }), "Download"]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
						size: "sm",
						variant: "primary",
						loading: busyAction === "share",
						disabled: busyAction !== null && busyAction !== "share",
						onClick: () => void handleShare(),
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Share2, { className: "h-3.5 w-3.5" }), canNativeShare ? "Share poster" : "Save poster"]
					})
				]
			})]
		}),
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "lg:col-span-6 flex flex-col items-center justify-center rounded-card bg-bg border border-border-subtle p-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: `w-full ${format === "story" ? "max-w-[270px]" : format === "square" ? "max-w-[360px]" : "max-w-[340px]"} ${aspectStyle} overflow-hidden rounded-lg shadow-2xl shadow-black/50`,
					children: /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
						ref: canvasRef,
						className: "w-full h-full block",
						"aria-label": "Live nutrition share poster preview"
					})
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
					className: "mt-3 text-[11px] text-ink-muted",
					children: [
						activeFormatMeta.label,
						" format · ",
						activeFormatMeta.ratio
					]
				})]
			}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "lg:col-span-6 space-y-5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-medium text-ink-secondary",
							children: "Format"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-3 gap-2",
							children: POSTER_FORMATS.map((fmt) => {
								const active = format === fmt.id;
								return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => setFormat(fmt.id),
									className: `min-h-[44px] px-3 py-2 rounded-control border text-left transition-colors whitespace-nowrap ${active ? "border-accent-lime bg-accent-lime/10 text-ink-primary" : "border-border-subtle bg-bg text-ink-secondary hover:bg-bg-elevated hover:text-ink-primary"}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "block text-xs font-semibold",
										children: fmt.label
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "block text-[11px] font-mono text-ink-muted",
										children: fmt.ratio
									})]
								}, fmt.id);
							})
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-medium text-ink-secondary",
							children: "Design theme"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-2 gap-2",
							children: Object.values(POSTER_THEMES).map((t) => {
								const active = themeId === t.id;
								return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => setThemeId(t.id),
									className: `min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-control border transition-colors whitespace-nowrap ${active ? "border-accent-lime bg-accent-lime/10 text-ink-primary" : "border-border-subtle bg-bg text-ink-secondary hover:bg-bg-elevated hover:text-ink-primary"}`,
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "flex items-center gap-2.5 min-w-0",
										children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "h-5 w-5 rounded-full border border-white/15 shrink-0 flex items-center justify-center overflow-hidden",
											style: { background: t.swatch[0] },
											children: /* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "h-2.5 w-2.5 rounded-full",
												style: { background: t.swatch[1] }
											})
										}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-xs font-medium truncate",
											children: t.name
										})]
									}), active && /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-3.5 w-3.5 text-accent-lime shrink-0" })]
								}, t.id);
							})
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-3 pt-1 border-t border-border-subtle",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-medium text-ink-secondary pt-3",
								children: "Avatar & name"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "h-12 w-12 rounded-full border border-accent-lime/60 bg-bg-elevated overflow-hidden flex items-center justify-center shrink-0",
									children: effectiveAvatarSrc && !remoteAvatarBlocked ? /* @__PURE__ */ import_jsx_runtime.jsx("img", {
										src: effectiveAvatarSrc,
										alt: displayName || "Profile avatar",
										referrerPolicy: "no-referrer",
										className: "h-full w-full object-cover"
									}) : /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-sm font-semibold text-accent-lime",
										children: getInitials(displayName)
									})
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											ref: avatarInputRef,
											type: "file",
											accept: "image/*",
											className: "hidden",
											onChange: handleAvatarUpload
										}),
										/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											variant: "secondary",
											onClick: () => avatarInputRef.current?.click(),
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(ImagePlus, { className: "h-3.5 w-3.5" }), "Upload photo"]
										}),
										customAvatarUrl && /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => setCustomAvatarUrl(null),
											children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "h-3.5 w-3.5" }), "Reset"]
										})
									]
								})]
							}),
							remoteAvatarBlocked && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-ink-muted",
								children: "Your account photo cannot be embedded directly into the exported image. Upload a local photo or keep the monogram avatar."
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Display name",
									value: displayName,
									maxLength: 40,
									onChange: (e) => setDisplayName(e.target.value),
									placeholder: "Your name"
								}), /* @__PURE__ */ import_jsx_runtime.jsx(Input, {
									label: "Handle (optional)",
									value: handle,
									maxLength: 32,
									onChange: (e) => setHandle(e.target.value),
									placeholder: "@yourhandle"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx(Input, {
								label: "Poster note (optional)",
								value: caption,
								maxLength: 64,
								onChange: (e) => setCaption(e.target.value),
								placeholder: "Push day fuel · hitting my protein goal"
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2 pt-1 border-t border-border-subtle",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs font-medium text-ink-secondary pt-3",
							children: "Show on poster"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
							className: "grid grid-cols-2 gap-2",
							children: toggles.map((item) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								"aria-pressed": item.checked,
								onClick: item.onToggle,
								className: `min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-control border text-xs font-medium transition-colors whitespace-nowrap ${item.checked ? "border-border-strong bg-bg-elevated text-ink-primary" : "border-border-subtle bg-bg text-ink-muted hover:text-ink-secondary"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "truncate",
									children: item.label
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: `h-4 w-4 rounded flex items-center justify-center shrink-0 border ${item.checked ? "bg-accent-lime border-accent-lime text-bg" : "border-border-strong bg-transparent"}`,
									children: item.checked && /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-3 w-3 stroke-[2.75]" })
								})]
							}, item.key))
						})]
					})
				]
			})]
		})
	})] });
}
// src/pages/TodayPage.tsx
var SLOT_LABELS = {
	breakfast: "Breakfast",
	lunch: "Lunch",
	dinner: "Dinner",
	snack: "Snack",
	pre_workout: "Pre-workout",
	post_workout: "Post-workout"
};
function TodayPage() {
	const { user, profile } = useAuth();
	const { showToast } = useToast();
	const online = useOnlineStatus();
	const today = todayIsoDate();
	const [selectedDate, setSelectedDate] = import_react.useState(today);
	const isToday = selectedDate === today;
	const [meals, setMeals] = import_react.useState([]);
	const [checkin, setCheckin] = import_react.useState(null);
	const checkinRef = import_react.useRef(null);
	checkinRef.current = checkin;
	const [loading, setLoading] = import_react.useState(true);
	const [loadError, setLoadError] = import_react.useState(null);
	const [waterHistory, setWaterHistory] = import_react.useState([]);
	const [selectedMeal, setSelectedMeal] = import_react.useState(null);
	const [editingMeal, setEditingMeal] = import_react.useState(null);
	const [savingEdit, setSavingEdit] = import_react.useState(false);
	const [streaks, setStreaks] = import_react.useState(null);
	const [overage, setOverage] = import_react.useState(null);
	const [insights, setInsights] = import_react.useState(null);
	const [recentMeals, setRecentMeals] = import_react.useState([]);
	const [templates, setTemplates] = import_react.useState([]);
	const [myProducts, setMyProducts] = import_react.useState([]);
	const [planExpanded, setPlanExpanded] = import_react.useState(false);
	const [streakBusy, setStreakBusy] = import_react.useState(false);
	const [repeatingId, setRepeatingId] = import_react.useState(null);
	const [quickAnalysis, setQuickAnalysis] = import_react.useState(null);
	const [quickSheetOpen, setQuickSheetOpen] = import_react.useState(false);
	const [savingQuick, setSavingQuick] = import_react.useState(false);
	const [builderOpen, setBuilderOpen] = import_react.useState(false);
	const [builderTitle, setBuilderTitle] = import_react.useState("");
	const [builderMealType, setBuilderMealType] = import_react.useState("breakfast");
	const [builderIngredients, setBuilderIngredients] = import_react.useState([]);
	const [builderTemplateId, setBuilderTemplateId] = import_react.useState(null);
	const loadSeqRef = import_react.useRef(0);
	const loadDashboard = import_react.useCallback(async () => {
		if (!user) return;
		const seq = ++loadSeqRef.current;
		setLoading(true);
		setLoadError(null);
		try {
			const data = await fetchDashboard(selectedDate, today);
			if (seq !== loadSeqRef.current) return;
			setMeals(Array.isArray(data.meals) ? data.meals : []);
			cacheDayMeals(selectedDate, Array.isArray(data.meals) ? data.meals : []);
			const nextCheckin = data.checkin ?? {
				checkinDate: selectedDate,
				weightKg: null,
				waterMl: 0,
				isTrainingDay: true,
				steps: null,
				supplementsTakenJson: [],
				notes: null
			};
			setCheckin(nextCheckin);
			cacheCheckin(selectedDate, nextCheckin);
			setStreaks(data.streaks);
			setOverage(data.overage);
			setInsights(data.insights);
			setRecentMeals(data.recentMeals ?? []);
			setTemplates(data.templates ?? []);
			setMyProducts(data.myProducts ?? []);
		} catch (err) {
			if (seq !== loadSeqRef.current) return;
			const cachedMeals = getCachedDayMeals(selectedDate);
			const cachedCheckin = getCachedCheckin(selectedDate);
			setMeals(cachedMeals);
			setCheckin(cachedCheckin ?? {
				checkinDate: selectedDate,
				weightKg: null,
				waterMl: 0,
				isTrainingDay: true,
				steps: null,
				supplementsTakenJson: [],
				notes: null
			});
			if (cachedMeals.length === 0) setLoadError(err instanceof Error ? err.message : "Unable to load dashboard.");
		} finally {
			if (seq === loadSeqRef.current) setLoading(false);
		}
	}, [
		user,
		selectedDate,
		today
	]);
	import_react.useEffect(() => {
		setWaterHistory([]);
		loadDashboard();
	}, [loadDashboard]);
	import_react.useEffect(() => {
		if (!online || !user) return;
		flushPendingCheckins(upsertDailyCheckin).then((synced) => {
			if (synced > 0) {
				showToast(`Synced ${synced} offline check-in${synced === 1 ? "" : "s"}.`, "success");
				loadDashboard();
			}
		});
	}, [
		online,
		user,
		showToast,
		loadDashboard
	]);
	const isTrainingDay = checkin?.isTrainingDay ?? true;
	const targets = import_react.useMemo(() => profile ? buildGoalContext(profile, isTrainingDay) : null, [profile, isTrainingDay]);
	const totals = import_react.useMemo(() => {
		return meals.reduce((acc, m) => ({
			kcal: acc.kcal + m.totalKcal,
			protein: acc.protein + Number(m.totalProteinG),
			carbs: acc.carbs + Number(m.totalCarbsG),
			netCarbs: acc.netCarbs + Number(m.totalNetCarbsG),
			fat: acc.fat + Number(m.totalFatG),
			fiber: acc.fiber + Number(m.totalFiberG),
			scoreSum: acc.scoreSum + m.plateScore
		}), {
			kcal: 0,
			protein: 0,
			carbs: 0,
			netCarbs: 0,
			fat: 0,
			fiber: 0,
			scoreSum: 0
		});
	}, [meals]);
	const editingItems = import_react.useMemo(() => {
		if (!editingMeal?.items) return [];
		return editingMeal.items.map((it) => ({
			id: String(it.id),
			name: it.foodName,
			localName: it.localName,
			householdUnit: it.householdUnit || "g",
			householdQty: Number(it.householdQty),
			estimatedGrams: Number(it.estimatedGrams),
			kcal: Number(it.kcal),
			proteinG: Number(it.proteinG),
			carbsG: Number(it.carbsG),
			fiberG: Number(it.fiberG),
			sugarG: Number(it.sugarG),
			fatG: Number(it.fatG),
			satFatG: Number(it.satFatG),
			sodiumMg: Number(it.sodiumMg),
			potassiumMg: Number(it.microsJson?.potassium_mg ?? 0),
			calciumMg: Number(it.microsJson?.calcium_mg ?? 0),
			ironMg: Number(it.microsJson?.iron_mg ?? 0),
			vitaminCMg: Number(it.microsJson?.vitamin_c_mg ?? 0),
			isWholeFood: Boolean(it.isWholeFood),
			confidence: it.confidence,
			source: it.source || "manual"
		}));
	}, [editingMeal]);
	const avgScore = meals.length > 0 ? Math.round(totals.scoreSum / meals.length) : 0;
	const waterMl = checkin?.waterMl ?? 0;
	const waterTarget = profile?.waterMlTarget ?? 3e3;
	const supplements = profile?.supplementChecklist ?? [
		"Creatine",
		"Electrolytes",
		"Whey",
		"Multivitamin"
	];
	const takenSupps = checkin?.supplementsTakenJson ?? [];
	const persistCheckin = async (patch) => {
		const base = checkinRef.current;
		if (!base) return;
		const optimistic = {
			...base,
			...patch
		};
		checkinRef.current = optimistic;
		setCheckin(optimistic);
		cacheCheckin(selectedDate, optimistic);
		try {
			const saved = await upsertDailyCheckin(optimistic);
			if (checkinRef.current === optimistic) {
				checkinRef.current = saved;
				setCheckin(saved);
				cacheCheckin(selectedDate, saved);
			}
		} catch {
			enqueueOfflineCheckin(optimistic);
			showToast("Offline — queued locally and will sync when back online.", "info");
		}
	};
	const addWater = (delta) => {
		const current = checkinRef.current?.waterMl ?? waterMl;
		setWaterHistory((h) => [...h, current]);
		persistCheckin({ waterMl: Math.max(0, current + delta) });
	};
	const undoWater = () => {
		if (waterHistory.length === 0) return;
		const prev = waterHistory[waterHistory.length - 1];
		setWaterHistory((h) => h.slice(0, -1));
		persistCheckin({ waterMl: prev });
	};
	const toggleSupplement = (supp) => {
		const current = checkinRef.current?.supplementsTakenJson ?? takenSupps;
		const next = current.includes(supp) ? current.filter((s) => s !== supp) : [...current, supp];
		persistCheckin({ supplementsTakenJson: next });
	};
	const handleRepeatMeal = async (m) => {
		if (!m.items?.length) return;
		setRepeatingId(m.id);
		try {
			const items = m.items.map((it) => ({
				id: safeRandomId("rp"),
				name: it.foodName,
				localName: it.localName,
				householdUnit: it.householdUnit || "g",
				householdQty: Number(it.householdQty),
				estimatedGrams: Number(it.estimatedGrams),
				kcal: Number(it.kcal),
				proteinG: Number(it.proteinG),
				carbsG: Number(it.carbsG),
				fiberG: Number(it.fiberG),
				sugarG: Number(it.sugarG),
				fatG: Number(it.fatG),
				satFatG: Number(it.satFatG),
				sodiumMg: Number(it.sodiumMg),
				potassiumMg: Number(it.microsJson?.potassium_mg ?? 0),
				calciumMg: Number(it.microsJson?.calcium_mg ?? 0),
				ironMg: Number(it.microsJson?.iron_mg ?? 0),
				vitaminCMg: Number(it.microsJson?.vitamin_c_mg ?? 0),
				isWholeFood: Boolean(it.isWholeFood),
				confidence: it.confidence,
				source: "manual"
			}));
			await saveMealLog({
				mealTitle: m.mealTitle,
				mealType: m.mealType,
				mealDate: selectedDate,
				items,
				isRestaurantCooked: m.isRestaurantCooked,
				oilGheeTbsp: Number(m.oilGheeAdjustmentTbsp),
				notes: "Logged again (1-tap)"
			});
			showToast(`Logged ${m.mealTitle}`, "success");
			await loadDashboard();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to log meal", "error");
		} finally {
			setRepeatingId(null);
		}
	};
	const handleSaveQuick = async (payload) => {
		setSavingQuick(true);
		try {
			await saveMealLog({
				mealTitle: payload.mealTitle,
				mealType: payload.mealType,
				mealDate: selectedDate,
				items: payload.items,
				isRestaurantCooked: payload.isRestaurantCooked,
				oilGheeTbsp: payload.oilGheeTbsp,
				aiSwaps: quickAnalysis?.swaps ?? [],
				modelUsed: quickAnalysis?.modelUsed ?? null,
				notes: payload.notes || null
			});
			setQuickSheetOpen(false);
			setQuickAnalysis(null);
			showToast("Meal logged.", "success");
			await loadDashboard();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to save meal", "error");
		} finally {
			setSavingQuick(false);
		}
	};
	const handleDeleteMeal = async (mealId) => {
		try {
			await deleteMealLog(mealId);
			setMeals((prev) => prev.filter((m) => m.id !== mealId));
			showToast("Meal deleted", "success");
			loadDashboard();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to delete meal", "error");
		}
	};
	const handleSaveEdit = async (payload) => {
		if (!editingMeal) return;
		setSavingEdit(true);
		try {
			await updateMealLog(editingMeal.id, {
				mealTitle: payload.mealTitle,
				mealType: payload.mealType,
				items: payload.items,
				isRestaurantCooked: payload.isRestaurantCooked,
				oilGheeTbsp: payload.oilGheeTbsp,
				notes: payload.notes || null
			});
			setEditingMeal(null);
			showToast("Meal updated.", "success");
			await loadDashboard();
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Failed to update meal", "error");
		} finally {
			setSavingEdit(false);
		}
	};
	const handleToggleDayStatus = async (patch) => {
		setStreakBusy(true);
		try {
			const overview = await updateStreakDay({
				activityDate: selectedDate,
				today,
				...patch
			});
			setStreaks(overview);
			showToast(patch.isRestDay !== void 0 ? patch.isRestDay ? "Rest day protected." : "Rest day cleared." : patch.manuallyConfirmed ? "Day marked complete." : "Completion cleared.", "success");
		} catch (err) {
			showToast(err instanceof Error ? err.message : "Could not update streak status", "error");
		} finally {
			setStreakBusy(false);
		}
	};
	const openBuilder = (opts) => {
		setBuilderTitle(opts?.title ?? "");
		setBuilderMealType(opts?.mealType ?? "breakfast");
		setBuilderIngredients(opts?.ingredients ?? []);
		setBuilderTemplateId(opts?.templateId ?? null);
		setBuilderOpen(true);
	};
	if (loading && meals.length === 0) return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-10 w-52" }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-44 w-full" }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-12 w-full" }),
			/* @__PURE__ */ import_jsx_runtime.jsx(Skeleton, { className: "h-32 w-full" })
		]
	});
	const remainingKcal = targets ? Math.round(targets.kcalTarget - totals.kcal) : 0;
	const isLowCarb = profile?.goalType === "low_carb";
	const completionStreak = streaks?.summaries.find((s) => s.streakType === "nutrition_completed");
	const selectedDayRecord = streaks?.calendarDays.find((d) => d.activityDate === selectedDate);
	const groupedSlots = Object.keys(SLOT_LABELS).filter((slot) => meals.some((m) => m.mealType === slot));
	const defaultQuickSlot = (/* @__PURE__ */ new Date()).getHours() < 11 ? "breakfast" : (/* @__PURE__ */ new Date()).getHours() < 16 ? "lunch" : (/* @__PURE__ */ new Date()).getHours() < 20 ? "snack" : "dinner";
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => setSelectedDate((d) => offsetIsoDate(d, -1)),
							"aria-label": "Previous day",
							className: "inline-flex items-center justify-center h-9 w-9 rounded-control border border-border-subtle bg-bg-surface text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronLeft, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "px-1",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
								className: "text-lg font-semibold tracking-tight text-ink-primary leading-tight",
								children: isToday ? "Today" : selectedDate === offsetIsoDate(today, -1) ? "Yesterday" : selectedDate
							}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "date",
								"aria-label": "Jump to date",
								value: selectedDate,
								max: today,
								onChange: (e) => e.target.value && setSelectedDate(e.target.value),
								className: "bg-transparent text-[11px] font-mono text-ink-muted focus:outline-none cursor-pointer"
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							onClick: () => setSelectedDate((d) => d < today ? offsetIsoDate(d, 1) : d),
							disabled: isToday,
							"aria-label": "Next day",
							className: "inline-flex items-center justify-center h-9 w-9 rounded-control border border-border-subtle bg-bg-surface text-ink-secondary hover:text-ink-primary hover:bg-bg-elevated disabled:opacity-35",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4" })
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2",
					children: [targets && /* @__PURE__ */ import_jsx_runtime.jsx(ShareFlexCard, {
						dateLabel: selectedDate,
						kcal: totals.kcal,
						kcalTarget: targets.kcalTarget,
						proteinG: totals.protein,
						proteinTargetG: targets.proteinGTarget,
						carbsG: totals.carbs,
						carbsTargetG: targets.carbsGTarget,
						fatG: totals.fat,
						fatTargetG: targets.fatGTarget,
						fiberG: totals.fiber,
						fiberTargetG: targets.fiberGTarget,
						avgScore,
						grade: gradeFromScore(avgScore),
						streakDays: completionStreak?.currentStreak ?? 0,
						mealsCount: meals.length,
						isTrainingDay,
						goalLabel: profile ? GOAL_META[profile.goalType].label : "Recomposition",
						displayName: profile?.displayName || user?.displayName || "Athlete",
						photoUrl: user?.photoURL ?? null
					}), /* @__PURE__ */ import_jsx_runtime.jsx(SegmentedControl, {
						value: isTrainingDay ? "training" : "rest",
						onChange: (v) => void persistCheckin({ isTrainingDay: v === "training" }),
						options: [{
							value: "training",
							label: "Train"
						}, {
							value: "rest",
							label: "Rest"
						}]
					})]
				})]
			}),
			loadError && /* @__PURE__ */ import_jsx_runtime.jsx(ErrorState, {
				message: loadError,
				onRetry: () => void loadDashboard()
			}),
			targets && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 sm:p-5 space-y-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex flex-col sm:flex-row items-center gap-5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircularProgress, {
						value: totals.kcal,
						max: targets.kcalTarget,
						centerTop: remainingKcal >= 0 ? String(remainingKcal) : `+${Math.abs(remainingKcal)}`,
						centerBottom: remainingKcal >= 0 ? "kcal left" : "kcal over"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex-1 w-full space-y-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center justify-between gap-2 pb-2 border-b border-border-subtle",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "text-xs text-ink-secondary font-mono tabular-nums",
								children: [
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-ink-primary font-semibold",
										children: totals.kcal
									}),
									" / ",
									targets.kcalTarget,
									" kcal"
								]
							}), meals.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(ScoreBadge, {
								score: avgScore,
								grade: gradeFromScore(avgScore),
								size: "sm"
							}) : /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-[11px] text-ink-muted",
								children: "No meals yet"
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-2 gap-x-4 gap-y-2.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(ProgressBar, {
									label: "Protein",
									value: totals.protein,
									max: targets.proteinGTarget,
									colorClass: "bg-accent-lime"
								}),
								isLowCarb ? /* @__PURE__ */ import_jsx_runtime.jsx(ProgressBar, {
									label: "Net Carbs",
									value: totals.netCarbs,
									max: profile?.lowCarbCeilingG ?? 20,
									colorClass: "bg-accent-emerald",
									warnOver: true
								}) : /* @__PURE__ */ import_jsx_runtime.jsx(ProgressBar, {
									label: "Carbs",
									value: totals.carbs,
									max: targets.carbsGTarget,
									colorClass: "bg-accent-emerald"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(ProgressBar, {
									label: "Fat",
									value: totals.fat,
									max: targets.fatGTarget,
									colorClass: "bg-accent-amber",
									warnOver: true
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx(ProgressBar, {
									label: "Fiber",
									value: totals.fiber,
									max: targets.fiberGTarget,
									colorClass: "bg-accent-sky"
								})
							]
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-1.5",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx(Droplets, { className: "h-3.5 w-3.5 text-accent-sky" }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-xs font-mono tabular-nums text-ink-primary",
								children: [waterMl, /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-ink-muted",
									children: [
										"/",
										waterTarget,
										"ml"
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => addWater(250),
								className: "rounded-control border border-border-subtle bg-bg px-2 py-1 text-[11px] font-medium text-ink-secondary hover:text-accent-sky hover:border-accent-sky/40",
								children: "+250"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: () => addWater(500),
								className: "rounded-control border border-border-subtle bg-bg px-2 py-1 text-[11px] font-medium text-ink-secondary hover:text-accent-sky hover:border-accent-sky/40",
								children: "+500"
							}),
							waterHistory.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: undoWater,
								"aria-label": "Undo water",
								className: "p-1 text-ink-muted hover:text-ink-primary",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(Undo2, { className: "h-3.5 w-3.5" })
							})
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: supplements.map((supp) => {
							const done = takenSupps.includes(supp);
							return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: () => toggleSupplement(supp),
								className: `inline-flex items-center gap-1 rounded-control border px-2 py-1 text-[11px] font-medium transition-colors ${done ? "border-accent-emerald/45 bg-accent-emerald/15 text-accent-emerald" : "border-border-subtle bg-bg text-ink-muted hover:text-ink-primary"}`,
								children: [done && /* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "h-3 w-3" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: supp })]
							}, supp);
						})
					})]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(QuickTextLogBar, {
				mealType: defaultQuickSlot,
				goalContext: targets ?? void 0,
				exampleChips: meals.length === 0 ? [
					"2 boiled eggs, 1 banana",
					"1 scoop whey in water",
					"2 idli with sambar"
				] : void 0,
				onParsed: (parsed) => {
					setQuickAnalysis(parsed);
					setQuickSheetOpen(true);
				}
			}),
			streaks && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-card border border-border-subtle bg-bg-surface px-3.5 py-2.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-2.5 text-xs",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx(Flame, { className: "h-4 w-4 text-accent-lime shrink-0" }),
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono tabular-nums text-accent-lime font-semibold",
							children: [completionStreak?.currentStreak ?? 0, "d"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-ink-secondary",
							children: "streak"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-ink-muted",
							children: "·"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono tabular-nums text-ink-primary",
							children: [streaks.weeklyCompletionPct, "%"]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-ink-muted",
							children: "week"
						})
					]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-1.5",
					children: [
						meals.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							size: "sm",
							variant: selectedDayRecord?.manuallyConfirmed ? "primary" : "ghost",
							disabled: streakBusy,
							onClick: () => void handleToggleDayStatus({ manuallyConfirmed: !selectedDayRecord?.manuallyConfirmed }),
							children: selectedDayRecord?.manuallyConfirmed ? "Done" : "Mark done"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Button, {
							size: "sm",
							variant: "ghost",
							disabled: streakBusy,
							onClick: () => void handleToggleDayStatus({ isRestDay: !selectedDayRecord?.isRestDay }),
							children: selectedDayRecord?.isRestDay ? "Clear rest" : "Rest"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: "/history",
							children: /* @__PURE__ */ import_jsx_runtime.jsx(Button, {
								size: "sm",
								variant: "ghost",
								children: /* @__PURE__ */ import_jsx_runtime.jsx(CalendarDays, { className: "h-3.5 w-3.5" })
							})
						})
					]
				})]
			}),
			overage?.isOver && /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "p-4 border-accent-amber/35 space-y-2.5",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-sm font-semibold text-ink-primary",
							children: "Calorie balance check"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-ink-secondary mt-0.5",
							children: overage.supportiveMessage
						})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "font-mono tabular-nums text-xs font-semibold text-accent-amber shrink-0",
							children: [
								"+",
								overage.excessKcal,
								" kcal"
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-xs text-ink-primary",
						children: overage.explanation
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-[11px] text-ink-muted",
						children: overage.weeklyContext.summary
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => setPlanExpanded((v) => !v),
						className: "flex items-center justify-between w-full pt-1.5 border-t border-border-subtle text-xs font-medium text-accent-lime",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Plan your next days" }), planExpanded ? /* @__PURE__ */ import_jsx_runtime.jsx(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ import_jsx_runtime.jsx(ChevronDown, { className: "h-4 w-4" })]
					}),
					planExpanded && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
						children: overage.nextDaysPlan.map((opt) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "rounded-control border border-border-subtle bg-bg p-2.5 space-y-0.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-baseline justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "font-medium text-ink-primary",
									children: opt.label
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "font-mono text-accent-lime",
									children: [opt.suggestedKcal, " kcal"]
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[11px] text-ink-muted",
								children: opt.note
							})]
						}, opt.dayOffset))
					})
				]
			}),
			(templates.length > 0 || recentMeals.length > 0 || (insights?.suggestedMeals?.length ?? 0) > 0) && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between px-0.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
						className: "text-xs font-semibold text-ink-secondary flex items-center gap-1.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, { className: "h-3.5 w-3.5 text-accent-lime" }), " 1-tap log & builds"]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => openBuilder(),
						className: "text-xs font-medium text-accent-lime hover:underline inline-flex items-center gap-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Hammer, { className: "h-3 w-3" }), " Build meal"]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex gap-2 overflow-x-auto pb-1",
					children: [
						templates.slice(0, 3).map((t) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => openBuilder({
								title: t.name,
								mealType: t.mealType,
								ingredients: t.ingredientsJson,
								templateId: t.id
							}),
							className: "shrink-0 w-40 rounded-control border border-border-subtle bg-bg-surface px-3 py-2 text-left hover:border-accent-lime/40 transition-colors",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-medium text-ink-primary truncate",
								children: t.name
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[10px] font-mono tabular-nums text-ink-muted mt-0.5",
								children: [
									Math.round(Number(t.totalNutritionJson?.kcal ?? 0)),
									" kcal · P",
									Number(t.totalNutritionJson?.proteinG ?? 0),
									"g"
								]
							})]
						}, `t-${t.id}`)),
						recentMeals.slice(0, 3).map((m) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							disabled: repeatingId === m.id,
							onClick: () => void handleRepeatMeal(m),
							className: "shrink-0 w-40 rounded-control border border-border-subtle bg-bg-surface px-3 py-2 text-left hover:border-accent-lime/40 transition-colors disabled:opacity-50",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-xs font-medium text-ink-primary truncate flex items-center gap-1",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(RotateCcw, { className: "h-3 w-3 text-accent-lime shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "truncate",
									children: m.mealTitle
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[10px] font-mono tabular-nums text-ink-muted mt-0.5",
								children: [
									m.totalKcal,
									" kcal · P",
									m.totalProteinG,
									"g"
								]
							})]
						}, `r-${m.id}`)),
						insights?.suggestedMeals.slice(0, 2).map((s) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => openBuilder({
								title: s.title,
								mealType: s.mealType,
								ingredients: s.ingredients
							}),
							className: "shrink-0 w-44 rounded-control border border-accent-lime/25 bg-accent-lime/5 px-3 py-2 text-left hover:border-accent-lime/60 transition-colors",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-medium text-ink-primary truncate",
								children: s.title
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[10px] font-mono tabular-nums text-accent-lime mt-0.5",
								children: [
									s.totalKcal,
									" kcal · P",
									s.totalProteinG,
									"g"
								]
							})]
						}, s.id))
					]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-2.5",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
						className: "text-sm font-semibold text-ink-primary",
						children: [
							"Meals (",
							meals.length,
							")"
						]
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: `/scan?date=${encodeURIComponent(selectedDate)}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-3.5 w-3.5" }), " Scan"]
							})
						}), /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
							to: `/log?date=${encodeURIComponent(selectedDate)}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
								size: "sm",
								variant: "secondary",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "h-3.5 w-3.5" }), " Add"]
							})
						})]
					})]
				}), meals.length === 0 ? /* @__PURE__ */ import_jsx_runtime.jsx(Card, { children: /* @__PURE__ */ import_jsx_runtime.jsx(EmptyState, {
					icon: Utensils,
					title: "No meals logged yet",
					description: "Type what you ate above, snap your plate, or tap a recent meal to log in 1 second.",
					action: /* @__PURE__ */ import_jsx_runtime.jsx(Link, {
						to: `/scan?date=${encodeURIComponent(selectedDate)}`,
						children: /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "sm",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Camera, { className: "h-3.5 w-3.5" }), " Scan your meal"]
						})
					})
				}) }) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "space-y-2.5",
					children: groupedSlots.map((slot) => {
						const slotMeals = meals.filter((m) => m.mealType === slot);
						return /* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
							className: "overflow-hidden",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "px-4 py-2 border-b border-border-subtle/70 bg-bg-elevated/40 text-[11px] font-semibold text-ink-secondary",
								children: SLOT_LABELS[slot]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "divide-y divide-border-subtle",
								children: slotMeals.map((m) => /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "button",
									onClick: () => setSelectedMeal(m),
									className: "w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-bg-elevated/50 transition-colors",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "flex items-center gap-3 min-w-0",
										children: [m.imageDataUrl && /* @__PURE__ */ import_jsx_runtime.jsx("img", {
											src: m.imageDataUrl,
											alt: "",
											referrerPolicy: "no-referrer",
											className: "h-10 w-10 rounded-control object-cover shrink-0 border border-border-subtle"
										}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
												className: "text-sm font-medium text-ink-primary truncate",
												children: m.mealTitle
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
												className: "text-[11px] text-ink-secondary font-mono tabular-nums mt-0.5 truncate",
												children: [
													m.totalKcal,
													" kcal · P",
													m.totalProteinG,
													" C",
													m.totalCarbsG,
													" F",
													m.totalFatG
												]
											})]
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx(ScoreBadge, {
										score: m.plateScore,
										grade: m.plateGrade,
										size: "sm"
									})]
								}, m.id))
							})]
						}, slot);
					})
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(MealDetailModal, {
				meal: selectedMeal,
				onClose: () => setSelectedMeal(null),
				onEdit: (meal) => setEditingMeal(meal),
				onDuplicate: handleRepeatMeal,
				onDelete: handleDeleteMeal
			}),
			targets && editingMeal && /* @__PURE__ */ import_jsx_runtime.jsx(MealConfirmSheet, {
				open: Boolean(editingMeal),
				onClose: () => setEditingMeal(null),
				sheetTitle: "Edit logged meal",
				confirmLabel: "Save changes",
				initialTitle: editingMeal.mealTitle,
				initialMealType: editingMeal.mealType,
				initialItems: editingItems,
				initialIsRestaurantCooked: editingMeal.isRestaurantCooked,
				initialOilGheeTbsp: Number(editingMeal.oilGheeAdjustmentTbsp ?? 0),
				initialNotes: editingMeal.notes ?? "",
				previewDataUrl: editingMeal.imageDataUrl,
				goalContext: targets,
				swaps: editingMeal.aiSwapsJson,
				saving: savingEdit,
				onConfirm: handleSaveEdit
			}),
			targets && quickAnalysis && /* @__PURE__ */ import_jsx_runtime.jsx(MealConfirmSheet, {
				open: quickSheetOpen,
				onClose: () => setQuickSheetOpen(false),
				sheetTitle: "Review quick-logged meal",
				confirmLabel: "Save meal",
				initialTitle: quickAnalysis.mealTitle,
				initialMealType: defaultQuickSlot,
				initialItems: quickAnalysis.items,
				initialIsRestaurantCooked: quickAnalysis.likelyHiddenOilOrSugar,
				initialOilGheeTbsp: 0,
				initialNotes: quickAnalysis.hiddenFatNote || "",
				goalContext: targets,
				swaps: quickAnalysis.swaps,
				saving: savingQuick,
				onConfirm: handleSaveQuick
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(MealBuilderSheet, {
				open: builderOpen,
				onClose: () => setBuilderOpen(false),
				userProducts: myProducts,
				initialDate: selectedDate,
				initialTitle: builderTitle,
				initialMealType: builderMealType,
				initialIngredients: builderIngredients,
				initialTemplateId: builderTemplateId,
				onLogged: () => void loadDashboard(),
				onTemplateSaved: (t) => {
					setTemplates((prev) => [t, ...prev.filter((x) => x.id !== t.id)]);
				}
			})
		]
	});
}
export { TodayPage as default };
