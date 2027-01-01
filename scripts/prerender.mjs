// Writes dist/<route>/index.html for every route, plus dist/404.html and
// dist/sitemap.xml, so direct links and reloads work on any static host.
//
// Run after `vite build` and the SSR build (see the "build" script).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { NOT_FOUND_TITLE, PRERENDER_ROUTES, render } from '../dist-ssr/entry-server.js';

const ORIGIN = 'https://inferstellen.com';
const OG_IMAGE = `${ORIGIN}/assets/brand/inferstellen-banner.png`;
const NOT_FOUND_MARKER = 'Lost in the chaos.';

const template = readFileSync('dist/index.html', 'utf8');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function page({ path, title, description }, extraHead = '', body = render(path)) {
  if (body.includes(NOT_FOUND_MARKER) && path !== '/404') {
    throw new Error(`prerender: ${path} rendered the 404 page. Add it to src/entry-server.tsx.`);
  }
  const url = `${ORIGIN}${path}`;
  const isNotFound = path === '/404';
  const head = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    // The 404 page is not indexed, so it has no canonical address.
    isNotFound ? '' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="INFERSTELLEN" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    extraHead,
  ].join('\n    ');

  return template
    .replace(/<title>.*<\/title>\s*<meta name="description"[^>]*\/>/s, () => head)
    .replace('<div id="root"></div>', () => `<div id="root"></div>\n    <noscript>${body}</noscript>`);
}

// `/about` → dist/about/index.html, `/` → dist/index.html
function write(path, html) {
  const dir = path === '/' ? 'dist' : `dist${path}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, html);
}

for (const route of PRERENDER_ROUTES) {
  write(route.path, page(route));
}

// Unknown addresses: served by hosts as 404.html. Not indexed.
writeFileSync(
  'dist/404.html',
  page(
    { path: '/404', title: NOT_FOUND_TITLE, description: 'This page does not exist.' },
    '<meta name="robots" content="noindex" />',
  ),
);

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...PRERENDER_ROUTES.map((r) => `  <url><loc>${ORIGIN}${r.path}</loc></url>`),
  '</urlset>',
  '',
].join('\n');
writeFileSync('dist/sitemap.xml', sitemap);

rmSync('dist-ssr', { recursive: true, force: true });
console.log(`prerender: wrote ${PRERENDER_ROUTES.length} pages, 404.html and sitemap.xml`);
