import assert from 'node:assert/strict';
import test from 'node:test';
import { documents, evidenceFields, findings, shipment, swiftFields } from '../src/data/mockAuditData.ts';

test('the sample includes five supported documents and the expected routing split', () => {
  assert.deepEqual(documents.map(({ id }) => id), ['lc', 'invoice', 'packing', 'bl', 'exp']);
  assert.deepEqual(findings.map(({ id, path }) => [id, path]), [
    [1, 'internal'], [2, 'internal'], [3, 'internal'], [4, 'human'], [5, 'buyer'],
  ]);
});

test('each finding links to an existing LC tag and the corresponding document evidence', () => {
  assert.ok(!swiftFields.some(({ tag }) => tag === '21'));
  for (const finding of findings) {
    assert.ok(swiftFields.some(({ tag }) => tag === finding.lcTag), finding.title);
    const field = evidenceFields[finding.document].find(({ id }) => id === finding.evidence);
    assert.ok(field, finding.title);
    assert.ok(finding.observed.includes(field.value), finding.title);
  }
  assert.ok(shipment.shipBy < shipment.shipped && shipment.shipped <= shipment.amendmentDate);
});
