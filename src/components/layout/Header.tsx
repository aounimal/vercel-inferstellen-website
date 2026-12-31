/*
  Header
  ------
  Not a header bar — just the INFERSTELLEN logo floating at the top-left
  of the viewport as a home button. Offset from the top and left edges
  matches the footer's horizontal section padding so both logos align
  vertically along the page's left rail.

  Fixed positioning means the logo stays visible as the user scrolls.
*/
import { Link } from 'react-router-dom';
import { BRAND } from '@/lib/assets';

// Same value as `.section-pad`'s `padding-inline` in global.css, so the
// top-left logo aligns with the footer logo on the left rail.
const EDGE_OFFSET = 'clamp(1.25rem, 5vw, 5rem)';

export default function Header() {
  return (
    <header
      className="fixed top-0 left-0 z-50"
      style={{ paddingTop: EDGE_OFFSET, paddingLeft: EDGE_OFFSET }}
    >
      <Link
        to="/"
        aria-label="INFERSTELLEN home"
        className="inline-flex items-center group"
      >
        <img
          src={BRAND.logo}
          alt=""
          className="h-8 w-auto opacity-90 group-hover:opacity-100 transition-opacity"
          draggable={false}
        />
      </Link>
    </header>
  );
}
