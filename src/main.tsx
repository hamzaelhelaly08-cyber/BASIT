import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/500.css';
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fontsource/cairo/800.css';
import '@fontsource/cairo/900.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import App from './App.tsx';
import './index.css';

if (import.meta.env.PROD) {
  // Register Service Worker in production builds for offline caching & standalone WebAPK installability
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      void updateSW(true);
    },
    onOfflineReady() {
      // App shell cached locally for offline startup
    },
  });
} else if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  // Unregister any stale dev-dist/sw.js workers so dev previews always load fresh code
  void navigator.serviceWorker
    .getRegistrations()
    .then(async (registrations) => {
      let removedDevSw = false;
      for (const reg of registrations) {
        const scriptUrl =
          reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
        if (scriptUrl.includes('dev-sw') || scriptUrl.includes('dev-dist') || scriptUrl.includes('sw.js')) {
          const ok = await reg.unregister();
          if (ok) removedDevSw = true;
        }
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter(
              (k) =>
                k.includes('workbox') ||
                k.startsWith('basit-') ||
                k.startsWith('catering-')
            )
            .map((k) => caches.delete(k))
        );
      }
      if (removedDevSw && navigator.serviceWorker.controller) {
        try {
          if (window.sessionStorage.getItem('basit_dev_sw_cleaned_v1') !== '1') {
            window.sessionStorage.setItem('basit_dev_sw_cleaned_v1', '1');
            window.location.reload();
          }
        } catch {
          // ignore storage errors
        }
      }
    })
    .catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
