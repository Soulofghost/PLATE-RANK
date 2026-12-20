import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from './App.tsx';
import { initNativeShell } from './lib/native.ts';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
initNativeShell();

// Skip PWA service worker inside native Capacitor shells so bundled assets always update cleanly
if (!Capacitor.isNativePlatform() && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
