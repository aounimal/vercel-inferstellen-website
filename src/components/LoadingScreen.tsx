/*
  LoadingScreen
  -------------
  Real preloader, not a fake progress bar.

  On mount:
    1. Pre-fetches every entry in CRITICAL_IMAGES via `new Image()` so the
       browser cache is warm before any page component requests them.
    2. Awaits `document.fonts.ready` so the chosen font families (Inter,
       Inter Tight, JetBrains Mono) are decoded before reveal — prevents
       any FOIT/FOUT flash on the hero or headings.
    3. Updates the progress bar based on real completion across both
       (images each weight 1 unit; fonts.ready weights 1 unit too).
    4. When everything is settled, sets a global flag, dispatches
       `inferstellen:loaded`, fades out, and unmounts.

  Subsequent re-mounts (HMR, future route logic) short-circuit via the
  `window.__inferstellenLoaded` flag — the loader never re-shows after
  the first successful run.

  Safety net: 20s hard timeout force-finishes the loader if any asset
  fails to fire `load` or `error`.
*/
import { useEffect, useRef, useState } from 'react';
import { CRITICAL_IMAGES } from '@/lib/assetManifest';

export const LOADED_EVENT = 'inferstellen:loaded';
const FADE_DURATION_MS = 600;
const HOLD_BEFORE_FADE_MS = 280;
const SAFETY_TIMEOUT_MS = 20000;

declare global {
  interface Window {
    /** Set to true once the initial preload + fade completes. */
    __inferstellenLoaded?: boolean;
  }
}

const preloadImage = (src: string, onDone: () => void) => {
  const img = new Image();
  const done = () => onDone();
  img.onload = done;
  img.onerror = done;
  img.src = src;
};

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [removed, setRemoved] = useState(false);
  const cancelledRef = useRef(false);

  useEffect(() => {
    // If the app has already finished loading once, never re-show.
    if (window.__inferstellenLoaded) {
      setRemoved(true);
      return;
    }

    cancelledRef.current = false;
    let imagesDone = 0;
    let fontsDone = false;
    const totalUnits = CRITICAL_IMAGES.length + 1; // +1 for fonts.ready

    const recalc = () => {
      if (cancelledRef.current) return;
      const completed = imagesDone + (fontsDone ? 1 : 0);
      setProgress(Math.min(99, (completed / totalUnits) * 100));
    };

    let finished = false;
    const finish = () => {
      if (finished || cancelledRef.current) return;
      finished = true;
      setProgress(100);
      window.setTimeout(() => {
        if (cancelledRef.current) return;
        setFadingOut(true);
        window.__inferstellenLoaded = true;
        window.dispatchEvent(new CustomEvent(LOADED_EVENT));
        window.setTimeout(() => {
          if (!cancelledRef.current) setRemoved(true);
        }, FADE_DURATION_MS);
      }, HOLD_BEFORE_FADE_MS);
    };

    // Track when both pools complete.
    let pendingImages = CRITICAL_IMAGES.length;
    const checkAllDone = () => {
      if (pendingImages === 0 && fontsDone) finish();
    };

    // Kick off image preloads.
    if (pendingImages === 0) {
      // No images to preload — still wait on fonts.
    } else {
      CRITICAL_IMAGES.forEach((src) => {
        preloadImage(src, () => {
          if (cancelledRef.current) return;
          imagesDone++;
          pendingImages--;
          recalc();
          checkAllDone();
        });
      });
    }

    // Wait for fonts. document.fonts may not exist on very old browsers.
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      if (cancelledRef.current) return;
      fontsDone = true;
      recalc();
      checkAllDone();
    });

    // Safety net.
    const safety = window.setTimeout(() => {
      if (cancelledRef.current || finished) return;
      // eslint-disable-next-line no-console
      console.warn('[LoadingScreen] Safety timeout reached — forcing finish.');
      finish();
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
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black transition-opacity duration-500"
      style={{ opacity: fadingOut ? 0 : 1, pointerEvents: fadingOut ? 'none' : 'auto' }}
    >
      <div className="flex flex-col items-center gap-7" style={{ transform: 'translateY(-40px)' }}>
        <img
          src="/inferstellen-logo.png"
          alt="INFERSTELLEN"
          className="h-11 w-auto opacity-90 select-none"
          draggable={false}
        />
        <div
          className="overflow-hidden rounded-full"
          style={{
            width: 260,
            height: 6,
            background: 'rgba(255, 255, 255, 0.12)',
            boxShadow: 'inset 0 1px 1px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #e5e5e5 0%, #ffffff 100%)',
              boxShadow: '0 0 10px rgba(255, 255, 255, 0.35)',
              transition: 'width 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
