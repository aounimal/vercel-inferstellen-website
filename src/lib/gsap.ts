/*
  Global GSAP configuration. Imported once from main entry / RootLayout
  to register plugins and apply universal defaults.
*/
import gsap from 'gsap';

// Force GPU-accelerated 3D matrix transforms on every tween.
gsap.config({
  force3D: true,
  nullTargetWarn: false,
});

gsap.defaults({
  ease: 'power2.out',
  duration: 0.8,
});

export { gsap };
