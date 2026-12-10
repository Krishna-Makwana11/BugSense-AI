import { memo, useCallback, useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/editor/editor.worker?worker';
import tsWorker from 'monaco-editor/language/typescript/ts.worker?worker';
import Editor, { loader } from '@monaco-editor/react';
import { MONACO_LANGUAGE_MAP } from '../utils/examples';
import FallbackCodeEditor from './FallbackCodeEditor';

if (typeof self !== 'undefined' && !self.MonacoEnvironment) {
  self.MonacoEnvironment = {
    getWorker(_, label) {
      if (label === 'typescript' || label === 'javascript') {
        return new tsWorker();
      }
      return new editorWorker();
    },
  };
}

loader.config({ monaco });

const EDITOR_FONT_FAMILY =
  "'JetBrains Mono', 'Cascadia Code', Consolas, 'Courier New', monospace";

/**
 * Controlled Monaco Editor component configured with locally bundled monaco-editor
 * and Vite workers (no CDN dependency), font remeasurement after web-font load,
 * explicit font metrics, visible selection themes, and reliable layout sync.
 */
const CodeEditor = memo(function CodeEditor({
  value = '',
  onChange,
  language = 'Python',
  isDark = false,
  readOnly = false,
  height = '350px',
  onAnalyzeShortcut,
  ariaLabel = 'Source code editor',
}) {
  const containerRef = useRef(null);
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const shortcutRef = useRef(onAnalyzeShortcut);

  useEffect(() => {
    shortcutRef.current = onAnalyzeShortcut;
  }, [onAnalyzeShortcut]);

  const syncEditorMetrics = useCallback(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.remeasureFonts();
    }
    if (editorRef.current) {
      editorRef.current.layout();
    }
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    let rafId = null;
    let observer = null;
    let cancelled = false;

    const handleFontsLoaded = () => {
      if (cancelled) return;
      syncEditorMetrics();
      rafId = requestAnimationFrame(() => {
        if (!cancelled) {
          syncEditorMetrics();
        }
      });
    };

    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(handleFontsLoaded);
      document.fonts.addEventListener?.('loadingdone', handleFontsLoaded);
    }

    if (node && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
        }
        rafId = requestAnimationFrame(() => {
          if (editorRef.current) {
            editorRef.current.layout();
          }
        });
      });
      observer.observe(node);
    }

    return () => {
      cancelled = true;
      if (typeof document !== 'undefined' && document.fonts) {
        document.fonts.removeEventListener?.('loadingdone', handleFontsLoaded);
      }
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      if (observer) {
        observer.disconnect();
      }
      editorRef.current = null;
      monacoRef.current = null;
    };
  }, [syncEditorMetrics]);

  const monacoLanguage = MONACO_LANGUAGE_MAP[language] || 'python';
  const monacoTheme = isDark ? 'bugsense-dark' : 'bugsense-light';

  useEffect(() => {
    if (editorRef.current) {
      requestAnimationFrame(() => {
        if (editorRef.current) {
          editorRef.current.layout();
        }
      });
    }
  }, [monacoLanguage, monacoTheme]);

  const handleBeforeMount = (monacoInstance) => {
    monacoInstance.editor.defineTheme('bugsense-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#09111e',
        'editorGutter.background': '#09111e',
        'editor.lineHighlightBackground': '#ffffff0a',
        'editor.selectionBackground': '#3b5bdb66',
        'editor.inactiveSelectionBackground': '#3b5bdb33',
        'editor.selectionHighlightBackground': '#3b5bdb29',
      },
    });

    monacoInstance.editor.defineTheme('bugsense-light', {
      base: 'vs',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#f8fafc',
        'editorGutter.background': '#f1f5f9',
        'editorLineNumber.foreground': '#94a3b8',
        'editorLineNumber.activeForeground': '#475569',
        'editorCursor.foreground': '#4f46e5',
        'editor.lineHighlightBackground': '#0f172a08',
        'editor.selectionBackground': '#4f46e555',
        'editor.inactiveSelectionBackground': '#4f46e522',
        'editor.selectionHighlightBackground': '#4f46e51c',
      },
    });
  };

  const handleEditorMount = (editor, monacoInstance) => {
    editorRef.current = editor;
    monacoRef.current = monacoInstance;

    // Remeasure loaded web fonts & measure container immediately and on next frame
    syncEditorMetrics();
    requestAnimationFrame(syncEditorMetrics);

    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        if (editorRef.current === editor) {
          syncEditorMetrics();
        }
      });
    }

    if (!readOnly) {
      editor.addCommand(
        monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.Enter,
        () => {
          if (shortcutRef.current) {
            shortcutRef.current();
          }
        }
      );
    }
  };

  return (
    <div
      ref={containerRef}
      aria-label={ariaLabel}
      style={{ height, minHeight: height }}
      className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-300/70 bg-[#f8fafc] shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-white/10 dark:bg-[#09111e] dark:shadow-none"
    >
      <Editor
        height={height}
        width="100%"
        language={monacoLanguage}
        theme={monacoTheme}
        value={value}
        beforeMount={handleBeforeMount}
        onChange={(nextValue) => {
          if (!readOnly && onChange) {
            onChange(nextValue ?? '');
          }
        }}
        onMount={handleEditorMount}
        loading={
          <FallbackCodeEditor
            value={value}
            onChange={onChange}
            language={language}
            readOnly={readOnly}
            height={height}
            onAnalyzeShortcut={onAnalyzeShortcut}
            ariaLabel={ariaLabel}
          />
        }
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          lineHeight: 22,
          letterSpacing: 0,
          fontLigatures: false,
          fontFamily: EDITOR_FONT_FAMILY,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 12, bottom: 12 },
          lineNumbersMinChars: 3,
          lineDecorationsWidth: 12,
          wordWrap: 'off',
          tabSize: 4,
          renderLineHighlight: 'line',
          occurrencesHighlight: 'off',
          matchBrackets: 'never',
          smoothScrolling: false,
          cursorSmoothCaretAnimation: 'off',
          roundedSelection: false,
          cursorBlinking: 'solid',
          renderWhitespace: 'none',
          folding: false,
          domReadOnly: readOnly,
        }}
      />
    </div>
  );
});

export default CodeEditor;
