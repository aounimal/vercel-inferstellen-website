# INFERSTELLEN — Site Documentation

> Last updated: 2027-01-01 (prerendering, self-hosted fonts, stack upgrade, asset reorganisation)
> Framework: Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 3 — prerendered static site

---

## Stack

| Layer | Tool | Why |
|---|---|---|
| Build | **Vite 8** | Instant HMR, ESM-native, SSR build for prerendering |
| UI | **React 19 + TypeScript 7** | Component model, type safety |
| Routing | **React Router 7** | Client-side routing, persistent layout, `StaticRouter` at build time |
| Prerendering | `src/entry-server.tsx` + `scripts/prerender.mjs` | Real HTML per route, no-JS content, sitemap |
| Styling | **Tailwind CSS 3** | Utility-first, custom theme tokens |
| Fonts | **`@fontsource-variable`** (Inter, Inter Tight, JetBrains Mono) | Bundled with the site, no third-party requests |
| Smooth scroll | **Lenis** | Cinematic scroll, RAF-driven |
| Animation timelines | **GSAP 3 + `@gsap/react`** | Timeline-based animation, auto-cleanup |
| Particles | **tsParticles 4** + slim + emitters plugin | Cosmic background field |
| Page transitions | **Framer Motion 15** | `AnimatePresence` mode="wait" |

### Install once

```bash
npm install
```

`.npmrc` sets `ignore-scripts=true`. This is required: `@tsparticles/engine` has an install script that imports an undeclared `fs-extra`, so a normal install crashes. `vercel.json` passes the same flag.

### Dev commands

```bash
npm run dev        # vite dev server (localhost:5173)
npm run typecheck  # tsc -b
npm run build      # typecheck → client build → SSR build → prerender → dist/
npm run preview    # vite preview (falls back to index.html; see README for a no-fallback check)
```

---

## Architecture

**Single-page application.** React Router handles all navigation client-side. The root layout (`RootLayout.tsx`) mounts **once for the lifetime of the app** and never unmounts — meaning:

- The cosmic particle background survives every route change (no flash, no reset)
- Lenis smooth-scroll instance is persistent
- Custom cursor lives at the root
- Loading screen appears once on first load, then never again
- Page transitions are pure DOM swaps wrapped in `AnimatePresence`

This is the architectural advantage of a pure SPA for a media-heavy animated portfolio — there is no concept of "navigation" beyond a route change. Everything is one continuous experience.

---

## Folder Structure

