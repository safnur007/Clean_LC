import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CircleHelp, FileText, LoaderCircle, ScanLine, Upload, X, Zap } from 'lucide-react';
import { documents, modules, shipment, sourceLinks, type DocumentId } from '../data/mockAuditData';

function SampleArtwork() {
  return <div className="sample-art" aria-hidden="true">
    <div className="paper paper-lc"><span>MASTER LC</span><strong>MT700</strong><i /><i /><i /></div>
    <div className="paper paper-packing"><span>PACKING LIST</span><strong>Cartons</strong><i /><i /><i /></div>
    <div className="paper paper-bl"><span>BILL OF LADING</span><strong>B/L</strong><i /><i /><i /></div>
    <div className="paper paper-invoice">
      <div className="paper-title"><span><FileText size={20} /> Commercial invoice</span><b>Sample</b></div>
      <div className="paper-reference">{shipment.reference}</div>
      <div className="paper-line"><span>Exporter</span><strong>{shipment.exporter}</strong></div>
      <div className="paper-line"><span>Destination</span><strong>{shipment.destination}</strong></div>
      <div className="paper-line total"><span>LC amount</span><strong>{shipment.value}</strong></div>
      <ScanLine className="paper-scan" size={26} />
    </div>
  </div>;
}

function UploadCard({ id, label, format, detail, sample, filename, onChange }: (typeof documents)[number] & {
  filename?: string; onChange: (filename?: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [hover, setHover] = useState(false);
  const [error, setError] = useState('');
  const accept = id === 'lc' ? '.pdf,.png,.jpg,.jpeg,.txt' : '.pdf,.png,.jpg,.jpeg';
  function receive(items: FileList | null) {
    const file = items?.[0];
    if (!file) return;
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!accept.split(',').includes(extension)) {
      setError(id === 'lc' ? 'Choose a TXT, PDF, PNG, or JPG.' : 'Choose a PDF, PNG, or JPG.');
      return;
    }
    setError('');
    onChange(file.name);
  }
  return <article className="surface upload-card" data-dragging={hover} onDragOver={event => { event.preventDefault(); setHover(true); }}
    onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHover(false); }}
    onDrop={event => { event.preventDefault(); setHover(false); receive(event.dataTransfer.files); }}>
    <div className="upload-card-head">
      <span className="upload-format">{format}</span>
      <input ref={input} type="file" accept={accept} hidden onChange={event => { receive(event.target.files); event.target.value = ''; }} />
      <div className="upload-controls">
        <button className="upload-btn" type="button" onClick={() => input.current?.click()} aria-label={filename ? 'Replace ' + label : 'Attach ' + label}>
          <Upload size={19} aria-hidden="true" /> {filename ? 'Replace' : 'Attach'}
        </button>
        {filename && <button className="icon-btn" type="button" aria-label={'Remove ' + label} onClick={() => { onChange(); setError(''); }}><X size={15} /></button>}
      </div>
    </div>
    <div className="upload-label">
      <h3><FileText size={25} aria-hidden="true" />{label}</h3>
      <p>{detail}</p>
    </div>
    <p className="upload-sample">{filename ? 'Selected: ' + filename : 'Sample: ' + sample}</p>
    {error && <p className="file-error" role="alert">{error}</p>}
  </article>;
}

export function Intake({ files, setFile, openSample }: {
  files: Partial<Record<DocumentId, string>>;
  setFile: (id: DocumentId, name?: string) => void;
  openSample: () => void;
}) {
  const [stage, setStage] = useState<number | null>(null);
  const running = stage !== null;
  useEffect(() => {
    if (!running) return;
    const timers = modules.slice(1).map((_, index) => window.setTimeout(() => setStage(index + 1), (index + 1) * 375));
    timers.push(window.setTimeout(openSample, 1500));
    return () => timers.forEach(timer => window.clearTimeout(timer));
  }, [openSample, running]);

  return <div className="intake">
    <section className="surface hero">
      <div className="hero-copy">
        <span className="eyebrow">Pre-bank export document audit copilot for Bangladesh</span>
        <h1><span className="hero-opening">Catch Export Document</span>{' '}Errors <em>Before the Bank Does</em></h1>
        <p>A commercial officer can use CleanLC on a regular office PC with no floor change. The five-document sample illustrates checks against UCP 600 Articles 5, 14, 18, 20 and 30, ISBP 821 A23, and Bangladesh Bank’s 14-day EXP timeline.</p>
        <button className="primary-btn hero-btn" type="button" disabled={running} onClick={() => setStage(0)}>
          {running ? <LoaderCircle size={20} className="spinner" /> : <Zap size={20} fill="currentColor" />}
          <span><strong>Load Sample Dhaka RMG Bundle</strong><small>5 Core Docs · 5 Findings</small></span><ArrowRight className="hero-arrow" size={20} />
        </button>
        <p className="mock-disclosure"><span />Static Mockup · Sample Data (Round 1: No Backend)</p>
      </div>
      <SampleArtwork />
    </section>
    {stage !== null && <section className="surface simulation" role="status" aria-label="Simulation progress">
      <div><strong>Simulated audit</strong><span>Step {stage + 1} of {modules.length}</span></div>
      <ol>{modules.map((module, index) => <li key={module.name} data-current={index === stage} data-done={index < stage}>
        <span>{index < stage ? <Check size={15} /> : index + 1}</span><div><strong>{module.name}</strong><small>{module.progress}</small></div>
      </li>)}</ol>
    </section>}
    <section className="slide-panel upload-section" aria-labelledby="upload-heading" aria-describedby="upload-description">
      <div className="slide-panel-head"><h2 id="upload-heading">Upload 5 core export documents</h2><span className="upload-scope">Scope Locked: 5 Docs Only</span></div>
      <p className="sr-only" id="upload-description">Choose or drop files to preview their names locally. The audit uses the sample bundle.</p>
      <div className="upload-grid">
        {documents.map(doc => <UploadCard key={doc.id} {...doc} filename={files[doc.id]} onChange={name => setFile(doc.id, name)} />)}
      </div>
    </section>
    <section className="surface timeline" aria-labelledby="timeline-heading">
      <div className="timeline-title"><h2 id="timeline-heading">Export presentation timeline</h2><p>Illustrative shipment</p></div>
      <ol className="timeline-steps">
        <li><strong>Day 0</strong><span>Shipment</span></li>
        <li><strong>Day 14</strong><a href={sourceLinks.exportRules} target="_blank" rel="noreferrer">BB FEPD Cir. 26</a></li>
        <li><strong>Day 21</strong><a href={sourceLinks.presentation} target="_blank" rel="noreferrer">UCP 600 Art. 14(c)</a></li>
      </ol>
      <p className="timeline-note"><CircleHelp size={14} /> The 21-day default applies to presentations with original transport documents, subject to the credit terms and expiry.</p>
    </section>
  </div>;
}
