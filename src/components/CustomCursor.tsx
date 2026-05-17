/*
  CustomCursor
  ------------
  Premium two-element cursor: small dot follows the mouse exactly,
  larger ring trails with eased interpolation. Ring scales up on
  hover over interactive elements (a, button, [data-cursor="hover"]).

  Desktop only — automatically disables on touch devices.
*/
import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Only enable on devices with a fine pointer (mouse/trackpad).
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    setEnabled(true);
    document.body.classList.add('has-custom-cursor');

    const dot  = dotRef.current!;
    const ring = ringRef.current!;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let scale = 1;
    let targetScale = 1;
    let raf = 0;

    const tick = () => {
      // Dot snaps to actual position.
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;

      // Ring eases toward cursor.
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      scale += (targetScale - scale) * 0.18;
      ring.style.transform =
        `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;

      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };

    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      const interactive = t.closest('a, button, [data-cursor="hover"]');
      targetScale = interactive ? 1.8 : 1;
    };

    const onLeave = () => { targetScale = 1; };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    window.addEventListener('mouseout',  onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('mouseout',  onLeave);
      cancelAnimationFrame(raf);
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none rounded-full border border-white/40 mix-blend-difference"
        style={{
          width: 36,
          height: 36,
          zIndex: 9998,
          willChange: 'transform',
        }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none rounded-full bg-white mix-blend-difference"
        style={{
          width: 6,
          height: 6,
          zIndex: 9999,
          willChange: 'transform',
        }}
      />
    </>
  );
}
