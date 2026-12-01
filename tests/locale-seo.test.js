import test from 'node:test';
import assert from 'node:assert/strict';
import {TRANSLATED_LOCALES,localeInfo} from '../lib/i18n.js';
import {findPlace,placeLabel,regionLabel} from '../lib/place-names.js';
import {ANSWER_KEYS,hasProjectAnswers,projectFaqs,projectOverview} from '../lib/project-answers.js';
import {faqAnchors} from '../lib/seo.js';

test('local place names are added alongside the admin spelling, never replacing it',()=>{
 assert.equal(placeLabel('Bukit Mertajam','zh'),'大山脚 Bukit Mertajam');
 assert.equal(placeLabel('Jalan Sungai Ara, Bayan Lepas','zh'),'峇六拜 Jalan Sungai Ara, Bayan Lepas');
 assert.equal(placeLabel('Penang Hill area','zh'),'升旗山 Penang Hill area');
 assert.equal(placeLabel('George Town','ko'),'조지타운 George Town');
 // A place without an established name in that language keeps its admin spelling.
 assert.equal(placeLabel('Bukit Mertajam','ko'),'Bukit Mertajam');
 assert.equal(placeLabel('George Town','ja'),'ジョージタウン George Town');assert.equal(placeLabel('Penang Hill area','ja'),'Penang Hill area');
 assert.equal(placeLabel('Juru','zh'),'Juru');
 assert.equal(placeLabel('Bukit Mertajam','en'),'Bukit Mertajam');
 assert.equal(placeLabel('','zh'),'');
 assert.equal(findPlace('Batu Kawan').region,'mainland');
 assert.equal(findPlace('Tanjung Tokong').region,'island');
 // Whole words only: "Prai" must not match inside another word.
 assert.equal(findPlace('Praisewood'),null);
 assert.equal(regionLabel('mainland','zh'),'威省');assert.equal(regionLabel('island','ko'),'페낭섬');assert.equal(regionLabel(null,'ko'),null);
});

const project={name:'Iconic Harmony',location:'Bukit Mertajam',developer:'Iconic Maison',type:'Condominium',tag:'Freehold',titleType:'Residential',construction:'Under construction',vp:'Q1 2028',price:322200,totalUnits:400,maintenance:0.35,maintenanceBasis:'per_sqft'};
const sections={details:true,maintenance:true,units:[{size:'900',bedrooms:'3'},{size:'1,100',bedrooms:'4'}]};

test('generated overviews read naturally and state only known facts',()=>{
 assert.equal(projectOverview(project,sections,'zh'),'Iconic Harmony 位于大山脚 Bukit Mertajam（威省），是 Iconic Maison 发展的公寓项目，永久地契。标价 RM322,200 起，已公布户型面积 900 – 1,100 平方尺，3 – 4 房。预计 2028 年第一季交屋，目前建筑中。');
 assert.equal(projectOverview({name:'X'},{units:[]},'zh'),'X 是一个房产项目。');
 assert.equal(projectOverview(project,sections,'ko'),'Iconic Harmony 프로젝트는 Bukit Mertajam(세베랑 페라이)에 위치한 Iconic Maison 개발 콘도 단지입니다. 소유 형태는 프리홀드(영구 소유)입니다. 표시 가격 RM322,200부터, 공개된 평면 타입 실면적 900 – 1,100평방피트, 침실 3 – 4개. 2028년 1분기 입주 예정(현재 공사 중).');
 assert.equal(projectOverview(project,sections,'en'),null);
});

test('every translated language has the answer templates',()=>{
 for(const locale of TRANSLATED_LOCALES)assert.ok(hasProjectAnswers(locale),`${locale} is missing project answer templates`);
 assert.equal(hasProjectAnswers('en'),false);
 assert.ok(ANSWER_KEYS.length>40);
});

for(const locale of TRANSLATED_LOCALES){
 test(`${locale}: answers cover each visible fact once, with stable anchors and no untranslated text`,()=>{
  const faqs=projectFaqs(project,sections,locale);
  assert.deepEqual(faqs.map(f=>f.anchor),['location','price','tenure','completion','layouts','maintenance','developer'].map(a=>`faq-${locale}-${a}`));
  const mark=localeInfo(locale).stop==='。'?/？$/:/\?$/;
  for(const f of faqs){
   assert.match(f.question,mark);
   assert.doesNotMatch(f.question+f.answer+f.topic,/[{}]|To be confirmed|Freehold|Under construction|sqft|  /);
   assert.ok(localeInfo(locale).script.test(f.question+f.answer),f.anchor);
  }
  assert.deepEqual(faqAnchors(faqs),faqs.map(f=>f.anchor));
 });

 test(`${locale}: sections the admin switched off contribute no answers`,()=>{
  const faqs=projectFaqs(project,{details:false,maintenance:false,units:[]},locale);
  assert.deepEqual(faqs.map(f=>f.anchor),[`faq-${locale}-location`]);
 });
}
