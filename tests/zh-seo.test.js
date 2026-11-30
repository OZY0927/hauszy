import test from 'node:test';
import assert from 'node:assert/strict';
import {findPlace,placeLabel} from '../lib/place-names.js';
import {projectFaqsZh,projectOverviewZh} from '../lib/project-answers-zh.js';
import {faqAnchors} from '../lib/seo.js';

test('Chinese place names are added alongside the admin spelling, never replacing it',()=>{
 assert.equal(placeLabel('Bukit Mertajam','zh'),'大山脚 Bukit Mertajam');
 assert.equal(placeLabel('Jalan Sungai Ara, Bayan Lepas','zh'),'峇六拜 Jalan Sungai Ara, Bayan Lepas');
 assert.equal(placeLabel('Penang Hill area','zh'),'升旗山 Penang Hill area');
 assert.equal(placeLabel('Juru','zh'),'Juru');
 assert.equal(placeLabel('Bukit Mertajam','en'),'Bukit Mertajam');
 assert.equal(placeLabel('','zh'),'');
 assert.equal(findPlace('Batu Kawan').region,'mainland');
 assert.equal(findPlace('Tanjung Tokong').region,'island');
 // Whole words only: "Prai" must not match inside another word.
 assert.equal(findPlace('Praisewood'),null);
});

const project={name:'Iconic Harmony',location:'Bukit Mertajam',developer:'Iconic Maison',type:'Condominium',tag:'Freehold',titleType:'Residential',construction:'Under construction',vp:'Q1 2028',price:322200,totalUnits:400,maintenance:0.35,maintenanceBasis:'per_sqft'};
const sections={details:true,maintenance:true,units:[{size:'900',bedrooms:'3'},{size:'1,100',bedrooms:'4'}]};

test('the Chinese overview reads naturally and states only known facts',()=>{
 assert.equal(projectOverviewZh(project,sections),'Iconic Harmony 位于大山脚 Bukit Mertajam（威省），是 Iconic Maison 发展的公寓项目，永久地契。标价 RM322,200 起，已公布户型面积 900 – 1,100 平方尺，3 – 4 房。预计 2028 年第一季交屋，目前建筑中。');
 assert.equal(projectOverviewZh({name:'X'},{units:[]}),'X 是一个房产项目。');
});

test('Chinese answers cover each visible fact once, with stable anchors and no untranslated text',()=>{
 const faqs=projectFaqsZh(project,sections);
 assert.deepEqual(faqs.map(f=>f.anchor),['faq-zh-location','faq-zh-price','faq-zh-tenure','faq-zh-completion','faq-zh-layouts','faq-zh-maintenance','faq-zh-developer']);
 for(const f of faqs){assert.match(f.question,/？$/);assert.doesNotMatch(f.question+f.answer,/[{}]|To be confirmed|Freehold|Under construction|sqft/)}
 assert.deepEqual(faqAnchors(faqs),faqs.map(f=>f.anchor));
});

test('sections the admin switched off contribute no answers',()=>{
 const faqs=projectFaqsZh(project,{details:false,maintenance:false,units:[]});
 assert.deepEqual(faqs.map(f=>f.anchor),['faq-zh-location']);
});
