import React from 'react';
const h=React.createElement;
function SectionIcon({id}) {
  const paths = {
    'home-create': ['M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z', 'M14 3v6h6', 'M8 15h8', 'M12 11v8'],
    'home-guidance': ['M12 5C9 3 5 3 2 5v15c3-2 7-2 10 0 3-2 7-2 10 0V5c-3-2-7-2-10 0z', 'M12 5v15', 'M5 8h4', 'M15 8h4', 'M5 12h4', 'M15 12h4'],
    'home-review': ['M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z', 'M7 17v-3', 'M12 17v-6', 'M17 17v-9']
  };
  return h('span',{className:'home-section-icon','aria-hidden':true},h('svg',{viewBox:'0 0 24 24',width:26,height:26,fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round',focusable:'false'},paths[id].map((d,i)=>h('path',{key:i,d}))));
}
export function HomePage({onEstimate,onNavigate}) {
  const action=(title,description,target,level=false)=>h('button',{type:'button',className:'home-action',key:title,onClick:()=>level?onEstimate(target):onNavigate(target)},h('span',{className:'home-action-title'},title),h('span',{className:'home-action-description'},description),h('span',{className:'home-action-arrow','aria-hidden':true},'→'));
  const group=(id,title,description,actions)=>h('section',{className:'home-group','aria-labelledby':id},h('div',{className:'home-group-heading'},h(SectionIcon,{id}),h('div',null,h('h2',{id},title),h('p',null,description))),h('div',{className:'home-group-actions'},actions));
  return h('main',{className:'page-shell home-page'},
    h('h1',{className:'visually-hidden'},'Estimating Tool'),
    h('div',{className:'home-intro'},h('img',{src:'./logo.png?v=4',alt:'EstiMate logo',className:'home-logo'}),h('p',null,'Estimate effort, learn from delivery, and plan with confidence.')),
    h('div',{className:'home-groups'},
      group('home-create','Create a New Estimate','Select the level that fits your stage of planning.',[
        action('Level 0','Early sizing across one or more technologies.','Level 0',true),
        action('Level 1','Detailed scope and delivery assumptions.','Level 1',true),
        action('Level 2','Refine the estimate with delivery evidence.','Level 2',true)
      ]),
      group('home-guidance','Catalogue and Guides','Find comparable features or understand how estimates are calculated.',[
        action('Estimate Catalogue','Find comparable features, scope and delivery evidence.','catalogue'),
        action('Estimate Principles','Calculation rules, assumptions and worked examples.','principles'),
        action('About','Estimating SOP, contacts and Engineering Practice.','about')
      ]),
      group('home-review','Open Existing Estimates and Review','Continue an estimate, compare delivery outcomes or record actual effort.',[
        action('Open Estimate','Find, open, manage and export saved estimates.','admin-workspace'),
        action('Graphical Analysis','Explore estimate trends, accuracy and change size.','graphical-analysis'),
        action('Enter Actuals','Record the effort and timing of delivered changes.','actuals')
      ])
    ));
}
