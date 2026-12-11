import { BackButton } from "./back-button.js";
import React, { useEffect, useRef, useState } from 'react';
import { buildAnalysis, levels, labels, median } from './analysis-data.js';
const h = React.createElement;
const fmt = value => value === null || !Number.isFinite(value) ? '—' : value.toLocaleString('en-GB', { maximumFractionDigits: 1 });
const signed = value => value === null ? '—' : `${value > 0 ? '+' : ''}${fmt(value)}%`;
const colors = { 'Level 0':'#97602b', 'Level 1':'#357e99', 'Level 2':'#233f75', Actual:'#bd4b60' };
function Plot({ points, xLabel, yLabel, parity=false }) {
  if (!points.length) return h('p', { className:'analysis-empty' }, 'No comparable data for this selection.');
  const w=600, height=320, left=65, right=25, top=25, bottom=60;
  const maxX = Math.max(1,...points.map(p=>p.x), ...(parity ? points.map(p=>p.y) : []))*1.1;
  const maxY = parity ? maxX : Math.max(1,...points.map(p=>p.y))*1.1;
  const x=value=>left+value/maxX*(w-left-right), y=value=>height-bottom-value/maxY*(height-top-bottom);
  return h('svg',{viewBox:`0 0 ${w} ${height}`,role:'img','aria-label':`${yLabel} versus ${xLabel}. ${points.length} points. Hover or focus a point for details.`},
    [0,0.25,0.5,0.75,1].map((t,i)=>h('g',{key:i},
      h('line',{x1:left,y1:y(maxY*t),x2:w-right,y2:y(maxY*t),stroke:'#dce4eb'}),
      h('text',{x:left-8,y:y(maxY*t)+4,textAnchor:'end'},fmt(maxY*t)),
      h('text',{x:x(maxX*t),y:height-bottom+22,textAnchor:'middle'},fmt(maxX*t)))),
    parity ? h('line',{x1:x(0),y1:y(0),x2:x(maxX),y2:y(maxY),stroke:'#7a8997',strokeDasharray:'5 5'}) : null,
    points.map((point,i)=>h('circle',{key:i,cx:x(point.x),cy:y(point.y),r:5,fill:colors[point.series],opacity:0.8,tabIndex:0,'aria-label':point.title},h('title',null,point.title))),
    h('text',{x:w/2,y:height-8,textAnchor:'middle'},xLabel),h('text',{transform:`translate(16 ${height/2}) rotate(-90)`,textAnchor:'middle'},yLabel));
}
function Legend({ actual=false }) { return h('div',{className:'analysis-legend'},[...levels,...(actual?['Actual']:[])].map(level=>h('span',{key:level},h('i',{style:{background:colors[level]}}),level))); }
function Movement({ pairs }) {
  const groups = [['Level 0','Level 1'],['Level 1','Level 2'],['Level 0','Level 2']].map(([from,to])=>{const sample=pairs.filter(pair=>pair.from.level===from&&pair.to.level===to&&pair.percent!==null);return {name:`${from} → ${to}`,n:sample.length,value:median(sample.map(pair=>pair.percent))};});
  const max=Math.max(10,...groups.map(group=>Math.abs(group.value||0)));
  return h('div',null,groups.map(group=>h('div',{className:'movement-row',key:group.name},h('strong',null,group.name),h('div',{className:'movement-track'},h('span',{className:'movement-zero'}),group.value!==null?h('span',{className:'movement-bar',style:{left:group.value<0?`${50-Math.abs(group.value)/max*48}%`:'50%',width:`${Math.max(0.4,Math.abs(group.value)/max*48)}%`,background:group.value>0?'#bd4b60':'#357e99'}}):null),h('span',null,`${signed(group.value)} · n=${group.n}`))),h('p',{className:'analysis-note'},'Median percentage change for matched pairs. Left = estimate reduced; right = estimate increased. Each transition uses its own matched sample.'));
}
export function GraphicalAnalysis({records,actuals,links,loading,error,onRetry,onBack}) {
  const [area,setArea]=useState('all'), [sizeArea,setSizeArea]=useState('native'), [sizeLevel,setSizeLevel]=useState('Level 2');
  const title=useRef(null); useEffect(()=>{title.current?.focus();window.scrollTo(0,0);},[]);
  const data=buildAnalysis(records,actuals,links,area), sizeData=buildAnalysis(records,actuals,links,sizeArea);
  const sized=sizeData.rows.filter(row=>row.level===sizeLevel&&row.size!==null);
  const points=data.comparisons.map(pair=>({x:pair.estimate.pd,y:pair.actual.pd,series:pair.estimate.level,title:`${pair.estimate.name} (${labels[pair.estimate.area]}, ${pair.estimate.level}): estimate ${fmt(pair.estimate.pd)} PD; actual ${fmt(pair.actual.pd)} PD; ${signed(pair.percent)}; matched by ${pair.method}`}));
  const sizePoints=sized.flatMap(row=>{const pair=sizeData.comparisons.find(pair=>pair.estimate.key===row.key);return [{x:row.size,y:row.pd,series:row.level,title:`${row.name}: size ${row.size}; ${row.level} ${fmt(row.pd)} PD`},...(pair?[{x:row.size,y:pair.actual.pd,series:'Actual',title:`${row.name}: estimated size ${row.size}; actual ${fmt(pair.actual.pd)} PD`}]:[])];});
  const select=(label,value,setter,options)=>h('label',{className:'field'},h('span',null,label),h('select',{value,onChange:e=>setter(e.target.value)},options.map(([key,text])=>h('option',{key,value:key},text))));
  const card=(name,copy,body)=>h('section',{className:'card analysis-chart'},h('h2',null,name),h('p',null,copy),body);
  const table=(headers,rows)=>h('div',{className:'manager-table-wrap'},h('table',{className:'manager-table'},h('thead',null,h('tr',null,headers.map(text=>h('th',{key:text,scope:'col'},text)))),h('tbody',null,rows.map((row,i)=>h('tr',{key:i},row.map((cell,j)=>h('td',{key:j},cell)))))));
  return h('main',{className:'page-shell analysis-page'},
    h(BackButton,{onClick:onBack}),
    h('section',{className:'card catalogue-intro'},h('p',{className:'eyebrow'},'Estimate Admin'),h('h1',{ref:title,tabIndex:-1},'Graphical Analysis'),h('p',null,'Understand how estimates evolve, where delivery differs from the plan, and how change size relates to effort.'),
      h('details',null,h('summary',null,'How comparisons are made'),h('p',null,'Effort uses total person days before innovation savings. Matches require the same technology, using explicit links first, then change name, feature reference, or feature name. Matches must be unique in both directions at each level; ambiguous matches are excluded. The latest revision of an identically named estimate is retained at each level. Feature matches should be reviewed for equivalent scope.'),h('p',null,'Actuals require an explicit person-day value; sprint counts are not converted into person days. Missing values are excluded, and zero estimates are excluded from percentage statistics. Positive variance means actual effort exceeded the estimate. Size uses numeric saved screen or service counts only; ranges such as 1–2 are excluded. Size is estimated scope, not measured delivered scope. Small samples and scope changes can distort comparisons.'))),
    h('section',{className:'card catalogue-toolbar'},select('Analysis technology',area,setArea,[['all','All technologies'],...Object.entries(labels)]),h('button',{className:'secondary-button',onClick:onRetry,disabled:loading},'Refresh analysis')),
    error?h('p',{className:'error-text',role:'alert'},error):null,
    loading?h('p',{role:'status'},'Loading estimates and actuals…'):h(React.Fragment,null,
      h('div',{className:'analysis-summary',role:'status'},[['Estimates analysed',data.rows.length],['Phase comparisons',data.phases.length],['Actuals matched',new Set(data.comparisons.map(pair=>pair.actual.key)).size],['Actuals without a match',data.unmatched]].map(([label,value])=>h('div',{className:'card',key:label},h('strong',null,value),h('span',null,label)))),
      h('div',{className:'analysis-grid'},
        card('1. Estimate movement between phases','Compare the same change at successive levels, rather than comparing unrelated portfolio averages.',h(Movement,{pairs:data.phases})),
        card('2. Actual effort versus estimate','Each point is a matched change and estimate level. Above the diagonal means more effort than estimated; below means less.',h(React.Fragment,null,h(Legend,{}),h(Plot,{points,xLabel:'Estimated effort (PD)',yLabel:'Actual effort (PD)',parity:true})))),
      card('3. Accuracy by estimate level','Median signed variance shows bias. Median absolute percentage error shows typical error regardless of direction. Lower absolute error is better; samples may differ by level.',table(['Level','Matched sample','Median variance','Median absolute error','Within ±20%'],data.accuracy.map(row=>[row.level,row.n,signed(row.bias),row.error===null?'—':`${fmt(row.error)}%`,row.within===null?'—':`${fmt(row.within)}%`]))),
      card('4. Change size versus estimated and actual effort','Keep technologies separate: screens and impacted services are different units. Compare actuals against the size captured in the selected estimate level.',h(React.Fragment,null,h('div',{className:'analysis-size-filters'},select('Size technology',sizeArea,setSizeArea,Object.entries(labels)),select('Size estimate level',sizeLevel,setSizeLevel,levels.map(level=>[level,level]))),h(Legend,{actual:true}),h(Plot,{points:sizePoints,xLabel:sizeArea==='service'?'Impacted services (count)':'Screens (count)',yLabel:'Effort (PD)'}),h('p',{className:'analysis-note'},`${sized.length} estimates with numeric size; ${sizePoints.length-sized.length} matched actuals. Size filters apply only to this chart.`),h('details',null,h('summary',null,'View size data'),table(['Change','Technology','Level','Size','Estimate PD','Actual PD'],sized.map(row=>[row.name,labels[row.area],row.level,row.size,fmt(row.pd),fmt(sizeData.comparisons.find(pair=>pair.estimate.key===row.key)?.actual.pd ?? null)]))))),
      card('Matched records and variance','Review the source changes and matching basis before using these statistics for planning.',h(React.Fragment,null,h('details',null,h('summary',null,`Phase comparisons (${data.phases.length})`),table(['Change','Technology','From','To','From PD','To PD','Change','Match basis'],data.phases.map(pair=>[`${pair.from.name} → ${pair.to.name}`,labels[pair.from.area],pair.from.level,pair.to.level,fmt(pair.from.pd),fmt(pair.to.pd),signed(pair.percent),pair.method]))),h('details',null,h('summary',null,`Estimate versus actual comparisons (${data.comparisons.length})`),table(['Estimate / Actual','Technology','Level','Estimate PD','Actual PD','Variance PD','Variance %','Match basis'],data.comparisons.map(pair=>[`${pair.estimate.name} / ${pair.actual.name}`,labels[pair.estimate.area],pair.estimate.level,fmt(pair.estimate.pd),fmt(pair.actual.pd),fmt(pair.delta),signed(pair.percent),pair.method]))),!data.comparisons.length?h('p',null,'No unambiguous actuals matches. Add person days and link records in Manage Estimates to enable comparisons.'):null))));
}
