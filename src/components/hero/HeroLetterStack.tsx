/*
  HeroLetterStack
  ---------------
  Twelve INFERSTELLEN letter PNGs converge from off-position into a
  single 2:1 banner. Letters 9 and 10 carry attached ray glyphs that
  fade in once the letters are ~67% settled.

  The animation waits for `inferstellen:loaded` so it never plays under
  the loading screen.
*/
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/gsap';
import { LOADED_EVENT } from '@/components/LoadingScreen';

const LEFT_OFFSETS  = [-130, -100, -74, -52, -34, -18]; // I N F E R S
const RIGHT_OFFSETS = [  18,   34,  52,  74, 100, 130]; // T E L L E N

export default function HeroLetterStack() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const leftGroup  = gsap.utils.toArray<HTMLElement>('[data-group="left"]',  root);
      const rightGroup = gsap.utils.toArray<HTMLElement>('[data-group="right"]', root);
      const rays       = gsap.utils.toArray<HTMLElement>('.ray', root);

      leftGroup.forEach((el) => {
        const order = parseInt(el.dataset.order ?? '0', 10);
        gsap.set(el, { x: LEFT_OFFSETS[order], opacity: 0, force3D: true });
      });
      rightGroup.forEach((el) => {
        const order = parseInt(el.dataset.order ?? '0', 10);
        gsap.set(el, { x: RIGHT_OFFSETS[order], opacity: 0, force3D: true });
      });

      gsap.set(root.querySelector('.letter-stack'), { visibility: 'visible' });

      const all = [...leftGroup, ...rightGroup];

      const runIntro = () => {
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
      };

      let started = false;
      const startOnce = () => {
        if (started) return;
        started = true;
        runIntro();
      };

      window.addEventListener(LOADED_EVENT, startOnce, { once: true });
      const fallback = window.setTimeout(startOnce, 1500); // belt-and-suspenders

      return () => {
        window.removeEventListener(LOADED_EVENT, startOnce);
        window.clearTimeout(fallback);
      };
    },
    { scope: containerRef },
  );

  return (
    <section
      ref={containerRef}
      className="relative w-screen h-svh flex items-center justify-center overflow-hidden"
    >
      <div
        className="letter-stack grid invisible"
        style={{
          aspectRatio: '2 / 1',
          width: 'min(90vw, calc(80svh * 2))',
        }}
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
            className="letter block w-full h-full select-none"
            style={{ gridArea: '1 / 1', willChange: 'transform, opacity', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
          />
        ))}

        {/* Right group — T E (no rays) */}
        {(['7-t', '8-e'] as const).map((file, idx) => (
          <img
            key={file}
            data-group="right"
            data-order={idx}
            src={`/inferstellen-banner/inferstellen-${file}.png`}
            alt=""
            draggable={false}
            className="letter block w-full h-full select-none"
            style={{ gridArea: '1 / 1', willChange: 'transform, opacity', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
          />
        ))}

        {/* Letter 9 (L) + ray-1 */}
        <div
          data-group="right"
          data-order={2}
          className="relative w-full h-full"
          style={{ gridArea: '1 / 1', willChange: 'transform, opacity', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
        >
          <img src="/inferstellen-banner/inferstellen-9-l.png" alt="" draggable={false} className="absolute inset-0 w-full h-full select-none" />
          <img src="/inferstellen-banner/inferstellen-ray-1.png" alt="" draggable={false} className="ray absolute inset-0 w-full h-full select-none opacity-0" style={{ willChange: 'opacity' }} />
        </div>

        {/* Letter 10 (L) + ray-2 */}
        <div
          data-group="right"
          data-order={3}
          className="relative w-full h-full"
          style={{ gridArea: '1 / 1', willChange: 'transform, opacity', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
        >
          <img src="/inferstellen-banner/inferstellen-10-l.png" alt="" draggable={false} className="absolute inset-0 w-full h-full select-none" />
          <img src="/inferstellen-banner/inferstellen-ray-2.png" alt="" draggable={false} className="ray absolute inset-0 w-full h-full select-none opacity-0" style={{ willChange: 'opacity' }} />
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
            className="letter block w-full h-full select-none"
            style={{ gridArea: '1 / 1', willChange: 'transform, opacity', transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
          />
        ))}
      </div>
    </section>
  );
}
