/*
  HeroLetterStack
  ---------------
  Twelve INFERSTELLEN letter PNGs converge from off-position into a
  single 2:1 banner. Letters 9 and 10 carry attached ray glyphs that
  fade in once the letters are ~67% settled.

  Reliability strategy (so the animation never glitches on cache hits
  or lazy-load timing races):

    1. Each letter is rendered with its INITIAL offset + opacity:0
       set inline in JSX. Even before any JS runs, the letters are in
       their pre-animation state — no FOUC, no flash of natural-position
       images while waiting for GSAP.

    2. The `.letter-stack` wrapper starts with `visibility: hidden`.
       GSAP flips it to visible the moment its set() calls are
       guaranteed to have been applied.

    3. The hero waits for ALL 14 of its own images to fire `load`
       (or `error`) before triggering the animation. It does NOT
       depend on the global LoadingScreen event — that event can fire
       prematurely because LoadingScreen counts images at mount time,
       which is before lazy-loaded pages have rendered their content.
*/
import { useRef, useState, useCallback } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/gsap';

const LEFT_OFFSETS  = [-130, -100, -74, -52, -34, -18]; // I N F E R S
const RIGHT_OFFSETS = [  18,   34,  52,  74, 100, 130]; // T E L L E N
const TOTAL_HERO_IMAGES = 14; // 12 letters + 2 rays

const baseStyle: React.CSSProperties = {
  gridArea: '1 / 1',
  willChange: 'transform, opacity',
  backfaceVisibility: 'hidden',
  pointerEvents: 'none',
};

const letterStyle = (offsetPx: number): React.CSSProperties => ({
  ...baseStyle,
  transform: `translate3d(${offsetPx}px, 0, 0)`,
  opacity: 0,
});

export default function HeroLetterStack() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imagesLoaded, setImagesLoaded] = useState(0);
  const ready = imagesLoaded >= TOTAL_HERO_IMAGES;

  // Each <img> calls this from its onLoad / onError so we increment exactly
  // once per asset (StrictMode-safe — counts are idempotent enough).
  const onAssetSettled = useCallback(() => {
    setImagesLoaded((n) => Math.min(n + 1, TOTAL_HERO_IMAGES));
  }, []);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root || !ready) return;

      const leftGroup  = gsap.utils.toArray<HTMLElement>('[data-group="left"]',  root);
      const rightGroup = gsap.utils.toArray<HTMLElement>('[data-group="right"]', root);
      const rays       = gsap.utils.toArray<HTMLElement>('.ray', root);

      // Defensively re-assert initial state (JSX inline already has it, but
      // this guards against StrictMode unmounts / re-renders).
      leftGroup.forEach((el) => {
        const order = parseInt(el.dataset.order ?? '0', 10);
        gsap.set(el, { x: LEFT_OFFSETS[order], opacity: 0, force3D: true });
      });
      rightGroup.forEach((el) => {
        const order = parseInt(el.dataset.order ?? '0', 10);
        gsap.set(el, { x: RIGHT_OFFSETS[order], opacity: 0, force3D: true });
      });
      gsap.set(rays, { opacity: 0 });

      // All set — reveal the stack and run.
      gsap.set(root.querySelector('.letter-stack'), { visibility: 'visible' });

      const all = [...leftGroup, ...rightGroup];

      gsap.timeline({ delay: 0.1 })
        .to(all, { x: 0, duration: 3.4, ease: 'power2.out', force3D: true }, 0)
        .to(all, { opacity: 1, duration: 3.0, ease: 'sine.inOut', force3D: true }, 0)
        .to(rays, {
          opacity: 1,
          duration: 2.2,
          ease: 'sine.out',
          stagger: 0.25,
          force3D: true,
        }, 1.8);
    },
    { scope: containerRef, dependencies: [ready] },
  );

  // Belt-and-suspenders: if an image never fires load/error (cache quirk
  // on some browsers), trip readiness after 4s so the page never traps.
  useGSAP(() => {
    const id = window.setTimeout(() => {
      setImagesLoaded((n) => (n >= TOTAL_HERO_IMAGES ? n : TOTAL_HERO_IMAGES));
    }, 4000);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-screen h-svh flex items-center justify-center overflow-hidden"
    >
      <div
        className="letter-stack grid invisible"
        style={{ aspectRatio: '2 / 1', width: 'min(90vw, calc(80svh * 2))' }}
      >
        {/* Left group — I N F E R S */}
        {(['1-i', '2-n', '3-f', '4-e', '5-r', '6-s'] as const).map((file, idx) => (
          <img
            key={file}
            data-group="left"
            data-order={idx}
            src={`/inferstellen-banner/inferstellen-${file}.png`}
            alt=""
            draggable={false}
            loading="eager"
            onLoad={onAssetSettled}
            onError={onAssetSettled}
            className="letter block w-full h-full"
            style={letterStyle(LEFT_OFFSETS[idx])}
          />
        ))}

        {/* Right group — T E */}
        {(['7-t', '8-e'] as const).map((file, idx) => (
          <img
            key={file}
            data-group="right"
            data-order={idx}
            src={`/inferstellen-banner/inferstellen-${file}.png`}
            alt=""
            draggable={false}
            loading="eager"
            onLoad={onAssetSettled}
            onError={onAssetSettled}
            className="letter block w-full h-full"
            style={letterStyle(RIGHT_OFFSETS[idx])}
          />
        ))}

        {/* Letter 9 (L) + ray-1 */}
        <div
          data-group="right"
          data-order={2}
          className="relative w-full h-full"
          style={letterStyle(RIGHT_OFFSETS[2])}
        >
          <img
            src="/inferstellen-banner/inferstellen-9-l.png"
            alt=""
            draggable={false}
            loading="eager"
            onLoad={onAssetSettled}
            onError={onAssetSettled}
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'none' }}
          />
          <img
            src="/inferstellen-banner/inferstellen-ray-1.png"
            alt=""
            draggable={false}
            loading="eager"
            onLoad={onAssetSettled}
            onError={onAssetSettled}
            className="ray absolute inset-0 w-full h-full"
            style={{ willChange: 'opacity', opacity: 0, pointerEvents: 'none' }}
          />
        </div>

        {/* Letter 10 (L) + ray-2 */}
        <div
          data-group="right"
          data-order={3}
          className="relative w-full h-full"
          style={letterStyle(RIGHT_OFFSETS[3])}
        >
          <img
            src="/inferstellen-banner/inferstellen-10-l.png"
            alt=""
            draggable={false}
            loading="eager"
            onLoad={onAssetSettled}
            onError={onAssetSettled}
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'none' }}
          />
          <img
            src="/inferstellen-banner/inferstellen-ray-2.png"
            alt=""
            draggable={false}
            loading="eager"
            onLoad={onAssetSettled}
            onError={onAssetSettled}
            className="ray absolute inset-0 w-full h-full"
            style={{ willChange: 'opacity', opacity: 0, pointerEvents: 'none' }}
          />
        </div>

        {/* Right group continued — E N */}
        {(['11-e', '12-n'] as const).map((file, idx) => (
          <img
            key={file}
            data-group="right"
            data-order={idx + 4}
            src={`/inferstellen-banner/inferstellen-${file}.png`}
            alt=""
            draggable={false}
            loading="eager"
            onLoad={onAssetSettled}
            onError={onAssetSettled}
            className="letter block w-full h-full"
            style={letterStyle(RIGHT_OFFSETS[idx + 4])}
          />
        ))}
      </div>
    </section>
  );
}
