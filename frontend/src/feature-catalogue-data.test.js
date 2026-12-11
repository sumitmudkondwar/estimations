import assert from 'node:assert/strict';
import {buildFeatureCatalogue,featureSummary,filterFeatures} from './feature-catalogue-data.js';
const estimate=(id,name,feature,area,level,pd,scope='')=>({id,changeName:name,featureName:feature,estimateLevel:level,payload:{[area]:{formData:{scope,overview:scope},estimate:{totalPersonDays:pd,numberOfEngineers:2}}}});
const records=[
 estimate('closure-react','Close Accounts React','Close Savings Accounts','react','Level 2',196.45,'Close a savings account and transfer the balance using OAuth.'),
 estimate('closure-native','Close Savings Native','Close Savings Accounts','native','Level 2',197.9,'Native entry point for closing savings accounts.'),
 estimate('closure-l0','Close Accounts React','Close Savings Accounts','react','Level 0',175,'Early account closure scope.'),
 estimate('baw-a','BAW Decomm','BAW','service','Level 2',171,'Decommission a legacy service.'),
 estimate('baw-b','BAW Danube','BAW','service','Level 2',71.5,'Change the service integration.')
];
const actuals=[
 {id:'actual-closure',changeName:'Close Accounts React',featureName:'Close Savings Accounts',technology:'React',numberOfPersonDays:'70'},
 {id:'actual-standalone',changeName:'Standalone delivery',featureName:'Standalone delivery',technology:'Service',numberOfPersonDays:'30'},
 {id:'actual-missing',changeName:'No effort captured',featureName:'No effort captured',technology:'Native',numberOfPersonDays:''}
];
const features=buildFeatureCatalogue(records,actuals);
assert.equal(features.reduce((sum,feature)=>sum+feature.actuals.length,0),actuals.length);
assert.equal(new Set(features.flatMap(feature=>feature.actuals.map(row=>row.record.id))).size,actuals.length);
const close=filterFeatures(features,{query:'close savings'}).find(feature=>feature.name==='Close Savings Accounts');
assert.ok(close);assert.ok(close.technologies.includes('react'));assert.ok(close.technologies.includes('native'));
assert.equal(featureSummary(close).find(row=>row.area==='react').stage,'Level 2');
assert.equal(featureSummary(close,'Level 0').find(row=>row.area==='react').estimates[0].pd,175);
assert.equal(close.pairs[0].actual.pd,70);
const combined=filterFeatures(features,{technologies:['native','react']});assert.equal(combined.length,1);
assert.ok(filterFeatures(features,{actualsOnly:true}).every(feature=>feature.actuals.some(row=>row.pd!==null)));
assert.ok(filterFeatures(features,{query:'oauth'}).some(feature=>feature.key===close.key));
const baw=features.find(feature=>feature.name==='BAW');assert.equal(baw.estimates.length,2);assert.equal(featureSummary(baw)[0].estimates.length,2);
console.log('Feature catalogue checks passed: scoped search, technology combinations, phase selection, actuals coverage and separate scope options.');
