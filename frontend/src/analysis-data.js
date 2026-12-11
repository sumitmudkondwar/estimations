const areas = ['service', 'native', 'react'];
export const levels = ['Level 0', 'Level 1', 'Level 2'];
export const labels = { service: 'Services', native: 'Native', react: 'React' };
const clean = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const nameKey = value => clean(String(value || '').toLowerCase().replace(/\b(services?|native|react|app|changes?)\b/g, ''));
const numeric = value => value !== null && value !== undefined && String(value).trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
export const median = values => { if (!values.length) return null; const a = [...values].sort((a,b) => a-b), m = Math.floor(a.length/2); return a.length % 2 ? a[m] : (a[m-1]+a[m])/2; };
export function analysisRows(records) {
  const rows = records.flatMap(record => areas.flatMap(area => {
    const node = record.payload?.[area], form = node?.formData || {}, estimate = node?.estimate;
    const pd = numeric(estimate?.totalPersonDays), level = record.estimateLevel || record.payload?.estimateLevel;
    if (pd === null || !levels.includes(level)) return [];
    const shared = record.payload?.service?.formData || {};
    return [{ record, key: `estimate-${record.id}-${area}`, area, level, pd,
      name: record.changeName || estimate.changeName || 'Unnamed change',
      feature: record.featureName || form.featureName || shared.featureName || '',
      reference: record.featureReference || form.featureReference || shared.featureReference || '',
      size: numeric(form[area === 'service' ? 'impactedServices' : area === 'native' ? 'nativeScreens' : 'reactScreens']) }];
  }));
  // Keep only the latest revision of an identically named change at a given level/channel.
  const latest = new Map();
  for (const row of rows) { const key = `${row.area}:${row.level}:${nameKey(row.name)}`; const old = latest.get(key); if (!old || (row.record.updatedAt || row.record.createdAt || '') > (old.record.updatedAt || old.record.createdAt || '')) latest.set(key,row); }
  return [...latest.values()];
}
function match(row, candidates, links) {
  const sameArea = candidates.filter(other => other.area === row.area);
  const explicit = sameArea.filter(other => links.some(link => (link.sourceKey === row.key && link.targetKey === other.key) || (link.targetKey === row.key && link.sourceKey === other.key)) || row.linkedId === other.record?.id || other.linkedId === row.record?.id);
  if (row.linkedId) return explicit.length === 1 ? { row: explicit[0], method: 'Explicit link' } : null;
  const tests = [explicit, sameArea.filter(other => nameKey(other.name) && nameKey(other.name) === nameKey(row.name)), sameArea.filter(other => clean(row.reference) && clean(row.reference) === clean(other.reference)), sameArea.filter(other => clean(row.feature) && clean(row.feature) === clean(other.feature))];
  for (let i=0;i<tests.length;i++) if (tests[i].length) return tests[i].length === 1 ? { row: tests[i][0], method: ['Explicit link','Change name','Feature reference','Feature name'][i] } : null;
  return null;
}
export function buildAnalysis(records, actualRecords, links = [], area = 'all') {
  const rows = analysisRows(records).filter(row => area === 'all' || row.area === area);
  const actuals = actualRecords.flatMap(record => {
    const technology = String(record.linkedEstimateType || record.technologyChannel || record.technology || '').toLowerCase();
    const area = technology.includes('service') ? 'service' : technology.includes('native') ? 'native' : technology.includes('react') ? 'react' : '';
    const pd = numeric(record.numberOfPersonDays);
    return pd === null || !area ? [] : [{ key: `actual-${record.id}`, record, area, pd, name: record.changeName || record.description || '', feature: record.featureName || '', reference: record.featureReference || record.dpmDigiLink || '', linkedId: record.linkedEstimateId || '' }];
  }).filter(row => area === 'all' || row.area === area);
  const phases = [];
  for (const [from,to] of [['Level 0','Level 1'],['Level 1','Level 2'],['Level 0','Level 2']]) {
    const left = rows.filter(row => row.level === from), right = rows.filter(row => row.level === to);
    for (const row of left) { const found = match(row,right,links); if (found && match(found.row,left,links)?.row.key === row.key) phases.push({ from:row, to:found.row, method:found.method, delta:found.row.pd-row.pd, percent:row.pd > 0 ? (found.row.pd-row.pd)/row.pd*100 : null }); }
  }
  const comparisons = [];
  for (const level of levels) {
    const estimates = rows.filter(row => row.level === level);
    for (const actual of actuals) {
      const candidates = actual.record.linkedEstimateLevel && actual.linkedId && actual.record.linkedEstimateLevel !== level ? [] : estimates;
      const found = match(actual,candidates,links);
      if (found && match(found.row,actuals,links)?.row.key === actual.key) comparisons.push({ estimate:found.row, actual, method:found.method, delta:actual.pd-found.row.pd, percent:found.row.pd > 0 ? (actual.pd-found.row.pd)/found.row.pd*100 : null });
    }
  }
  const accuracy = levels.map(level => { const sample = comparisons.filter(pair => pair.estimate.level === level && pair.percent !== null); return { level, n:sample.length, bias:median(sample.map(pair=>pair.percent)), error:median(sample.map(pair=>Math.abs(pair.percent))), within:sample.length ? sample.filter(pair=>Math.abs(pair.percent)<=20).length/sample.length*100 : null }; });
  return { rows, actuals, phases, comparisons, accuracy, unmatched: actuals.filter(row => !comparisons.some(pair=>pair.actual.key===row.key)).length };
}
