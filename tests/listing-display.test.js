import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {autoMysteryName,hasProjectPage,isStandardProject,keepsMysterySlug,mysteryInitial,mysteryKeyFor,mysteryName,mysteryPublicRecord,publicDocId,publicDocIds,publicProjectRecord,slugField} from '../lib/listing-display.js';
import {PENANG_AREAS,penangArea} from '../lib/penang-areas.js';
import {publicationHold,isPublicProject} from '../lib/publication.js';
import {projectSlugCandidate,projectUrlSegment} from '../lib/project-links.js';
import {legacyProjectSlugs} from '../lib/legacy-project-slugs.js';
import {buildProject} from '../lib/project-editor.js';
import {cardProject,filterProjects,normaliseProject} from '../lib/project.js';
import {telegramMessage} from '../lib/telegram.js';
import {listingReturnSnapshot} from '../lib/listing-scroll.js';

// A full admin record with everything a mystery project must keep private.
const secret={
 id:'mystery-1',status:'Published',mystery:true,comingSoon:false,mysteryName:'',mysteryArea:'bayan-lepas',
 name:'Sunway Velocity Penang',displayName:'Velocity Penang',publicSlug:'sunway-velocity-penang-bayan-lepas',mysterySlug:'the-s-residences-bayan-lepas',
 title:'Sunway’s new waterfront icon',developer:'Sunway Property',location:'Jalan Mahsuri, Bayan Lepas',latitude:5.33,longitude:100.29,
 images:['https://example.com/sunway-velocity.jpg'],showroomImages:['https://example.com/showroom.jpg'],videoUrl:'https://youtu.be/sunway',
 facilities:['Sunway infinity pool'],faqs:[{question:'Who is the developer?',answer:'Sunway Property'}],publicSummary:'Sunway summary',
 nearbyAmenities:[{category:'Schools',name:'Sunway school'}],totalUnits:900,towers:2,titleType:'Residential',maintenance:0.4,sinkingFund:'10%',
 type:'Condominium',mode:'New launch',tenure:'Freehold',construction:'Under construction',vp:'Q4 2029',price:650000,priceMax:1200000,
 units:[{name:'Type A',size:1050,bedrooms:'3',bathrooms:'2',carParks:'2',price:650000,floorPlanUrls:['https://example.com/sunway-plan-a.jpg']}],
 sectionVisibility:null,fieldVisibility:null,
};

test('the area list matches the project map areas',()=>{
 const geo=JSON.parse(readFileSync(new URL('../public/map/penang-areas.geojson',import.meta.url),'utf8'));
 const fromMap=geo.features.map(({properties:{id,name,district,label}})=>({id,name,district,label})).sort((a,b)=>a.id.localeCompare(b.id));
 assert.deepEqual([...PENANG_AREAS].sort((a,b)=>a.id.localeCompare(b.id)),fromMap,'Regenerate lib/penang-areas.js from public/map/penang-areas.geojson');
 assert.equal(penangArea('bayan-lepas').name,'Bayan Lepas');
 assert.equal(penangArea('nowhere'),null);
 assert.equal(penangArea(undefined),null);
});

test('the masked name uses the first letter of the real name, skipping a leading "The"',()=>{
 assert.equal(autoMysteryName('Sunway Velocity'),'The S Residences');
 assert.equal(autoMysteryName('the light collection'),'The L Residences');
 assert.equal(autoMysteryName('  Émeraude Residences'),'The E Residences');
 assert.equal(autoMysteryName('8 Gurney'),'The 8 Residences');
 assert.equal(mysteryInitial('槟城花园'),'X','a name without a Latin letter never shows through');
 assert.equal(mysteryName({name:'Sunway Velocity',mysteryName:'  The Q Residences '}),'The Q Residences','the admin can override it');
 assert.equal(mysteryName({name:'Sunway Velocity',mysteryName:'   '}),'The S Residences');
});

