/*
  Header
  ------
  Floating top bar with logo and primary nav. Active link is highlighted.
  Glass-blur background appears once user scrolls past the hero.
*/
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { routes } from '@/lib/routes';

const primaryLinks = routes.filter((r) => r.group === 'primary' && r.path !== '/');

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
        'fixed top-0 inset-x-0 z-50 transition-all duration-500',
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

        <nav className="hidden md:flex items-center gap-8">
          {primaryLinks.map(({ path, label }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                clsx(
                  'text-[13px] tracking-wide uppercase transition-colors',
                  isActive ? 'text-white' : 'text-white/55 hover:text-white',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <Link
          to="/contact"
          className="hidden md:inline-flex items-center text-[13px] tracking-wide uppercase border border-white/20 px-4 py-2 rounded-full hover:bg-white hover:text-black transition-colors"
        >
          Let&rsquo;s talk
        </Link>

        {/* Mobile: minimal — full menu drawer to be designed */}
        <button
          aria-label="Open menu"
          className="md:hidden flex flex-col gap-1.5 p-2"
        >
          <span className="block w-5 h-px bg-white/80"></span>
          <span className="block w-5 h-px bg-white/80"></span>
        </button>
      </div>
    </header>
  );
}
