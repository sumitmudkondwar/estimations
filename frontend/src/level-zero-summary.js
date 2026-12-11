// Combined effort is the sum of selected technologies, never a sum of durations.
export function combineTechnologyEffort(rows) {
  if (!rows.length || rows.some(row => row.stale || !row.result || ['totalPersonDays','rangeMin','rangeMax'].some(key => typeof row.result[key] !== 'number' || !Number.isFinite(row.result[key])))) return null;
  const sum = key => Math.round(rows.reduce((total,row)=>total+row.result[key],0)*100)/100;
  return { totalPersonDays:sum('totalPersonDays'), rangeMin:sum('rangeMin'), rangeMax:sum('rangeMax'), technologyCount:rows.length };
}
