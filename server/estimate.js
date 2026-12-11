import Decimal from 'decimal.js';

export const badRequest = message => Object.assign(new Error(message), { status: 400 });
export function required(body, fields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw badRequest('A JSON object is required');
  for (const field of fields) {
    if (typeof body[field] !== 'string' || !body[field].trim()) throw badRequest(`${field} is required`);
  }
}
export function calculateEstimate(body) {
  required(body, ['changeName']);
  const pairs = { newScreen: 'newScreens', modifyScreen: 'modifiedScreens', newService: 'newServices', modifyService: 'modifiedServices', sorIntegration: 'sorIntegrationPoints' };
  const lineItems = [];
  for (const [key, field] of Object.entries(pairs)) {
    const quantity = body[field] ?? 0;
    if (!Number.isSafeInteger(quantity) || quantity < 0) throw badRequest(`${field} must be a non-negative integer`);
    const item = body.rateCard?.[key];
    required(item, ['label']);
    for (const field of ['hoursPerUnit', 'dayRate']) {
      if (typeof item[field] !== 'number' || !Number.isFinite(item[field]) || item[field] < 0) throw badRequest(`${key}.${field} must be a non-negative number`);
    }
    if (!quantity) continue;
    const hours = new Decimal(item.hoursPerUnit).times(quantity).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    const cost = hours.div(8).toDecimalPlaces(4, Decimal.ROUND_HALF_UP).times(item.dayRate).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    lineItems.push({ key, label: item.label, quantity, hoursPerUnit: new Decimal(item.hoursPerUnit).toDecimalPlaces(2).toNumber(), dayRate: new Decimal(item.dayRate).toDecimalPlaces(2).toNumber(), totalHours: hours.toNumber(), totalCost: cost.toNumber() });
  }
  const totalHours = lineItems.reduce((sum, item) => sum.plus(item.totalHours), new Decimal(0));
  return { changeName: body.changeName, lineItems, totalHours: totalHours.toNumber(), totalDays: totalHours.div(8).toDecimalPlaces(2).toNumber(), totalCost: lineItems.reduce((sum, item) => sum.plus(item.totalCost), new Decimal(0)).toNumber() };
}
