import { memo, useCallback, useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Bug,
  History,
  Home,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { checkHealth, IS_MOCK_MODE } from '../api/client';
import { preloadAnalyzeRoute, preloadHistoryRoute } from '../utils/preload';

/**
 * Fixed top navigation bar across all pages.
 * Uses GPU-composited transform and opacity transitions between:
 * - State A (scrollY <= 20): full-width bar (transparent on "/", frosted white on inner routes).
 * - State B (scrollY > 20): centered floating glass pill.
 */
const Navbar = memo(function Navbar({ isDark, onToggleTheme }) {
  const [backendStatus, setBackendStatus] = useState(
    IS_MOCK_MODE ? 'mock' : 'checking'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 20 : false
  );
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    setMobileMenuOpen(false);
    setIsScrolled(window.scrollY > 20);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 20;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (IS_MOCK_MODE) {
      setBackendStatus('mock');
      return;
    }

    let cancelled = false;
    checkHealth()
      .then((res) => {
        if (!cancelled) {
          setBackendStatus(res?.status === 'ok' ? 'online' : 'offline');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBackendStatus('offline');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  const toggleMobileMenu = useCallback(
    () => setMobileMenuOpen((prev) => !prev),
    []
  );

  const isTransparentHeroTop = !isScrolled && isHome && !mobileMenuOpen;

  const navLinkClass = useCallback(
    ({ isActive }) => {
      if (isTransparentHeroTop) {
        return `inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-[background-color,color,opacity] duration-200 ${
          isActive
            ? 'bg-white/20 text-white ring-1 ring-white/30 dark:bg-sky-400/15 dark:text-white dark:ring-sky-400/35'
            : 'text-white/90 hover:bg-white/15 hover:text-white dark:text-slate-100/90 dark:hover:bg-white/10 dark:hover:text-white'
        }`;
      }

      return `inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-[background-color,color,opacity] duration-200 ${
        isActive
          ? 'bg-indigo-100 text-indigo-600 ring-1 ring-indigo-500/20 dark:bg-sky-400/15 dark:text-white dark:ring-sky-400/35'
          : 'text-slate-700 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-100/90 dark:hover:bg-white/10 dark:hover:text-white'
      }`;
    },
    [isTransparentHeroTop]
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      {/* State A full-width backdrop layer (opacity transition only) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-16 border-b border-slate-900/10 bg-white/75 shadow-[0_4px_14px_-4px_rgba(15,40,60,0.1)] backdrop-blur-md transition-opacity duration-300 ease-out will-change-[opacity] dark:border-white/10 dark:bg-black/30 dark:shadow-none ${
          !isScrolled && (!isHome || mobileMenuOpen)
            ? 'opacity-100'
            : 'opacity-0'
        }`}
      />

      {/* State B floating pill shell + inner row animated with transform & opacity only */}
      <div
        className={`pointer-events-auto relative mx-auto transition-[transform,opacity] duration-300 ease-out will-change-transform ${
          isScrolled
            ? 'w-[94%] max-w-[1152px] translate-y-3 sm:w-full sm:translate-y-3.5'
            : 'w-full max-w-7xl translate-y-0'
        }`}
      >
        {/* State B floating glass pill background (GPU transform + opacity only) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 border border-black/5 bg-white/88 shadow-[0_6px_20px_-4px_rgba(15,23,42,0.14)] backdrop-blur-md transition-opacity duration-300 ease-out will-change-[opacity] dark:border-white/10 dark:bg-slate-900/80 dark:shadow-[0_6px_20px_-4px_rgba(0,0,0,0.4)] ${
            mobileMenuOpen ? 'rounded-3xl md:rounded-full' : 'rounded-full'
          } ${isScrolled ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Navbar content row */}
        <div
          className={`relative z-10 flex items-center justify-between gap-4 ${
            isScrolled ? 'h-14 px-4 sm:px-6' : 'h-16 px-4 sm:px-6 lg:px-8'
          }`}
        >
          {/* Left: Logo + Brand + Subtitle */}
          <Link
            to="/"
            onClick={closeMobileMenu}
            className={`flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-90 ${
              isTransparentHeroTop
                ? 'text-white dark:text-white'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-md shadow-indigo-500/30 transition-transform duration-300 ease-out will-change-transform ${
                isScrolled ? 'scale-90' : 'scale-100'
              }`}
            >
              <Bug className="h-5 w-5" />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-bold leading-none tracking-tight">
                BugSense{' '}
                <span
                  className={
                    isTransparentHeroTop
                      ? 'text-sky-300 dark:text-sky-400'
                      : 'text-indigo-600 dark:text-sky-400'
                  }
                >
                  AI
                </span>
              </span>
              <span
                className={`mt-0.5 hidden text-[11px] font-medium transition-opacity duration-200 sm:block ${
                  isScrolled
                    ? 'pointer-events-none h-0 overflow-hidden opacity-0'
                    : 'opacity-100'
                } ${
                  isTransparentHeroTop
                    ? 'text-slate-100/90 dark:text-slate-300/90'
                    : 'text-slate-600 dark:text-slate-300/90'
                }`}
              >
                Intelligent Software Debugging
              </span>
            </div>
          </Link>

          {/* Right: Desktop Links + API Status + Theme Toggle + Mobile Hamburger */}
          <div className="flex items-center gap-4">
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-4 md:flex"
            >
              <NavLink to="/" end className={navLinkClass}>
                <Home className="h-4 w-4" />
                <span>Home</span>
              </NavLink>
              <NavLink
                to="/analyze"
                onMouseEnter={preloadAnalyzeRoute}
                onFocus={preloadAnalyzeRoute}
                className={navLinkClass}
              >
                <Sparkles className="h-4 w-4" />
                <span>Analyze</span>
              </NavLink>
              <NavLink
                to="/history"
                onMouseEnter={preloadHistoryRoute}
                onFocus={preloadHistoryRoute}
                className={navLinkClass}
              >
                <History className="h-4 w-4" />
                <span>History</span>
              </NavLink>
            </nav>

            {/* API / Mock Mode Indicator */}
            <div
              title={
                backendStatus === 'mock'
                  ? 'Running in frontend mock mode (VITE_USE_MOCK=true)'
                  : backendStatus === 'online'
                    ? 'Connected to FastAPI backend'
                    : backendStatus === 'checking'
                      ? 'Checking backend connection...'
                      : 'Backend unreachable — start FastAPI on port 8000 or enable VITE_USE_MOCK=true'
              }
              className={`hidden items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium md:inline-flex ${
                isTransparentHeroTop
                  ? 'border-white/25 bg-white/15 text-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200'
                  : 'border-slate-300/80 bg-white/85 text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-slate-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === 'mock'
                    ? 'bg-sky-400'
                    : backendStatus === 'online'
                      ? 'bg-emerald-500'
                      : backendStatus === 'checking'
                        ? 'animate-pulse bg-amber-400'
                        : 'bg-rose-500'
                }`}
              />
              <span className="whitespace-nowrap">
                {backendStatus === 'mock'
                  ? 'Mock Mode'
                  : backendStatus === 'online'
                    ? 'API Online'
                    : backendStatus === 'checking'
                      ? 'Connecting'
                      : 'API Offline'}
              </span>
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border shadow-xs transition-[background-color,color,transform] duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                isTransparentHeroTop
                  ? 'border-white/25 bg-white/15 text-white hover:bg-white/25 dark:border-white/15 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/20 dark:hover:text-white'
                  : 'border-slate-300/70 bg-white/80 text-slate-800 hover:bg-white hover:text-slate-950 dark:border-white/15 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/20 dark:hover:text-white'
              }`}
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label={
                mobileMenuOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-[background-color,color,transform] duration-200 md:hidden ${
                isTransparentHeroTop
                  ? 'border-white/25 bg-white/15 text-white hover:bg-white/25 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20'
                  : 'border-slate-300/70 bg-white/80 text-slate-800 hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className={`relative z-10 border-t border-slate-900/10 p-4 md:hidden dark:border-white/10 ${
              !isScrolled ? 'bg-white/92 dark:bg-slate-900/92' : ''
            }`}
          >
            <div className="flex flex-col gap-4">
              <NavLink
                to="/"
                end
                onClick={closeMobileMenu}
                className={navLinkClass}
              >
                <Home className="h-4 w-4" />
                <span>Home</span>
              </NavLink>
              <NavLink
                to="/analyze"
                onClick={closeMobileMenu}
                onMouseEnter={preloadAnalyzeRoute}
                onFocus={preloadAnalyzeRoute}
                className={navLinkClass}
              >
                <Sparkles className="h-4 w-4" />
                <span>Analyze</span>
              </NavLink>
              <NavLink
                to="/history"
                onClick={closeMobileMenu}
                onMouseEnter={preloadHistoryRoute}
                onFocus={preloadHistoryRoute}
                className={navLinkClass}
              >
                <History className="h-4 w-4" />
                <span>History</span>
              </NavLink>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
});

export default Navbar;
