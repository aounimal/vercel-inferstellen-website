/*
  HeroLetterStack
  ---------------
  Twelve INFERSTELLEN letter PNGs converge from off-position into a
  single 2:1 banner. Letters 9 and 10 carry attached ray glyphs that
  fade in once the letters are ~67% settled.

  Now that LoadingScreen guarantees all 14 hero PNGs are preloaded
  into the browser cache before the site is revealed, this component
  simply waits on `inferstellen:loaded` (or the global flag if it
  already fired from a prior mount) and runs the animation.

  Anti-FOUC: each letter is rendered with its initial offset + opacity:0
  baked inline in JSX so the pre-animation state is locked at JSX render
  time. No flash possible even if JS is delayed.
*/
import { useRef, useState, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/gsap';
import { LOADED_EVENT } from '@/components/LoadingScreen';

const LEFT_OFFSETS  = [-130, -100, -74, -52, -34, -18]; // I N F E R S
const RIGHT_OFFSETS = [  18,   34,  52,  74, 100, 130]; // T E L L E N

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
  const [ready, setReady] = useState(() =>
    typeof window !== 'undefined' && Boolean(window.__inferstellenLoaded),
  );

  useEffect(() => {
    if (ready) return;
    const onLoaded = () => setReady(true);
    window.addEventListener(LOADED_EVENT, onLoaded, { once: true });

    // Safety: never trap the hero if the loaded event somehow doesn't fire.
    const safety = window.setTimeout(() => setReady(true), 8000);

    return () => {
      window.removeEventListener(LOADED_EVENT, onLoaded);
      window.clearTimeout(safety);
    };
  }, [ready]);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root || !ready) return;

      const leftGroup  = gsap.utils.toArray<HTMLElement>('[data-group="left"]',  root);
      const rightGroup = gsap.utils.toArray<HTMLElement>('[data-group="right"]', root);
      const rays       = gsap.utils.toArray<HTMLElement>('.ray', root);

      // Defensively re-assert starting state (StrictMode / re-render safety).
      leftGroup.forEach((el) => {
        const order = parseInt(el.dataset.order ?? '0', 10);
        gsap.set(el, { x: LEFT_OFFSETS[order], opacity: 0, force3D: true });
      });
      rightGroup.forEach((el) => {
        const order = parseInt(el.dataset.order ?? '0', 10);
        gsap.set(el, { x: RIGHT_OFFSETS[order], opacity: 0, force3D: true });
      });
      gsap.set(rays, { opacity: 0 });

      // Reveal the stack now that positions are guaranteed.
      gsap.set(root.querySelector('.letter-stack'), { visibility: 'visible' });

      const all = [...leftGroup, ...rightGroup];

      // Durations / offsets all scaled by 1/1.25 (×0.8) from the original
      // 3.4 / 3.0 / 2.2 / 1.8 / 0.25 baseline — 1.25× faster overall.
      gsap.timeline({ delay: 0.1 })
        .to(all, { x: 0, duration: 2.72, ease: 'power2.out', force3D: true }, 0)
        .to(all, { opacity: 1, duration: 2.4, ease: 'sine.inOut', force3D: true }, 0)
        .to(rays, {
          opacity: 1,
          duration: 1.76,
          ease: 'sine.out',
          stagger: 0.2,
          force3D: true,
        }, 1.44);
    },
    { scope: containerRef, dependencies: [ready] },
  );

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
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'none' }}
          />
          <img
            src="/inferstellen-banner/inferstellen-ray-1.png"
            alt=""
            draggable={false}
            loading="eager"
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
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'none' }}
          />
          <img
            src="/inferstellen-banner/inferstellen-ray-2.png"
            alt=""
            draggable={false}
            loading="eager"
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
            className="letter block w-full h-full"
            style={letterStyle(RIGHT_OFFSETS[idx + 4])}
          />
        ))}
      </div>
    </section>
  );
}
