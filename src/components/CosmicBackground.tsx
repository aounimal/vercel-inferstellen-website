/*
  CosmicBackground
  ----------------
  Site-wide animated particle field built on tsParticles.

  · Particles rise continuously from the bottom edge across the full
    viewport width (10 emitters spread at x = 5, 15, 25 … 95%).
  · Three shape variants (circle, square, triangle) with random spin.
  · No mouse interaction — background is purely ambient.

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
    // Fade from max → 0 over its lifetime. When opacity hits the min (0)
    // the particle is destroyed, so it dissolves before reaching the top
    // of the screen. `speed: 0.08` (units per second) means the full
    // fade takes ~7s — combined with the rise speed below, particles
    // dissolve around 2/3 from the bottom of the viewport.
    opacity: {
      value: { min: 0, max: 0.55 },
      animation: {
        enable: true,
        speed: 0.08,
        sync: false,
        startValue: 'max' as const,
        destroy: 'min' as const,
      },
    },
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

    (async () => {
      await loadSlim(tsParticles);
      await loadEmittersPlugin(tsParticles);

      await tsParticles.load({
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
              value: { min: 0, max: 0.55 },
              animation: {
                enable: true,
                speed: 0.08,
                sync: false,
                startValue: 'max',
                destroy: 'min',
              },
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
          // No interaction whatsoever. Particles are purely ambient.
          // - detectsOn: 'canvas' attaches listeners to our canvas, which
          //   has pointer-events: none, so events never reach it.
          // - All event modes explicitly disabled so we don't inherit the
          //   library defaults (onClick defaults to 'push' which spawns
          //   particles on every click and was causing the click-freeze).
          interactivity: {
            detectsOn: 'canvas',
            events: {
              onClick:  { enable: false },
              onHover:  { enable: false },
              onDiv:    { enable: false },
              resize:   { enable: true },
            },
          },
        },
      });
    })();
  }, []);

  return (
    <div
      id="cosmic-bg"
      className="fixed inset-0 w-screen h-screen pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
