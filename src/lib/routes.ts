/*
  Every address on the site. App.tsx renders from it, the nav and footer read
  it, and the build writes an HTML file for each entry (see scripts/prerender.mjs)
  so direct links and reloads work on any static host.

  To add a page: add a route here, add its <Route> in App.tsx, and add the
  page component under src/pages/. To add a service: add it to `services`.
*/

export interface RouteDef {
  path: string;
  label: string;
  /** Top-level nav grouping; null = excluded from header nav */
  group: 'primary' | 'secondary' | null;
  /** Browser tab title and search result title. */
  title: string;
  /** Meta description for search engines and link previews. */
  description: string;
}

const SITE = 'INFERSTELLEN';

export const HOME_ROUTE: RouteDef = {
  path: '/',
  label: 'Home',
  group: 'primary',
  title: `${SITE} — Rendering Odd Things into Beautiful Chaos`,
  description: 'INFERSTELLEN — rendering odd things into beautiful chaos. Interactive 3D, VR, digital twins, immersive production.',
};

export const routes: RouteDef[] = [
  HOME_ROUTE,
  { path: '/about',            label: 'About',          group: 'primary',
    title: `About — ${SITE}`, description: 'A studio for the strange and beautiful: interactive 3D, VR, digital twins and immersive productions.' },
  { path: '/services',         label: 'Services',       group: 'primary',
    title: `Services — ${SITE}`, description: 'Interactive 3D, VR, animation, automotive visualization, virtual production and games media.' },
  { path: '/projects',         label: 'Projects',       group: 'primary',
    title: `Projects — ${SITE}`, description: 'Selected work: interactive installations, digital twins and virtual stage productions.' },
  { path: '/case-studies',     label: 'Case Studies',   group: 'primary',
    title: `Case Studies — ${SITE}`, description: 'In-depth looks at how INFERSTELLEN productions were built and what they achieved.' },
  { path: '/contact',          label: 'Contact',        group: 'primary',
    title: `Contact — ${SITE}`, description: 'Start a project with INFERSTELLEN.' },

  { path: '/blog',             label: 'Blog',           group: 'secondary',
    title: `Blog — ${SITE}`, description: 'Notes from the studio on real-time rendering, VR and immersive production.' },
  { path: '/careers',          label: 'Careers',        group: 'secondary',
    title: `Careers — ${SITE}`, description: 'Work with INFERSTELLEN.' },
  { path: '/testimonials',     label: 'Testimonials',   group: 'secondary',
    title: `Testimonials — ${SITE}`, description: 'What clients say about working with INFERSTELLEN.' },
  { path: '/faq',              label: 'FAQ',            group: 'secondary',
    title: `FAQ — ${SITE}`, description: 'Answers to common questions about INFERSTELLEN projects and process.' },
  { path: '/support',          label: 'Support',        group: 'secondary',
    title: `Support — ${SITE}`, description: 'Get help with an INFERSTELLEN project or product.' },

  { path: '/privacy-policy',   label: 'Privacy Policy', group: null,
    title: `Privacy Policy — ${SITE}`, description: 'How INFERSTELLEN handles personal data.' },
  { path: '/terms-of-service', label: 'Terms of Service', group: null,
    title: `Terms of Service — ${SITE}`, description: 'Terms of use for the INFERSTELLEN website.' },
  { path: '/thank-you',        label: 'Thank You',      group: null,
    title: `Thank You — ${SITE}`, description: 'Thanks for getting in touch with INFERSTELLEN.' },
];

export const services = [
  { slug: '3d-visualization',       label: '3D Visualization' },
  { slug: 'animation-movies',       label: 'Animation & Movies' },
  { slug: 'automotive-mechanical',  label: 'Automotive & Mechanical' },
  { slug: 'games-media',            label: 'Games & Media' },
  { slug: 'virtual-production',     label: 'Virtual Production' },
  { slug: 'vr-experiences',         label: 'VR Experiences' },
];

/** Service detail pages, generated from `services`. */
export const serviceRoutes: RouteDef[] = services.map(({ slug, label }) => ({
  path: `/services/${slug}`,
  label,
  group: null,
  title: `${label} — ${SITE}`,
  description: `${label} from INFERSTELLEN.`,
}));

export const NOT_FOUND_TITLE = `Page not found — ${SITE}`;

/** Every address the build should write an HTML file for. */
export const PRERENDER_ROUTES: RouteDef[] = [...routes, ...serviceRoutes];

/** Title for a pathname, including dynamic service pages. */
export const titleFor = (pathname: string): string => {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  const match = [...routes, ...serviceRoutes].find((route) => route.path === path);
  return match?.title ?? NOT_FOUND_TITLE;
};
