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
    1. A persistent `animationiteration` listener on the top layer counts
       completed beats. Each fire = one full heartbeat cycle ended at the
       opacity-1 boundary.
    2. On every iteration, re-evaluate the exit gate. It opens when BOTH:
         · all CRITICAL_IMAGES + document.fonts.ready have resolved
         · at least one full heartbeat cycle has completed
       There is no hard-coded minimum time — the heartbeat itself is the
       floor. If assets land mid-beat, the current beat finishes naturally
       (the next iteration boundary) before anything moves.
    3. When the gate opens, strip the animation (we're at opacity 1, no
       visual jump) and fade the whole logo stack (both layers) to 0 via
       CSS transition.
    4. Listen for `transitionend` on the stack. Only THEN dispatch
       `inferstellen:loaded`, so HeroLetterStack starts its fade-in
       strictly AFTER the logo is gone — no overlap.
    5. Unmount.

  Reduced motion (`prefers-reduced-motion: reduce`):
    · No pulse, no fade, no beat gate. Wait only on assets, then dispatch
      the event and cut to letters immediately.

  HMR / re-mount safety:
    · `window.__inferstellenLoaded` short-circuits all of the above on
      any subsequent mount.

  Safety net: 20 s hard timeout forces the ready flags and falls through.
*/
import { useEffect, useRef, useState } from 'react';
import { CRITICAL_IMAGES } from '@/lib/assetManifest';
import { BRAND } from '@/lib/assets';

export const LOADED_EVENT = 'inferstellen:loaded';

const FADE_DURATION_MS  = 800;
const PULSE_DURATION_MS = 1000;  // one heartbeat cycle (1.5× faster than 1500)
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
    const reduceMotion = prefersReducedMotion();

    // The exit gate — TWO boolean flags. Exit may begin if and only if
    // BOTH are true. Whichever flips last is the one that actually opens
    // the gate. Reduced motion has no beat to wait on, so beatCompleted
    // starts true in that path.
    let beatCompleted = reduceMotion;
    let assetsLoaded  = false;
    let exitTriggered = false;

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

    /** Animation iteration handler — declared up-front so beginExit can
     *  detach it by reference. Each fire = ONE full beat completed at
     *  the opacity-1 boundary. */
    function onBeatEnd() {
      beatCompleted = true;
      maybeExit();
    }

    /** Strip the pulse animation (we're at the opacity-1 boundary, so no
     *  visual jump) and begin the fade-out. Idempotent. */
    const beginExit = () => {
      if (exitTriggered || cancelledRef.current) return;
      exitTriggered = true;
      const pulse = pulseRef.current;
      if (pulse) {
        pulse.removeEventListener('animationiteration', onBeatEnd);
        pulse.style.animation = 'none';
      }
      if (reduceMotion) completeExit();
      else fadeStackOut();
    };

    /** The single gate. Called from BOTH flag setters. Begins exit only
     *  when both flags are true — never sooner. */
    const maybeExit = () => {
      if (beatCompleted && assetsLoaded) beginExit();
    };

    // Attach the beat listener for normal motion. Reduced motion skips
    // this entirely (no animation = no iteration events would ever fire).
    if (!reduceMotion) {
      const pulse = pulseRef.current;
      if (pulse) pulse.addEventListener('animationiteration', onBeatEnd);
    }

    // ── Asset readiness (images + fonts) ──────────────────────────────────
    // `assetsLoaded` flips true only when BOTH sub-pools resolve. The flip
    // calls maybeExit() — the single source of truth for opening the gate.
    let imagesDone = false;
    let fontsDone  = false;
    const noteAssetReady = () => {
      if (assetsLoaded || cancelledRef.current) return;
      if (!imagesDone || !fontsDone) return;
      assetsLoaded = true;
      maybeExit();
    };

    let pendingImages = CRITICAL_IMAGES.length;
    if (pendingImages === 0) {
      imagesDone = true;
    } else {
      CRITICAL_IMAGES.forEach((src) => {
        preloadImage(src, () => {
          if (cancelledRef.current) return;
          pendingImages--;
          if (pendingImages === 0) {
            imagesDone = true;
            noteAssetReady();
          }
        });
      });
    }

    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => {
      if (cancelledRef.current) return;
      fontsDone = true;
      noteAssetReady();
    });

    // If both pools resolved synchronously above, kick the gate check.
    noteAssetReady();

    // ── Safety net ────────────────────────────────────────────────────────
    const safety = window.setTimeout(() => {
      if (cancelledRef.current || exitTriggered) return;
      // eslint-disable-next-line no-console
      console.warn('[LoadingScreen] Safety timeout reached — forcing finish.');
      beatCompleted = true;
      assetsLoaded  = true;
      beginExit();
    }, SAFETY_TIMEOUT_MS);

    return () => {
      cancelledRef.current = true;
      window.clearTimeout(safety);
      const pulse = pulseRef.current;
      if (pulse) pulse.removeEventListener('animationiteration', onBeatEnd);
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
          // Subtle bump-up (~1.18×) from 88 → 104 px.
          height: 104,
          opacity: fadingOut ? 0 : 1,
          transition: reduceMotion
            ? 'none'
            : `opacity ${FADE_DURATION_MS}ms ease-out`,
          pointerEvents: fadingOut ? 'none' : 'auto',
        }}
      >
        {/* Bottom layer — static, always fully opaque. Defines container width. */}
        <img
          src={BRAND.loadingLogoBase}
          alt="INFERSTELLEN"
          draggable={false}
          className="block h-full w-auto"
        />
        {/* Top layer — heartbeat pulse overlay. */}
        <img
          ref={pulseRef}
          src={BRAND.loadingLogoPulse}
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
