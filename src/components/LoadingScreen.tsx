/*
  LoadingScreen
  -------------
  Preloader with a two-layer logo stack and a heartbeat-style exit.

  Visual:
    · Bottom layer — `inferstellen-loading-logo-i.png` — always at full opacity.
    · Top layer    — `inferstellen-loading-logo-o.png` — pulses in opacity
      between PULSE_MIN and 1 on a sine-like ease-in-out cycle
      (~PULSE_DURATION_MS per beat), looping while loading.

  Exit choreography (animation-driven, no setTimeout guessing):
    1. Wait until BOTH:
         · all CRITICAL_IMAGES + document.fonts.ready have resolved
         · MIN_DISPLAY_MS has elapsed since mount
    2. Don't kill the pulse mid-beat. Hook `animationiteration` on the
       top layer — the next time the heartbeat reaches the end of a full
       cycle (opacity is at 1, the cycle boundary), strip the animation.
    3. Fade the whole logo stack (both layers together) to opacity 0 via
       CSS transition.
    4. Listen for `transitionend` on the stack. Only THEN dispatch
       `inferstellen:loaded`, so HeroLetterStack starts its fade-in
       strictly AFTER the logo is gone — no overlap.
    5. Unmount.

  Reduced motion (`prefers-reduced-motion: reduce`):
    · No pulse, no fade. Show the static logo for MIN_DISPLAY_MS, then
      dispatch the event and cut to black/letters immediately.

  HMR / re-mount safety:
    · `window.__inferstellenLoaded` short-circuits all of the above on
      any subsequent mount.

  Safety net: 20 s hard timeout forces the ready flags and falls through.
*/
import { useEffect, useRef, useState } from 'react';
import { CRITICAL_IMAGES } from '@/lib/assetManifest';

export const LOADED_EVENT = 'inferstellen:loaded';

const MIN_DISPLAY_MS    = 1800;  // 1.5–2.0 s window — feels deliberate
const FADE_DURATION_MS  = 800;
const PULSE_DURATION_MS = 750;   // one heartbeat cycle
const PULSE_MIN         = 0.2;   // dip floor (between 15–25 %)
const SAFETY_TIMEOUT_MS = 20_000;

declare global {
  interface Window {
    /** Set to true once the initial preload + exit completes. */
    __inferstellenLoaded?: boolean;
  }
}

const preloadImage = (src: string, onDone: () => void) => {
  const img = new Image();
  img.onload  = onDone;
  img.onerror = onDone;
  img.src     = src;
};

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function LoadingScreen() {
  const [fadingOut, setFadingOut] = useState(false);
  const [removed, setRemoved]     = useState(false);
  const stackRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLImageElement>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    // Already loaded once — skip entirely.
    if (window.__inferstellenLoaded) {
      setRemoved(true);
      return;
    }

    cancelledRef.current = false;
    const startedAt   = performance.now();
    const reduceMotion = prefersReducedMotion();

    let assetsReady = false;
    let fontsReady  = false;
    let finished    = false;

    /** Final step — dispatch event + unmount. Called only after the
     *  logo stack has fully faded out (or immediately, for reduced motion). */
    const completeExit = () => {
      if (cancelledRef.current) return;
      window.__inferstellenLoaded = true;
      window.dispatchEvent(new CustomEvent(LOADED_EVENT));
      setRemoved(true);
    };

    /** Start the opacity transition on the stack, wait for transitionend. */
    const fadeStackOut = () => {
      if (cancelledRef.current) return;
      const stack = stackRef.current;
      if (!stack) {
        completeExit();
        return;
      }
      const onEnd = (e: TransitionEvent) => {
        if (e.propertyName !== 'opacity' || e.target !== stack) return;
        stack.removeEventListener('transitionend', onEnd);
        completeExit();
      };
      stack.addEventListener('transitionend', onEnd);
      // Belt-and-braces: if transitionend never fires (unfocused tab etc),
      // force-complete a hair past the declared duration.
      window.setTimeout(() => {
        stack.removeEventListener('transitionend', onEnd);
        if (!cancelledRef.current && !removed) completeExit();
      }, FADE_DURATION_MS + 200);
      setFadingOut(true);
    };

    /** Wait for the current heartbeat cycle to finish, then fade. */
    const waitForBeatThenFade = () => {
      const pulse = pulseRef.current;
      if (!pulse) {
        fadeStackOut();
        return;
      }
      const onIter = () => {
        pulse.removeEventListener('animationiteration', onIter);
        // Animation boundaries sit at opacity 1 (see keyframes), so
        // stripping the animation here causes no visual jump.
        pulse.style.animation = 'none';
        fadeStackOut();
      };
      pulse.addEventListener('animationiteration', onIter);
    };

    const tryFinish = () => {
      if (finished || cancelledRef.current) return;
      if (!assetsReady || !fontsReady) return;

      const elapsed   = performance.now() - startedAt;
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

      window.setTimeout(() => {
        if (finished || cancelledRef.current) return;
        finished = true;

        if (reduceMotion) {
          // No pulse, no fade — straight cut.
          completeExit();
          return;
        }
        waitForBeatThenFade();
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

    // If both pools resolved synchronously, kick the min-time timer.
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (removed) return null;

  const reduceMotion = prefersReducedMotion();

  return (
    <div
      id="loading-screen"
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black"
    >
      {/*
        Keyframes scoped to this component. Boundaries sit at opacity 1 so
        when we remove the animation on `animationiteration` the element
        lands on full opacity — no jerky jump before the fade begins.
      */}
      <style>{`
        @keyframes inferstellen-heartbeat {
          0%, 100% { opacity: 1; }
          50%      { opacity: ${PULSE_MIN}; }
        }
      `}</style>

      <div
        ref={stackRef}
        className="relative inline-block select-none"
        style={{
          // Doubled from h-11 (44 px) → 88 px.
          height: 88,
          opacity: fadingOut ? 0 : 1,
          transition: reduceMotion
            ? 'none'
            : `opacity ${FADE_DURATION_MS}ms ease-out`,
          pointerEvents: fadingOut ? 'none' : 'auto',
        }}
      >
        {/* Bottom layer — static, always fully opaque. Defines container width. */}
        <img
          src="/inferstellen-loading-logo-i.png"
          alt="INFERSTELLEN"
          draggable={false}
          className="block h-full w-auto"
        />
        {/* Top layer — heartbeat pulse overlay. */}
        <img
          ref={pulseRef}
          src="/inferstellen-loading-logo-o.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute h-full w-auto"
          style={{
            top: 0,
            left: 0,
            animation: reduceMotion
              ? 'none'
              : `inferstellen-heartbeat ${PULSE_DURATION_MS}ms ease-in-out infinite`,
          }}
        />
      </div>
    </div>
  );
}
