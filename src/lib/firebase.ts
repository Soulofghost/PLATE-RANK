import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

export function isEmbeddedAndroidWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Android/i.test(ua) && (/;\s*wv\)/i.test(ua) || /\bVersion\/[\d.]+\b.*Chrome\//i.test(ua));
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

export function formatAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
      ? err.code
      : '';
  const msg = err instanceof Error ? err.message : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Sign-in cancelled. Tap Continue with Google to try again.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Pop-up was blocked by your browser. Redirecting or try opening PlateRank in Chrome.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error during sign-in. Check your internet connection and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not authorized in Firebase Authentication settings yet.';
  }
  if (/disallowed_useragent/i.test(msg) || isEmbeddedAndroidWebView()) {
    return 'Google blocks sign-in inside embedded Android WebViews. Copy the link below and open PlateRank in Chrome to sign in and install the app.';
  }
  return msg || 'Google Sign-In failed. Please try again.';
}

export async function completeRedirectSignIn(): Promise<string | null> {
  try {
    await getRedirectResult(auth);
    return null;
  } catch (err) {
    return formatAuthError(err);
  }
}

export async function signInWithGoogle(): Promise<'popup' | 'redirect'> {
  if (isStandalonePwa()) {
    await signInWithRedirect(auth, googleAuthProvider);
    return 'redirect';
  }
  try {
    await signInWithPopup(auth, googleAuthProvider);
    return 'popup';
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
        ? err.code
        : '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, googleAuthProvider);
      return 'redirect';
    }
    throw err;
  }
}

export const logOut = () => signOut(auth);

const DEFAULT_FETCH_TIMEOUT_MS = 25_000;

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) headers.set('x-user-timezone', tz);
  } catch {
    // Ignore Intl errors in older environments
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const hasCallerSignal = Boolean(init.signal);
  const controller = hasCallerSignal ? null : new AbortController();
  const timeoutId = controller
    ? setTimeout(() => controller.abort(), DEFAULT_FETCH_TIMEOUT_MS)
    : null;

  try {
    return await fetch(input, {
      ...init,
      headers,
      signal: init.signal ?? controller?.signal,
    });
  } catch (err) {
    if (controller?.signal.aborted && err instanceof Error && err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw err;
  } finally {
    if (timeoutId !== null) clearTimeout(timeoutId);
  }
}