test('a mystery project publishes only its masked name and basic facts',()=>{
 const pub=mysteryPublicRecord(secret);
 const text=JSON.stringify(pub);
 for(const leak of ['Sunway','Velocity','Mahsuri','example.com','5.33','100.29','waterfront','infinity','Residential','sunway-velocity'])assert.ok(!text.includes(leak),`public copy leaks "${leak}": ${text}`);
 assert.equal(pub.name,'The S Residences');
 assert.equal(pub.location,'Bayan Lepas');
 assert.equal(pub.mysteryArea,'bayan-lepas');
 assert.equal(pub.publicSlug,'the-s-residences-bayan-lepas');
 assert.equal(pub.status,'Published');
 assert.deepEqual(pub.units,[{name:'Type A',size:1050,bedrooms:'3',bathrooms:'2',price:650000}],'layouts keep size, rooms and price, never floor plans');
 for(const [key,value] of Object.entries({type:'Condominium',mode:'New launch',tenure:'Freehold',construction:'Under construction',vp:'Q4 2029',price:650000,priceMax:1200000}))assert.equal(pub[key],value);
 assert.ok(Object.values(pub).every(value=>value!==undefined),'Firestore rejects undefined values');
 // Normal projects publish the full record, as before.
 const normal={...secret,mystery:false};
 assert.equal(publicProjectRecord(normal),normal);
 assert.equal(publicProjectRecord(secret).name,'The S Residences');
});

test('the public mystery project reads like a project with only the allowed facts',()=>{
 const p=normaliseProject(mysteryPublicRecord(secret),'2f1c5a3e-8b7d-4e21-9c4f-0a6b3d2e1f90'),card=cardProject(p);
 assert.equal(card.name,'The S Residences');
 assert.equal(card.location,'Bayan Lepas');
 assert.equal(card.developer,null);
 assert.deepEqual(card.images,[]);
 assert.ok(!JSON.stringify(card).toLowerCase().includes('mystery'),'the card carries no sign that it is a mystery project');
 assert.equal(card.comingSoon,undefined);
 assert.equal(card.price,650000);
 assert.equal(isPublicProject(p),true);
});

test('coming soon and mystery projects are kept apart from normal ones',()=>{
 assert.equal(isStandardProject({}),true);
 assert.equal(isStandardProject({comingSoon:true}),false);
 assert.equal(isStandardProject({mystery:true}),false);
 assert.equal(hasProjectPage({mystery:true}),true,'a mystery project has a short page');
 assert.equal(hasProjectPage({comingSoon:true}),false,'a coming soon project has none');
 assert.equal(hasProjectPage({comingSoon:true,mystery:true}),false);
 const projects=[{id:'a'},{id:'b',comingSoon:true},{id:'c',mystery:true},{id:'d',comingSoon:true,mystery:true}];
 const ids=kind=>filterProjects(projects,{kind}).map(p=>p.id);
 assert.deepEqual(ids(''),['a','b','c','d']);
 assert.deepEqual(ids('coming-soon'),['b','d'],'coming soon comes first: a project that is both is listed as coming soon');
 assert.deepEqual(ids('mystery'),['a','b','c','d'],'mystery projects have no tab of their own');
 assert.deepEqual(cardProject(normaliseProject({name:'A',comingSoon:true},'x')).comingSoon,true);
 assert.equal(cardProject(normaliseProject({name:'A',comingSoon:true,mystery:true},'x')).comingSoon,true);
});

test('a mystery project may publish despite a publication hold; others may not',()=>{
 const held={name:'A',title:'Retain archived until permission is confirmed',status:'Published'};
 assert.ok(publicationHold(held));
 assert.equal(publicationHold({...held,mystery:true}),'');
});

test('a mystery project has its own address, made from its masked name, never a legacy one',()=>{
 const [legacyId,legacySlug]=Object.entries(legacyProjectSlugs)[0];
 assert.equal(projectUrlSegment({id:legacyId}),legacySlug);
 // Published under its own key (never a legacy ID), a mystery project's address is its masked one, or else the key.
 const key='2f1c5a3e-8b7d-4e21-9c4f-0a6b3d2e1f90';
 assert.equal(projectUrlSegment({id:key,mystery:true,publicSlug:'the-s-residences-bayan-lepas'}),'the-s-residences-bayan-lepas');
 assert.equal(projectUrlSegment({id:key,mystery:true}),key);
 assert.equal(projectSlugCandidate(mysteryPublicRecord(secret)),'the-s-residences-bayan-lepas');
 assert.equal(slugField(secret),'mysterySlug');
 assert.equal(slugField({...secret,mystery:false}),'publicSlug');
 assert.equal(keepsMysterySlug(secret,{...secret,developer:'Someone else'}),true);
 assert.equal(keepsMysterySlug(secret,{...secret,mysteryName:'The Q Residences'}),false,'a new masked name gets a new address');
 assert.equal(keepsMysterySlug(secret,{...secret,mysteryArea:'gelugor'}),false);
 assert.equal(keepsMysterySlug(secret,{...secret,name:'Velocity Towers'}),false,'the automatic initial changed');
 assert.equal(keepsMysterySlug(undefined,secret),false);
});

