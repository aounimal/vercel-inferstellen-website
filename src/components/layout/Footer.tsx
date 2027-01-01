/*
  Footer
  ------
  Quiet, minimal footer — large logo, two columns of links, fine print.
  No social icons by default (added when assets are finalized).
*/
import { Link } from 'react-router-dom';
import { routes } from '@/lib/routes';
import { BRAND } from '@/lib/assets';

const primary   = routes.filter((r) => r.group === 'primary');
const secondary = routes.filter((r) => r.group === 'secondary');
const legal     = ['/privacy-policy', '/terms-of-service'].map(
  (p) => routes.find((r) => r.path === p)!,
);

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-white/5 mt-32">
      <div className="section-pad grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <Link
            to="/"
            aria-label="INFERSTELLEN home"
            className="inline-flex items-center gap-3 group"
          >
            <img
              src={BRAND.logo}
              alt=""
              className="h-7 w-auto opacity-90 group-hover:opacity-100 transition-opacity"
              draggable={false}
            />
            <span
              className="font-display font-bold tracking-tight text-white/90 group-hover:text-white transition-colors leading-none"
              style={{ fontSize: '20px' }}
            >
              INFERSTELLEN
            </span>
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/50">
            Rendering odd things into beautiful chaos — interactive 3D,
            VR, digital twins, and immersive productions.
          </p>
        </div>

        <FooterColumn title="Explore" links={primary} />
        <FooterColumn title="More"    links={secondary} />
        <FooterColumn title="Legal"   links={legal} />
      </div>

      <div className="px-6 md:px-10 pb-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/30">
        <span>&copy; {year} INFERSTELLEN. All rights reserved.</span>
        <span className="font-mono">v0.3 · Vite · React · TS</span>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { path: string; label: string }[];
}) {
  return (
    <div className="md:col-span-2">
      <h4 className="text-[11px] uppercase tracking-[0.18em] text-white/40 mb-4">
        {title}
      </h4>
      <ul className="space-y-2.5">
        {links.map(({ path, label }) => (
          <li key={path}>
            <Link
              to={path}
              className="text-sm text-white/70 hover:text-white transition-colors"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
