export const shipment = {
  exporter: 'Sample Knitwear Exports Ltd.',
  origin: 'Gazipur, Bangladesh',
  buyer: 'Nordic Apparel GmbH',
  destination: 'Hamburg, Germany',
  reference: 'MT700-BD-2026-8841',
  value: 'USD 184,500.00',
  goods: '15,000 PCS 100% cotton knit T-shirts',
  shipBy: '2026-12-05',
  shipped: '2026-12-08',
  amendmentDate: '2026-12-10',
};

export const documents = [
  { id: 'lc', label: 'Master LC (MT700/707)', format: 'MT700', detail: 'Controlling bank credit terms & ISO 15022 tags', sample: 'MT700-BD-2026-8841.txt', reference: shipment.reference },
  { id: 'invoice', label: 'Commercial Invoice', format: 'INV PDF', detail: 'Value, unit price, quantity & HS cross-check', sample: 'INV-8841-DHAKA-RMG.pdf', reference: 'INV-RMG-8841' },
  { id: 'packing', label: 'Packing List', format: 'PKL PDF', detail: 'Carton count, net/gross weight & goods match', sample: 'PKL-8841-CARTONS.pdf', reference: 'PKL-RMG-8841' },
  { id: 'bl', label: 'Bill of Lading (B/L)', format: 'B/L PDF', detail: 'On-board date (:44C:), port stamps & clean clause', sample: 'BL-261208-CHATTOGRAM.pdf', reference: 'BL-CTG-HAM-8841' },
  { id: 'exp', label: 'Bangladesh Bank EXP Form', format: 'EXP FORM', detail: '14-day BB FEPD Cir. 26 window, HS & FOB value', sample: 'BB-EXP-14DAY-8841.pdf', reference: 'EXP-BD-8841' },
] as const;

export type DocumentId = (typeof documents)[number]['id'];
export type EvidenceDocument = Exclude<DocumentId, 'lc'>;

export const swiftFields = [
  { tag: '20', label: 'Credit reference', value: shipment.reference },
  { tag: '31D', label: 'Expiry', value: '261225 HAMBURG' },
  { tag: '32B', label: 'Currency and amount', value: shipment.value, note: '0% tolerance in this sample' },
  { tag: '44C', label: 'Latest shipment', value: '261205' },
  { tag: '44E', label: 'Port of loading', value: 'CHATTOGRAM PORT, BANGLADESH' },
  { tag: '44F', label: 'Port of discharge', value: 'HAMBURG PORT, GERMANY' },
  { tag: '48', label: 'Presentation period', value: '14 DAYS (BB FEPD CIR. 26)' },
  { tag: '45A', label: 'Description of goods', value: '15,000 PCS 100% COTTON KNIT T-SHIRTS, HS CODE 6109.10, 1,000 CARTONS' },
  { tag: '46A', label: 'Required documents', value: 'COMMERCIAL INVOICE, PACKING LIST, CLEAN ON-BOARD B/L, SIGNED EXP FORM' },
  { tag: '47A', label: 'Additional conditions', value: 'ALL DOCUMENTS MUST SHOW LC NUMBER AND HS CODE 6109.10.' },
] as const;

