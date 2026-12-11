import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { JsonStore } from './store.js';
import { required, badRequest, calculateEstimate } from './estimate.js';
import { reviewEstimate } from './review.js';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const fallback = (a, b) => a == null || String(a).trim() === '' ? b : a;
const definitions = {
  estimates: { file: 'saved-estimates.json', required: ['changeName', 'estimateLevel'], fields: ['changeName', 'featureName', 'featureReference', 'featureLink', 'featureNotes', 'estimateLevel', 'payload'] },
  actuals: { file: 'actuals.json', required: ['featureName', 'changeName', 'technologyChannel', 'actualsSprints'], fields: ['serialNumber', 'featureName', 'featureReference', 'featureLink', 'linkedEstimateId', 'linkedEstimateLevel', 'linkedEstimateType', 'changeName', 'dpmDigiLink', 'description', 'technologyChannel', 'actualsSprints', 'technology', 'numberOfSprints', 'numberOfPersonDays', 'duration', 'actualRelease', 'comments'] },
  relationships: { file: 'relationships.json', required: ['sourceKey', 'targetKey', 'relationshipType'], fields: ['sourceKey', 'targetKey', 'relationshipType', 'notes'] },
};
export function createApp({ dataDir = process.env.DATA_DIR || path.join(projectRoot, 'data') } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '20mb' }));
  const stores = Object.fromEntries(Object.entries(definitions).map(([key, value]) => [key, new JsonStore(path.join(dataDir, value.file))]));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok', runtime: 'nodejs' }));
  app.get('/api/rates', (_req, res) => res.json(JSON.parse(readFileSync(path.join(projectRoot, 'frontend/estimate-rates.json'), 'utf8'))));
  app.post('/api/estimate', (req, res) => res.json(calculateEstimate(req.body)));
  app.post('/api/ai/estimate-review', (req, res) => {
    required(req.body, ['changeName', 'estimateLevel', 'estimateType']);
    if (req.body.currentEstimate == null) throw badRequest('currentEstimate is required');
    res.json(reviewEstimate(req.body, stores.estimates.all(), stores.actuals.all()));
  });
  for (const [resource, definition] of Object.entries(definitions)) {
    const store = stores[resource];
    app.get(`/api/${resource}`, (_req, res) => res.json(store.all()));
    app.get(`/api/${resource}/:id`, (req, res) => res.json(store.get(req.params.id)));
    function save(req, res) {
      required(req.body, definition.required);
      if (resource === 'estimates' && req.body.payload == null) throw badRequest('payload is required');
      const fields = Object.fromEntries(definition.fields.map(key => [key, req.body[key] ?? null]));
      for (const [key, value] of Object.entries(fields)) {
        if (key !== 'payload' && value !== null && typeof value !== 'string') throw badRequest(`${key} must be a string`);
      }
      if (resource === 'relationships') fields.relationshipType = 'direct';
      if (resource === 'actuals') {
        for (const [target, source] of [['dpmDigiLink', 'featureReference'], ['description', 'changeName'], ['technologyChannel', 'technology'], ['actualsSprints', 'numberOfSprints'], ['featureReference', 'dpmDigiLink'], ['technology', 'technologyChannel'], ['numberOfSprints', 'actualsSprints']]) fields[target] = fallback(fields[target], fields[source]);
      }
      res.status(req.params.id ? 200 : 201).json(store.save(fields, req.params.id));
    }
    app.post(`/api/${resource}`, save);
    app.put(`/api/${resource}/:id`, save);
    app.delete(`/api/${resource}/:id`, (req, res) => { store.delete(req.params.id); res.sendStatus(204); });
  }
  app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found' }));
  app.use((error, _req, res, _next) => {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ message: status >= 500 ? 'Unable to process the request. Check the server log.' : error.message });
  });
  return app;
}
