import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { Layout } from './components/Layout.js';
import { LandingPage } from './pages/LandingPage.js';
import { DocsPage } from './pages/DocsPage.js';

function parseHashRoute(): string {
  const raw = window.location.hash.replace(/^#\/?/, '');
  return raw;
}

function App() {
  const [route, setRoute] = useState<string>(parseHashRoute);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      setSidebarOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    const clean = path.replace(/^\/+/, '');
    window.location.hash = clean ? `#/${clean}` : '#/';
    setRoute(clean);
    setSidebarOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const isDocs = route === 'docs' || route.startsWith('docs/');
  const slug = route.startsWith('docs/') ? route.slice('docs/'.length) : 'introduction';

  return (
    <Layout
      route={route}
      onNavigate={navigate}
      showMenuToggle={isDocs}
      onToggleSidebar={() => setSidebarOpen((v) => !v)}
    >
      {isDocs ? (
        <DocsPage
          slug={slug}
          sidebarOpen={sidebarOpen}
          onCloseSidebar={() => setSidebarOpen(false)}
          onNavigate={navigate}
        />
      ) : (
        <LandingPage onNavigate={navigate} />
      )}
    </Layout>
  );
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