interface EvidenceField { id: string; label: string; value: string }
export const evidenceFields: Record<EvidenceDocument, EvidenceField[]> = {
  invoice: [
    { id: 'buyer', label: 'Invoice to', value: shipment.buyer + ', Hamburg' },
    { id: 'goods', label: 'Description', value: shipment.goods },
    { id: 'hs', label: 'HS code', value: '6109.10' },
    { id: 'cartons', label: 'Total cartons', value: '1,000 Cartons' },
    { id: 'total', label: 'Invoice total', value: 'USD 186,200.00' },
  ],
  packing: [
    { id: 'goods', label: 'Description', value: shipment.goods },
    { id: 'hs', label: 'HS code', value: '6109.10' },
    { id: 'cartons', label: 'Total cartons', value: '990 Cartons' },
  ],
  bl: [
    { id: 'loading', label: 'Port of loading', value: 'Chattogram Port, Bangladesh' },
    { id: 'discharge', label: 'Port of discharge · OCR sample', value: 'HAMBRUG PORT' },
    { id: 'shipment', label: 'Shipped on board', value: shipment.shipped },
    { id: 'goods', label: 'Cargo', value: shipment.goods },
  ],
  exp: [
    { id: 'exporter', label: 'Exporter', value: shipment.exporter },
    { id: 'goods', label: 'Commodity', value: shipment.goods },
    { id: 'hs', label: 'Declared HS code', value: '6109.90' },
    { id: 'declared', label: 'Declared export value', value: shipment.value },
  ],
};

export const paths = {
  internal: { name: 'Internal fix', plural: 'Internal fixes', reportCount: 'Fixes', reportBadge: 'Internal fix', number: 1, color: '#0070C0' },
  human: { name: 'Human gate', plural: 'Human gate', reportCount: 'OCR <85%', reportBadge: 'OCR gate', number: 2, color: '#F97316' },
  buyer: { name: 'Buyer amendment', plural: 'Buyer amend', reportCount: 'Amend', reportBadge: 'Buyer amend', number: 3, color: '#10B981' },
} as const;

export type FindingPath = keyof typeof paths;

type Finding = {
  id: number;
  path: FindingPath;
  title: string;
  document: EvidenceDocument;
  evidence: string;
  lcTag: (typeof swiftFields)[number]['tag'];
  expected: string;
  observed: string;
  rule: string;
  confidence: number;
  nextAction: string;
  summary: string;
};

export const findings: Finding[] = [
  { id: 1, path: 'internal', title: 'Invoice Exceeds LC Amount', document: 'invoice', evidence: 'total', lcTag: '32B', expected: shipment.value, observed: 'USD 186,200.00', rule: 'UCP 600 Art. 18', confidence: 99, summary: 'Commercial Invoice bills USD 186,200.00 vs. LC :32B: USD 184,500.00 (0% tolerance).', nextAction: 'Ask the invoice issuer to reconcile the billed amount with the source records and the LC limit before submission.' },
  { id: 2, path: 'internal', title: 'Carton Count Mismatch', document: 'packing', evidence: 'cartons', lcTag: '45A', expected: '1,000 Cartons', observed: '990 Cartons', rule: 'UCP 600 Art. 14(d)', confidence: 99, summary: 'Packing List lists 990 Cartons vs. Invoice & LC :45A: 1,000 Export Cartons.', nextAction: 'Verify the physical carton count against the invoice. Have the packing-list issuer correct any confirmed entry error.' },
  { id: 3, path: 'internal', title: 'EXP Form HS-Code Conflict', document: 'exp', evidence: 'hs', lcTag: '45A', expected: 'HS 6109.10', observed: 'HS 6109.90', rule: 'BB FEPD Cir. 26 / UCP 600 Art. 14(d)', confidence: 98, summary: 'Bangladesh Bank EXP Form declares HS 6109.90 vs. LC :45A: & Invoice HS 6109.10.', nextAction: 'Verify the HS classification against the LC and invoice, then have the authorized preparer correct the EXP entry if confirmed.' },
  { id: 4, path: 'human', title: 'Low-Confidence Stamped Scan', document: 'bl', evidence: 'discharge', lcTag: '44F', expected: 'HAMBURG PORT', observed: 'HAMBRUG PORT', rule: 'ISBP 821 A23', confidence: 78, summary: 'Smudged B/L Port of Discharge stamp reads "HAMBRUG PORT" vs. LC :44F: "HAMBURG PORT".', nextAction: 'Read the original stamped bill of lading and record the verified text below.' },
  { id: 5, path: 'buyer', title: 'Late Shipment Date Violation', document: 'bl', evidence: 'shipment', lcTag: '44C', expected: shipment.shipBy, observed: shipment.shipped, rule: 'UCP 600 Art. 20', confidence: 97, summary: 'B/L Shipped-on-Board Date (2026-12-08) is 3 days after LC :44C: (261205 / 2026-12-05).', nextAction: 'Never alter a legal B/L date. Request a buyer LC amendment before presenting.' },
];

