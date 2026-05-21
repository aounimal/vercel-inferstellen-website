/*
  CustomCursor
  ------------
  Premium two-element cursor: small dot follows the mouse exactly,
  larger ring trails with eased interpolation. Ring scales up on
  hover over interactive elements (a, button, [data-cursor="hover"]).

  Behaviour:
    · Desktop only — disabled on touch / coarse-pointer devices.
    · Native cursor stays visible until the user's first mousemove —
      no "teleport from top-left" on initial mount, no cursor lost
      during the loading screen.
    · Hides entirely when the mouse leaves the window; reappears on
      re-entry at the actual cursor position.

  Implementation note: refs are accessed lazily inside the RAF tick
  so we never capture a null ref at effect-setup time (which happens
  when the component conditionally returns null before mounting the
  cursor DOM nodes).
*/
import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  // `null` = not yet decided; `false` = touch / coarse-pointer (don't render);
  // `true`  = fine pointer device, render the custom cursor.
  const [supported, setSupported] = useState<boolean | null>(null);
  const [visible,   setVisible]   = useState(false);

  useEffect(() => {
    const ok = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    setSupported(ok);
  }, []);

  useEffect(() => {
    if (supported !== true) return;

    let mx = 0, my = 0;
    let rx = 0, ry = 0;
    let scale = 1;
    let targetScale = 1;
    let raf = 0;
    let activated = false;

    const tick = () => {
      const dot  = dotRef.current;
      const ring = ringRef.current;
      if (dot && ring) {
        dot.style.transform =
          `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
        rx += (mx - rx) * 0.18;
        ry += (my - ry) * 0.18;
        scale += (targetScale - scale) * 0.18;
        ring.style.transform =
          `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      }
      raf = requestAnimationFrame(tick);
    };

    const activate = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      rx = mx;
      ry = my;
      activated = true;
      setVisible(true);
      document.body.classList.add('has-custom-cursor');
    };

    const onMove = (e: MouseEvent) => {
      if (!activated) { activate(e); return; }
      mx = e.clientX;
      my = e.clientY;
    };

    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      const interactive = t.closest('a, button, [data-cursor="hover"]');
      targetScale = interactive ? 1.8 : 1;
    };
    const onOut = () => { targetScale = 1; };

    // Detect true window-exit (mouse leaving the document, not just an element).
    const onDocLeave = (e: MouseEvent) => {
      if (e.relatedTarget === null) {
        setVisible(false);
        document.body.classList.remove('has-custom-cursor');
      }
    };
    const onDocEnter = (e: MouseEvent) => {
      if (e.relatedTarget === null && activated) {
        mx = e.clientX;
        my = e.clientY;
        setVisible(true);
        document.body.classList.add('has-custom-cursor');
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseover', onOver);
    window.addEventListener('mouseout',  onOut);
    document.addEventListener('mouseleave', onDocLeave);
    document.addEventListener('mouseenter', onDocEnter);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('mouseout',  onOut);
      document.removeEventListener('mouseleave', onDocLeave);
      document.removeEventListener('mouseenter', onDocEnter);
      cancelAnimationFrame(raf);
      document.body.classList.remove('has-custom-cursor');
    };
  }, [supported]);

  // Don't render the cursor DOM on touch devices.
  if (supported !== true) return null;

  return (
    <>
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none rounded-full border border-white/40 mix-blend-difference transition-opacity duration-200"
        style={{
          width: 36,
          height: 36,
          // Above the LoadingScreen overlay (z-9999) so the cursor remains
          // visible during the loading phase.
          zIndex: 10_000,
          opacity: visible ? 1 : 0,
          willChange: 'transform, opacity',
        }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none rounded-full bg-white mix-blend-difference transition-opacity duration-200"
        style={{
          width: 6,
          height: 6,
          zIndex: 10_001,
          opacity: visible ? 1 : 0,
          willChange: 'transform, opacity',
        }}
      />
    </>
  );
}
