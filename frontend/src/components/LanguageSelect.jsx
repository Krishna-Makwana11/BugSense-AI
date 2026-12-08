import { memo } from 'react';
import { ChevronDown, Code2 } from 'lucide-react';
import { LANGUAGES } from '../utils/examples';

/**
 * Accessible dropdown selector for programming language.
 */
const LanguageSelect = memo(function LanguageSelect({
  value,
  onChange,
  disabled = false,
  id = 'language-select',
}) {
  return (
    <div className="w-full sm:w-52">
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
      >
        Language
      </label>
      <div className="relative">
        <Code2
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-600 dark:text-indigo-400"
        />
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="min-h-11 w-full appearance-none rounded-xl border border-slate-300/70 bg-white/85 py-2.5 pl-10 pr-10 text-sm font-medium text-slate-900 shadow-xs transition-[border-color] hover:border-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-100 dark:hover:border-white/20 dark:focus:border-sky-400"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 dark:text-slate-400"
        />
      </div>
    </div>
  );
});

export default LanguageSelect;
