import { BackButton } from "./back-button.js";
import React,{useEffect,useRef} from 'react';
const h=React.createElement;
export function AboutPage({onBack}) {
  const title=useRef(null);
  useEffect(()=>{title.current?.focus();window.scrollTo(0,0);},[]);
  const placeholder=(label,description)=>h('div',{className:'about-placeholder',key:label},h('dt',null,label),h('dd',null,h('span',{className:'about-pending'},'To be provided'),h('p',null,description)));
  return h('main',{className:'page-shell about-page'},
    h(BackButton,{onClick:onBack}),
    h('header',{className:'card catalogue-intro'},h('p',{className:'eyebrow'},'Catalogue and Guides'),h('h1',{ref:title,tabIndex:-1},'About'),h('p',null,'The process, people and engineering guidance behind the Estimating Tool.'),h('p',{className:'about-note'},'These reference details will be added when available.')),
    h('section',{className:'card about-section','aria-labelledby':'about-sop'},h('h2',{id:'about-sop'},'Estimating SOP'),h('p',null,'The Standard Operating Procedure will describe how estimates are prepared, reviewed, approved and maintained.'),h('dl',null,
      placeholder('SOP document','Link to the approved Estimating Standard Operating Procedure.'),
      placeholder('Process owner','The team or person responsible for maintaining the SOP.'),
      placeholder('Review and approval process','Required review steps, approval responsibilities and the process for keeping estimates current.'))),
    h('section',{className:'card about-section','aria-labelledby':'about-contacts'},h('h2',{id:'about-contacts'},'Contacts'),h('p',null,'Contact details for help with estimating, tool support and reviews.'),h('dl',null,
      placeholder('Estimating guidance','Contact name, team and email or channel for estimating questions.'),
      placeholder('Tool support','Contact name, team and email or channel for tool issues.'),
      placeholder('Estimate reviews','Contact or forum for reviewing and challenging estimates.'))),
    h('section',{className:'card about-section','aria-labelledby':'about-practice'},h('h2',{id:'about-practice'},'Engineering Practice'),h('p',null,'Links to the Engineering Practice and the standards that support consistent estimation.'),h('dl',null,
      placeholder('Engineering Practice link','Link to the Engineering Practice home page or knowledge hub.'),
      placeholder('Practice guidance and standards','Links to relevant engineering standards, delivery guidance and reusable estimating resources.'))));
}
