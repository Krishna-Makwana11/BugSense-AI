import { memo, useEffect, useRef } from 'react';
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

/**
 * Controlled Monaco Editor component configured with locally bundled monaco-editor
 * and Vite workers (no CDN dependency), explicit dimensions, and ResizeObserver layout.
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
  const shortcutRef = useRef(onAnalyzeShortcut);

  useEffect(() => {
    shortcutRef.current = onAnalyzeShortcut;
  }, [onAnalyzeShortcut]);

  useEffect(() => {
    const node = containerRef.current;
    let rafId = null;
    let observer = null;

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
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      if (observer) {
        observer.disconnect();
      }
      if (editorRef.current) {
        editorRef.current.dispose();
        editorRef.current = null;
      }
    };
  }, []);

  const monacoLanguage = MONACO_LANGUAGE_MAP[language] || 'python';
  const monacoTheme = isDark ? 'bugsense-dark' : 'bugsense-light';

  const handleBeforeMount = (monacoInstance) => {
    monacoInstance.editor.defineTheme('bugsense-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#09111e',
        'editorGutter.background': '#09111e',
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
        'editor.selectionBackground': '#6366f12e',
      },
    });
  };

  const handleEditorMount = (editor, monacoInstance) => {
    editorRef.current = editor;
    // Measure immediately and on next animation frame so Monaco never stays 5x5
    editor.layout();
    requestAnimationFrame(() => {
      if (editorRef.current) {
        editorRef.current.layout();
      }
    });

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
      className="w-full overflow-hidden rounded-xl border border-slate-300/70 bg-[#f8fafc] shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] transition-[border-color] focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-white/10 dark:bg-[#09111e] dark:shadow-none"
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
          fontSize: 13.5,
          lineHeight: 21,
          fontFamily:
            "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          scrollBeyondLastLine: false,
          automaticLayout: false,
          padding: { top: 16, bottom: 16 },
          lineNumbersMinChars: 3,
          lineDecorationsWidth: 12,
          wordWrap: 'on',
          tabSize: 4,
          renderLineHighlight: 'none',
          occurrencesHighlight: 'off',
          matchBrackets: 'never',
          smoothScrolling: false,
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
