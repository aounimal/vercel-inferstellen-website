# INFERSTELLEN

React, TypeScript, Vite and Tailwind. The site is prerendered: every route is
written to its own HTML file at build time, so direct links, reloads and
crawlers all get real content.

```
npm install          # .npmrc skips install scripts (see below)
npm run dev          # local development on http://localhost:5173
npm run build        # type-check, client build, SSR build, prerender → dist/
npm run preview      # serve dist/ (client-side fallback; see "Testing the build")
npm run typecheck    # type-check only
```

## Deploying

Deploy the contents of `dist/` to the root of the domain (`https://inferstellen.com`).
`vercel.json` already sets the install and build commands for Vercel.

- Every route has a real file (`/about` → `dist/about/index.html`), so no rewrite rules are needed.
- Unknown addresses are served `dist/404.html` by the host, and that page is marked `noindex`.
- `dist/sitemap.xml` and `dist/robots.txt` are generated/served for search engines.

### Why installs skip scripts

`@tsparticles/engine` ships an install script that imports `fs-extra` without
declaring it, so a normal install fails. `.npmrc` sets `ignore-scripts=true`,
and `vercel.json` passes `--ignore-scripts` too. Nothing the site needs relies
on install scripts.

## How it fits together

- `src/main.tsx` mounts the app in the browser. `src/entry-server.tsx` renders the same pages to HTML at build time.
- `src/lib/routes.ts` lists every address with its title and description. The nav, the footer, the page titles, the prerender and the sitemap all read it.
- `src/App.tsx` maps those addresses to lazily loaded pages. `src/entry-server.tsx` keeps a matching list for prerendering. The build fails if a route in `routes.ts` has no page, so the two lists cannot drift silently.
- `src/components/layout/RootLayout.tsx` mounts once and holds everything that outlives a page: particles, smooth scroll, cursor, interaction guard and the loader.
- `LoadingScreen` preloads `CRITICAL_IMAGES` (`src/lib/assetManifest.ts`) and the fonts, then fires `inferstellen:loaded` (`src/lib/events.ts`), which starts the hero.
- Fonts are bundled from `@fontsource-variable/*`. The site makes no third-party requests.

## Common changes

- **Add a page:** add it to `src/lib/routes.ts` (with title and description), add its `<Route>` in `src/App.tsx` and in `src/entry-server.tsx`, and create the component in `src/pages/`.
- **Add a service:** add it to `services` in `src/lib/routes.ts`. Its detail page is generated and prerendered.
- **Change a title or description:** edit the route in `src/lib/routes.ts`.
- **Add or replace images:** put the file under `public/assets/` in the matching folder, then add its path to `src/lib/assets.ts`.
- **Change the domain:** `ORIGIN` in `scripts/prerender.mjs`, and `robots.txt`.

## Testing the build

`npm run preview` falls back to the home page for unknown addresses, which
hides problems a real host would show. To check the files exactly as a host
serves them, use a server without fallback:

```
python -m http.server 4174 --directory dist
```

Then open `http://127.0.0.1:4174/about`.

## Project notes

- `SITE.md` has the architecture notes and changelog. Update it with every change.
- Pages are placeholders for now; the shared frame is `src/components/PageShell.tsx`.
