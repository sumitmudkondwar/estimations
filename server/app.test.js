import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createApp } from './app.js';
import { JsonStore } from './store.js';
import { reviewEstimate } from './review.js';

async function fixture(t) {
  const dataDir = mkdtempSync(path.join(tmpdir(), 'estimate-node-test-'));
  const server = createApp({ dataDir }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(async () => { await new Promise(resolve => server.close(resolve)); rmSync(dataDir, { recursive: true, force: true }); });
  return { dataDir, request: (url, method = 'GET', body) => fetch(`http://127.0.0.1:${server.address().port}/api${url}`, { method, headers: { 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }) };
}
test('calculation preserves Java totals and decimal rounding; invalid requests fail', async t => {
  const { request } = await fixture(t);
  const rates = await (await request('/rates')).json();
  const body = { changeName: 'Customer Search Refresh', newScreens: 2, modifiedScreens: 1, newServices: 1, modifiedServices: 1, sorIntegrationPoints: 2, rateCard: rates };
  const response = await request('/estimate', 'POST', body);
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.totalHours, 148);
  assert.equal(result.totalDays, 18.5);
  assert.equal(result.totalCost, 13375);
  assert.equal((await request('/estimate', 'POST', { ...body, newScreens: -1 })).status, 400);
  assert.equal((await request('/estimate', 'POST', { ...body, rateCard: {} })).status, 400);
  const precise = await (await request('/estimate', 'POST', { changeName: 'Rounding', newScreens: 1, rateCard: { ...rates, newScreen: { label: 'New screen', hoursPerUnit: 1.005, dayRate: 100 } } })).json();
  assert.equal(precise.totalHours, 1.01);
  assert.equal(precise.totalCost, 12.63);
});
test('CRUD preserves files, IDs and creation dates across updates and reloads', async t => {
  const { request, dataDir } = await fixture(t);
  const bodies = {
    estimates: { changeName: 'Migration test', estimateLevel: 'Level 1', featureName: 'Feature', payload: { service: { totalPersonDays: 42 } } },
    actuals: { featureName: 'Feature', changeName: 'Migration test', technologyChannel: 'Service', actualsSprints: '2', numberOfPersonDays: '22' },
    relationships: { sourceKey: 'estimate:a', targetKey: 'actual:b', relationshipType: 'custom', notes: 'Linked' },
  };
  for (const [resource, body] of Object.entries(bodies)) {
    const response = await request(`/${resource}`, 'POST', body);
    assert.equal(response.status, 201);
    const record = await response.json();
    assert.ok(record.id);
    if (resource === 'relationships') assert.equal(record.relationshipType, 'direct');
    if (resource === 'actuals') { assert.equal(record.technology, 'Service'); assert.equal(record.numberOfSprints, '2'); }
    const updated = await (await request(`/${resource}/${record.id}`, 'PUT', body)).json();
    assert.equal(updated.createdAt, record.createdAt);
    assert.equal(updated.id, record.id);
    const file = path.join(dataDir, resource === 'estimates' ? 'saved-estimates.json' : `${resource}.json`);
    assert.deepEqual(new JsonStore(file).get(record.id), updated);
    assert.equal((await request(`/${resource}/${record.id}`, 'DELETE')).status, 204);
    assert.equal((await request(`/${resource}/${record.id}`)).status, 404);
  }
  assert.equal((await request('/estimates', 'POST', { changeName: ' ', estimateLevel: 'Level 0', payload: {} })).status, 400);
  assert.equal((await request('/missing')).status, 404);
});
test('existing Java JSON and corrupt stores are handled without data loss', async t => {
  const { dataDir, request } = await fixture(t);
  const file = path.join(dataDir, 'saved-estimates.json');
  const record = { id: 'old-id', changeName: 'Existing', estimateLevel: 'Level 0', createdAt: '2026-06-01T12:00:00Z', updatedAt: '2026-06-01T12:00:00Z', payload: { nested: [1, 2] } };
  writeFileSync(file, JSON.stringify([record]));
  assert.deepEqual(await (await request('/estimates/old-id')).json(), record);
  writeFileSync(file, 'invalid json');
  assert.throws(() => new JsonStore(file).save({ changeName: 'Do not overwrite' }));
  assert.equal(readFileSync(file, 'utf8'), 'invalid json');
});
const saved = (name, days, actualDays, type = 'service') => ({ id: name, changeName: name, estimateLevel: 'Level 0', updatedAt: '2026-06-01T12:00:00Z', payload: { type, totalPersonDays: days, ...(actualDays === undefined ? {} : { actualPersonDays: actualDays }) } });
const reviewRequest = { changeName: 'Current Change', estimateLevel: 'Level 0', estimateType: 'service', currentEstimate: { totalPersonDays: 100 } };
test('review selects three comparable estimates, prioritises actuals, and isolates areas', () => {
  const result = reviewEstimate(reviewRequest, [saved('Very Far', 400), saved('Close Three', 108), saved('Close Two', 103), saved('Closest', 98), saved('Close Actual', 145, 150), saved('Other area', 100, 110, 'native')], []);
  assert.deepEqual(result.similarEstimates.map(item => item.changeName), ['Close Actual', 'Closest', 'Close Two']);
  assert.match(result.actualsInsight, /150.0 PD/);
  assert.ok(result.generatedAt);
  const multiArea = { ...saved('Multi', 200), payload: { service: { type: 'service', totalPersonDays: 210 }, native: { estimate: { type: 'native', totalPersonDays: 80, actualPersonDays: 90 } } } };
  const nativeResult = reviewEstimate({ ...reviewRequest, estimateType: 'native', currentEstimate: { totalPersonDays: 85 } }, [multiArea], []);
  assert.equal(nativeResult.similarEstimates[0].estimatedPersonDays, 80);
  assert.equal(nativeResult.similarEstimates[0].actualPersonDays, 90);
});
test('review calibrates using stored release actuals and complexity matches', () => {
  const actuals = [{ changeName: 'Digital Inbox', technologyChannel: 'Native', actualsSprints: '6.0' }];
  const result = reviewEstimate({ ...reviewRequest, changeName: 'Digital Inbox', estimateType: 'native', currentEstimate: { totalPersonDays: 70 } }, [saved('Digital Inbox', 65, undefined, 'native')], actuals);
  assert.equal(result.similarEstimates[0].actualPersonDays, 60);
  assert.match(result.actualsInsight, /60.0 PD.*stored release actual/);
  const complex = saved('Large', 400);
  complex.payload.factors = [{ selection: 'High' }, { selection: 'Complex' }];
  const complexityResult = reviewEstimate({ ...reviewRequest, currentEstimate: { totalPersonDays: 100, factors: complex.payload.factors } }, [complex], []);
  assert.equal(complexityResult.similarEstimates.length, 1);
  const empty = reviewEstimate({ ...reviewRequest, currentEstimate: {} }, [], []);
  assert.equal(empty.riskFlags.length, 3);
});
test('review API validates input and returns the existing response contract', async t => {
  const { request } = await fixture(t);
  assert.equal((await request('/ai/estimate-review', 'POST', {})).status, 400);
  const response = await request('/ai/estimate-review', 'POST', reviewRequest);
  assert.equal(response.status, 200);
  const review = await response.json();
  assert.ok(review.generatedAt);
  assert.deepEqual(review.similarEstimates, []);
});
