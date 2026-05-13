# INFERSTELLEN — Site Documentation

> Last updated: 2026-05-14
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

## Folder Structure

```
/
├── src/
│   ├── layouts/
│   │   └── Layout.astro          ← single shared layout (wraps all pages with header + footer)
│   ├── components/
│   │   ├── Header.astro          ← global site header (used only via Layout.astro)
│   │   └── Footer.astro          ← global site footer (used only via Layout.astro)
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
│       │   └── [slug].astro                   → /projects/:slug (dynamic)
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
├── public/                        ← all media, served as-is (no optimization pipeline)
│   ├── *.png / *.svg / *.jpg      ← main/home page media
│   ├── project-gallery/           ← media for /projects pages
│   ├── project-videos/            ← video media for /projects pages
│   ├── services-gallery/          ← media for /services pages
│   └── services-videos/           ← video media for /services pages
├── astro.config.mjs
├── tailwind.config.mjs
├── tsconfig.json
├── package.json
└── SITE.md                        ← this file
```

---

## Media Convention

All media lives in `public/`. Astro serves everything in `public/` directly — no CDN rewriting, no optimization transforms. Reference files in code as absolute paths from root, e.g. `/inferstellen-logo.png` or `/services-gallery/3d-visualization.png`.

**Media layout:**
- `public/*.png|jpg|svg` — home page and shared/global media
- `public/project-gallery/` — images for the projects pages
- `public/project-videos/` — videos for the projects pages
- `public/services-gallery/` — images for each service page
- `public/services-videos/` — videos for each service page

For new sub-pages, add a matching subfolder in `public/<page-name>/`.

---

## Layout & Components

### Layout.astro
Every page uses this single layout. It renders `<Header />`, then a `<main>` slot, then `<Footer />`. To use it:

```astro
---
import Layout from '@/layouts/Layout.astro';
---
<Layout title="Page Title | INFERSTELLEN" description="Optional meta description.">
  <!-- page content here -->
</Layout>
```

### Header.astro
Sticky top nav with logo and navigation links. Edit nav links directly in `src/components/Header.astro`.

### Footer.astro
Full-width footer with logo, social icons, and legal links. Edit social URLs and footer links in `src/components/Footer.astro`.

---

## Dev Commands

```bash
npm run dev       # start local dev server (localhost:4321)
npm run build     # production build → dist/
npm run preview   # preview the dist/ build locally
```

---

## Changelog

### 2026-05-14
- Migrated from Next.js 14 to Astro 4
- Removed all Next.js code: `app/`, `components/`, `hooks/`, `lib/`, `styles/`
- Removed Next.js config files: `next.config.mjs`, `postcss.config.mjs`, `components.json`, `tailwind.config.ts`
- Added Astro config: `astro.config.mjs`, `tailwind.config.mjs`, updated `tsconfig.json`
- Created single `Layout.astro` — one header, one footer, used by all pages
- Scaffolded 20 placeholder pages matching the original route structure
- All media in `public/` preserved untouched
- Updated `.gitignore` for Astro (removed Next.js entries, added `.astro/` and `dist/`)
