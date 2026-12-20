import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Copy, Utensils } from 'lucide-react';
import {
  formatAuthError,
  isEmbeddedAndroidWebView,
  signInWithGoogle,
} from '../lib/firebase.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import { Button } from '../components/ui/Primitives.tsx';
import authPlateImg from '../assets/images/auth_indian_plate_1797658970200.jpg';

export default function AuthPage() {
  const { user, profile, authError, clearAuthError } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const inAndroidWebView = useMemo(() => isEmbeddedAndroidWebView(), []);

  if (user) {
    if (profile && !profile.onboardingCompleted) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/" replace />;
  }

  const handleGoogle = async () => {
    setError(null);
    clearAuthError();
    setLoading(true);
    try {
      const mode = await signInWithGoogle();
      if (mode === 'popup' || mode === 'native') {
        showToast('Signed in with Google', 'success');
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      showToast('Link copied — paste it into Chrome to sign in.', 'success');
    } catch {
      showToast('Copy the site address from the bar and open it in Chrome.', 'error');
    }
  };

  const displayedError = error ?? authError;

  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-bg">
      {/* Left atmospheric photography column (desktop) */}
      <div className="relative hidden lg:block lg:col-span-7 overflow-hidden bg-bg-surface">
        {!imgFailed ? (
          <img
            src={authPlateImg}
            alt="High-protein South Indian Kerala meal with matta rice, grilled chicken, egg whites, sambar, and beans thoran"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-bg-surface to-bg-elevated">
            <Utensils className="h-16 w-16 text-ink-muted/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/40 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 max-w-lg space-y-2.5">
          <h2 className="text-2xl font-semibold tracking-tight text-ink-primary [text-wrap:balance]">
            Track Indian, Kerala, and gym meals without guesswork.
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Snap your plate for instant item detection and macro estimation, then get a deterministic 0–100 Plate Score calibrated to your cut, recomp, or lean bulk.
          </p>
        </div>
      </div>

      {/* Right sign-in panel */}
      <div className="lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 py-12 pt-safe pb-safe">
        <div className="w-full max-w-sm mx-auto space-y-8">
          <div className="flex items-center gap-3">
            <img src="/icons/logo.png" alt="PlateRank" className="h-10 w-10 rounded-xl shrink-0 object-cover" />
            <span className="text-xl font-semibold tracking-tight text-ink-primary">PlateRank</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink-primary [text-wrap:balance]">
              Precision nutrition for serious training.
            </h1>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Sign in to sync your meals, daily macro targets, barcode cache, recipes, and body-weight trends across sessions.
            </p>
          </div>

          <div className="space-y-4">
            <Button
              size="lg"
              className="w-full"
              loading={loading}
              onClick={() => void handleGoogle()}
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                />
              </svg>
              Continue with Google
            </Button>

            {inAndroidWebView && (
              <div className="rounded-control border border-border-subtle bg-bg-surface p-3 space-y-2">
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Google blocks Sign-In inside embedded Android WebViews. For one-tap login, open PlateRank in Chrome and choose <span className="text-ink-primary font-medium">Add to Home screen</span>.
                </p>
                <Button size="sm" variant="secondary" className="w-full" onClick={() => void handleCopyUrl()}>
                  <Copy className="h-3.5 w-3.5" /> Copy link for Chrome
                </Button>
              </div>
            )}

            {displayedError && (
              <p className="text-xs text-accent-coral leading-snug">{displayedError}</p>
            )}
          </div>

          <div className="pt-6 border-t border-border-subtle grid grid-cols-3 gap-4 text-xs">
            <div>
              <p className="font-mono font-semibold text-ink-primary">0–100</p>
              <p className="text-ink-muted mt-0.5">Plate Score</p>
            </div>
            <div>
              <p className="font-mono font-semibold text-ink-primary">4/4/9</p>
              <p className="text-ink-muted mt-0.5">Macro math</p>
            </div>
            <div>
              <p className="font-mono font-semibold text-ink-primary">20+</p>
              <p className="text-ink-muted mt-0.5">Kerala staples</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
