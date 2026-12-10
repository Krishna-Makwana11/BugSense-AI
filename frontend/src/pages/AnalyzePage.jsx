import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eraser,
  FileCode2,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { analyzeBug, formatApiError, IS_MOCK_MODE } from '../api/client';
import EditorErrorBoundary from '../components/EditorErrorBoundary';
import ErrorInput from '../components/ErrorInput';
import FallbackCodeEditor from '../components/FallbackCodeEditor';
import LanguageSelect from '../components/LanguageSelect';
import ResultCard from '../components/ResultCard';
import SkeletonCard from '../components/SkeletonCard';
import {
  BUG_EXAMPLES,
  LANGUAGES,
  MOCK_SPECIAL_EXAMPLES,
} from '../utils/examples';

const LazyCodeEditor = lazy(() => import('../components/CodeEditor'));

/**
 * Main bug analysis workspace with controlled Monaco editor (lazy-loaded with
 * a seamless textarea fallback via Suspense + ErrorBoundary).
 */
const AnalyzePage = memo(function AnalyzePage({ isDark }) {
  const [language, setLanguage] = useState('Python');
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const codeRef = useRef('');
  const errorRef = useRef('');

  const [result, setResult] = useState(null);
  const [resultLanguage, setResultLanguage] = useState('Python');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCodeChange = useCallback((nextCode) => {
    const safe = nextCode ?? '';
    codeRef.current = safe;
    setCode(safe);
  }, []);

  const handleErrorChange = useCallback((nextErr) => {
    const safe = nextErr ?? '';
    errorRef.current = safe;
    setErrorMessage(safe);
  }, []);

  const canAnalyze = code.trim().length > 0 && !loading;
  const canClear =
    !loading &&
    (code.length > 0 ||
      errorMessage.length > 0 ||
      Boolean(result) ||
      Boolean(error));

  const handleAnalyze = useCallback(async () => {
    const currentCode = codeRef.current || '';
    const currentError = errorRef.current || '';
    if (!currentCode.trim() || loading) return;

    setLoading(true);
    setError('');

    try {
      const response = await analyzeBug({
        language,
        code: currentCode,
        error_message: currentError,
      });
      setResult(response);
      setResultLanguage(language);
      toast.success(
        IS_MOCK_MODE
          ? 'Mock analysis report generated'
          : 'Bug analysis completed'
      );
    } catch (err) {
      const friendlyMessage = formatApiError(err);
      setError(friendlyMessage);
      toast.error(friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [language, loading]);

  const analyzeRef = useRef(handleAnalyze);
  useEffect(() => {
    analyzeRef.current = handleAnalyze;
  }, [handleAnalyze]);

  useEffect(() => {
    const handleGlobalKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        analyzeRef.current();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleLoadExample = useCallback((key) => {
    const example = BUG_EXAMPLES[key] || MOCK_SPECIAL_EXAMPLES[key];
    if (!example) return;
    codeRef.current = example.code;
    errorRef.current = example.error_message;
    setLanguage(example.language);
    setCode(example.code);
    setErrorMessage(example.error_message);
    setError('');
    setResult(null);
    toast.success(`Loaded ${example.label || example.language} example`);
  }, []);

  const handleClear = useCallback(() => {
    codeRef.current = '';
    errorRef.current = '';
    setCode('');
    setErrorMessage('');
    setResult(null);
    setError('');
  }, []);

  const fallbackEditor = (
    <FallbackCodeEditor
      value={code}
      onChange={handleCodeChange}
      language={language}
      readOnly={false}
      height="350px"
      onAnalyzeShortcut={handleAnalyze}
      ariaLabel="Buggy source code editor"
    />
  );

  return (
    <main className="mx-auto max-w-7xl bg-transparent px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Page Hero / Subheader */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="gpu-glass-card rounded-2xl px-5 py-3 sm:px-8 sm:py-4 dark:border-transparent dark:bg-transparent dark:bg-none dark:shadow-none">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Analyze Software Bug
          </h1>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
            Paste your source code and error trace to diagnose root causes,
            fixes, and prevention steps.
          </p>
        </div>

        {/* Load Example Buttons */}
        <div className="flex flex-wrap items-center gap-4">
          <span className="rounded-lg bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-transparent dark:px-0 dark:py-0 dark:font-medium dark:text-slate-300">
            Load example:
          </span>
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              disabled={loading}
              onClick={() => handleLoadExample(lang)}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300/70 bg-white/80 px-4 py-2 text-xs font-medium text-slate-800 shadow-xs transition-[border-color,background-color,color] hover:border-indigo-400/70 hover:bg-white hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:border-sky-400/50 dark:hover:bg-slate-900 dark:hover:text-sky-300"
            >
              <FileCode2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              {lang}
            </button>
          ))}
          {IS_MOCK_MODE && (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleLoadExample('no_bug')}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-300/80 bg-white/80 px-4 py-2 text-xs font-medium text-emerald-800 shadow-xs transition-[border-color,background-color,color] hover:border-emerald-400 hover:bg-emerald-50/90 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500/30 dark:bg-slate-900/75 dark:text-emerald-300 dark:hover:border-emerald-400/50 dark:hover:bg-emerald-950/50"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                No Bug
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleLoadExample('mismatch')}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-amber-300/80 bg-white/80 px-4 py-2 text-xs font-medium text-amber-800 shadow-xs transition-[border-color,background-color,color] hover:border-amber-400 hover:bg-amber-50/90 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-500/30 dark:bg-slate-900/75 dark:text-amber-300 dark:hover:border-amber-400/50 dark:hover:bg-amber-950/50"
              >
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Mismatch
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Inputs (no contain/content-visibility so Monaco measures reliably) */}
        <section
          aria-label="Code and error input"
          className="min-w-0 space-y-4 lg:col-span-6"
        >
          <div className="editor-glass-card rounded-2xl p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <LanguageSelect
                value={language}
                onChange={setLanguage}
                disabled={loading}
              />

              <button
                type="button"
                onClick={handleClear}
                disabled={!canClear}
                aria-label="Clear code, error message, and results"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300/70 bg-white/75 px-4 py-2 text-xs font-medium text-slate-800 transition-[background-color,color] hover:bg-white hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-400/40 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Eraser className="h-4 w-4" />
                Clear
              </button>
            </div>

            {/* Source Code Monaco Editor */}
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Source Code
                </span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-500">
                  {language} syntax
                </span>
              </div>
              <EditorErrorBoundary fallback={fallbackEditor}>
                <Suspense fallback={fallbackEditor}>
                  <LazyCodeEditor
                    value={code}
                    onChange={handleCodeChange}
                    language={language}
                    isDark={isDark}
                    readOnly={false}
                    height="350px"
                    onAnalyzeShortcut={handleAnalyze}
                    ariaLabel="Buggy source code editor"
                  />
                </Suspense>
              </EditorErrorBoundary>
            </div>

            {/* Error Message Textarea */}
            <ErrorInput
              value={errorMessage}
              onChange={handleErrorChange}
              disabled={loading}
              onAnalyzeShortcut={handleAnalyze}
            />

            {/* Primary Action Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/10 pt-5 dark:border-white/10">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Press{' '}
                <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Ctrl
                </kbd>{' '}
                +{' '}
                <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Enter
                </kbd>{' '}
                to analyze
              </p>

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={!canAnalyze}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-[background-color,opacity] hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-indigo-400/60 disabled:shadow-none sm:w-auto dark:focus:ring-offset-slate-900 dark:disabled:bg-indigo-900/50 dark:disabled:text-slate-400"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>Analyze Bug</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Report / Loading / Error / Empty State */}
        <section
          aria-label="Analysis report"
          className="min-w-0 lg:col-span-6"
        >
          {loading && <SkeletonCard />}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-300/80 bg-rose-50/90 p-5 shadow-[0_4px_14px_-4px_rgba(15,40,60,0.14)] [contain:layout_paint_style] sm:p-6 dark:border-rose-500/30 dark:bg-rose-950/80"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-400">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                    Analysis Failed
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-rose-800 dark:text-rose-300">
                    {error}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleAnalyze}
                      disabled={!canAnalyze}
                      className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!loading && !error && result && (
            <ResultCard
              result={result}
              language={resultLanguage}
              isDark={isDark}
            />
          )}

          {!loading && !error && !result && (
            <div className="gpu-glass-card flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border-dashed border-slate-400/50 p-6 text-center sm:p-8 dark:border-white/15">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-sky-500/15 dark:text-sky-300">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                Ready to Diagnose
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Paste buggy Python, JavaScript, or Java code on the left—or pick
                one of the sample snippets above—and click{' '}
                <span className="font-semibold text-slate-900 dark:text-white">
                  Analyze Bug
                </span>{' '}
                to generate a structured bug report.
              </p>
              <div className="mt-6 grid w-full max-w-md grid-cols-1 gap-4 text-left text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-slate-900/10 bg-white/60 p-4 sm:p-6 dark:border-white/10 dark:bg-slate-950/45">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Root Cause & Fix
                  </p>
                  <p className="mt-2 text-slate-700 dark:text-slate-300">
                    Pinpoints the bug category and generates corrected code.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-900/10 bg-white/60 p-4 sm:p-6 dark:border-white/10 dark:bg-slate-950/45">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Prevention Tips
                  </p>
                  <p className="mt-2 text-slate-700 dark:text-slate-300">
                    Actionable practices and similar historical bug fixes.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
});

export default AnalyzePage;
