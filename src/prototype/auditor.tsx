import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, ChevronRight, CircleCheck, FileSearch, FileText, ShieldCheck } from 'lucide-react';
import { delayScenario, documents, evidenceFields, findings, paths, shipment, swiftFields, type EvidenceDocument, type FindingPath } from '../data/mockAuditData';

const evidenceDocuments = documents.filter(doc => doc.id !== 'lc');
const ringNumbers = ['①', '②', '③', '④', '⑤'];
type Finding = (typeof findings)[number];

function Readiness({ reviewed }: { reviewed: number[] }) {
  const percent = 20 + reviewed.length * 16;
  return <section className="surface readiness" aria-label="Review readiness">
    <div className="readiness-progress">
      <div><strong>Document readiness</strong><span className="percent">{percent}%</span></div>
      <progress aria-label="Document readiness" value={percent} max={100} />
      <p role="status">{reviewed.length} of {findings.length} findings reviewed or confirmed</p>
    </div>
    <div className="readiness-paths" aria-label="Review paths">
      {(Object.entries(paths) as [FindingPath, (typeof paths)[FindingPath]][]).map(([id, path]) => {
        const items = findings.filter(finding => finding.path === id);
        const count = items.filter(item => reviewed.includes(item.id)).length;
        return <div key={id} className="path-summary" data-path={id}>
          <strong>{items.length} {path.plural}</strong>
          <small>{id === 'human' ? 'OCR <85% · ' : ''}{count}/{items.length} reviewed</small>
        </div>;
      })}
    </div>
    <div className="cost-context"><span>{delayScenario.financing}</span><span>{delayScenario.bankFee}</span></div>
  </section>;
}

function MasterCredit({ finding }: { finding: Finding }) {
  return <section className="surface audit-pane swift-pane" aria-labelledby="swift-title">
    <div className="pane-title"><FileSearch size={18} /><h2 id="swift-title">Master LC</h2><span>SWIFT MT700</span></div>
    <dl className="swift">
      {swiftFields.map(field => {
        const active = field.tag === finding.lcTag;
        return <div key={field.tag} data-active={active} data-path={finding.path}>
          <dt><span>:{field.tag}:</span><small>{field.label}</small>{active && <span className="swift-marker" aria-label={'Linked to finding ' + finding.id}>{ringNumbers[finding.id - 1]}</span>}</dt>
          <dd>{field.value}{'note' in field && <small className="field-note">{field.note}</small>}</dd>
        </div>;
      })}
    </dl>
  </section>;
}

function DocumentViewer({ finding, document, setDocument }: { finding: Finding; document: EvidenceDocument; setDocument: (id: EvidenceDocument) => void }) {
  const current = evidenceDocuments.find(doc => doc.id === document)!;
  const secondary = finding.id === 2 && document === 'invoice' ? 'cartons' : finding.id === 3 && document === 'invoice' ? 'hs' : undefined;
  const highlight = finding.document === document ? finding.evidence : secondary;
  return <section className="surface audit-pane document-pane" aria-labelledby="doc-title">
    <div className="pane-title"><FileText size={18} /><h2 id="doc-title">Document evidence</h2></div>
    <div className="document-tabs" role="group" aria-label="Evidence document">
      {evidenceDocuments.map(doc => <button key={doc.id} type="button" aria-pressed={doc.id === document} onClick={() => setDocument(doc.id)}>{doc.label}</button>)}
    </div>
    <div className="document-stage">
      <article className="document-paper" aria-label={current.label + ' sample'}>
        <div className="document-top"><span>Synthetic sample</span><h3>{current.label}</h3><p>{current.reference}</p></div>
        <dl className="evidence-table">
          <div><dt>LC reference</dt><dd>{shipment.reference}</dd></div>
          {evidenceFields[document].map(field => <div key={field.id} data-path={finding.path} data-highlight={field.id === highlight}>
            <dt>{field.label}</dt>
            <dd>{field.id === highlight ? <mark>{field.value}<span aria-label={'Linked to finding ' + finding.id}>{ringNumbers[finding.id - 1]}</span></mark> : field.value}</dd>
          </div>)}
        </dl>
      </article>
      {highlight && <p className="evidence-caption"><span aria-hidden="true">{ringNumbers[finding.id - 1]}</span> Evidence linked to finding {finding.id}</p>}
    </div>
  </section>;
}