```
/
├── index.html                       ← Vite entry, favicon, meta (title/description set per page at build)
├── vite.config.ts                   ← Vite config (+ SSR build flag), @/* alias
├── vercel.json                      ← install/build commands for Vercel (no rewrites: pages are prerendered)
├── .npmrc                           ← ignore-scripts=true (see Install once)
├── tsconfig.json / .app.json / .node.json
├── tailwind.config.js
├── postcss.config.js
├── package.json
├── README.md                        ← deploy contract + common changes
│
├── scripts/
│   └── prerender.mjs                ← writes dist/<route>/index.html, 404.html, sitemap.xml
│
├── src/
│   ├── main.tsx                     ← browser entry: <BrowserRouter><App/></BrowserRouter>
│   ├── entry-server.tsx             ← build-time entry: renders each route to HTML (StaticRouter)
│   ├── App.tsx                      ← <RootLayout> + lazy-loaded <Routes> + document.title per route
│   ├── vite-env.d.ts
│   │
│   ├── styles/
│   │   └── global.css               ← Tailwind directives + resets + Lenis CSS
│   │
│   ├── lib/
│   │   ├── routes.ts                ← every route: path, nav group, title, description; services
│   │   ├── events.ts                ← shared window event names (inferstellen:loaded)
│   │   ├── assets.ts                ← centralized public/assets/ path constants
│   │   ├── assetManifest.ts         ← preload lists (critical images, route chunks)
│   │   └── gsap.ts                  ← global GSAP config (force3D, defaults)
│   │
│   ├── components/
│   │   ├── CosmicBackground.tsx     ← tsParticles field + click burst
│   │   ├── LoadingScreen.tsx        ← macOS pill loader, dispatches inferstellen:loaded
│   │   ├── CustomCursor.tsx         ← dot + trailing ring, mix-blend-difference
│   │   ├── SmoothScroll.tsx         ← Lenis wrapper, scroll-to-top on route change
│   │   ├── PageTransition.tsx       ← framer-motion fade/blur per page
│   │   ├── PageShell.tsx            ← reusable header band for placeholder pages
│   │   ├── hero/
│   │   │   └── HeroLetterStack.tsx  ← GSAP 12-letter convergence animation
│   │   └── layout/
│   │       ├── RootLayout.tsx       ← persistent shell — mounts once
│   │       ├── Header.tsx           ← floating top nav, scroll-aware blur
│   │       └── Footer.tsx           ← four-column footer, version stamp
│   │
│   └── pages/                       ← one file per route, lazy-loaded in App.tsx
│       ├── Home.tsx                 → /
│       ├── About.tsx                → /about
│       ├── Services.tsx             → /services
│       ├── ServiceDetail.tsx        → /services/:slug
│       ├── Projects.tsx             → /projects
│       ├── ProjectDetail.tsx        → /projects/:slug
│       ├── CaseStudies.tsx          → /case-studies
│       ├── Contact.tsx              → /contact
│       ├── Blog.tsx                 → /blog
│       ├── Careers.tsx              → /careers
│       ├── Testimonials.tsx         → /testimonials
│       ├── FAQ.tsx                  → /faq
│       ├── Support.tsx              → /support
│       ├── PrivacyPolicy.tsx        → /privacy-policy
│       ├── TermsOfService.tsx       → /terms-of-service
│       ├── ThankYou.tsx             → /thank-you
│       └── NotFound.tsx             → catch-all
│
└── public/                          ← static, served verbatim (copied to dist/ as-is)
    ├── robots.txt                   ← allows all, points to sitemap
    └── assets/                      ← ALL static media lives here
        ├── brand/                   ← logo, favicon, loader logo layers
        │   └── hero/                ← 12 letter PNGs + 2 ray PNGs (homepage hero)
        ├── icons/                   ← social icons (facebook, instagram, linkedin, x, youtube)
        ├── logos/
        │   └── clients/             ← client / partner logos
        ├── images/                  ← page media (banners, backgrounds, placeholders)
        ├── gallery/
        │   ├── projects/            ← project gallery images
        │   └── services/            ← service gallery images
        └── videos/
            ├── projects/            ← project video files
            └── services/            ← service video files
```

---

## Media Convention

All static media lives under `public/assets/` and is referenced through **one module**: `src/lib/assets.ts`. Never hard-code `/assets/...` strings in components.

