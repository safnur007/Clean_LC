import { ArrowRight, ClipboardCheck, ScanLine, FileCode2, ListTree } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { architectureLicenses, findings, modules, paths, sourceLinks, team } from '../data/mockAuditData';

const moduleIcons = [FileCode2, ScanLine, ClipboardCheck, ListTree];
const chartData = Object.entries(paths).map(([path, info]) => ({
  name: info.name,
  count: findings.filter(finding => finding.path === path).length,
  fill: info.color,
}));

export default function Architecture() {
  return <>
    <div className="page-head"><div><h1>Architecture &amp; planned pilot impact</h1><p>The proposed audit pipeline and how Team six-seven plans to evaluate it.</p></div><span className="mini-pill">Round 1 · Static prototype</span></div>
    <section className="surface architecture-block" aria-labelledby="architecture-title">
      <div className="architecture-callout"><span className="eyebrow">Rule 7.2</span><h2 id="architecture-title">Hybrid, auditable AI</h2><p>In the proposed system, AI reads messy layouts and free-text clauses. Deterministic Python rules evaluate explicit LC and presentation checks. Commercial officers verify uncertain fields before acting.</p></div>
      <ol className="module-list">
        {modules.map((module, index) => {
          const Icon = moduleIcons[index];
          return <li key={module.name}><span className="icon-tile"><Icon size={21} /></span><h3>{index + 1}. {module.name}</h3><p>{module.stack}</p>{index < modules.length - 1 && <ArrowRight className="module-arrow" size={17} aria-hidden="true" />}</li>;
        })}
      </ol>
      <div className="tech"><h3>Frontend and planned stack</h3><dl>{architectureLicenses.map(([name, license]) => <div key={name}><dt>{name}</dt><dd>{license}</dd></div>)}</dl><p>Custom named-entity recognition is a post-MVP stretch goal.</p></div>
    </section>
    <div className="impact-grid">
      <section className="surface architecture-block impact" aria-labelledby="impact-title">
        <span className="eyebrow">Planned metrics — measured in pilots</span>
        <h2 id="impact-title">Planned pilot impact &amp; UN SDGs</h2>
        <ul>
          <li><strong>Target 9.3 · Indicator 9.3.2</strong><span>Track how many participating small exporters obtain access to a loan or line of credit. Review EDF eligibility separately.</span></li>
          <li><strong>Target 8.2 · Indicator 8.2.1</strong><span>Track document review time and rework as pilot measures. The UN indicator measures real GDP growth per employed person.</span></li>
        </ul>
        <p className="impact-note">Record repatriation timing against the prescribed four-month period in Bangladesh Bank Circular 26. The planned pilot can use 120 days as a tracking checkpoint. Circular 24 covers EDF eligibility.</p>
        <div className="source-row"><a href={sourceLinks.exportRules} target="_blank" rel="noreferrer">BB Circular 26</a><a href={sourceLinks.edf} target="_blank" rel="noreferrer">BB Circular 24</a><a href={sourceLinks.sdg} target="_blank" rel="noreferrer">UN indicators</a></div>
      </section>
      <section className="surface architecture-block chart-card" aria-labelledby="chart-title">
        <h2 id="chart-title">Sample discrepancy sources</h2><p>Five synthetic findings by review path.</p>
        <div className="chart" aria-hidden="true">
          <ResponsiveContainer width="100%" height={185}>
            <BarChart accessibilityLayer={false} data={chartData} margin={{ top: 10, right: 10, bottom: 3, left: -20 }}>
              <CartesianGrid vertical={false} stroke="#d7e4f0" />
              <XAxis dataKey="name" hide />
              <YAxis ticks={[0, 1, 2, 3]} allowDecimals={false} domain={[0, 3]} tick={{ fill: '#475569', fontSize: 12 }} tickLine={false} axisLine={false} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={54} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="chart-legend">{chartData.map(item => <li key={item.name}><i style={{ background: item.fill }} /><span>{item.name}</span><strong>{item.count}</strong></li>)}</ul>
      </section>
      <section className="surface architecture-block team" aria-labelledby="team-title">
        <h2 id="team-title">Team six-seven</h2>
        <ul>{team.map(member => <li key={member.initials}>
          <span className="team-initials" aria-hidden="true">{member.initials}</span>
          <div><p className="team-member"><strong>{member.name}</strong>{'role' in member && <strong>{member.role}</strong>}</p><p>{member.contributions}</p></div>
        </li>)}</ul>
      </section>
    </div>
  </>;
}