test('a mystery project is published under its own key, never its real project ID',()=>{
 const [legacyId]=Object.entries(legacyProjectSlugs)[0],key='2f1c5a3e-8b7d-4e21-9c4f-0a6b3d2e1f90';
 const record={...secret,id:legacyId,mysteryKey:key};
 assert.equal(publicDocId(record),key);
 assert.equal(publicDocId({...record,mystery:false}),legacyId);
 assert.throws(()=>publicDocId({...record,mysteryKey:undefined}),/no public key/);
 assert.equal(mysteryKeyFor(record,()=>'new'),key,'the key stays while the project remains a mystery');
 assert.equal(mysteryKeyFor({...record,mystery:false},()=>'new'),'new','turning mystery on again makes a new key');
 assert.equal(mysteryKeyFor(undefined,()=>'new'),'new');
 assert.equal(mysteryKeyFor({...record,mysteryKey:'not-a-key'},()=>'new'),'new');
 assert.match(mysteryKeyFor(undefined),/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
 // Switching either way removes the copy no longer in use.
 assert.deepEqual(publicDocIds({id:legacyId}).filter(id=>id!==publicDocId(record)),[legacyId]);
 assert.deepEqual(publicDocIds(record).filter(id=>id!==publicDocId({...record,mystery:false})),[key]);
 assert.deepEqual(publicDocIds(record,{...record,mysteryKey:'x/y'},null),[legacyId,key]);
 assert.ok(!JSON.stringify(publicProjectRecord(record)).includes(legacyId));
});

test('the editor saves display settings and needs an area for a mystery project',()=>{
 const base={name:'Sunway Velocity',location:'Bayan Lepas'};
 const normal=buildProject(base,[],[],'id');
 assert.equal(normal.comingSoon,false);
 assert.equal(normal.mystery,false);
 assert.equal(normal.mysteryArea,null);
 assert.throws(()=>buildProject({...base,mystery:true},[],[],'id'),/general area/);
 assert.throws(()=>buildProject({...base,mystery:true,mysteryArea:'atlantis'},[],[],'id'),/general area/);
 assert.throws(()=>buildProject({...base,comingSoon:'yes'},[],[],'id'),/coming soon/);
 assert.throws(()=>buildProject({...base,mysteryName:'x'.repeat(81)},[],[],'id'),/masked name/);
 const mystery=buildProject({...base,mystery:true,comingSoon:true,mysteryArea:'bayan-lepas',mysteryName:' The Q Residences '},[],[],'id');
 assert.equal(mystery.mystery,true);
 assert.equal(mystery.comingSoon,true);
 assert.equal(mystery.mysteryName,'The Q Residences');
 // A held record can be published as a mystery project.
 assert.doesNotThrow(()=>buildProject({...base,status:'Published',title:'Keep archived',mystery:true,mysteryArea:'bayan-lepas'},[],[],'id'));
 assert.throws(()=>buildProject({...base,status:'Published',title:'Keep archived'},[],[],'id'),/archived/);
});

test('a mystery enquiry tells the admin how to find the real project',()=>{
 const data={kind:'enquiry',projectId:'mystery-1',name:'Ann',phone:'+60123456789',email:'',note:'',date:'',time:''};
 assert.match(telegramMessage(data,{name:'The S Residences',mystery:true}),/Project: The S Residences \(mystery project: search this name or the project ID in admin\)/);
 assert.match(telegramMessage(data,{name:'Normal'}),/Project: Normal\n/);
});

test('the listing remembers the coming soon tab on return',()=>{
 const raw=JSON.stringify({y:10,visibleCount:9,location:'',type:'',minimum:0,maximum:null,order:'name-asc',view:'grid',savedOnly:false,kind:'coming-soon'});
 assert.equal(listingReturnSnapshot(raw,20).kind,'coming-soon');
});
