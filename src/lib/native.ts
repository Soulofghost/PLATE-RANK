import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

let shellInitialized = false;

export function initNativeShell(): void {
  if (shellInitialized || !Capacitor.isNativePlatform()) return;
  shellInitialized = true;

  void (async () => {
    try {
      await StatusBar.setOverlaysWebView({ overlay: false });
      await StatusBar.setBackgroundColor({ color: '#0B0D0F' });
      await StatusBar.setStyle({ style: Style.Dark });
    } catch {
      // Ignore on platforms where status bar styling is unavailable
    }
    try {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      await SplashScreen.hide({ fadeOutDuration: 200 });
    } catch {
      // Ignore if splash screen is already dismissed
    }
  })();
}

/**
 * Handles the Android hardware back button: closes open dialogs first,
 * navigates back through router history, and exits only from root routes.
 */
export function NativeBackButtonHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let active = true;
    const handlePromise = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (!active) return;
      const openDialog = document.querySelector('[role="dialog"]');
      if (openDialog) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return;
      }
      const isRoot = location.pathname === '/' || location.pathname === '/auth';
      if (isRoot) {
        void CapApp.exitApp();
        return;
      }
      if (canGoBack) {
        navigate(-1);
      } else {
        navigate('/', { replace: true });
      }
    });

    return () => {
      active = false;
      void handlePromise.then((handle) => handle.remove()).catch(() => {});
    };
  }, [location.pathname, navigate]);

  return null;
}
