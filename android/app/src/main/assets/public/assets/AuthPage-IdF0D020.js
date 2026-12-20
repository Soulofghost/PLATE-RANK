import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { m as require_react } from "./vendor-charts-BxCR4jOT.js";
import { a as Navigate, t as require_jsx_runtime } from "./vendor-react-DjRt5kwW.js";
import { G as Copy, i as Utensils } from "./vendor-icons-BYmJMzB9.js";
import { g as useAuth, gt as signInWithGoogle, h as useToast, ht as isEmbeddedAndroidWebView, mt as formatAuthError, r as Button } from "./index-D5vo46TO.js";
// src/assets/images/auth_indian_plate_1797658970200.jpg
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var auth_indian_plate_1797658970200_default = "/assets/auth_indian_plate_1797658970200-BLqejxth.jpg";
// src/pages/AuthPage.tsx
var import_jsx_runtime = require_jsx_runtime();
function AuthPage() {
	const { user, profile, authError, clearAuthError } = useAuth();
	const { showToast } = useToast();
	const [loading, setLoading] = import_react.useState(false);
	const [error, setError] = import_react.useState(null);
	const [imgFailed, setImgFailed] = import_react.useState(false);
	const inAndroidWebView = import_react.useMemo(() => isEmbeddedAndroidWebView(), []);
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
		clearAuthError();
		setLoading(true);
		try {
			const mode = await signInWithGoogle();
			if (mode === "popup" || mode === "native") showToast("Signed in with Google", "success");
		} catch (err) {
			setError(formatAuthError(err));
		} finally {
			setLoading(false);
		}
	};
	const handleCopyUrl = async () => {
		try {
			await navigator.clipboard.writeText(window.location.origin);
			showToast("Link copied — paste it into Chrome to sign in.", "success");
		} catch {
			showToast("Copy the site address from the bar and open it in Chrome.", "error");
		}
	};
	const displayedError = error ?? authError;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-bg",
		children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "relative hidden lg:block lg:col-span-7 overflow-hidden bg-bg-surface",
			children: [
				!imgFailed ? /* @__PURE__ */ import_jsx_runtime.jsx("img", {
					src: auth_indian_plate_1797658970200_default,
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
			className: "lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 py-12 pt-safe pb-safe",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "w-full max-w-sm mx-auto space-y-8",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("img", {
							src: "/icons/logo.png",
							alt: "PlateRank",
							className: "h-10 w-10 rounded-xl shrink-0 object-cover"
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
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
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
							}),
							inAndroidWebView && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "rounded-control border border-border-subtle bg-bg-surface p-3 space-y-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
									className: "text-xs text-ink-secondary leading-relaxed",
									children: [
										"Google blocks Sign-In inside embedded Android WebViews. For one-tap login, open PlateRank in Chrome and choose ",
										/* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-ink-primary font-medium",
											children: "Add to Home screen"
										}),
										"."
									]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs(Button, {
									size: "sm",
									variant: "secondary",
									className: "w-full",
									onClick: () => void handleCopyUrl(),
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "h-3.5 w-3.5" }), " Copy link for Chrome"]
								})]
							}),
							displayedError && /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-accent-coral leading-snug",
								children: displayedError
							})
						]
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
