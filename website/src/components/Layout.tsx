import { useEffect, useState, type ReactNode } from 'react';
import { BrandMark, Icon } from './Icons.js';
import { SearchModal } from './SearchModal.js';

export function Layout({
  route,
  onNavigate,
  onToggleSidebar,
  showMenuToggle,
  children,
}: {
  route: string;
  onNavigate: (path: string) => void;
  onToggleSidebar?: () => void;
  showMenuToggle?: boolean;
  children: ReactNode;
}) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isDocs = route.startsWith('docs/');

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          {showMenuToggle && (
            <button
              type="button"
              className="btn btn-sm btn-ghost menu-toggle"
              aria-label="Toggle documentation menu"
              onClick={onToggleSidebar}
            >
              <Icon name="menu" size={18} />
            </button>
          )}
          <a
            className="brand-link"
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('');
            }}
          >
            <BrandMark size={26} />
            <span className="brand-wordmark">SHADOWGATE</span>
            <span className="brand-ver">v0.1.0</span>
          </a>

          <nav className="top-nav" aria-label="Primary">
            <a
              href="#/"
              aria-current={route === '' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('');
              }}
            >
              Overview
            </a>
            <a
              href="#/docs/introduction"
              aria-current={isDocs && route !== 'docs/architecture' && route !== 'docs/api' && route !== 'docs/testing' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('docs/introduction');
              }}
            >
              Documentation
            </a>
            <a
              href="#/docs/architecture"
              aria-current={route === 'docs/architecture' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('docs/architecture');
              }}
            >
              Architecture
            </a>
            <a
              href="#/docs/api"
              aria-current={route === 'docs/api' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('docs/api');
              }}
            >
              API
            </a>
            <a
              href="#/docs/testing"
              aria-current={route === 'docs/testing' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('docs/testing');
              }}
            >
              Benchmarks
            </a>
          </nav>

          <span className="header-spacer" />

          <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Icon name="search" size={14} />
              Search docs...
            </span>
            <kbd>Ctrl+K</kbd>
          </button>

          <a
            className="btn btn-sm"
            href="https://github.com/sharankumar-r/Shadowgate"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
            <Icon name="external" size={13} />
          </a>
        </div>
      </header>

      <main>{children}</main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>ShadowGate</strong> &middot; Client-side egress containment prototype &middot; Maintained by Sharan Kumar R
          </div>
          <div className="footer-links">
            <a href="#/docs/quickstart" onClick={(e) => { e.preventDefault(); onNavigate('docs/quickstart'); }}>
              Quick Start
            </a>
            <a href="#/docs/threat-model" onClick={(e) => { e.preventDefault(); onNavigate('docs/threat-model'); }}>
              Threat Model
            </a>
            <a href="#/docs/contributing" onClick={(e) => { e.preventDefault(); onNavigate('docs/contributing'); }}>
              Contributing
            </a>
            <a href="https://github.com/sharankumar-r/Shadowgate" target="_blank" rel="noreferrer">
              Repository
            </a>
          </div>
        </div>
      </footer>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={(slug) => onNavigate(`docs/${slug}`)}
      />
    </>
  );
}
