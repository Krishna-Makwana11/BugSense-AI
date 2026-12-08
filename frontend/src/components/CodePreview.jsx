import { memo, useMemo } from 'react';

const KEYWORDS_BY_LANG = {
  Python: new Set([
    'def', 'return', 'if', 'elif', 'else', 'for', 'in', 'while', 'break',
    'continue', 'pass', 'import', 'from', 'as', 'class', 'try', 'except',
    'finally', 'raise', 'with', 'lambda', 'yield', 'True', 'False', 'None',
    'and', 'or', 'not', 'is', 'async', 'await', 'len', 'range', 'print',
  ]),
  JavaScript: new Set([
    'function', 'return', 'const', 'let', 'var', 'if', 'else', 'for', 'while',
    'switch', 'case', 'break', 'continue', 'try', 'catch', 'finally', 'throw',
    'new', 'class', 'extends', 'import', 'export', 'default', 'async', 'await',
    'true', 'false', 'null', 'undefined', 'typeof', 'instanceof', 'console',
  ]),
  Java: new Set([
    'public', 'private', 'protected', 'static', 'final', 'void', 'class',
    'interface', 'extends', 'implements', 'return', 'if', 'else', 'for',
    'while', 'switch', 'case', 'break', 'continue', 'try', 'catch', 'finally',
    'throw', 'throws', 'new', 'import', 'package', 'true', 'false', 'null',
    'int', 'double', 'float', 'long', 'boolean', 'String', 'System',
  ]),
};

const TOKEN_RE =
  /(\/\/.*$|#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/gm;

function highlightLine(line, keywords) {
  if (!line) return ' ';
  const parts = [];
  let lastIndex = 0;

  TOKEN_RE.lastIndex = 0;
  let match;
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('//') || token.startsWith('#')) {
      parts.push(
        <span key={match.index} className="italic text-slate-500 dark:text-slate-400">
          {token}
        </span>
      );
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith('`')
    ) {
      parts.push(
        <span key={match.index} className="text-emerald-700 dark:text-emerald-300">
          {token}
        </span>
      );
    } else if (/^\d/.test(token)) {
      parts.push(
        <span key={match.index} className="text-amber-700 dark:text-amber-300">
          {token}
        </span>
      );
    } else if (keywords.has(token)) {
      parts.push(
        <span
          key={match.index}
          className="font-semibold text-indigo-700 dark:text-sky-300"
        >
          {token}
        </span>
      );
    } else {
      parts.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts;
}

/**
 * Lightweight syntax-highlighted <pre><code> viewer with line numbers.
 * Replaces a second full Monaco editor instance on read-only previews.
 */
const CodePreview = memo(function CodePreview({
  code = '',
  language = 'Python',
  maxHeight = '280px',
  ariaLabel = 'Code preview',
}) {
  const lines = useMemo(() => String(code || '').split(/\r?\n/), [code]);
  const keywords = KEYWORDS_BY_LANG[language] || KEYWORDS_BY_LANG.Python;

  return (
    <div
      aria-label={ariaLabel}
      style={{ maxHeight }}
      className="overflow-auto rounded-xl border border-slate-300/70 bg-[#f8fafc] shadow-[inset_0_1px_3px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-[#09111e] dark:shadow-none"
    >
      <pre className="font-mono m-0 min-w-full py-4 text-[13px] leading-[21px] text-slate-900 dark:text-slate-100">
        <code>
          {lines.map((line, index) => (
            <div key={index} className="flex px-4">
              <span
                aria-hidden="true"
                className="mr-4 inline-block w-7 shrink-0 select-none text-right text-xs leading-[21px] text-slate-400 dark:text-slate-500"
              >
                {index + 1}
              </span>
              <span className="whitespace-pre-wrap break-words">
                {highlightLine(line, keywords)}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
});

export default CodePreview;
