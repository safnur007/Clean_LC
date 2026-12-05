import { StrictMode, Suspense, lazy, useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { FileSearch } from 'lucide-react';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/geist-mono/wght.css';
import type { DocumentId } from '../data/mockAuditData';
import { Intake } from './intake';
import { Auditor } from './auditor';
import { Outputs } from './outputs';
import './styles.css';

const Architecture = lazy(() => import('./architecture'));
const pages = [
  ['upload', 'Upload documents'],
  ['auditor', 'Discrepancy auditor'],
  ['outputs', 'Routing outputs'],
  ['architecture', 'Architecture'],
] as const;
type View = (typeof pages)[number][0];

function readView(): View {
  const name = window.location.hash.slice(1);
  return pages.find(([id]) => id === name)?.[0] ?? 'upload';
}
function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function App() {
  const view = useSyncExternalStore(subscribe, readView);
  const main = useRef<HTMLElement>(null);
  const mountedView = useRef(view);
  const [files, setFiles] = useState<Partial<Record<DocumentId, string>>>({});
  const [reviewed, setReviewed] = useState<number[]>([]);
  const [verified, setVerified] = useState('');
  useLayoutEffect(() => {
    if (mountedView.current === view) return;
    mountedView.current = view;
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.current?.focus({ preventScroll: true });
  }, [view]);

  const openSample = useCallback(() => {
    setReviewed([]);
    setVerified('');
    window.location.hash = 'auditor';
  }, []);
  function toggleReviewed(id: number) {
    setReviewed(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }

  return <>
    <header className="header">
      <div className="container header-inner">
        <a className="brand" href="#upload">
          <span className="brand-mark"><FileSearch size={23} strokeWidth={1.8} /></span>
          <span><strong>Clean<span>LC</span></strong><small>Team six-seven · NSU CSE</small></span>
        </a>
        <nav aria-label="Prototype views" className="navigation">
          {pages.map(([id, label]) => <a key={id} href={'#' + id} aria-current={view === id ? 'page' : undefined}>{label}</a>)}
        </nav>
        <span className="competition">Round 1 submission <span>·</span> Category 2.5</span>
      </div>
    </header>
    <main className="container main" tabIndex={-1} ref={main}>
      {view === 'upload' && <Intake files={files} setFile={(id, name) => setFiles(current => ({ ...current, [id]: name }))} openSample={openSample} />}
      {view === 'auditor' && <Auditor reviewed={reviewed} toggleReviewed={toggleReviewed} verified={verified} confirmVerified={(value, id) => {
        setVerified(value);
        setReviewed(current => current.includes(id) ? current : [...current, id]);
      }} />}
      {view === 'outputs' && <Outputs />}
      {view === 'architecture' && <Suspense fallback={<p role="status">Loading architecture…</p>}><Architecture /></Suspense>}
    </main>
    <footer className="signature">CleanLC <span>·</span> @Team six-seven <span>·</span> Static Mockup (Sample Data)</footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
