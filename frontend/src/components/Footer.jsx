import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Bug } from 'lucide-react';
import { preloadAnalyzeRoute, preloadHistoryRoute } from '../utils/preload';

/**
 * Clean glassmorphic footer shared across the application.
 */
const Footer = memo(function Footer() {
  return (
    <footer className="gpu-glass-card mt-auto rounded-none border-x-0 border-b-0 border-t border-slate-900/10 dark:border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-slate-900 dark:text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
              <Bug className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight">
              BugSense{' '}
              <span className="text-indigo-600 dark:text-sky-400">AI</span>
            </span>
          </Link>
          <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            AI-powered software bug analysis platform combining Generative AI,
            Retrieval-Augmented Generation, and Fine-Tuned Language Models.
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-sm font-medium"
          >
            <Link
              to="/"
              className="inline-flex min-h-10 items-center px-1 text-slate-700 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-sky-400"
            >
              Home
            </Link>
            <Link
              to="/analyze"
              onMouseEnter={preloadAnalyzeRoute}
              onFocus={preloadAnalyzeRoute}
              className="inline-flex min-h-10 items-center px-1 text-slate-700 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-sky-400"
            >
              Analyze
            </Link>
            <Link
              to="/history"
              onMouseEnter={preloadHistoryRoute}
              onFocus={preloadHistoryRoute}
              className="inline-flex min-h-10 items-center px-1 text-slate-700 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-sky-400"
            >
              History
            </Link>
          </nav>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            &copy; {new Date().getFullYear()} BugSense AI. Intelligent Software
            Debugging.
          </p>
        </div>
      </div>
    </footer>
  );
});

export default Footer;