function HumanConfirmation({ verified, setVerified }: { verified: string; setVerified: (value: string) => void }) {
  const [text, setText] = useState(verified);
  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (text.trim()) setVerified(text.trim());
  }
  return <form className="confirmation" onSubmit={confirm}>
    <label htmlFor="verified-text">Verified stamp text</label>
    <input id="verified-text" value={text} onChange={event => setText(event.target.value)} placeholder="Enter text from the original" maxLength={120} required />
    <button className="soft-btn" type="submit" disabled={!text.trim()}>Confirm Verified Text</button>
    {verified && <div className="verified-text" role="status"><CircleCheck size={14} /> Verified text recorded · {verified}</div>}
  </form>;
}

export function Auditor({ reviewed, toggleReviewed, verified, confirmVerified }: {
  reviewed: number[]; toggleReviewed: (id: number) => void;
  verified: string; confirmVerified: (value: string, id: number) => void;
}) {
  const [active, setActive] = useState(findings[0]);
  const [document, setDocument] = useState<EvidenceDocument>(findings[0].document);
  return <>
    <div className="page-head">
      <div><h1>Discrepancy auditor</h1><p>{shipment.exporter}, {shipment.origin} <span>→</span> {shipment.buyer}, {shipment.destination}</p></div>
      <span className="mini-pill">Synthetic sample data</span>
    </div>
    <div className="shipment-facts"><span><strong>LC reference</strong> {shipment.reference}</span><span><strong>Credit value</strong> {shipment.value}</span><span><strong>Shipment</strong> {shipment.goods}</span></div>
    <Readiness reviewed={reviewed} />
    <div className="audit-grid">
      <MasterCredit finding={active} />
      <DocumentViewer finding={active} document={document} setDocument={setDocument} />
      <section className="surface audit-pane inspector" aria-labelledby="findings-title">
        <div className="pane-title"><h2 id="findings-title">Findings</h2><span>{findings.length} findings</span></div>
        <ol className="finding-list">
          {findings.map(finding => {
            const selected = finding.id === active.id;
            const done = reviewed.includes(finding.id);
            return <li className="finding" key={finding.id} data-selected={selected} data-path={finding.path}>
              <button className="finding-select" type="button" aria-expanded={selected} onClick={() => { setActive(finding); setDocument(finding.document); }}>
                <span className="finding-number" aria-hidden="true">{ringNumbers[finding.id - 1]}</span>
                <span><strong>{finding.title}</strong><small>{paths[finding.path].name}{finding.path === 'human' ? ' · OCR 78% < 85%' : ''}{done ? ' · Reviewed' : ''}</small></span>
                {done ? <Check size={16} className="review-check" aria-label="Reviewed" /> : <ChevronRight size={17} className="finding-chevron" />}
              </button>
              {selected && <div className="finding-detail">
                <dl className="finding-values">
                  <div><dt>Expected</dt><dd>{finding.expected}</dd></div>
                  <div><dt>Observed</dt><dd>{finding.observed}</dd></div>
                </dl>
                <p className="finding-rule">{finding.rule} <span>· OCR {finding.confidence}%</span></p>
                <p className="next-action">{finding.nextAction}</p>
                {finding.path === 'human' && <HumanConfirmation verified={verified} setVerified={value => confirmVerified(value, finding.id)} />}
                <button type="button" className="soft-btn review-toggle" aria-pressed={done}
                  aria-label={'Mark Reviewed: ' + finding.title} disabled={finding.path === 'human' && !verified} onClick={() => toggleReviewed(finding.id)}>
                  <Check size={15} />Mark Reviewed
                </button>
              </div>}
            </li>;
          })}
        </ol>
      </section>
    </div>
    <div className="audit-bottom"><p><ShieldCheck size={18} /> Human-in-the-loop pre-check copilot. Preserve original legal documents. Final bank acceptance follows the bank’s review.</p>
      <a className="primary-btn" href="#outputs">View routing outputs <ArrowRight size={17} /></a>
    </div>
  </>;
}
