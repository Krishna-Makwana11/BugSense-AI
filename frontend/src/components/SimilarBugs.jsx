import { memo } from 'react';
import { GitCompare, Wrench } from 'lucide-react';

/**
 * Displays optional similar bugs and their short recommended fixes.
 */
const SimilarBugs = memo(function SimilarBugs({ bugs }) {
  if (!Array.isArray(bugs) || bugs.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="similar-bugs-heading"
      className="gpu-glass-card rounded-2xl p-4 sm:p-6"
    >
      <div className="mb-4 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
            <GitCompare className="h-4 w-4" />
          </span>
          <h3
            id="similar-bugs-heading"
            className="text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            Similar Bugs
          </h3>
        </div>
        <span className="rounded-full bg-slate-200/80 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {bugs.length}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {bugs.map((item, idx) => (
          <div
            key={`${item.title}-${idx}`}
            className="rounded-xl border border-slate-900/10 bg-white/60 p-4 sm:p-6 transition-transform duration-200 hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-950/45"
          >
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {item.title}
            </p>
            <div className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-400">
              <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-indigo-400" />
              <span>{item.fix}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
});

export default SimilarBugs;
