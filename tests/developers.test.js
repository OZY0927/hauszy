import test from 'node:test';
import assert from 'node:assert/strict';
import {groupDevelopers,developerRecord,developerProblem,publicDeveloperRecord,awardsNewestFirst,projectDeveloper} from '../lib/developers.js';
import {validateUploadRequest} from '../lib/storage-upload.js';

test('projects link to developer profiles by name, and typed names without a profile are listed',()=>{
 const list=groupDevelopers([{id:'d1',name:'Eco World'}],[{id:'p1',name:'Beta',developer:'eco  world'},{id:'p2',name:'Alpha',developer:'Eco World.'},{id:'p3',name:'Gamma',developer:'IJM Land'},{id:'p4',name:'Delta',developer:''}]);
 assert.deepEqual(list.map(d=>[d.name,d.id,d.projects.map(p=>p.id)]),[['Eco World','d1',['p2','p1']],['IJM Land',undefined,['p3']]]);
 assert.equal(groupDevelopers([{id:'d2',name:'Solo'}],[])[0].projects.length,0);
});
test('developer records are trimmed and empty awards and previous projects dropped',()=>{
 const record=developerRecord({name:'  Eco   World ',intro:' Hello ',awards:[{year:'2024',title:' Best ',organiser:'Edge'},{year:'2023',title:''}],previousProjects:[{name:' Eco  Botanic ',location:' Johor ',year:'2018',image:'https://x/p.webp'},{name:'No image',location:'',year:'',image:[]},{name:'',location:'KL',year:'2020'}]},{logo:'https://x/logo.webp',photos:[{url:'https://x/a.webp',caption:' Lobby ',file:{}}]});
 assert.deepEqual(record,{name:'Eco World',website:'',yearEstablished:'',headquarters:'',intro:'Hello',history:'',keyPeople:[],logo:'https://x/logo.webp',photos:[{url:'https://x/a.webp',caption:'Lobby'}],awards:[{year:'2024',title:'Best',organiser:'Edge'}],previousProjects:[{name:'Eco Botanic',location:'Johor',year:'2018',image:'https://x/p.webp'},{name:'No image',location:'',year:'',image:''}]});
});
test('a developer profile needs a unique name and an https website',()=>{
 const others=[{key:'eco world',id:'d1'},{key:'ijm land'}];
 assert.match(developerProblem({name:' '},others),/name/);
 assert.match(developerProblem({name:'ECO WORLD'},others),/already exists/);
 assert.equal(developerProblem({name:'IJM Land'},others),'');
 assert.match(developerProblem({name:'New',website:'http://x.com'},others),/https/);
 assert.equal(developerProblem({name:'New',yearEstablished:'1974'},others),'');
 for(const year of ['74','1799','3000','19a4'])assert.match(developerProblem({name:'New',yearEstablished:year},others),/year established/,year);
});
test('developer photos upload to their own folder',()=>{
 assert.equal(validateUploadRequest({folder:'developers/abc_123',contentType:'image/png',size:10}).folder,'developers/abc_123');
 assert.throws(()=>validateUploadRequest({folder:'developers/../profile',contentType:'image/png',size:10}));
});
test('several developers share one Developer field joined with " & "',async()=>{
 const {splitDevelopers,joinDevelopers,filterProjects}=await import('../lib/project.js');
 assert.deepEqual(splitDevelopers(' Eco World  &  IJM Land + Mah Sing / eco world. '),['Eco World','IJM Land','Mah Sing']);
 assert.deepEqual(splitDevelopers('M&A Holdings'),['M&A Holdings']);
 assert.deepEqual(splitDevelopers(''),[]);
 assert.equal(joinDevelopers(['IJM Land','Eco World','ijm land','']),'IJM Land & Eco World');
 const list=groupDevelopers([],[{id:'p1',name:'JV',developer:'Eco World / IJM Land'},{id:'p2',name:'Solo',developer:'IJM Land'}]);
 assert.deepEqual(list.map(d=>[d.name,d.projects.map(p=>p.id)]),[['Eco World',['p1']],['IJM Land',['p1','p2']]]);
 assert.deepEqual(filterProjects([{id:'p1',developer:'Eco World & IJM Land'},{id:'p2',developer:'Mah Sing'}],{more:{developer:'IJM Land'}}).map(p=>p.id),['p1']);
});
test('the public developer copy holds only what project pages show',()=>{
 const record=developerRecord({name:'Eco World',website:'https://eco.com',intro:'Hi',awards:[{year:'2024',title:'Best',organiser:'Edge'}]},{logo:'https://x/l.webp',photos:[{url:'https://x/a.webp'}]});
 assert.deepEqual(publicDeveloperRecord(record),{name:'Eco World',intro:'Hi',logo:'https://x/l.webp',awards:[{year:'2024',title:'Best',organiser:'Edge'}]});
 assert.deepEqual(publicDeveloperRecord({...record,previousProjects:[{name:'Eco Botanic',location:'Johor',year:'2018',image:'https://x/p.webp'}]}).previousProjects,[{name:'Eco Botanic',location:'Johor',year:'2018',image:'https://x/p.webp'}]);
});
test('awards are listed newest first, undated last, ties in entered order',()=>{
 assert.deepEqual(awardsNewestFirst([{year:'2021',title:'A'},{year:'',title:'B'},{year:'2024',title:'C'},{year:'FY2021',title:'D'},{year:'2024',title:''}]).map(a=>a.title),['C','A','D','B']);
});
test('a joint venture is one combined developer: names joined, one intro paragraph each, awards and projects merged',()=>{
 const profiles=[
  {name:'Eco World',intro:'Since 2013.\n\nKnown for townships.',logo:'https://x/eco.webp',awards:[{year:'2020',title:'Old',organiser:'Edge'},{year:'2023',title:'Joint Gold',organiser:'FIABCI'}]},
  {name:'IJM Land',intro:'Part of IJM.',awards:[{year:'2023',title:'joint gold',organiser:'fiabci'},{year:'2024',title:'New',organiser:'BCI'}]},
 ];
 const others=[{id:'p2',developer:'Eco World. & IJM Land'},{id:'p3',developer:'IJM Land'},{id:'p4',developer:'Other'},{id:'p5',developer:'eco world'}];
 const d=projectDeveloper('eco world & IJM Land & Nobody',profiles,others);
 assert.equal(d.name,'Eco World & IJM Land & Nobody');
 assert.equal(d.count,3);
 assert.deepEqual(d.intros,['Since 2013. Known for townships.','Part of IJM.']);
 assert.deepEqual(d.logos,['https://x/eco.webp']);
 assert.deepEqual(d.awards.map(a=>a.title),['New','Joint Gold','Old']);
 assert.deepEqual(d.projects.map(p=>p.id),['p2','p3','p5']);
});
test('a single developer keeps its own profile, and nothing shows without details or other projects',()=>{
 const d=projectDeveloper('Eco World',[{name:'Eco World',intro:'Hi'}],[]);
 assert.deepEqual([d.name,d.count,d.intros,d.projects],['Eco World',1,['Hi'],[]]);
 assert.equal(projectDeveloper('',[],[]),null);
 assert.equal(projectDeveloper('Nobody',[],[{id:'p1',developer:'Other'}]),null);
});
test('a sign inside brackets never splits, and a known developer whose own name has " & " stays whole',async()=>{
 const {splitDevelopers}=await import('../lib/project.js');
 assert.deepEqual(splitDevelopers('Unicorn Salute Sdn Bhd (VST / BSG joint venture)'),['Unicorn Salute Sdn Bhd (VST / BSG joint venture)']);
 assert.deepEqual(splitDevelopers('Eastern & Oriental (E&O)'),['Eastern','Oriental (E&O)']);
 assert.deepEqual(splitDevelopers('Eastern & Oriental (E&O)',['eastern & oriental (e&o)']),['Eastern & Oriental (E&O)']);
 assert.deepEqual(splitDevelopers('MTT Properties & Development Sdn. Bhd. & IJM Land',['MTT Properties & Development Sdn Bhd']),['MTT Properties & Development Sdn. Bhd.','IJM Land']);
 assert.deepEqual(splitDevelopers('BSG + VST',['Other']),['BSG','VST']);
});
test('projects and the Developers tab keep a profiled "A & B" company as one developer',()=>{
 const profiles=[{id:'d1',name:'Eastern & Oriental (E&O)',intro:'Since 1888.'}];
 const list=groupDevelopers(profiles,[{id:'p1',name:'The Lume',developer:'Eastern & Oriental (E&O)'}]);
 assert.deepEqual(list.map(d=>[d.name,d.projects.map(p=>p.id)]),[['Eastern & Oriental (E&O)',['p1']]]);
 const d=projectDeveloper('Eastern & Oriental (E&O)',profiles,[{id:'p2',developer:'Eastern & Oriental (E&O)'}]);
 assert.deepEqual([d.name,d.count,d.intros,d.projects.map(p=>p.id)],['Eastern & Oriental (E&O)',1,['Since 1888.'],['p2']]);
});
test('the developer directory lists named developers and profiles with content, each with a unique slug',async()=>{
 const {developerDirectory,developerFacts,isDeveloperSlug}=await import('../lib/developers.js');
 const profiles=[{id:'d1',name:'Eco World',intro:' Builder ',awards:[{year:'2019',title:'A'},{year:'2023',title:'B'}]},{id:'d2',name:'Empty Co'},{id:'d3',name:'Logo Only',logo:'https://x/l.webp'}];
 const projects=[{id:'p1',name:'Zeta',developer:'Eco World & IJM Land'},{id:'p2',name:'Alpha',developer:'eco world'},{id:'p3',name:'Hidden',developer:null},{id:'p4',name:'Other',developer:'Eco-World'}];
 const list=developerDirectory(profiles,projects);
 assert.deepEqual(list.map(d=>[d.name,d.slug,d.projects.map(p=>p.id)]),[['Eco World','eco-world',['p2','p1']],['Eco-World','eco-world-2',['p4']],['IJM Land','ijm-land',['p1']],['Logo Only','logo-only',[]]]);
 assert.equal(list[0].intro,'Builder');
 assert.deepEqual(list[0].awards.map(a=>a.title),['B','A']);
 assert.deepEqual(developerFacts(list[0]),{awards:2,firstAward:2019,projects:2,previousProjects:0});
 const past=developerDirectory([{name:'Past Only',previousProjects:[{name:'Old',year:'2010',image:'https://x/o.webp'},{name:'',year:'2020'},{name:'Undated'},{name:' New ',year:'2018',location:' Johor '}]}],[]);
 assert.deepEqual(past.map(d=>[d.slug,d.previousProjects.map(p=>[p.name,p.year,p.location])]),[['past-only',[['New','2018','Johor'],['Old','2010',''],['Undated','','']]]]);
 assert.ok(isDeveloperSlug('eco-world-2'));
 assert.ok(!isDeveloperSlug('Eco World')&&!isDeveloperSlug('../x')&&!isDeveloperSlug(''));
});
test('company details and background are trimmed, and copied to the public profile only when filled in',()=>{
 const record=developerRecord({name:'Eco World',yearEstablished:' 2013 ',headquarters:'  Kuala   Lumpur ',history:' Founded in 2013. \n\nListed in 2014. ',keyPeople:[{name:' Liew Kee Sin ',role:' Founder '},{name:'',role:'CEO'}]});
 assert.equal(record.yearEstablished,'2013');
 assert.equal(record.headquarters,'Kuala Lumpur');
 assert.equal(record.history,'Founded in 2013. \n\nListed in 2014.');
 assert.deepEqual(record.keyPeople,[{name:'Liew Kee Sin',role:'Founder'}]);
 const pub=publicDeveloperRecord(record);
 assert.deepEqual([pub.yearEstablished,pub.headquarters,pub.keyPeople.length],['2013','Kuala Lumpur',1]);
 assert.deepEqual(Object.keys(publicDeveloperRecord(developerRecord({name:'Plain'}))),['name','intro','logo','awards']);
});
