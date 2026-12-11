import {analysisRows,buildAnalysis,labels} from './analysis-data.js';
const norm=value=>String(value||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');
export function featureFunction(name) {
  if (/auth|otp|eidv|selfie|mitek/i.test(name)) return 'Identity & authentication';
  if (/migrat|replatform|decomm|exit|ts4/i.test(name)) return 'Migration & platform';
  if (/inbox|notification|push|secure m|preference/i.test(name)) return 'Messaging & preferences';
  if (/defect|remediation|policing|audit|baw/i.test(name)) return 'Controls & remediation';
  if (/account|savings|cass|mortgage|loans|pin|card/i.test(name)) return 'Banking journeys';
  return 'Other features';
}
export function buildFeatureCatalogue(records,actualRecords=[],links=[]) {
  const data=buildAnalysis(records,actualRecords,links), groups=new Map();
  const get=(name)=>{const key=norm(name)||'unnamed';if(!groups.has(key))groups.set(key,{key,name:name||'Unnamed feature',estimates:[],actuals:[],pairs:[]});return groups.get(key);};
  for(const row of analysisRows(records)) {
    const group=get(row.feature||row.name), form=row.record.payload?.[row.area]?.formData||{};
    group.estimates.push({...row,scope:form.scope||'',overview:form.overview||'',form,engineers:row.record.payload[row.area].estimate.numberOfEngineers??form.numberOfEngineers});
    group.pairs.push(...data.comparisons.filter(pair=>pair.estimate.key===row.key));
  }
  for(const actual of actualRecords) {
    const matchedGroups=[...groups.values()].filter(group=>group.pairs.some(pair=>pair.actual.record.id===actual.id));
    const group=matchedGroups.length===1?matchedGroups[0]:get(actual.featureName||actual.changeName||actual.description);
    const raw=actual.numberOfPersonDays, pd=raw!==null&&raw!==undefined&&String(raw).trim()!==''&&Number.isFinite(Number(raw))&&Number(raw)>=0?Number(raw):null;
    const tech=String(actual.technologyChannel||actual.technology||'').toLowerCase();
    const area=tech.includes('service')?'service':tech.includes('native')?'native':tech.includes('react')?'react':'';
    group.actuals.push({record:actual,pd,area,matched:matchedGroups.length===1});
  }
  return [...groups.values()].map(group=>({...group,function:featureFunction(group.name),technologies:[...new Set([...group.estimates.map(row=>row.area),...group.actuals.map(row=>row.area)].filter(Boolean))],searchText:[group.name,...group.estimates.flatMap(row=>[row.name,row.reference,row.scope,row.overview,labels[row.area]]),...group.actuals.flatMap(row=>[row.record.changeName,row.record.featureReference,row.record.description,row.record.comments])].join(' ').toLowerCase()})).sort((a,b)=>a.name.localeCompare(b.name));
}
export function featureSummary(feature,level='all') {
  return feature.technologies.map(area=>{
    const candidates=feature.estimates.filter(row=>row.area===area&&(level==='all'||row.level===level));
    const stage=level==='all'?['Level 2','Level 1','Level 0'].find(level=>candidates.some(row=>row.level===level)):level;
    const estimates=candidates.filter(row=>row.level===stage);
    const actuals=feature.actuals.filter(row=>row.area===area&&row.pd!==null);
    return {area,stage,estimates,actuals};
  });
}
export function filterFeatures(features,{query='',functionName='all',technologies=[],actualsOnly=false,level='all'}={}) {
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return features.filter(feature=>terms.every(term=>feature.searchText.includes(term))&&(functionName==='all'||feature.function===functionName)&&technologies.every(area=>feature.technologies.includes(area))&&(!actualsOnly||feature.actuals.some(row=>row.pd!==null))&&(level==='all'||feature.estimates.some(row=>row.level===level)));
}
