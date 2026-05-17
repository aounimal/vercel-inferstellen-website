# INFERSTELLEN — Site Documentation

> Last updated: 2026-05-17 (particle spread, click burst, no horizontal scroll)
> Framework: Astro 4 + Tailwind CSS + TypeScript

---

## Stack

| Tool | Purpose |
|------|---------|
| Astro 4 | Framework (static site generation) |
| Tailwind CSS | Styling |
| TypeScript | Language |
| npm | Package manager |

---

## Animation & Effects Libraries

Astro ships zero JS by default — animation libraries run as plain JS directly in the browser with nothing in the way. No framework conflicts, no re-render issues.

| What | Library | Notes |
|------|---------|-------|
| Animation timelines & scroll effects | [GSAP](https://gsap.com) + ScrollTrigger | Industry standard. Handles sequences, easing, scrub-on-scroll |
| 3D / WebGL backgrounds & hero sections | [Three.js](https://threejs.org) | Perfect fit — INFERSTELLEN is a 3D/VR studio |
| Animated vectors (After Effects → web) | [Lottie](https://airbnb.io/lottie) | Export from AE as JSON, plays as lightweight SVG/canvas animation |
| Interactive particles + mouse tracking | [tsParticles](https://particles.js.org) | Configurable particle fields, mouse repel/attract, connections |
| Page-to-page transitions | Astro View Transitions | Built into Astro — enable with one line in BaseLayout |
| Spring / physics-based motion | [Motion One](https://motion.dev) | Modern Web Animations API wrapper, lightweight |
| Lightweight general animation | [anime.js](https://animejs.com) | Good for simpler SVG/DOM animations without GSAP overhead |
| Visual shaders / post-processing | Three.js + GLSL | Full GPU shader support via WebGL |

### How to install when needed

```bash
npm install gsap              # GSAP
npm install three             # Three.js
npm install lottie-web        # Lottie
npm install tsparticles       # tsParticles
npm install motion            # Motion One
npm install animejs           # anime.js
```

### Usage pattern in Astro

Libraries are loaded as client-side scripts inside a `<script>` tag in any `.astro` file:

```astro
<script>
  import gsap from 'gsap';
  import ScrollTrigger from 'gsap/ScrollTrigger';

  gsap.registerPlugin(ScrollTrigger);
  // ... animation code
</script>
```

No wrappers, no hooks, no framework interference — just the library working exactly as its docs describe.

---

## Orientation Architecture

The site has **two completely separate versions** — one for landscape screens and one for portrait screens. Both versions are built into the same HTML page and switched purely via CSS media queries. No JavaScript redirection, no flicker.

```css
/* BaseLayout.astro injects these globally */
@media (orientation: landscape) { .ls-only { display: flex; } }
@media (orientation: portrait)  { .pt-only { display: flex; } }
```

Every page wraps its content in two divs:
```astro
<div class="ls-only">  <!-- landscape version --></div>
<div class="pt-only">  <!-- portrait version --> </div>
```

---

## Folder Structure

```
/
├── src/
│   ├── layouts/
│   │   ├── BaseLayout.astro              ← single HTML shell (html/head/body + orientation CSS)
│   │   ├── landscape/
│   │   │   └── Layout.astro             ← landscape partial: LandscapeHeader + slot + LandscapeFooter
│   │   └── portrait/
│   │       └── Layout.astro             ← portrait partial: PortraitHeader + slot + PortraitFooter
│   │
│   ├── components/
│   │   ├── landscape/
│   │   │   ├── Header.astro             ← full horizontal nav bar
│   │   │   └── Footer.astro             ← horizontal footer with logo + socials
│   │   ├── portrait/
│   │   │   ├── Header.astro             ← hamburger menu + slide-out nav
│   │   │   └── Footer.astro             ← stacked/centered footer
│   │   └── common/                      ← shared components (buttons, forms, etc.) — populated as built
│   │
│   └── pages/
│       ├── index.astro                        → /
│       ├── about/
│       │   └── index.astro                    → /about
│       ├── blog/
│       │   └── index.astro                    → /blog
│       ├── careers/
│       │   └── index.astro                    → /careers
│       ├── case-studies/
│       │   └── index.astro                    → /case-studies
│       ├── contact/
│       │   └── index.astro                    → /contact
│       ├── faq/
│       │   └── index.astro                    → /faq
│       ├── privacy-policy/
│       │   └── index.astro                    → /privacy-policy
│       ├── projects/
│       │   ├── index.astro                    → /projects
│       │   └── [slug].astro                   → /projects/:slug (dynamic — populate getStaticPaths when ready)
│       ├── services/
│       │   ├── index.astro                    → /services
│       │   ├── 3d-visualization.astro         → /services/3d-visualization
│       │   ├── animation-movies.astro         → /services/animation-movies
│       │   ├── automotive-mechanical.astro    → /services/automotive-mechanical
│       │   ├── games-media.astro              → /services/games-media
│       │   ├── virtual-production.astro       → /services/virtual-production
│       │   └── vr-experiences.astro           → /services/vr-experiences
│       ├── support/
│       │   └── index.astro                    → /support
│       ├── terms-of-service/
│       │   └── index.astro                    → /terms-of-service
│       ├── testimonials/
│       │   └── index.astro                    → /testimonials
│       └── thank-you/
│           └── index.astro                    → /thank-you
│
├── public/
│   ├── common/                          ← shared assets used by both landscape and portrait
│   │   ├── icon.png / favicon
│   │   ├── inferstellen-logo.png
│   │   ├── *-icon.png (social icons)
│   │   ├── *.png / *.jpg / *.svg (shared page media)
│   │   ├── project-gallery/             ← project page images
│   │   ├── project-videos/              ← project page videos
│   │   ├── services-gallery/            ← service page images
│   │   └── services-videos/             ← service page videos
│   ├── landscape/                       ← landscape-only design assets (populated from designs)
│   └── portrait/                        ← portrait-only design assets (populated from designs)
│
├── astro.config.mjs
├── tailwind.config.mjs
├── tsconfig.json
├── package.json
└── SITE.md                              ← this file
```

---

## Media Convention

All media lives in `public/`. Reference files as absolute paths from root:
- Shared/common assets → `/common/filename.ext`
- Landscape-only assets → `/landscape/filename.ext`
- Portrait-only assets → `/portrait/filename.ext`

For new sub-pages, add matching subfolders:
- `public/common/<page-name>/` — shared content media
- `public/landscape/<page-name>/` — landscape-specific visuals
- `public/portrait/<page-name>/` — portrait-specific visuals

Astro serves `public/` as-is with zero transformation — no CDN rewriting, no optimization pipeline.

---

## Layout & Components

### BaseLayout.astro
The only file with `<html>`, `<head>`, and `<body>`. Every page imports this as its root. Injects global orientation CSS. Usage:
```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
import LandscapeLayout from '@/layouts/landscape/Layout.astro';
import PortraitLayout from '@/layouts/portrait/Layout.astro';
---
<BaseLayout title="Page | INFERSTELLEN">
  <div class="ls-only">
    <LandscapeLayout><!-- landscape content --></LandscapeLayout>
  </div>
  <div class="pt-only">
    <PortraitLayout><!-- portrait content --></PortraitLayout>
  </div>
</BaseLayout>
```

### landscape/Layout.astro & portrait/Layout.astro
Partials (no html/head/body). Each wraps `Header → slot → Footer` for its respective orientation.

### landscape/Header.astro
Sticky horizontal nav bar with full link list. Edit nav links inside the file.

### portrait/Header.astro
Sticky top bar with hamburger button. Nav links drop into a toggle drawer below the bar.

### landscape/Footer.astro & portrait/Footer.astro
Same links and social icons, different layout (horizontal vs. stacked). Edit social URLs and legal links in each file.

### common/
Empty — populated as shared components are built (buttons, forms, modals, etc.).

---

## Dev Commands

```bash
npm run dev       # start local dev server (localhost:4321)
npm run build     # production build → dist/
npm run preview   # preview the dist/ build locally
```

---

## Seasons

| Season | Scope | Status |
|--------|-------|--------|
| Season 1 | Landscape mode — all pages built for landscape screens only | 🔨 In progress |
| Season 2 | Portrait mode — full portrait layouts and components built out | ⏳ Pending |

---

## Changelog

### 2026-05-17 — Particle spread + click burst + no horizontal scroll
- **Particles now spread across the full viewport width** — replaced single center-bottom emitter (point source) with 10 fixed emitters at x = 5, 15, 25 … 95%, y = 100%. Each fires 1 particle/5s → ~2 particles/s total, evenly distributed. Fixed the "smoke pillar from one point" look.
- **Hover repulse removed** — mouse movement no longer affects particles
- **Click-to-spawn burst added** — mousedown creates a temporary emitter at the cursor position that spawns particles spreading outward. Hold longer = spawn radius grows (8px → 90px over ~3.5s). On mouseup/mouseleave the emitter is destroyed and radius resets. Particles from burst have `life.count: 1` so they fade and die naturally.
- **Horizontal scrollbar eliminated** — added `overflow-x: hidden` to `html, body` in BaseLayout's global CSS

### 2026-05-17 — tsParticles v4 emitters plugin + loading screen tweaks
- **Root cause for missing particles**: tsParticles v4 split emitters out of the slim bundle into `@tsparticles/plugin-emitters`. Without explicitly loading it, every emitter was silently ignored — which is why the field stayed empty after `number.value` was dropped to 0.
- Installed `@tsparticles/plugin-emitters@^4.0.2` and added `await loadEmittersPlugin(tsParticles)` alongside `loadSlim`. Particles now flow from the bottom.
- Loading screen logo: `36px` → `44px` (slightly larger)
- Loading screen content: added `transform: translateY(-40px)` so the logo+bar group sits just above vertical center

### 2026-05-17 — Easing rewrite (movement + opacity split)
- Letter movement easing: `expo.out` → `power2.out`. Distance distribution is now even (44% at 25%, 75% at 50%, 94% at 75%) instead of front-loaded (95% covered in first 30% with expo). Fixes the "fat start, snap to end" feel.
- Opacity split out into its own parallel tween with `sine.inOut` (smooth symmetric fade) instead of inheriting `expo.out` from the movement tween. Gentle fade in both directions of the curve.
- Rays easing: `expo.out` → `sine.out`, starts at absolute `1.8s` (when letters are ~67% settled with power2.out)
- Cosmic emitters: each one now has its own explicit `move` block (direction, speed, outModes) and `rotate: ROTATION` instead of relying on global deep-merge inheritance — but this fix alone wasn't enough, the v4 emitters plugin issue above was the real blocker
- Emitter rate increased: delay `0.5s` → `0.3s` per emitter (~20 particles/s total, populates faster after loading)
- Cosmic-bg stacking rule moved out of CosmicBackground.astro and into BaseLayout's `<style is:global>` — Astro's scoped CSS prevented `#cosmic-bg ~ *` from matching cross-component siblings

### 2026-05-17 — Ray parenting fix
- `inferstellen-ray-1.png` is now a child of the letter-9 (L) wrapper div
- `inferstellen-ray-2.png` is now a child of the letter-10 (L) wrapper div
- Letters 9 and 10 use `.letter-wrap` divs instead of plain `<img>` — wrap handles position animation, ray rides along via DOM hierarchy, eliminating fade-in misalignment
- GSAP now selects by `[data-group]` attribute, targeting both plain `.letter` imgs and `.letter-wrap` divs uniformly

### 2026-05-17 — Loading screen + smoother letter animation + particles rise from bottom
- Created `src/components/common/LoadingScreen.astro` — macOS-style pill loading bar (260×6px, pill ends, dark track with inner shadow, gradient white fill with soft glow)
- Mounted in BaseLayout so every page gets its own loading bar reflecting only its own image assets
- Tracks all `<img>` on the current page (excluding the loading-screen logo itself), fills bar proportionally, fades out + dispatches `inferstellen:loaded` event when complete
- 15-second safety timeout so a stuck asset never traps the user
- Cached images detected via `img.complete && naturalWidth > 0` so the bar fills instantly when revisiting
- Cosmic background: `number.value` 200 → 0. Particles now start empty and rise from the bottom emitters only. Field fills naturally from below as the user watches
- Homepage animation rewrite:
  - Listens for `inferstellen:loaded` event instead of `window.load` (synced with loading screen fade-out)
  - Fallback to `window.load` + 500ms timeout if event never fires
  - Letter duration: 2.2s → 3.4s. Ray duration: 1.4s → 2.2s. Ray offset: `-=1.6` → `-=2.4` to keep rays starting at ~88% letter settle
  - Added `gsap.config({ force3D: true })` globally + `force3D: true` on every tween — guarantees GPU matrix3d transforms on every frame
  - Added CSS `transform: translateZ(0)` and `backface-visibility: hidden` to `.letter` and `.letter-wrap` — pre-allocates compositor layers so each letter renders independently without invalidating siblings (kills jitter)

### 2026-05-17 — Cosmic background v3: rotation, density 3×, visible strokes
- Added per-particle rotation: random initial angle (0–360°), random spin direction, random spin speed (1–5). Squares and triangles now tumble naturally; circles inherit it harmlessly
- Initial particle count: 70 → 200 (2.8×)
- Emitter delay: 1.4s → 0.5s per emitter (≈3× spawn rate, ~12 particles/sec total)
- Fixed stroked variants being barely visible: opacity range raised from 0.04–0.14 to 0.25–0.55 (same as filled). The 1.5px stroke now reads clearly against the soft translucent fill
- All 6 emitters still active (circle/square/triangle × filled/stroked)

### 2026-05-17 — Cosmic background v2: rising shapes + water cursor
- Particles now continuously rise from the bottom edge and evaporate off the top — always-on, page loads mid-stream (70 initial particles pre-populate)
- 6 dedicated emitters at the bottom: circles, squares, triangles — each in filled AND stroked variants
- Stroked variants: 1.5px stroke, very low fill opacity (0.04–0.14) so the outline reads cleanly
- Filled variants: solid fill with opacity 0.20–0.55
- All variants share the cosmic palette (`#7b9cff` `#a78bfa` `#f0abfc` `#5eead4` `#ffffff`) and pick from it randomly per particle
- Per-shape size ranges tuned: circles up to 13px, squares up to 9px, triangles up to 10px
- Cursor behavior changed from "magnet" to "water": `repulse` with `duration: 1.6s`, `factor: 55`, `speed: 0.7`, `easing: 'ease-in-out-quad'` — particles part smoothly around cursor and sweep back into place
- `outModes.bottom: 'none'` so emitter spawns aren't killed at the bottom edge
- All particles destroyed at top to keep population bounded
- Initial particle direction set to `'top'` with `random: false`, `straight: false` for natural side-to-side drift

### 2026-05-17 — Cosmic interactive background
- Removed damascus texture background (didn't scale well to wider screens)
- Installed `@tsparticles/engine` + `@tsparticles/slim` (used `--ignore-scripts` to skip tsParticles' known broken postinstall donation banner)
- Created `src/components/common/CosmicBackground.astro` — site-wide animated particle field
- Mounted in `BaseLayout.astro` so it appears on every page (landscape and portrait)
- Layered effect in a single particle system using min/max ranges:
  - Small bright dots (stars, opacity 0.3–0.5, size 0.5–2)
  - Medium translucent circles (bubbles, opacity 0.15–0.3, size 2–4)
  - Large faint puffs (smoke, opacity 0.05–0.15, size 4–7)
- Cosmic color palette: `#7b9cff` `#a78bfa` `#f0abfc` `#5eead4` `#ffffff`
- Mouse interaction: `repulse` mode, 180px detection radius, particles flee from cursor like opposing magnets
- Canvas is `position: fixed; inset: 0; pointer-events: none; z-index: 0` — page content sits above it
- Interaction detection on `window` so it works through `pointer-events: none`
- ~110 particles, 60fps cap, retina-aware

### 2026-05-16 — Site-wide damascus background
- Added seamless damascus texture as global site background at `/common/background.png`
- Applied via `html, body` in BaseLayout's `<style is:global>` with `background-repeat: repeat`, `background-attachment: fixed`, and `background-size: 740px 740px`
- Removed hard `background: #000` from `.hero` (homepage) and `.portrait-lock` so the texture shows through everywhere
- Falls back to solid `#000` via `background-color` if the image is ever missing

### 2026-05-16 — Rays parented to L letters (user change)
- `ray-1` is now a child of `inferstellen-9-l.png` (letter L #1)
- `ray-2` is now a child of `inferstellen-10-l.png` (letter L #2)
- Each L+ray pair lives inside a `.letter-wrap` div which carries the `data-group`/`data-order` attributes
- During the converging animation the rays travel with their parent L letter — zero risk of positional drift between glow source and ray
- Selector updated from `.letter` to `[data-group="..."]` so the animation catches both plain letter images and the wrapped pairs uniformly
- Final easing values locked in: letters `expo.out` 2.2s, rays `expo.out` 1.4s starting at letter-anim − 1.6s

### 2026-05-16 — Hero animation fixes + header/footer removed
- `landscape/Header.astro` and `landscape/Footer.astro` emptied — components preserved for future redesign, nothing renders
- Hero animation overhauled: offsets reduced from vw-scale to small px values (10–80px), letters now fade in from opacity 0 simultaneously with movement
- Easing changed to `power2.in` (ease in) as specified
- Flicker fix: `will-change: transform, opacity` added to all letter images (promotes each to its own GPU layer); animation now starts on `window.load` (after all images decoded) instead of DOM ready
- `window.load` approach ensures no flicker from partially-loaded images starting animation early

### 2026-05-16 — Homepage hero animation
- Installed GSAP 3
- `src/pages/index.astro`: full hero banner built
- 14 assets used: 12 letter PNGs + 2 light ray PNGs, all from `/landscape/inferstellen-banner/`
- Images are 4320×2160 (exactly 2:1 / 16:9). Stack sized with `aspect-ratio: 2/1; width: min(90vw, calc(80svh * 2))` — fits any screen without JS
- All 12 letter images share `grid-area: 1/1` (CSS grid stack) — perfectly aligned at rest
- On load: letters 1–6 fly in from left (letter 1 travels farthest at −1.5vw, letter 6 travels least at −0.18vw), letters 7–12 fly in from right (mirror offsets). All converge simultaneously with `power3.out` ease over 1.4s
- After letters settle: ray-1 then ray-2 fade in sequentially (`power2.inOut`, 0.9s, 0.2s stagger)
- Stack hidden via CSS `visibility: hidden` until GSAP sets start positions — zero flash on load
- Landscape header changed from `sticky` to `fixed` — floats over the hero at full viewport height

### 2026-05-16 — Season 1: portrait locked
- `portrait/Layout.astro` now renders a fullscreen "rotate your device" screen on all portrait screens
- Portrait Header/Footer are preserved but unused until Season 2
- All 20 pages affected automatically — no per-page changes needed
- Screen shows: logo, animated rotate icon, "Rotate your device" message

### 2026-05-14 — Orientation architecture
- Added landscape/portrait/common split to both `src/` and `public/`
- `public/` all assets moved into `public/common/`; `public/landscape/` and `public/portrait/` created empty
- Replaced single `Layout.astro` with `BaseLayout.astro` (HTML shell) + `landscape/Layout.astro` + `portrait/Layout.astro` (partials)
- Split `Header.astro` and `Footer.astro` into `components/landscape/` and `components/portrait/`
- Added `components/common/` for future shared components
- All 20 pages updated to dual-orientation pattern using `.ls-only` / `.pt-only` CSS switching
- All asset paths updated to `/common/` prefix

### 2026-05-14 — Initial Astro migration
- Migrated from Next.js 14 to Astro 4
- Removed all Next.js code: `app/`, `components/`, `hooks/`, `lib/`, `styles/`
- Removed Next.js config files: `next.config.mjs`, `postcss.config.mjs`, `components.json`, `tailwind.config.ts`
- Added Astro config: `astro.config.mjs`, `tailwind.config.mjs`, updated `tsconfig.json`
- Scaffolded 20 placeholder pages matching the original route structure
- All media in `public/` preserved untouched
- Updated `.gitignore` for Astro