- `asset('brand/icon.png')` → `/assets/brand/icon.png` → `public/assets/brand/icon.png`
- `BRAND.logo`, `BRAND.loadingLogoBase`, `BRAND.loadingLogoPulse`, `BRAND.icon` — brand files
- `heroLetter('1-i')` / `HERO_RAYS` — hero letter and ray PNGs
- `index.html` references the favicon directly as `/assets/brand/icon.png` (HTML can't import TS)

To add a file: drop it in the matching `public/assets/` subfolder, then add a constant to `src/lib/assets.ts` (or use `asset('<folder>/<file>')` inline). To move a file: move it, then update that one module.

Anything under `public/` is served as-is. No transformations, no caching pipeline. Vite copies `public/` into `dist/`. JS/CSS bundles and bundled fonts go to `dist/static/` (`build.assetsDir`), so `dist/assets/` holds only public media.

Videos work identically — place the file in `public/assets/videos/…` and reference via `asset(...)` in a `<video>` tag. Vite never touches them.

> Note: `public/assets/videos/projects/` and `…/services/` currently contain PNG placeholders, not video files.

---

## Key Components

### RootLayout (`components/layout/RootLayout.tsx`)
Persistent shell. Renders once for the app's lifetime. Stacks (bottom → top):

1. `<CosmicBackground />` — fixed, z-0
2. `<Header />` — fixed, z-50, scroll-aware glass blur
3. `{children}` — pages render here via `<PageTransition>`
4. `<Footer />` — relative, z-10
5. `<CustomCursor />` — z-9998+, desktop only
6. `<LoadingScreen />` — z-9999, only mounted on initial load

### CosmicBackground
Same particle field as the Astro version, ported to React with `useEffect` + an `initialized` ref to guard against StrictMode double-mount. 10 emitters spread across `x = 5…95%` at the bottom edge spawn rising particles in 3 shapes × random rotations. Click-and-hold spawns a burst at the cursor with an expanding spawn radius.

### LoadingScreen
Tracks every `<img>` on initial page mount, fills a 260×6px pill bar proportionally. On complete: fades out, dispatches a `inferstellen:loaded` CustomEvent, then unmounts. Has a 15s safety timeout. Only shown on first load — route changes never re-show it.

### CustomCursor
Two elements: a small white dot that snaps to the mouse exactly, and a 36px ring that trails with eased interpolation. Ring scales 1.8× over interactive elements (`a`, `button`, `[data-cursor="hover"]`). Auto-disables on touch devices.

### SmoothScroll (Lenis)
Single Lenis instance, RAF-driven. Exposed on `window.lenis` for `scrollTo()` from anywhere. Resets scroll to top on every route change.

### PageTransition
Framer Motion wrapper around each route. Pages enter from 24px below with a blur fade-in (550ms, custom bezier). Exit fades up and out with blur.

### HeroLetterStack
Twelve INFERSTELLEN letter PNGs in a CSS grid stack (`grid-area: 1 / 1` on all). GSAP timeline animates `x` offsets converging to 0 with `power2.out` over 3.4s, opacity fades in parallel with `sine.inOut`. Rays attached to letters 9 and 10 fade in at 1.8s. Animation waits for the `inferstellen:loaded` event before firing.

---

## Route Definitions

All routes live in `src/lib/routes.ts`. Pages are lazy-loaded via `React.lazy` in `App.tsx` — Vite code-splits each one into its own chunk. The route table also feeds Header and Footer navigation, grouped by `primary` / `secondary` / `null` (hidden from nav).

---

## Performance Notes

- Initial bundle: ~621kB raw / ~203kB gzipped (includes tsParticles + framer-motion + GSAP + React Router + React 19)
- Fonts: self-hosted woff2 subsets, loaded from `/static/`. No Google Fonts requests.
- Every route is prerendered to its own HTML file, so first paint and crawlers do not wait for JavaScript
- Each route is its own chunk, lazy-loaded on navigation
- All animation tweens use `force3D: true` (GPU compositor layers)
- All transformed elements use `will-change: transform, opacity` + `backface-visibility: hidden` to pre-allocate layers and prevent jitter

---

## Changelog

### 2027-01-01 — Prerendering, self-hosted fonts, stack upgrade
Ported the improvements from the sister project (unterstellen.org) and went further where it made sense.
- **Prerendering:** `src/entry-server.tsx` renders every route to static HTML; `scripts/prerender.mjs` writes `dist/<route>/index.html` (20 pages), `dist/404.html` (`noindex`) and `dist/sitemap.xml`. Each page has its own title, description, canonical URL and Open Graph tags. The no-JS content is the real page. The build fails if a route renders the 404 page.
- **Why:** reloads and direct links used to 404 on any host without a rewrite rule, and every page shared one title. The `vercel.json` SPA rewrite is removed, since it would serve the homepage with `200` for unknown URLs.
- **Route table:** `src/lib/routes.ts` now carries `title` and `description` per route; services generate their own detail routes. `App.tsx` sets `document.title` on navigation.
- **Fonts:** Google Fonts links removed. Inter, Inter Tight and JetBrains Mono are bundled via `@fontsource-variable/*`. Tailwind font names updated to the `… Variable` families.
- **Stack:** React 18 → 19, Vite 6 → 8, Framer Motion 12 → 15, TypeScript 5 → 7, `@tsparticles` 4.0 → 4.6, Lenis, GSAP and React Router bumped to current. `npm audit` went from 11 vulnerabilities to 0. Removed the unused `three` dependency (not added).
- **Install:** `.npmrc` with `ignore-scripts=true`. Fixes the Vercel `fs-extra` install failure permanently, not only in `vercel.json`.
- **Build output:** JS/CSS/fonts go to `dist/static/`; `dist/assets/` holds only public media. `tsconfig.app.json` updated for TypeScript 7 (`baseUrl` removed).
- **Shared event module:** `LOADED_EVENT` moved to `src/lib/events.ts` so the server bundle does not pull in the preloader. Removes the `INEFFECTIVE_DYNAMIC_IMPORT` build warnings.
- **Docs:** new `README.md` with the deploy contract and common changes.
- **Verified:** `npm run build` passes (typecheck, client, SSR, prerender). Served `dist/` without SPA fallback: `/about` and `/services/games-media` return their own pages, unknown paths return 404. Home page hero animates, the loader completes, and no console errors or third-party requests.
- **Copy to review:** page descriptions in `routes.ts` are placeholder copy drafted from the existing page intros.

### 2027-01-01 — Asset folder reorganisation
- **All static media moved from the `public/` root into `public/assets/`**, grouped by type: `brand/` (logo, favicon, loader logos), `brand/hero/` (letter + ray PNGs, formerly `inferstellen-banner/`), `icons/` (social), `logos/clients/`, `images/`, `gallery/projects/` + `gallery/services/` (formerly `project-gallery/` + `services-gallery/`), `videos/projects/` + `videos/services/` (formerly `project-videos/` + `services-videos/`).
- Moved with `git mv` so file history is preserved (114 files).
- **New `src/lib/assets.ts`** — single source of truth for asset paths (`asset()`, `BRAND`, `heroLetter()`, `HERO_RAYS`).
- **Updated all references**: `Header.tsx`, `Footer.tsx`, `LoadingScreen.tsx`, `HeroLetterStack.tsx`, `assetManifest.ts` now import from `assets.ts`; `index.html` favicon → `/assets/brand/icon.png`.
- Verified: `tsc -b` clean, `vite build` succeeds, all 18 preloaded assets present in `dist/assets/`.

### 2026-05-22 — Animation pacing + cursor visibility on loader
- **Heartbeat 1.5× faster**: `PULSE_DURATION_MS` 1500 → 1000 ms — keeps the breathing feel but no longer drifts into slow-motion.
- **HeroLetterStack 1.25× faster**: all durations/offsets scaled by ×0.8 — 3.4 → 2.72 s convergence, 3.0 → 2.4 s opacity, 2.2 → 1.76 s ray fade, 1.8 → 1.44 s ray offset, 0.25 → 0.2 s ray stagger.
- **CustomCursor now visible during LoadingScreen**: z-index bumped from 9998/9999 → 10000/10001 so the ring + dot sit above the loader's `z-[9999]` black overlay. `mix-blend-difference` renders the cursor white against the black overlay, so motion is now visible during preload instead of feeling like the OS froze.



### 2026-05-22 — Loading screen: crossfade into hero
- **Removed pill progress bar** from `LoadingScreen`. Only the INFERSTELLEN logo is shown, perfectly centered on a black screen.
- **Minimum 1 s hold**: even if all critical assets resolve faster, the logo holds for at least `MIN_DISPLAY_MS` (1000 ms) — gives the opening a deliberate beat instead of flashing past.
- **Crossfade to hero**: when assets are ready AND min-time has elapsed, `LOADED_EVENT` fires *first* so `HeroLetterStack` begins its fade-in immediately. In parallel, the loading layer (overlay + logo) fades to 0 over `FADE_DURATION_MS` (1000 ms). The hero letters bloom in behind the fading overlay → clean crossfade.
- **`RootLayout` timeout bumped to 1200 ms** so the parent doesn't unmount the loader mid-fade.
- Safety: 20 s hard timeout unchanged — forces ready flags and proceeds.



### 2026-05-17 — Real preloader + background page warmup
- **`LoadingScreen` is now an honest preloader, not a fake progress bar.** It actually preloads every critical asset via `new Image()` and waits on `document.fonts.ready` before revealing the site. The progress percentage reflects real completion across both pools.
- **New `src/lib/assetManifest.ts`** — single source of truth for what gets preloaded:
  - `CRITICAL_IMAGES` (17 entries): logo, icon, 12 hero letters, 2 rays — everything the homepage paints on first frame
  - `BACKGROUND_ROUTE_IMPORTS` (16 entries): dynamic imports of every non-home route chunk
  - `BACKGROUND_IMAGES`: non-critical media for future gallery pages
- **New `BackgroundPreloader` component**, mounted in `RootLayout`. After `inferstellen:loaded` fires, it defers ~1s (giving the hero animation uncontested bandwidth), then fire-and-forgets every entry in `BACKGROUND_ROUTE_IMPORTS` and `BACKGROUND_IMAGES`. The browser caches them silently. Subsequent route navigations are instant.
- **Vite chunk dedup**: each route file is referenced both by `React.lazy()` in `App.tsx` and by the manifest's dynamic import; Vite/Rollup correctly emits a single chunk per route and the browser only fetches it once.
- **Global `window.__inferstellenLoaded` flag** prevents the loader from re-mounting on HMR / fast remounts.
- **HeroLetterStack simplified** — no longer counts its own 14 PNGs. Trusts the LoadingScreen guarantee that they're cached, just waits for `inferstellen:loaded` (or short-circuits via the global flag if it already fired). 8s safety timeout retained.
- Safety: 20s hard timeout in LoadingScreen force-finishes if any asset hangs.

### 2026-05-17 — Header is now just a floating logo
- Removed the full-width header bar entirely. Header is now a tiny `fixed top-0 left-0` element containing only the logo as a home button.
- Removed the scroll-aware backdrop blur (no bar = nothing to blur).
- Logo offset from top and left edges = `clamp(1.25rem, 5vw, 5rem)` — the exact same value as `.section-pad`'s horizontal padding, so the top-left logo aligns vertically with the footer logo on the page's left rail.

### 2026-05-17 — Hero stability + nav removal + particle fade
- **Fixed hero glitch on cached reloads**: root cause was `HeroLetterStack` depending on `inferstellen:loaded` from `LoadingScreen`. Because pages are lazy-loaded, LoadingScreen mounted before the hero PNGs were in the DOM, found zero images to track, fired its `loaded` event immediately, and the hero animation started while its own images were still decoding — causing partial letters and misaligned positions.
  - Hero is now **self-contained**: ignores the global loaded event entirely, counts its OWN 14 PNGs via `onLoad`/`onError`, and only animates once they're all settled.
  - **Anti-FOUC**: every letter is rendered with its initial offset + opacity:0 baked into inline `style` props, so the pre-animation state is locked in at JSX render time. No flash of natural-position images is possible even if JS is slow.
  - 4s safety timeout trips readiness if a browser fails to fire load events.
- **Header nav removed**: ABOUT, SERVICES, PROJECTS, CASE STUDIES, CONTACT, and the "Let's talk" CTA are gone. Header now contains only the logo (as a home button). Nav placement to be reconsidered later.
- **Particles dissolve before reaching the top**: opacity animation now runs from `max` → `min` (0) with `destroy: 'min'`, taking ~7 seconds. Combined with the upward speed of 0.3–1.2, particles fade and die around 1/3 from the top of the viewport — no more shapes hitting the ceiling.

### 2026-05-17 — Lock down browser interactions
- **No text selection** anywhere except inputs / textareas / contenteditable (`user-select: none` on `html, body`, re-enabled for form elements)
- **No image dragging** anywhere (`-webkit-user-drag: none` on all `<img>`)
- **No right-click menu, no native drag, no select-start** — new `InteractionGuard` component mounted in `RootLayout` adds global listeners for `contextmenu`, `dragstart`, and `selectstart` that `preventDefault()` unless the target is a form element
- **Hero letter PNGs**: added `pointer-events: none` so the INFERSTELLEN letters can't be grabbed even if a browser bypasses the global guard — eliminates the click-drag freeze on the hero entirely
- No tap-highlight on mobile (`-webkit-tap-highlight-color: transparent`)

### 2026-05-17 — Kill all particle interaction
- Clicks were spawning particles and freezing the cursor / glitching the INFERSTELLEN letters — caused by tsParticles' **default** `onClick: 'push'` behaviour that was still active even after removing the custom click-burst handler.
- Explicitly disabled `onClick`, `onHover`, and `onDiv` in `interactivity.events`
- Switched `detectsOn: 'window'` → `detectsOn: 'canvas'` — listeners attach to the canvas, which has `pointer-events: none`, so no mouse events ever reach the particle engine
- Particles are now purely ambient. Zero interaction overhead per click/move.

### 2026-05-17 — Cursor fix + tweaks
- **Fixed custom cursor stuck at top-left**: the previous version captured `dotRef.current` inside `useEffect` before the component had actually mounted its DOM (because it returned `null` until `setEnabled(true)` ran). Refs are now read lazily inside the RAF tick so they're always current.
- **Cosmic background: removed click-burst.** Background is now purely ambient — no mouse interaction at all.
- **Header logo size: `h-6` → `h-8`** (24px → 32px, ~1.33×).
- **Footer wordmark added.** Next to the logo, "INFERSTELLEN" rendered at 28px in `Inter Tight` bold, both elements wrapped in a single `<Link to="/">` so the whole wordmark is a home button.

### 2026-05-17 — Migrated from Astro to Vite + React + TypeScript
- Deleted entire Astro stack (src/, all `.astro` files, configs, dependencies)
- Scaffolded Vite + React 18 + TypeScript in place; `public/` kept 100% intact
- Added stack: React Router 7, GSAP + @gsap/react, tsParticles (engine/slim/emitters), Framer Motion 12, Lenis, Tailwind 3, clsx
- Built persistent `RootLayout` — cosmic background, Lenis smooth scroll, custom cursor, header, footer, and loading screen all live once and never remount across route changes
- Ported `CosmicBackground` to TSX with `useEffect` + StrictMode guard
- Ported `LoadingScreen` to TSX with React state for progress, fade, and removal
- Ported `HeroLetterStack` (12-letter GSAP convergence) to TSX using the official `@gsap/react` `useGSAP()` hook
- Added `CustomCursor` (dot + trailing ring, mix-blend-difference, hover scale)
- Added `SmoothScroll` Lenis wrapper with scroll-to-top on route change
- Added `PageTransition` (Framer Motion `AnimatePresence` with blur fade)
- Added `PageShell` reusable header band for non-home pages
- Scaffolded all 17 routes (down from 21 — flattened service pages now use `/services/:slug`)
- Dropped dual-orientation architecture (`.ls-only` / `.pt-only`) — pages now responsive from day one
- Updated route + service definitions to a single centralized table in `src/lib/routes.ts`
- Type-check clean, dev server boots in ~265ms, production build succeeds

---

## Memory: Update SITE.md on every change
After any site change, update this file (changelog + folder structure + media + components).
