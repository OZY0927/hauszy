import test from 'node:test';
import assert from 'node:assert/strict';
import {TRANSLATED_LOCALES,localeInfo} from '../lib/i18n.js';
import {findPlace,placeLabel,regionLabel} from '../lib/place-names.js';
import {ANSWER_KEYS,hasProjectAnswers,projectFaqs,projectOverview} from '../lib/project-answers.js';
import {faqAnchors} from '../lib/seo.js';

test('a place inside the admin location is shown by its local name, never beside the English',()=>{
 assert.equal(placeLabel('Bukit Mertajam','zh'),'大山脚');
 assert.equal(placeLabel('Jalan Sungai Ara, Bayan Lepas','zh'),'Jalan Sungai Ara, 峇六拜');
 assert.equal(placeLabel('Penang Hill','zh'),'升旗山');assert.equal(placeLabel('大山脚 Bukit Mertajam','zh'),'大山脚 Bukit Mertajam');
 assert.equal(placeLabel('George Town','ko'),'조지타운');
 // A place without an established name in that language keeps its admin spelling.
 assert.equal(placeLabel('Bukit Mertajam','ko'),'Bukit Mertajam');
 assert.equal(placeLabel('George Town','ja'),'ジョージタウン');assert.equal(placeLabel('Penang Hill area','ja'),'Penang Hill area');
 assert.equal(placeLabel('Juru','zh'),'Juru');
 assert.equal(placeLabel('Bukit Mertajam','zh-hant'),'大山腳');assert.equal(regionLabel('mainland','zh-hant'),'威省');
 assert.equal(placeLabel('George Town','th'),'จอร์จทาวน์');assert.equal(placeLabel('Bukit Mertajam','th'),'Bukit Mertajam');
 // Malay keeps the admin spellings except where its own name differs.
 assert.equal(placeLabel('Penang','ms'),'Pulau Pinang');assert.equal(placeLabel('Penang Hill','ms'),'Bukit Bendera');assert.equal(placeLabel('George Town','ms'),'George Town');
 assert.equal(regionLabel('mainland','th'),'เซอเบอรังเปอไร');assert.equal(regionLabel('mainland','ta'),'செபராங் பிறை');assert.equal(placeLabel('George Town','ta'),'ஜார்ஜ் டவுன்');assert.equal(placeLabel('Bukit Mertajam','ta'),'Bukit Mertajam');assert.equal(regionLabel('mainland','ms'),'Seberang Perai');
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
 assert.equal(projectOverview(project,sections,'zh'),'Iconic Harmony 位于大山脚（威省），是 Iconic Maison 发展的公寓项目，永久地契。标价 RM322,200 起，已公布户型面积 900 – 1,100 平方尺，3 – 4 房。预计 2028 年第一季交屋，目前建筑中。');
 assert.equal(projectOverview({name:'X'},{units:[]},'zh'),'X 是一个房产项目。');
 assert.equal(projectOverview(project,sections,'ko'),'Iconic Harmony 프로젝트는 Bukit Mertajam(세베랑 페라이)에 위치한 Iconic Maison 개발 콘도 단지입니다. 소유 형태는 프리홀드(영구 소유)입니다. 표시 가격 RM322,200부터, 공개된 평면 타입 실면적 900 – 1,100평방피트, 침실 3 – 4개. 2028년 1분기 입주 예정(현재 공사 중).');
 assert.equal(projectOverview(project,sections,'th'),'Iconic Harmony เป็นโครงการคอนโดมิเนียมใน Bukit Mertajam (เซอเบอรังเปอไร) พัฒนาโดย Iconic Maison ประเภทกรรมสิทธิ์: ฟรีโฮลด์ (กรรมสิทธิ์ถาวร) ราคาที่ประกาศ: เริ่มต้น RM322,200, แบบห้องที่เผยแพร่ 900 – 1,100 ตร.ฟุต, 3 – 4 ห้องนอน คาดว่าจะส่งมอบในไตรมาส 1/2028 (ปัจจุบันกำลังก่อสร้าง)');
 // Malay option labels arrive lowercased so they read mid-sentence ("kondominium", "pegangan bebas").
 assert.equal(projectOverview(project,sections,'ms'),'Iconic Harmony ialah projek kondominium di Bukit Mertajam (Seberang Perai) yang dibangunkan oleh Iconic Maison, berstatus pegangan bebas. Harga tersenarai: Dari RM322,200, susun atur diterbitkan 900 – 1,100 kps, 3 – 4 bilik tidur. Milikan kosong dijangka pada S1 2028, kini dalam pembinaan.');
 assert.equal(projectOverview(project,sections,'ta'),'Iconic Harmony என்பது Bukit Mertajam (செபராங் பிறை) பகுதியில் Iconic Maison மேம்படுத்திய கொண்டோமினியம் திட்டம். உரிமை வகை: நிரந்தர உரிமை. அறிவிக்கப்பட்ட விலை RM322,200 முதல், வெளியிடப்பட்ட வீட்டு அமைப்புகள் 900 – 1,100 ச.அடி, 3 – 4 படுக்கையறைகள். 2028 முதல் காலாண்டு ஒப்படைப்பு எதிர்பார்க்கப்படுகிறது (தற்போது கட்டுமானத்தில்).');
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
