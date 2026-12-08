import { memo } from 'react';
import { Terminal } from 'lucide-react';

/**
 * Memoized controlled monospace textarea for pasting stack traces or error messages.
 */
const ErrorInput = memo(function ErrorInput({
  value = '',
  onChange,
  disabled = false,
  onAnalyzeShortcut,
  id = 'error-message-input',
}) {
  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      if (onAnalyzeShortcut) {
        onAnalyzeShortcut();
      }
    }
  };

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
        >
          <Terminal className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
          Error Message / Stack Trace
        </label>
        <span className="text-xs text-slate-600 dark:text-slate-500">
          Optional if inspecting logic bugs
        </span>
      </div>
      <textarea
        id={id}
        rows={5}
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="Paste the traceback, compiler error, or runtime exception here..."
        className="font-mono w-full resize-y rounded-xl border border-slate-300/70 bg-white/85 p-4 text-xs leading-relaxed text-slate-900 placeholder-slate-500 shadow-xs transition-[border-color] hover:border-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-100 dark:placeholder-slate-500 dark:hover:border-white/20 dark:focus:border-sky-400"
      />
    </div>
  );
});

export default ErrorInput;
