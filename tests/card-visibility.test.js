import test from 'node:test';
import assert from 'node:assert/strict';
import {normaliseProject,cardProject,filterProjects,sortProjects,SORTS} from '../lib/project.js';

const base={name:'Secret Towers',location:'Batu Kawan',type:'Condominium',mode:'New launch',developer:'Hidden Developer Sdn Bhd',tenure:'Freehold',price:512345,priceMax:888777,maintenance:0.42,vp:'Q3 2028',construction:'Under construction',status:'Published',
 units:[{name:'Type A',price:512345,size:987,bedrooms:'3',bathrooms:'2'},{name:'Type B',price:888777,size:1234,bedrooms:'4',bathrooms:'3'}]};
const allHidden={location:false,type:false,mode:false,price:false,developer:false,tenure:false,construction:false,vp:false,maintenance:false,unitPrice:false,unitSize:false,unitBedrooms:false,unitBathrooms:false};

test('card output keeps shown fields when nothing is hidden',()=>{
 const card=cardProject(normaliseProject(base,'a'));
 assert.equal(card.maintenanceBasis,'per_sqft'); assert.equal(card.developer,'Hidden Developer Sdn Bhd');assert.equal(card.price,512345);assert.equal(card.tenure,'Freehold');assert.equal(card.tag,'Freehold');
 assert.deepEqual(card.units[0],{size:987,bedrooms:'3',bathrooms:'2'});
});

test('hidden fields are absent from card output and its serialised form',()=>{
 const card=cardProject(normaliseProject({...base,fieldVisibility:allHidden},'a'));
 for(const key of ['location','type','mode','price','priceMax','developer','tenure','tag','construction','vp','maintenance','maintenanceBasis'])assert.equal(card[key],null,key);
 for(const unit of card.units)assert.deepEqual(unit,{size:null,bedrooms:null,bathrooms:null});
 const json=JSON.stringify(card);
 for(const secret of ['Hidden Developer','Freehold','512345','888777','Batu Kawan','Condominium','New launch','Q3 2028','Under construction','0.42','987','1234'])assert.ok(!json.includes(secret),secret);
 assert.equal(card.name,'Secret Towers');
});

test('a layout-derived starting price is hidden with the layout prices',()=>{
 const card=cardProject(normaliseProject({...base,price:null,priceMax:null,fieldVisibility:{unitPrice:false}},'a'));
 assert.equal(card.price,null);assert.equal(card.priceMax,null);
});

test('hiding the unit layouts section drops every unit from the card',()=>{
 const card=cardProject(normaliseProject({...base,sectionVisibility:{units:false}},'a'));
 assert.deepEqual(card.units,[]);assert.ok(!JSON.stringify(card).includes('987'));
});

test('filters and sorting treat hidden values as unknown without crashing',()=>{
 const shown=cardProject(normaliseProject({...base,name:'Shown'},'shown'));
 const hidden=cardProject(normaliseProject({...base,name:'Hidden',fieldVisibility:allHidden},'hidden'));
 const ids=list=>list.map(p=>p.id);
 assert.deepEqual(ids(filterProjects([hidden,shown],{location:'batu'})),['shown']);
 assert.deepEqual(ids(filterProjects([hidden,shown],{minimum:100000})),['shown']);
 assert.deepEqual(ids(filterProjects([hidden,shown],{type:'group:Apartment'})),['shown']);
 assert.deepEqual(ids(filterProjects([hidden,shown],{type:'group:Landed'})),[]);
 assert.deepEqual(ids(filterProjects([hidden,shown],{more:{developer:'hidden',tenure:'Freehold',beds:'3',sizeMin:'900'}})),['shown']);
 assert.deepEqual(ids(filterProjects([hidden,shown],{})),['hidden','shown']);
 for(const [order] of SORTS){const sorted=ids(sortProjects([hidden,shown],order));assert.equal(sorted.length,2,order);if(!order.startsWith('name')&&order!=='newest')assert.deepEqual(sorted,['shown','hidden'],order)}
});