export const team = [
  { initials: 'RH', name: 'Md. Rakib Hasan', role: 'Team Leader', contributions: 'System architecture, SWIFT parser, 25–30 UCP/EXP rule engine & commercial-desk validation, Slide Creator.' },
  { initials: 'AI', name: 'Afra Ibnat', contributions: 'Video creator, System architecture, 25–30 UCP/EXP rule engine & commercial-desk validation.' },
  { initials: 'SIS', name: 'Safnur Islam Shemanto', contributions: 'React & Tailwind UI, PDF bounding-box viewer, PaddleOCR & clause matcher.' },
] as const;

export const modules = [
  { name: 'SWIFT Parser', progress: ':20, :31D, :32B, :44C, :48, optional :45A–47A and MT707', stack: 'SWIFT fields :20, :31D, :32B, :44C, :48, optional :45A–47A' },
  { name: 'Layout OCR', progress: 'pdfplumber and PaddleOCR boxes with sample confidence scores', stack: 'pdfplumber · pypdfium2 · PaddleOCR · OpenCV' },
  { name: 'Deterministic Rule Engine', progress: '25–30 planned UCP 600 and 14-day EXP checks', stack: 'Planned FastAPI / Python · UCP 600 · Bangladesh Bank' },
  { name: 'Clause Matcher', progress: 'all-MiniLM-L6-v2 and RapidFuzz for ISBP 821 A23', stack: 'all-MiniLM-L6-v2 · RapidFuzz' },
];

export const architectureLicenses = [
  ['React / Tailwind CSS', 'MIT'], ['PDF.js', 'Apache-2.0'], ['FastAPI / Python', 'MIT / PSF-2.0'],
  ['pdfplumber', 'MIT'], ['pypdfium2', 'Apache-2.0 / BSD-3-Clause'], ['PaddleOCR / OpenCV', 'Apache-2.0'],
  ['all-MiniLM-L6-v2', 'Apache-2.0'], ['RapidFuzz', 'MIT'],
];

export const sourceLinks = {
  exportRules: 'https://www.bb.org.bd/mediaroom/circulars/fepd/jul302026fepd-126e.pdf',
  presentation: 'https://academy.iccwbo.org/trade-finance/article/isbp-insights-avoiding-common-lc-discrepancies/',
  edf: 'https://www.bb.org.bd/mediaroom/circulars/fepd/jul232026fepd-124e.pdf',
  sdg: 'https://unstats.un.org/sdgs/indicators/indicators-list/',
};

export const delayScenario = {
  financing: 'Illustrative 15-day delay on $200k at 11.96% annual interest ≈ $983 (~BDT 120k)',
  bankFee: 'USD 50–100 illustrative bank fee',
};

export const amendmentSubject = 'Request to amend latest shipment date · ' + shipment.reference;
export const amendmentBody = [
  'Dear Nordic Apparel GmbH Commercial Team,',
  'We request your assistance in arranging an amendment to letter of credit ' + shipment.reference + '.',
  'Please ask your issuing bank to amend field :44C: (latest shipment date) from 261205 (5 December 2026) to 261210 (10 December 2026). The shipment was loaded on board on 8 December 2026, as shown on the original bill of lading.',
  'Please share the authenticated amendment through the advising bank so we can review it before presenting the export documents.',
  'Thank you for your assistance.',
  'Commercial Department\n' + shipment.exporter + '\nSynthetic sample draft for human review',
].join('\n\n');
