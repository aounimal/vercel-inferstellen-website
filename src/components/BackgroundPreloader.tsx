/*
  BackgroundPreloader
  -------------------
  After the initial LoadingScreen finishes, silently warms the browser
  cache with every other route chunk and any non-critical media in
  BACKGROUND_IMAGES. The user sees nothing — but every subsequent
  navigation is instant.

  Strategy:
    · Wait for `inferstellen:loaded` (or short-circuit if it already
      fired — handles HMR / fast remounts).
    · Defer ~1s after that so the first paint and hero animation get
      uncontested bandwidth.
    · Fire-and-forget all dynamic imports + image fetches. Failures
      are swallowed so a 404 on one asset never breaks the page.
*/
import { useEffect } from 'react';
import { LOADED_EVENT } from '@/components/LoadingScreen';
import {
  BACKGROUND_ROUTE_IMPORTS,
  BACKGROUND_IMAGES,
} from '@/lib/assetManifest';

const DEFER_AFTER_LOAD_MS = 1000;

let alreadyRan = false;

export default function BackgroundPreloader() {
  useEffect(() => {
    if (alreadyRan) return;

    const start = () => {
      if (alreadyRan) return;
      alreadyRan = true;

      window.setTimeout(() => {
        // Warm every other route chunk.
        BACKGROUND_ROUTE_IMPORTS.forEach((imp) => {
          imp().catch(() => {
            // swallow — background preload should never break the page
          });
        });

        // Warm non-critical images into the HTTP cache.
        BACKGROUND_IMAGES.forEach((src) => {
          const img = new Image();
          img.src = src;
        });
      }, DEFER_AFTER_LOAD_MS);
    };

    if (window.__inferstellenLoaded) {
      start();
      return;
    }

    window.addEventListener(LOADED_EVENT, start, { once: true });
    return () => window.removeEventListener(LOADED_EVENT, start);
  }, []);

  return null;
}
