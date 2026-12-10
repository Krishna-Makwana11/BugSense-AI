import { memo } from 'react';

const BUG_TYPE_STYLES = {
  'logic error':
    'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/60',
  'off-by-one error':
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/60',
  'wrong operator':
    'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800/60',
  'wrong variable':
    'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800/60',
  'missing condition':
    'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800/60',
  'extra condition':
    'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800/60',
  'boundary condition':
    'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950/70 dark:text-yellow-300 dark:border-yellow-800/60',
  'wrong function call':
    'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950/70 dark:text-violet-300 dark:border-violet-800/60',
  'type error':
    'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/60',
  'infinite loop':
    'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800/60',
  'null reference':
    'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200 dark:bg-fuchsia-950/70 dark:text-fuchsia-300 dark:border-fuchsia-800/60',
  'index out of bounds':
    'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-950/70 dark:text-pink-300 dark:border-pink-800/60',
  'missing key':
    'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-950/70 dark:text-cyan-300 dark:border-cyan-800/60',
  'division by zero':
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/60',
  'string handling':
    'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800/60',
  'no bug':
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/60',
  mismatch:
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/60',
  other:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

const BUG_TYPE_LABELS = {
  'no bug': 'No Bug',
  mismatch: 'Mismatch',
};

/**
 * Formats raw bug_type strings into display labels, mapping special statuses.
 */
export function formatBugTypeLabel(bugType) {
  const raw = (bugType || 'other').trim();
  const normalized = raw.toLowerCase();
  return BUG_TYPE_LABELS[normalized] || raw || 'other';
}

const DEFAULT_BADGE_STYLE =
  'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700';

/**
 * Renders a memoized color-coded badge for the detected bug type.
 */
const BugTypeBadge = memo(function BugTypeBadge({ bugType, size = 'md' }) {
  const normalized = (bugType || 'other').trim().toLowerCase();
  const colorClasses = BUG_TYPE_STYLES[normalized] || DEFAULT_BADGE_STYLE;
  const label = formatBugTypeLabel(bugType);

  const sizeClasses =
    size === 'sm' ? 'px-3 py-1 text-xs' : 'px-3 py-1 text-xs sm:text-sm';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border font-medium capitalize tracking-tight ${sizeClasses} ${colorClasses}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
});

export default BugTypeBadge;
