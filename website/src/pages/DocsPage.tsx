import { DOC_GROUPS, DOC_PAGES, findDocPage } from '../data/docs.js';

export function DocsPage({
  slug,
  sidebarOpen,
  onCloseSidebar,
  onNavigate,
}: {
  slug: string;
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  onNavigate: (path: string) => void;
}) {
  const page = findDocPage(slug) ?? DOC_PAGES[0]!;
  const index = DOC_PAGES.findIndex((p) => p.slug === page.slug);
  const prev = index > 0 ? DOC_PAGES[index - 1] : null;
  const next = index >= 0 && index < DOC_PAGES.length - 1 ? DOC_PAGES[index + 1] : null;

  const goDoc = (targetSlug: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onCloseSidebar();
    onNavigate(`docs/${targetSlug}`);
  };

  return (
    <div className="docs-shell">
      <aside className={`docs-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Documentation navigation">
        {DOC_GROUPS.map((group) => (
          <div className="sidebar-group" key={group}>
            <div className="sidebar-group-label">{group}</div>
            {DOC_PAGES.filter((p) => p.group === group).map((item) => (
              <a
                key={item.slug}
                href={`#/docs/${item.slug}`}
                className="sidebar-link"
                aria-current={item.slug === page.slug ? 'page' : undefined}
                onClick={goDoc(item.slug)}
              >
                {item.title}
              </a>
            ))}
          </div>
        ))}
      </aside>

      <article className="docs-article">
        <div className="docs-breadcrumb">Docs / {page.group}</div>
        <h1>{page.title}</h1>
        <p className="docs-lead">{page.lead}</p>
        {page.render()}

        <nav className="docs-pager" aria-label="Documentation pagination">
          {prev ? (
            <a className="pager-card" href={`#/docs/${prev.slug}`} onClick={goDoc(prev.slug)}>
              <div className="pager-dir">&larr; Previous</div>
              <div className="pager-title">{prev.title}</div>
            </a>
          ) : (
            <div />
          )}
          {next ? (
            <a className="pager-card" style={{ textAlign: 'right' }} href={`#/docs/${next.slug}`} onClick={goDoc(next.slug)}>
              <div className="pager-dir">Next &rarr;</div>
              <div className="pager-title">{next.title}</div>
            </a>
          ) : (
            <div />
          )}
        </nav>
      </article>

      <aside className="docs-toc" aria-label="On this page">
        <div className="toc-title">On this page</div>
        {page.sections.map((sec) => (
          <a
            key={sec.id}
            href={`#section-${sec.id}`}
            className="toc-link"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            {sec.label}
          </a>
        ))}
      </aside>
    </div>
  );
}
