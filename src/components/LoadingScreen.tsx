/*
  LoadingScreen
  -------------
  Real preloader — no fake progress.

  Flow:
    1. Mount: start asset preload (CRITICAL_IMAGES) + await document.fonts.ready.
    2. Hold the centered INFERSTELLEN logo on a black screen for AT LEAST
       MIN_DISPLAY_MS (1 s) even if assets resolve faster — gives the
       opening a deliberate beat instead of a flash.
    3. Once both conditions ("assets ready" AND "min time elapsed") are met:
         · Dispatch `inferstellen:loaded` so HeroLetterStack starts its
           own fade-in immediately.
         · Fade the entire loading layer (overlay + logo) out over
           FADE_DURATION_MS. The hero letters fade in behind it at the
           same time, producing a clean crossfade.
         · Unmount after the fade.
    4. `window.__inferstellenLoaded` short-circuits any future remount
       (HMR, route logic) so the loader never re-shows.

  Safety: 20 s hard timeout force-finishes if any asset hangs.
*/
import { useEffect, useRef, useState } from 'react';
import { CRITICAL_IMAGES } from '@/lib/assetManifest';

export const LOADED_EVENT = 'inferstellen:loaded';
const MIN_DISPLAY_MS    = 1000;
const FADE_DURATION_MS  = 1000;
const SAFETY_TIMEOUT_MS = 20_000;

declare global {
  interface Window {
    /** Set to true once the initial preload + fade completes. */
    __inferstellenLoaded?: boolean;
  }
}

const preloadImage = (src: string, onDone: () => void) => {
  const img = new Image();
  img.onload  = onDone;
  img.onerror = onDone;
  img.src     = src;
};

export default function LoadingScreen() {
  const [fadingOut, setFadingOut] = useState(false);
  const [removed, setRemoved]     = useState(false);
  const cancelledRef              = useRef(false);

  useEffect(() => {
    // If the app has already finished loading once, never re-show.
    if (window.__inferstellenLoaded) {
      setRemoved(true);
      return;
    }

    cancelledRef.current = false;
    const startedAt = performance.now();

    let assetsReady = false;
    let fontsReady  = false;
    let finished    = false;

    /** Once assets + fonts + min-display-time are all satisfied → fade out. */
    const tryFinish = () => {
      if (finished || cancelledRef.current) return;
      if (!assetsReady || !fontsReady) return;

      const elapsed = performance.now() - startedAt;
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

      window.setTimeout(() => {
        if (finished || cancelledRef.current) return;
        finished = true;

        // Tell the rest of the app that loading is done — HeroLetterStack
        // listens for this and begins its fade-in NOW, so the letters bloom
        // in behind the loading layer as it fades out (crossfade).
        window.__inferstellenLoaded = true;
        window.dispatchEvent(new CustomEvent(LOADED_EVENT));

        // Begin our own fade-out.
        setFadingOut(true);
        window.setTimeout(() => {
          if (!cancelledRef.current) setRemoved(true);
        }, FADE_DURATION_MS);
      }, remaining);
    };

    // ── Image preloads ────────────────────────────────────────────────────
    let pendingImages = CRITICAL_IMAGES.length;
    if (pendingImages === 0) {
      assetsReady = true;
    } else {
      CRITICAL_IMAGES.forEach((src) => {
        preloadImage(src, () => {
          if (cancelledRef.current) return;
          pendingImages--;
          if (pendingImages === 0) {
            assetsReady = true;
            tryFinish();
          }
        });
      });
    }

    // ── Font preload ──────────────────────────────────────────────────────
    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => {
      if (cancelledRef.current) return;
      fontsReady = true;
      tryFinish();
    });

    // If both pools resolved synchronously (no images, no fonts API), kick.
    tryFinish();

    // ── Safety net ────────────────────────────────────────────────────────
    const safety = window.setTimeout(() => {
      if (cancelledRef.current || finished) return;
      // eslint-disable-next-line no-console
      console.warn('[LoadingScreen] Safety timeout reached — forcing finish.');
      assetsReady = true;
      fontsReady  = true;
      tryFinish();
    }, SAFETY_TIMEOUT_MS);

    return () => {
      cancelledRef.current = true;
      window.clearTimeout(safety);
    };
  }, []);

  if (removed) return null;

  return (
    <div
      id="loading-screen"
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black"
      style={{
        opacity: fadingOut ? 0 : 1,
        pointerEvents: fadingOut ? 'none' : 'auto',
        transition: `opacity ${FADE_DURATION_MS}ms ease-out`,
      }}
    >
      <img
        src="/inferstellen-logo.png"
        alt="INFERSTELLEN"
        draggable={false}
        className="h-11 w-auto opacity-90 select-none"
      />
    </div>
  );
}
