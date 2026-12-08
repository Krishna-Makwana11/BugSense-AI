import { memo, useMemo } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Code,
  Cpu,
  ShieldCheck,
} from 'lucide-react';
import BugTypeBadge from './BugTypeBadge';
import CodePreview from './CodePreview';
import CopyButton from './CopyButton';
import SimilarBugs from './SimilarBugs';

/**
 * Splits a prevention string (or array) into clean bullet points.
 */
function parsePreventionTips(prevention) {
  if (!prevention) return [];
  if (Array.isArray(prevention)) {
    return prevention.map((item) => String(item).trim()).filter(Boolean);
  }

  const rawLines = String(prevention)
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);

  if (rawLines.length > 1) {
    return rawLines;
  }

  if (rawLines.length === 1) {
    const sentences = rawLines[0]
      .split(/(?<=[.!?])\s+(?=[A-Z])/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sentences.length > 1) {
      return sentences;
    }
  }

  return rawLines;
}

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Memoized structured bug analysis report rendered as GPU-lightweight glass cards.
 * Uses lightweight syntax-highlighted CodePreview instead of a second Monaco editor.
 */
const ResultCard = memo(function ResultCard({
  result,
  language = 'Python',
}) {
  const preventionTips = useMemo(
    () => parsePreventionTips(result?.prevention),
    [result?.prevention]
  );

  const formattedTime = useMemo(
    () => formatTimestamp(result?.created_at),
    [result?.created_at]
  );

  if (!result) return null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 1. Summary Header: Bug Type + Optional Model Badge */}
      <div className="gpu-glass-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-500">
              Classification
            </span>
            <BugTypeBadge bugType={result.bug_type} />
            {result.model_used && (
              <span
                title="Model used for this analysis"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300/70 bg-white/75 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
              >
                <Cpu className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                {result.model_used}
              </span>
            )}
          </div>

          {formattedTime && (
            <div className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              <span>{formattedTime}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Root Cause (highlighted card) */}
      <section
        aria-labelledby="root-cause-heading"
        className="rounded-2xl border border-indigo-300/70 border-l-4 border-l-indigo-600 bg-indigo-50/90 p-4 shadow-[0_4px_14px_-4px_rgba(15,40,60,0.12)] [contain:layout_paint_style] sm:p-6 dark:border-sky-400/25 dark:border-l-sky-400 dark:bg-indigo-950/80"
      >
        <div className="mb-4 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h3
            id="root-cause-heading"
            className="text-sm font-semibold text-indigo-950 dark:text-indigo-200"
          >
            Root Cause
          </h3>
        </div>
        <p className="text-sm font-medium leading-relaxed text-slate-900 dark:text-slate-100">
          {result.root_cause}
        </p>
      </section>

      {/* 3. Detailed Explanation */}
      <section
        aria-labelledby="explanation-heading"
        className="gpu-glass-card rounded-2xl p-4 sm:p-6"
      >
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <BookOpen className="h-4 w-4" />
          </span>
          <h3
            id="explanation-heading"
            className="text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            Explanation
          </h3>
        </div>
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {result.explanation}
        </p>
      </section>

      {/* 4. Corrected Code (lightweight syntax-highlighted preview + Copy button) */}
      {result.fixed_code && (
        <section
          aria-labelledby="corrected-code-heading"
          className="gpu-glass-card rounded-2xl p-4 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                <Code className="h-4 w-4" />
              </span>
              <h3
                id="corrected-code-heading"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                Corrected Code
              </h3>
            </div>
            <CopyButton text={result.fixed_code} label="Copy" />
          </div>

          <CodePreview
            code={result.fixed_code}
            language={language}
            maxHeight="280px"
            ariaLabel="Corrected code preview"
          />
        </section>
      )}

      {/* 5. Prevention Tips */}
      {preventionTips.length > 0 && (
        <section
          aria-labelledby="prevention-tips-heading"
          className="gpu-glass-card rounded-2xl p-4 sm:p-6"
        >
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h3
              id="prevention-tips-heading"
              className="text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              Prevention Tips
            </h3>
          </div>
          <ul className="space-y-4">
            {preventionTips.map((tip, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 6. Similar Bugs (optional) */}
      <SimilarBugs bugs={result.similar_bugs} />
    </div>
  );
});

export default ResultCard;
