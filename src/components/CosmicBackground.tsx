/*
  CosmicBackground
  ----------------
  Site-wide animated particle field built on tsParticles.

  · Particles rise continuously from the bottom edge across the full
    viewport width (10 emitters spread at x = 5, 15, 25 … 95%).
  · Three shape variants (circle, square, triangle) with random spin.
  · No hover interaction.
  · Click-and-hold spawns a particle burst at the cursor; spawn radius
    eases outward from 8 → 90px while held.

  Lives once at the root layout — survives all route changes.
*/
import { useEffect, useRef } from 'react';
import { tsParticles } from '@tsparticles/engine';
import { loadSlim } from '@tsparticles/slim';
import { loadEmittersPlugin } from '@tsparticles/plugin-emitters';

const PALETTE = ['#7b9cff', '#a78bfa', '#f0abfc', '#5eead4', '#ffffff'];

const ROTATION = {
  value: { min: 0, max: 360 },
  direction: 'random' as const,
  animation: { enable: true, speed: { min: 1, max: 5 }, sync: false },
};

const X_POSITIONS = [5, 15, 25, 35, 45, 55, 65, 75, 85, 95];

const makeBgEmitter = (xPct: number) => ({
  direction: 'top' as const,
  rate: { quantity: 1, delay: 5 },
  position: { x: xPct, y: 100 },
  size: { width: 0, height: 0 },
  particles: {
    shape: { type: ['circle', 'square', 'triangle'] },
    size: {
      value: { min: 2, max: 10 },
      animation: { enable: true, speed: 0.4, sync: false, startValue: 'random' as const },
    },
    color: { value: PALETTE },
    opacity: { value: { min: 0.25, max: 0.55 } },
    rotate: ROTATION,
    move: {
      enable: true,
      direction: 'top' as const,
      speed: { min: 0.3, max: 1.2 },
      random: true,
      straight: false,
      outModes: { default: 'destroy' as const, bottom: 'none' as const },
      angle: { value: 25, offset: 0 },
    },
  },
});

export default function CosmicBackground() {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    let container: any = null;
    let clickEmitter: any = null;
    let growTimer: ReturnType<typeof setInterval> | null = null;
    let spawnRadius = 8;
    const MAX_RADIUS = 90;
    const GROW_STEP = 3.5;
    const GROW_INTERVAL = 50;

    const stopBurst = () => {
      if (growTimer !== null) {
        clearInterval(growTimer);
        growTimer = null;
      }
      if (clickEmitter !== null) {
        clickEmitter.externalClose?.();
        clickEmitter = null;
      }
      spawnRadius = 8;
    };

    const onMouseDown = (e: MouseEvent) => {
      if (!container) return;
      stopBurst();

      const xPct = (e.clientX / window.innerWidth) * 100;
      const yPct = (e.clientY / window.innerHeight) * 100;

      clickEmitter = container.addEmitter?.({
        direction: 'none',
        rate: { quantity: 2, delay: 0.08 },
        position: { x: xPct, y: yPct },
        size: { width: spawnRadius, height: spawnRadius, mode: 'precise' },
        particles: {
          shape: { type: ['circle', 'square', 'triangle'] },
          color: { value: PALETTE },
          opacity: { value: { min: 0.4, max: 0.8 } },
          size: { value: { min: 2, max: 8 } },
          rotate: ROTATION,
          move: {
            enable: true,
            direction: 'none',
            outModes: { default: 'destroy' },
            speed: { min: 0.8, max: 2.2 },
            random: true,
            straight: false,
          },
          life: { duration: { value: 3, sync: false }, count: 1 },
        },
      }) ?? null;

      growTimer = setInterval(() => {
        if (!clickEmitter) return;
        spawnRadius = Math.min(spawnRadius + GROW_STEP, MAX_RADIUS);
        const opts = clickEmitter.options;
        if (opts?.size) {
          opts.size.width = spawnRadius;
          opts.size.height = spawnRadius;
        }
      }, GROW_INTERVAL);
    };

    (async () => {
      await loadSlim(tsParticles);
      await loadEmittersPlugin(tsParticles);

      container = await tsParticles.load({
        id: 'cosmic-bg',
        options: {
          fpsLimit: 60,
          detectRetina: true,
          background: { color: 'transparent' },
          particles: {
            number: { value: 0, density: { enable: false } },
            color: { value: PALETTE },
            shape: { type: ['circle', 'square', 'triangle'] },
            opacity: {
              value: { min: 0.15, max: 0.55 },
              animation: { enable: true, speed: 0.4, sync: false, startValue: 'random' },
            },
            size: {
              value: { min: 1, max: 10 },
              animation: { enable: true, speed: 0.4, sync: false, startValue: 'random' },
            },
            rotate: ROTATION,
            move: {
              enable: true,
              direction: 'top',
              speed: { min: 0.3, max: 1.2 },
              random: true,
              straight: false,
              outModes: { default: 'destroy', bottom: 'none' },
              angle: { value: 20, offset: 0 },
            },
          },
          emitters: X_POSITIONS.map(makeBgEmitter),
          interactivity: {
            detectsOn: 'window',
            events: { onHover: { enable: false }, resize: { enable: true } },
          },
        },
      });

      window.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mouseup', stopBurst);
      window.addEventListener('mouseleave', stopBurst);
    })();

    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', stopBurst);
      window.removeEventListener('mouseleave', stopBurst);
      stopBurst();
      // Note: we keep the tsParticles container alive in dev (StrictMode double-mount)
      // The `initialized.current` guard above prevents duplicate loads.
    };
  }, []);

  return (
    <div
      id="cosmic-bg"
      className="fixed inset-0 w-screen h-screen pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
