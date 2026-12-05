import { useEffect, useRef, useState } from 'react';
import { Check, ClipboardList, Copy, Mail, Printer } from 'lucide-react';
import { amendmentBody, amendmentSubject, documents, findings, shipment } from '../data/mockAuditData';

const internalFixes = findings.filter(finding => finding.path === 'internal');

export function Outputs() {
  const [tab, setTab] = useState<'internal' | 'buyer'>('internal');
  const [notice, setNotice] = useState<{ text: string; ok: boolean }>();
  const dismiss = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(dismiss.current), []);

  async function copy(text: string, label: string) {
    window.clearTimeout(dismiss.current);
    try {
      await navigator.clipboard.writeText(text);
      setNotice({ text: label + ' copied to clipboard.', ok: true });
    } catch {
      setNotice({ text: 'Clipboard access is unavailable. You can select and copy the text directly.', ok: false });
    }
    dismiss.current = window.setTimeout(() => setNotice(undefined), 3000);
  }

  const checklist = ['Internal fix checklist · ' + shipment.reference, ...internalFixes.map(finding =>
    finding.id + '. ' + finding.title + ' — ' + finding.nextAction
  )].join('\n');

  return <>
    <div className="page-head"><div><h1>Routing outputs</h1><p>Prepare internal corrections or request an LC amendment from the buyer.</p></div><span className="mini-pill">{shipment.reference}</span></div>
    <div className="output-tabs" role="group" aria-label="Routing output">
      <button type="button" data-path="internal" aria-pressed={tab === 'internal'} onClick={() => { setTab('internal'); setNotice(undefined); }}><ClipboardList size={19} /> Internal Fix Checklist</button>
      <button type="button" data-path="buyer" aria-pressed={tab === 'buyer'} onClick={() => { setTab('buyer'); setNotice(undefined); }}><Mail size={19} /> Buyer LC Amendment Email Draft</button>
    </div>
    {tab === 'internal' ? <section className="surface output-card" data-path="internal" aria-labelledby="output-title">
      <div className="output-head"><span className="icon-tile"><ClipboardList size={23} /></span><div><h2 id="output-title">Internal fix checklist</h2><p>Three items to verify with the document issuers before submission.</p></div></div>
      <table className="fix-table">
        <thead><tr><th scope="col">Finding</th><th scope="col">Required correction</th><th scope="col">Document</th></tr></thead>
        <tbody>{internalFixes.map(finding => <tr key={finding.id}>
          <th scope="row"><span>{finding.id}</span>{finding.title}</th>
          <td>{finding.nextAction}</td>
          <td>{documents.find(doc => doc.id === finding.document)?.label}</td>
        </tr>)}</tbody>
      </table>
      <div className="output-actions"><button className="outline-btn" type="button" onClick={() => void copy(checklist, 'Fix list')}><Copy size={17} /> Copy Fix List</button><button className="primary-btn" type="button" onClick={() => window.print()}><Printer size={17} /> Print Summary</button></div>
    </section> : <section className="surface output-card" data-path="buyer" aria-labelledby="output-title">
      <div className="output-head"><span className="icon-tile"><Mail size={23} /></span><div><h2 id="output-title">Buyer LC amendment email draft</h2><p>Synthetic draft for human review.</p></div></div>
      <dl className="email-meta"><div><dt>To</dt><dd>{shipment.buyer}</dd></div><div><dt>Subject</dt><dd>{amendmentSubject}</dd></div></dl>
      <div className="email-body">{amendmentBody}</div>
      <div className="output-actions"><button className="primary-btn buyer-btn" type="button" onClick={() => void copy('To: ' + shipment.buyer + '\nSubject: ' + amendmentSubject + '\n\n' + amendmentBody, 'Email draft')}><Copy size={17} /> Copy Email</button></div>
    </section>}
    {notice && <div className="toast" role="status" data-success={notice.ok}>{notice.ok && <Check size={17} />}{notice.text}</div>}
  </>;
}
