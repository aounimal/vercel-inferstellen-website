/*
  Header
  ------
  Minimal header for now — just the logo as a home button. Nav links
  intentionally omitted; placement to be decided later.

  Scroll-aware: transparent at the top, glass-blur once the user has
  scrolled past the hero band.
*/
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={clsx(
        'fixed top-0 inset-x-0 z-50 transition-colors duration-500',
        scrolled
          ? 'backdrop-blur-md bg-black/40 border-b border-white/5'
          : 'bg-transparent border-b border-transparent',
      )}
    >
      <div className="flex items-center justify-between px-6 md:px-10 h-16">
        <Link
          to="/"
          aria-label="INFERSTELLEN home"
          className="flex items-center gap-3 group"
        >
          <img
            src="/inferstellen-logo.png"
            alt=""
            className="h-8 w-auto opacity-90 group-hover:opacity-100 transition-opacity"
            draggable={false}
          />
        </Link>
        {/* Nav intentionally removed — to be reintroduced when designed. */}
      </div>
    </header>
  );
}
