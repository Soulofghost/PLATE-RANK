import { H as fetchStreaksOverview, On as require_react, bn as Link, dn as TrendingUp, g as require_jsx_runtime, h as useAuth, hn as History, jn as __toESM, ln as User, n as Button, r as Card, yn as createLucideIcon } from "./index-TRKnzsve.js";
import { n as ChevronRight, t as Flame } from "./flame-CBRCedPU.js";
import { t as LogOut } from "./log-out-C2M9k2HL.js";
import { f as todayIsoDate, n as GOAL_META } from "./nutrition-CnF_C6x5.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Settings = createLucideIcon("settings", [["path", {
	d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
	key: "1i5ecw"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]);
// src/pages/MePage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function MePage() {
	const { user, profile, signOut } = useAuth();
	const [streaks, setStreaks] = import_react.useState(null);
	import_react.useEffect(() => {
		fetchStreaksOverview(todayIsoDate()).then(setStreaks).catch(() => {});
	}, []);
	const completionStreak = streaks?.summaries.find((s) => s.streakType === "nutrition_completed")?.currentStreak ?? 0;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-5 max-w-2xl",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "h-11 w-11 rounded-2xl bg-bg-elevated border border-border-subtle flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ import_jsx_runtime.jsx(User, { className: "h-5 w-5 text-accent-lime" })
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "text-lg font-semibold text-ink-primary truncate",
							children: profile?.displayName || "Athlete"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs text-ink-muted truncate",
							children: [
								profile ? GOAL_META[profile.goalType].label : "Recomposition",
								" · ",
								user?.email
							]
						})]
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
					size: "sm",
					variant: "secondary",
					onClick: () => void signOut(),
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(LogOut, { className: "h-3.5 w-3.5" }), " Sign out"]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-3.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-ink-muted",
							children: "Streak"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xl font-mono font-semibold tabular-nums text-accent-lime mt-0.5 flex items-center gap-1",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx(Flame, { className: "h-4 w-4" }),
								completionStreak,
								"d"
							]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-3.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-ink-muted",
							children: "Week"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xl font-mono font-semibold tabular-nums text-ink-primary mt-0.5",
							children: [streaks?.weeklyCompletionPct ?? 0, "%"]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
						className: "p-3.5",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-ink-muted",
							children: "Target"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xl font-mono font-semibold tabular-nums text-ink-primary mt-0.5",
							children: profile?.kcalTarget ?? 2200
						})]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs(Card, {
				className: "divide-y divide-border-subtle overflow-hidden",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/history",
						className: "flex items-center justify-between gap-3 px-4 py-4 hover:bg-bg-elevated/60 transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(History, { className: "h-5 w-5 text-accent-lime shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-sm font-medium text-ink-primary",
									children: "History & Streaks"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-ink-secondary truncate",
									children: "Calendar log, 12-week heatmap, milestones & CSV import"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-ink-muted shrink-0" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/progress",
						className: "flex items-center justify-between gap-3 px-4 py-4 hover:bg-bg-elevated/60 transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(TrendingUp, { className: "h-5 w-5 text-accent-sky shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-sm font-medium text-ink-primary",
									children: "Progress & Real TDEE"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-ink-secondary truncate",
									children: "Adaptive calorie coaching, Plate Score & weight trend charts"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-ink-muted shrink-0" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs(Link, {
						to: "/profile",
						className: "flex items-center justify-between gap-3 px-4 py-4 hover:bg-bg-elevated/60 transition-colors",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-3 min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Settings, { className: "h-5 w-5 text-ink-secondary shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-sm font-medium text-ink-primary",
									children: "Goals, Preferences & Data"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs text-ink-secondary truncate",
									children: "Macros, BMR/TDEE, streak rules, export JSON/CSV & delete account"
								})]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsx(ChevronRight, { className: "h-4 w-4 text-ink-muted shrink-0" })]
					})
				]
			})
		]
	});
}
export { MePage as default };
