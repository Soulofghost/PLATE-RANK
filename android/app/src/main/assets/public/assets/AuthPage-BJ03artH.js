import { It as __toESM, Nt as require_react, Ot as Navigate, g as require_jsx_runtime, h as useAuth, m as useToast, mt as signInWithGoogle, n as Button } from "./index-Dbbo2TAd.js";
import { t as Utensils } from "./utensils-D5AM17LR.js";
// src/pages/AuthPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AuthPage() {
	const { user, profile } = useAuth();
	const { showToast } = useToast();
	const [loading, setLoading] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const [imgFailed, setImgFailed] = import_react.useState(false);
	if (user) {
		if (profile && !profile.onboardingCompleted) return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
			to: "/onboarding",
			replace: true
		});
		return /* @__PURE__ */ import_jsx_runtime.jsx(Navigate, {
			to: "/",
			replace: true
		});
	}
	const handleGoogle = async () => {
		setError(null);
		setLoading(true);
		try {
			await signInWithGoogle();
			showToast("Signed in with Google", "success");
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Google Sign-In failed.";
			setError(msg);
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-bg",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "relative hidden lg:block lg:col-span-7 overflow-hidden bg-bg-surface",
			children: [
				!imgFailed ? /* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: "/src/assets/images/auth_indian_plate_1797658970200.jpg",
					alt: "High-protein South Indian Kerala meal with matta rice, grilled chicken, egg whites, sambar, and beans thoran",
					referrerPolicy: "no-referrer",
					onError: () => setImgFailed(true),
					className: "h-full w-full object-cover"
				}) : /* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "h-full w-full flex items-center justify-center bg-gradient-to-br from-bg-surface to-bg-elevated",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Utensils, { className: "h-16 w-16 text-ink-muted/40" })
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/40 to-transparent" }),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "absolute bottom-10 left-10 right-10 max-w-lg space-y-2.5",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-2xl font-semibold tracking-tight text-ink-primary [text-wrap:balance]",
						children: "Track Indian, Kerala, and gym meals without guesswork."
					}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
						className: "text-sm text-ink-secondary leading-relaxed",
						children: "Snap your plate for instant item detection and macro estimation, then get a deterministic 0–100 Plate Score calibrated to your cut, recomp, or lean bulk."
					})]
				})
			]
		}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
			className: "lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 py-12",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "w-full max-w-sm mx-auto space-y-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: "/icons/icon.svg",
							alt: "PlateRank",
							className: "h-10 w-10 rounded-xl shrink-0"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "text-xl font-semibold tracking-tight text-ink-primary",
							children: "PlateRank"
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h1", {
							className: "text-2xl font-semibold tracking-tight text-ink-primary [text-wrap:balance]",
							children: "Precision nutrition for serious training."
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-sm text-ink-secondary leading-relaxed",
							children: "Sign in to sync your meals, daily macro targets, barcode cache, recipes, and body-weight trends across sessions."
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
							size: "lg",
							className: "w-full",
							loading,
							onClick: () => void handleGoogle(),
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("svg", {
								className: "h-4 w-4 shrink-0",
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								children: /* @__PURE__ */ import_jsx_runtime.jsx("path", {
									fill: "currentColor",
									d: "M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
								})
							}), "Continue with Google"]
						}), error && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-xs text-accent-coral leading-snug",
							children: error
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "pt-6 border-t border-border-subtle grid grid-cols-3 gap-4 text-xs",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-mono font-semibold text-ink-primary",
								children: "0–100"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-muted mt-0.5",
								children: "Plate Score"
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-mono font-semibold text-ink-primary",
								children: "4/4/9"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-muted mt-0.5",
								children: "Macro math"
							})] }),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "font-mono font-semibold text-ink-primary",
								children: "20+"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-ink-muted mt-0.5",
								children: "Kerala staples"
							})] })
						]
					})
				]
			})
		})]
	});
}
export { AuthPage as default };
