/*
  Asset Manifest
  --------------
  Centralized list of assets that get preloaded.

  · CRITICAL_IMAGES are downloaded by LoadingScreen before the site is
    revealed. The progress bar reflects real completion of these +
    fonts.ready. Anything the home page renders on first paint MUST be
    in this list, or the loader will lie about being done.

  · BACKGROUND_ROUTE_IMPORTS are silent dynamic imports kicked off by
    BackgroundPreloader after the initial load finishes. Vite + browser
    cache dedupe so that when React.lazy later requests the same chunk,
    it's served instantly from cache (no double download).

  · BACKGROUND_IMAGES are non-critical media that get warmed into the
    browser cache after initial load. Add gallery thumbs, hero images
    for other pages, etc. here as they're added.
*/

const HERO_LETTERS = [
  '1-i', '2-n', '3-f', '4-e', '5-r', '6-s',
  '7-t', '8-e', '9-l', '10-l', '11-e', '12-n',
] as const;

export const CRITICAL_IMAGES: string[] = [
  // Logo (header + footer + loader itself)
  '/inferstellen-logo.png',
  '/icon.png',
  // Homepage hero letters
  ...HERO_LETTERS.map((slug) => `/inferstellen-banner/inferstellen-${slug}.png`),
  // Rays attached to letters 9 and 10
  '/inferstellen-banner/inferstellen-ray-1.png',
  '/inferstellen-banner/inferstellen-ray-2.png',
];

// Fire-and-forget dynamic imports. Each call triggers a chunk download
// and the browser caches the response. When React.lazy later imports
// the same module, it hits cache.
export const BACKGROUND_ROUTE_IMPORTS: Array<() => Promise<unknown>> = [
  () => import('@/pages/About'),
  () => import('@/pages/Services'),
  () => import('@/pages/ServiceDetail'),
  () => import('@/pages/Projects'),
  () => import('@/pages/ProjectDetail'),
  () => import('@/pages/CaseStudies'),
  () => import('@/pages/Contact'),
  () => import('@/pages/Blog'),
  () => import('@/pages/Careers'),
  () => import('@/pages/Testimonials'),
  () => import('@/pages/FAQ'),
  () => import('@/pages/Support'),
  () => import('@/pages/PrivacyPolicy'),
  () => import('@/pages/TermsOfService'),
  () => import('@/pages/ThankYou'),
  () => import('@/pages/NotFound'),
];

// Non-critical images warmed into cache after initial load.
// Populate as pages start using their gallery/banner assets.
export const BACKGROUND_IMAGES: string[] = [
  // Example future entries:
  // '/services-gallery/3d-visualization.png',
  // '/project-gallery/arch-viz-1.png',
];
