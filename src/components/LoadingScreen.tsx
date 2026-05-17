/*
  LoadingScreen
  -------------
  macOS-style pill loading bar shown once on initial app mount.

  · Tracks every <img> on the page (excluding its own logo).
  · Fills proportionally as images load; snaps to 100% when complete.
  · Fades out, dispatches `inferstellen:loaded` event, then unmounts.

  Lives once in RootLayout — only appears on first load, never on
  subsequent route changes (which are just React Router transitions).
*/
import { useEffect, useRef, useState } from 'react';

export const LOADED_EVENT = 'inferstellen:loaded';

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [removed, setRemoved] = useState(false);
  const finishedRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Capture images already mounted in the DOM at this point.
    const images = Array.from(document.querySelectorAll('img')).filter(
      (img) => !img.closest('#loading-screen'),
    );

    const total = images.length;
    let loaded = 0;

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setProgress(100);

      // Brief hold, then fade + notify.
      window.setTimeout(() => {
        setFadingOut(true);
        window.dispatchEvent(new CustomEvent(LOADED_EVENT));
        window.setTimeout(() => setRemoved(true), 600);
      }, 200);
    };

    const tick = () => {
      loaded = Math.min(loaded + 1, total);
      const pct = total === 0 ? 100 : (loaded / total) * 100;
      setProgress(pct);
      if (loaded >= total) finish();
    };

    if (total === 0) {
      finish();
    } else {
      images.forEach((img) => {
        if ((img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0) {
          tick();
        } else {
          img.addEventListener('load', tick, { once: true });
          img.addEventListener('error', tick, { once: true });
        }
      });
    }

    // Safety net: force-finish after 15s.
    const safety = window.setTimeout(finish, 15000);
    return () => window.clearTimeout(safety);
  }, []);

  if (removed) return null;

  return (
    <div
      id="loading-screen"
      ref={rootRef}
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
