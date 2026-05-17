/*
  Centralized route table. Edit this to add/rename pages — components are
  lazy-loaded via React.lazy in App.tsx, so the bundle stays small.
*/

export interface RouteDef {
  path: string;
  label: string;
  /** Top-level nav grouping; null = excluded from header nav */
  group: 'primary' | 'secondary' | null;
}

export const routes: RouteDef[] = [
  { path: '/',                  label: 'Home',           group: 'primary' },
  { path: '/about',             label: 'About',          group: 'primary' },
  { path: '/services',          label: 'Services',       group: 'primary' },
  { path: '/projects',          label: 'Projects',       group: 'primary' },
  { path: '/case-studies',      label: 'Case Studies',   group: 'primary' },
  { path: '/contact',           label: 'Contact',        group: 'primary' },

  { path: '/blog',              label: 'Blog',           group: 'secondary' },
  { path: '/careers',           label: 'Careers',        group: 'secondary' },
  { path: '/testimonials',      label: 'Testimonials',   group: 'secondary' },
  { path: '/faq',               label: 'FAQ',            group: 'secondary' },
  { path: '/support',           label: 'Support',        group: 'secondary' },

  { path: '/privacy-policy',    label: 'Privacy Policy', group: null },
  { path: '/terms-of-service',  label: 'Terms of Service', group: null },
  { path: '/thank-you',         label: 'Thank You',      group: null },
];

export const services = [
  { slug: '3d-visualization',       label: '3D Visualization' },
  { slug: 'animation-movies',       label: 'Animation & Movies' },
  { slug: 'automotive-mechanical',  label: 'Automotive & Mechanical' },
  { slug: 'games-media',            label: 'Games & Media' },
  { slug: 'virtual-production',     label: 'Virtual Production' },
  { slug: 'vr-experiences',         label: 'VR Experiences' },
];
