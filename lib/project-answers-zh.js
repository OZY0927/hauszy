import {hasProjectInfo} from './project-visibility.js';
import {formatRange,maintenanceText,priceText,sinkingFundText,unitCountRange,vpQuarterText,wholeMoney} from './project.js';
import {translator} from './i18n.js';
import {findPlace,placeLabel,regionLabel} from './place-names.js';

// Chinese copy written by code from a project's structured data, for /zh/ project pages: a short overview paragraph and
// question-and-answer cards. Chinese searchers and answer engines get real Chinese text to match and quote, built only
// from facts already shown on the page (admin text such as summaries and FAQs is never translated, only shown).
// `v` is projectSections(p): a section the admin switched off contributes nothing.
const t=translator('zh');
const has=hasProjectInfo;
// One space wherever Chinese meets a Latin letter or digit ("Iconic Harmony 位于大山脚 Bukit Mertajam", "2028 年").
const spaced=s=>s.replace(/([一-鿿])([A-Za-z0-9])/g,'$1 $2').replace(/([A-Za-z0-9%])([一-鿿])/g,'$1 $2').replace(/ {2,}/g,' ');

function facts(p,v){
 const place=has(p.location)?placeLabel(p.location,'zh'):'';
 const found=has(p.location)?findPlace(p.location):null;
 const units=v.units||[];
 const sizes=formatRange(units.map(u=>u.size))??(v.details&&has(p.size)?String(p.size):null);
 const beds=unitCountRange(units,'bedrooms');
 return {
  name:p.name,place,region:regionLabel(found?.region),
  developer:v.details&&has(p.developer)?String(p.developer).trim():'',
  type:v.details&&has(p.type)?t(p.type):'',
  tenure:v.details&&has(p.tag)?t(p.tag):'',
  title:v.details&&has(p.titleType)?t(p.titleType):'',
  status:v.details&&has(p.construction)?t(p.construction):'',
  vp:v.details?vpQuarterText(p.vp,t):null,
  price:v.details?priceText(p,wholeMoney,t):null,
  sizes:has(sizes)?sizes:null,
  beds:has(beds)&&/\d/.test(beds)?beds:null,
  layouts:units.length,
  totalUnits:v.details&&has(p.totalUnits)?p.totalUnits:null,
  maintenance:v.maintenance&&has(p.maintenance)?maintenanceText(p,t):null,
  sinking:v.maintenance?sinkingFundText(p,t):null,
 };
}

// One paragraph, e.g. "Iconic Harmony 位于大山脚 Bukit Mertajam（威省），是 Iconic Maison 发展的公寓项目，永久地契。…"
export function projectOverviewZh(p,v){
 const f=facts(p,v),parts=[];
 let lead=f.name;
 if(f.place)lead+=`位于${f.place}${f.region?`（${f.region}）`:''}`;
 const kind=f.type?`${f.type}项目`:'房产项目';
 lead+=f.developer?`${f.place?'，':''}是 ${f.developer} 发展的${kind}`:`${f.place?'，':''}是一个${kind}`;
 if(f.tenure)lead+=`，${f.tenure}`;
 parts.push(lead+'。');
 const money=[f.price&&`标价 ${f.price}`,f.sizes&&`已公布户型面积 ${f.sizes} 平方尺`,f.beds&&`${f.beds} 房`].filter(Boolean);
 if(money.length)parts.push(money.join('，')+'。');
 if(f.vp)parts.push(`${f.status==='已竣工'?'已于':'预计'}${f.vp}交屋${f.status&&f.status!=='已竣工'?`，目前${f.status}`:''}。`);
 else if(f.status)parts.push(f.status==='已竣工'?'项目已竣工。':`项目目前${f.status}。`);
 return spaced(parts.join(''));
}

// Question cards, only for facts the page shows. Each has a stable anchor so answers can be linked and cited.
export function projectFaqsZh(p,v){
 const f=facts(p,v),n=f.name,out=[];
 const add=(anchor,topic,question,answer)=>out.push({anchor:'faq-zh-'+anchor,topic,question:spaced(question),answer:spaced(answer)});
 if(f.place)add('location','位置',`${n} 在哪里？`,`${n} 位于${f.place}${f.region?`，属于${f.region}`:''}。可在本页的周边地图查看附近的学校、医院、商场和交通。`);
 if(f.price)add('price','价格',`${n} 的价格是多少？`,`${n} 的标价为 ${f.price}${f.sizes?`，已公布户型面积 ${f.sizes} 平方尺`:''}。标价可能随时调整，最新价格和可售单位请向 Hauszy 确认。`);
 if(f.tenure)add('tenure','地契',`${n} 是永久地契还是租赁地契？`,`${n} 为${f.tenure}${f.title?`，地契类别为${f.title}`:''}。`);
 if(f.vp||f.status)add('completion','交屋',`${n} 什么时候交屋？`,f.vp?`${n} ${f.status==='已竣工'?'已于':'预计于'}${f.vp}交屋${f.status&&f.status!=='已竣工'?`，目前${f.status}`:''}。实际交屋日期以发展商通知为准。`:`${n} ${f.status==='已竣工'?'已经竣工':`目前${f.status}`}。`);
 if(f.layouts)add('layouts','户型',`${n} 有哪些户型？`,`${n} 目前公布了 ${f.layouts} 种户型${f.sizes?`，建筑面积 ${f.sizes} 平方尺`:''}${f.beds?`，${f.beds} 房`:''}。本页可查看每种户型的户型图。`);
 if(f.maintenance)add('maintenance','管理费',`${n} 的管理费是多少？`,`${n} 的管理费为${f.maintenance}${f.sinking?`；维修基金：${f.sinking}`:''}。收费以管理层最新通知为准。`);
 if(f.developer)add('developer','发展商',`${n} 的发展商是谁？`,`${n} 由 ${f.developer} 发展${f.totalUnits?`，共有 ${f.totalUnits} 个单位`:''}。`);
 return out;
}
