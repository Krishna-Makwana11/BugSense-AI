import { memo } from 'react';

/**
 * Plain accessible monospace textarea matching the Monaco editor dimensions and colors.
 * Used as the Suspense fallback while Monaco loads and as the ErrorBoundary fallback.
 */
const FallbackCodeEditor = memo(function FallbackCodeEditor({
  value = '',
  onChange,
  language = 'Python',
  readOnly = false,
  height = '350px',
  onAnalyzeShortcut,
  ariaLabel = 'Source code editor',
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
    <div
      style={{ height, minHeight: height }}
      className="w-full overflow-hidden rounded-xl border border-slate-300/70 bg-[#f8fafc] shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-white/10 dark:bg-[#09111e] dark:shadow-none"
    >
      <textarea
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange && !readOnly && onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        readOnly={readOnly}
        spellCheck={false}
        placeholder={`Paste or write your ${language} code here...`}
        className="font-mono h-full w-full resize-none bg-transparent px-4 py-3 text-[14px] leading-[22px] text-slate-900 placeholder-slate-500 focus:outline-none dark:text-slate-100 dark:placeholder-slate-500"
      />
    </div>
  );
});

export default FallbackCodeEditor;
