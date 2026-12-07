import { useEffect, useMemo, useRef, useState } from 'react';
import { DOC_PAGES } from '../data/docs.js';
import { Icon } from './Icons.js';

export function SearchModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (slug: string) => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_PAGES;
    return DOC_PAGES.filter((p) => {
      const hay = `${p.title} ${p.group} ${p.lead} ${p.keywords.join(' ')} ${p.sections.map((s) => s.label).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-modal" role="dialog" aria-modal="true" aria-label="Search documentation">
        <div className="search-input-row">
          <Icon name="search" size={16} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documentation (e.g. policy, verhoeff, sendBeacon, threat model)..."
            aria-label="Search documentation"
          />
          <button type="button" className="btn btn-sm btn-ghost" onClick={onClose} aria-label="Close search">
            <Icon name="x" size={14} />
          </button>
        </div>
        <div className="search-results">
          {matches.length === 0 ? (
            <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>
              No documentation pages match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            matches.map((page) => (
              <button
                key={page.slug}
                type="button"
                className="search-hit"
                onClick={() => {
                  onSelect(page.slug);
                  onClose();
                }}
              >
                <div className="search-hit-cat">{page.group}</div>
                <div className="search-hit-title">{page.title}</div>
                <div className="search-hit-desc">{page.lead}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
