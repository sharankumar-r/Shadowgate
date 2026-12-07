import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icons.js';

export type CodeLang = 'ts' | 'html' | 'bash' | 'json' | 'text';

const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'const',
  'let',
  'type',
  'interface',
  'async',
  'await',
  'return',
  'if',
  'else',
  'true',
  'false',
  'null',
  'undefined',
  'new',
]);

function findLineCommentIndex(line: string): number {
  let quote: "'" | '"' | null = null;
  for (let i = 0; i < line.length - 1; i++) {
    const ch = line[i]!;
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === '/' && line[i + 1] === '/') {
      return i;
    }
  }
  return -1;
}

function highlightLine(line: string, lang: CodeLang): ReactNode {
  if (lang === 'text') return line;

  if (lang === 'bash') {
    if (line.trimStart().startsWith('#')) {
      return <span className="tok-cmt">{line}</span>;
    }
    const parts = line.split(/(\s+)/);
    let sawCmd = false;
    return parts.map((p, i) => {
      if (!p.trim()) return p;
      if (p.startsWith('#')) return <span key={i} className="tok-cmt">{parts.slice(i).join('')}</span>;
      if (!sawCmd) {
        sawCmd = true;
        return <span key={i} className="tok-fn">{p}</span>;
      }
      if (p.startsWith('--') || p.startsWith('-')) return <span key={i} className="tok-kw">{p}</span>;
      if (p.startsWith('"') || p.startsWith("'")) return <span key={i} className="tok-str">{p}</span>;
      return <Fragment key={i}>{p}</Fragment>;
    });
  }

  if (lang === 'html') {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('<!--')) return <span className="tok-cmt">{line}</span>;
    const tokens = line.split(/(<\/?[a-zA-Z0-9-]+|>|"[^"]*"|'[^']*')/g);
    return tokens.map((tok, i) => {
      if (!tok) return null;
      if (tok.startsWith('</') || tok.startsWith('<') || tok === '>') return <span key={i} className="tok-tag">{tok}</span>;
      if (tok.startsWith('"') || tok.startsWith("'")) return <span key={i} className="tok-str">{tok}</span>;
      return <Fragment key={i}>{tok}</Fragment>;
    });
  }

  // ts / json
  const commentIdx = lang === 'ts' ? findLineCommentIndex(line) : -1;
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokenRegex = /('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;

  while ((m = tokenRegex.exec(codePart)) !== null) {
    if (m.index > last) nodes.push(codePart.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("'") || tok.startsWith('"')) {
      nodes.push(<span key={k++} className="tok-str">{tok}</span>);
    } else if (/^\d/.test(tok)) {
      nodes.push(<span key={k++} className="tok-num">{tok}</span>);
    } else if (KEYWORDS.has(tok)) {
      nodes.push(<span key={k++} className="tok-kw">{tok}</span>);
    } else if (codePart[tokenRegex.lastIndex] === '(') {
      nodes.push(<span key={k++} className="tok-fn">{tok}</span>);
    } else if (/^[A-Z]/.test(tok)) {
      nodes.push(<span key={k++} className="tok-type">{tok}</span>);
    } else {
      nodes.push(tok);
    }
    last = tokenRegex.lastIndex;
  }
  if (last < codePart.length) nodes.push(codePart.slice(last));
  if (commentPart) nodes.push(<span key="cmt" className="tok-cmt">{commentPart}</span>);
  return nodes;
}

export function CodeBlock({
  code,
  lang = 'ts',
  title,
}: {
  code: string;
  lang?: CodeLang;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);

  const lines = code.trimEnd().split('\n');

  return (
    <div className="code-box">
      <div className="code-head">
        <span>{title ?? lang}</span>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => void navigator.clipboard.writeText(code.trimEnd()).then(() => setCopied(true))}
          aria-label="Copy code"
        >
          <Icon name={copied ? 'check' : 'copy'} size={13} />
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code-pre" tabIndex={0}>
        <code>
          {lines.map((line, idx) => (
            <div key={idx}>{highlightLine(line, lang)}</div>
          ))}
        </code>
      </pre>
    </div>
  );
}
