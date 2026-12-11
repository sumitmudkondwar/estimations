const lower = value => String(value ?? '').trim().toLowerCase();
const words = value => new Set(lower(value).split(/[^a-z0-9]+/).filter(word => word.length > 2));
const shared = (a, b) => [...a].filter(value => b.has(value)).length;
function numeric(node, keys) {
  if (!node || typeof node !== 'object') return null;
  for (const [key, value] of Object.entries(node)) {
    if (keys.includes(key) && typeof value === 'number' && Number.isFinite(value)) return value;
    const nested = numeric(value, keys);
    if (nested !== null) return nested;
  }
  return null;
}
function typed(node, type) {
  if (!node || typeof node !== 'object') return null;
  if (lower(node.type) === lower(type)) return node;
  for (const child of Object.values(node)) {
    const match = typed(child, type);
    if (match) return match;
  }
  return null;
}
const estimated = node => numeric(node, ['totalPersonDays', 'estimatedPersonDays', 'totalDays', 'personDays']);
const actual = node => numeric(node, ['actualPersonDays', 'actualDays', 'actualTotalPersonDays']);
const selections = node => new Set((Array.isArray(node?.factors) ? node.factors : []).map(factor => lower(factor.selection)).filter(Boolean));
const first = (a, b) => a == null || String(a).trim() === '' ? b : a;
const normalize = value => ({ services: 'service', 'digital service': 'service', 'service change': 'service', 'digital native': 'native', 'digital react': 'react' })[lower(value)] || lower(value);
function actualDays(record) {
  const explicit = record.numberOfPersonDays;
  if (explicit != null && String(explicit).trim() && Number.isFinite(Number(explicit))) return Number(explicit);
  const text = String(first(record.numberOfSprints, record.actualsSprints) ?? '');
  const match = text.match(/(\d+(?:\.\d+)?)\s*sprints?/i) || text.match(/^\s*(\d+(?:\.\d+)?)\s*$/);
  return match ? Number(match[1]) * 10 : null;
}
const recordWords = record => words(['dpmDigiLink', 'featureReference', 'featureName', 'changeName', 'description', 'comments'].map(key => record[key] || '').join(' '));
const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const difference = (current, benchmark) => benchmark === 0 ? 0 : (current - benchmark) / benchmark * 100;

export function reviewEstimate(request, saved, actuals) {
  const currentTotal = numeric(request.currentEstimate, ['totalPersonDays', 'totalDays', 'personDays']);
  const sameType = actuals.filter(record => normalize(first(record.technology, record.technologyChannel)) === normalize(request.estimateType) && actualDays(record) !== null);
  const wordingMatches = sameType.filter(record => shared(recordWords(record), words(request.changeName)) > 0);
  const comparableActuals = wordingMatches.length ? wordingMatches : sameType;
  const matches = saved.flatMap(estimate => {
    const area = typed(estimate.payload, request.estimateType);
    if (!area || lower(estimate.estimateLevel) !== lower(request.estimateLevel)) return [];
    const current = estimated(request.currentEstimate), previous = estimated(area);
    const distance = current === null || previous === null ? Infinity : current === 0 ? previous === 0 ? 0 : Infinity : Math.abs(current - previous) / current;
    const complexity = shared(selections(request.currentEstimate), selections(area));
    if (distance > 0.5 && complexity < 2) return [];
    const wording = shared(words(request.changeName), words(estimate.changeName));
    const reasons = ['same estimate level', 'same estimate type'];
    if (current !== null && previous !== null) reasons.push(distance <= 0.5 ? 'similar size' : 'outside size range');
    if (complexity) reasons.push(`${complexity} shared complexity selection${complexity === 1 ? '' : 's'}`);
    if (wording) reasons.push('similar change wording');
    return [{ estimate, area, distance, complexity, wording, hasActuals: actual(area) !== null, reason: reasons.join(', ') }];
  }).sort((a, b) => Number(b.hasActuals) - Number(a.hasActuals) || a.distance - b.distance || b.complexity - a.complexity || (b.estimate.updatedAt || '').localeCompare(a.estimate.updatedAt || '') || b.wording - a.wording).slice(0, 3);
  const similarEstimates = matches.map(({ estimate, area, reason }) => ({
    id: estimate.id, changeName: estimate.changeName, estimateLevel: estimate.estimateLevel,
    estimatedPersonDays: estimated(area),
    actualPersonDays: actual(area) ?? actualDays(sameType.find(record => shared(recordWords(record), words(estimate.changeName)) > 0) || {}), reason,
  }));
  const historical = similarEstimates.map(item => item.estimatedPersonDays).filter(value => value > 0);
  const savedActuals = matches.map(match => actual(match.area)).filter(value => value > 0);
  const storedActuals = comparableActuals.map(actualDays);
  const allActuals = [...savedActuals, ...storedActuals];
  const recommendations = [], riskFlags = [];
  if (!matches.length) {
    riskFlags.push('No comparable saved estimates were found, so this review has no saved-estimate calibration reference.');
    recommendations.push('Save completed estimates and add actual delivery data so future reviews can calibrate against real outcomes.');
  } else recommendations.push('Review the similar estimates based on size and complexity before committing the number, especially where actuals differ from the original estimate.');
  if (currentTotal === null) riskFlags.push('The current estimate payload does not expose a total person-day value.');
  else if (historical.length) {
    const benchmark = average(historical);
    if (currentTotal > benchmark * 1.25) {
      riskFlags.push(`Current estimate is ${difference(currentTotal, benchmark).toFixed(1)}% above the comparable estimate average.`);
      recommendations.push('Check whether the higher number is justified by complexity, integration, or readiness risk.');
    } else if (currentTotal < benchmark * 0.75) {
      riskFlags.push(`Current estimate is ${Math.abs(difference(currentTotal, benchmark)).toFixed(1)}% below the comparable estimate average.`);
      recommendations.push('Challenge whether scope, testing, third-party impact, or rework risk has been under-represented.');
    } else recommendations.push('The total is broadly aligned to the saved comparable estimates.');
  }
  let actualsInsight = 'Actuals insight is not available yet. Add actual delivery data to saved estimates or release actuals to improve future reviews.';
  if (allActuals.length) {
    const benchmark = average(allActuals);
    const source = `${savedActuals.length} saved-estimate actual data point(s)` + (storedActuals.length ? ` and ${storedActuals.length} stored release actual record(s)` : '');
    actualsInsight = `Comparable actuals average ${benchmark.toFixed(1)} PD` + (currentTotal === null ? '' : `, which is ${difference(currentTotal, benchmark).toFixed(1)}% from the current estimate,`) + ` using ${source}.`;
  } else riskFlags.push('No actual delivery data was found in similar saved estimates or stored release actuals.');
  return {
    summary: `Quality Review for ${request.estimateLevel} ${request.estimateType} estimates: current total is ${currentTotal === null ? 'an unavailable total' : `${currentTotal.toFixed(1)} person-days`}. Found ${matches.length} similar saved ${matches.length === 1 ? 'estimate' : 'estimates'} and ${allActuals.length} actual data ${allActuals.length === 1 ? 'point' : 'points'} available.`,
    recommendations, riskFlags, similarEstimates,
    calibrationInsight: matches.length ? `Calibration uses saved estimates only. This review references ${matches.length} comparable saved estimate(s), with ${allActuals.length} actual delivery data point(s).` : 'Calibration uses saved estimates only. No comparable saved estimates are available for this review yet.',
    actualsInsight, generatedAt: new Date().toISOString(),
  };
}
