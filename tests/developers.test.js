import test from 'node:test';
import assert from 'node:assert/strict';
import {groupDevelopers,developerRecord,developerProblem,publicDeveloperRecord,awardsNewestFirst,projectDevelopers} from '../lib/developers.js';
import {validateUploadRequest} from '../lib/storage-upload.js';

test('projects link to developer profiles by name, and typed names without a profile are listed',()=>{
 const list=groupDevelopers([{id:'d1',name:'Eco World'}],[{id:'p1',name:'Beta',developer:'eco  world'},{id:'p2',name:'Alpha',developer:'Eco World.'},{id:'p3',name:'Gamma',developer:'IJM Land'},{id:'p4',name:'Delta',developer:''}]);
 assert.deepEqual(list.map(d=>[d.name,d.id,d.projects.map(p=>p.id)]),[['Eco World','d1',['p2','p1']],['IJM Land',undefined,['p3']]]);
 assert.equal(groupDevelopers([{id:'d2',name:'Solo'}],[])[0].projects.length,0);
});
test('developer records are trimmed and empty awards dropped',()=>{
 const record=developerRecord({name:'  Eco   World ',intro:' Hello ',awards:[{year:'2024',title:' Best ',organiser:'Edge'},{year:'2023',title:''}]},{logo:'https://x/logo.webp',photos:[{url:'https://x/a.webp',caption:' Lobby ',file:{}}]});
 assert.deepEqual(record,{name:'Eco World',website:'',intro:'Hello',logo:'https://x/logo.webp',photos:[{url:'https://x/a.webp',caption:'Lobby'}],awards:[{year:'2024',title:'Best',organiser:'Edge'}]});
});
test('a developer profile needs a unique name and an https website',()=>{
 const others=[{key:'eco world',id:'d1'},{key:'ijm land'}];
 assert.match(developerProblem({name:' '},others),/name/);
 assert.match(developerProblem({name:'ECO WORLD'},others),/already exists/);
 assert.equal(developerProblem({name:'IJM Land'},others),'');
 assert.match(developerProblem({name:'New',website:'http://x.com'},others),/https/);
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
});
test('awards are listed newest first, undated last, ties in entered order',()=>{
 assert.deepEqual(awardsNewestFirst([{year:'2021',title:'A'},{year:'',title:'B'},{year:'2024',title:'C'},{year:'FY2021',title:'D'},{year:'2024',title:''}]).map(a=>a.title),['C','A','D','B']);
});
test('a project lists each of its developers with the profile and their other projects',()=>{
 const profiles=[{name:'Eco World',intro:'Since 2013',awards:[{year:'2020',title:'Old'},{year:'2023',title:'New'}]}];
 const others=[{id:'p2',developer:'Eco World. & IJM Land'},{id:'p3',developer:'IJM Land'},{id:'p4',developer:'Other'}];
 const list=projectDevelopers('eco world & IJM Land & Nobody',profiles,others);
 assert.deepEqual(list.map(d=>[d.name,d.intro,d.awards.map(a=>a.title),d.projects.map(p=>p.id)]),[['Eco World','Since 2013',['New','Old'],['p2']],['IJM Land','',[],['p2','p3']]]);
 assert.deepEqual(projectDevelopers('',profiles,others),[]);
});
