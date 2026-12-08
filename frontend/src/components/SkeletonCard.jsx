import { memo } from 'react';
import { useInView } from '../hooks/useInView';

/**
 * Animated skeleton cards displayed while a bug analysis request is in flight.
 * Automatically pauses CSS pulse animations when scrolled off-screen.
 */
const SkeletonCard = memo(function SkeletonCard() {
  const [ref, isInView] = useInView();

  return (
    <div
      ref={ref}
      role="status"
      aria-label="Analyzing bug report"
      className={`space-y-4 sm:space-y-6 animate-pulse ${isInView ? '' : 'pause-animation'}`}
    >
      {/* Header & Bug Type */}
      <div className="gpu-glass-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-7 w-32 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-6 w-28 rounded-full bg-slate-100 dark:bg-slate-800/70" />
          </div>
          <div className="h-4 w-36 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
      </div>

      {/* Root Cause */}
      <div className="gpu-glass-card rounded-2xl p-4 sm:p-6">
        <div className="mb-4 h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-4 w-4/5 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
      </div>

      {/* Explanation */}
      <div className="gpu-glass-card rounded-2xl p-4 sm:p-6">
        <div className="mb-4 h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2">
          <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-3.5 w-11/12 rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-3.5 w-3/4 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
      </div>

      {/* Corrected Code */}
      <div className="gpu-glass-card rounded-2xl p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-7 w-16 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
        </div>
        <div className="h-56 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
      </div>

      {/* Prevention Tips */}
      <div className="gpu-glass-card rounded-2xl p-4 sm:p-6">
        <div className="mb-4 h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2.5">
          <div className="h-3.5 w-5/6 rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-3.5 w-4/6 rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-3.5 w-3/4 rounded bg-slate-100 dark:bg-slate-800/70" />
        </div>
      </div>

      <span className="sr-only">Analyzing your code and error message...</span>
    </div>
  );
});

export default SkeletonCard;
