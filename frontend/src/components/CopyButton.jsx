import { memo, useCallback, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Reusable memoized copy-to-clipboard button with visual confirmation and toast feedback.
 */
const CopyButton = memo(function CopyButton({
  text,
  label = 'Copy',
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!text) return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      setCopied(true);
      toast.success('Copied corrected code to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy to clipboard');
    }
  }, [text]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!text}
      aria-label={copied ? 'Copied to clipboard' : `Copy ${label}`}
      className={`inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300/70 bg-white/80 px-4 py-2 text-xs font-medium text-slate-800 shadow-xs transition-[background-color,color,opacity] hover:bg-white hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 dark:hover:text-white ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-500" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
});

export default CopyButton;
