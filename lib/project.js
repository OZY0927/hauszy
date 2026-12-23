import {propertyCategory} from './property-category.js';
import {isSafeHttpsUrl} from './secure-url.js';
import {isMediaPath} from './media.js';
import {FLOOR_PLAN_LIMIT,floorPlanList} from './layout-floor-plans.js';
import {sectionVisibility} from './project-sections.js';
// Circular with project-visibility.js; safe because both modules only use each other's exports inside functions.
import {applyFieldVisibility} from './project-visibility.js';
// Display helpers take an optional translator `t` (lib/i18n.js) as their last argument; the default keeps English as is.
import {identity} from './i18n.js';
// The project page shows up to this many showroom photos in its grid.
export const SHOWROOM_LIMIT=6;
// "Image unavailable" artwork shown when a project has no photos, a photo cannot load, or the admin hid the photos.
export const IMAGE_UNAVAILABLE='/images/project-placeholder-hero-4x3.webp',IMAGE_UNAVAILABLE_PORTRAIT='/images/project-placeholder-card-3x4.webp';
// Project photos the public may see: none when the admin switched the photos section off.
export const publicImages=p=>sectionVisibility(p?.sectionVisibility).photos&&Array.isArray(p?.images)?p.images:[];
// The price range visitors can buy at now. Layout prices are the lowest price of each layout still available, so when
// any layout has a price the range comes from them. The project's own minimum (entered in the editor) is the lowest
// price at launch: it is kept as launchPrice and shown labelled "Launched from", never as the current "From" price,
// because advertising a price that is no longer available is misleading (and an "unavailable offer" for Google Ads).
// Without layout prices the entered minimum and maximum are the only prices known and give the range.
export function priceRange(minimum,maximum,units=[]){const amount=v=>{const n=num(v);return n>0?n:null},low=amount(minimum),high=amount(maximum);const prices=units.map(u=>amount(u?.price)).filter(n=>n!=null);if(prices.length){const bottom=Math.min(...prices),top=Math.max(...prices);return {price:bottom,priceMax:top>bottom?top:null,launchPrice:low!=null&&low!==bottom?low:null}}return {price:low,priceMax:high!=null&&(low==null||high>low)?high:null,launchPrice:null}}
// Lowest and highest known price, for filtering and sorting; an "up to" price counts as both.
export const priceLow=p=>p.price||p.priceMax||p.launchPrice||null,priceHigh=p=>p.priceMax||p.price||p.launchPrice||null;
export function normaliseProject(data,id){
 const units=Array.isArray(data.units)?data.units.filter(v=>v&&typeof v==='object').map(({floorPlanUrl,...unit})=>({...unit,floorPlanUrls:floorPlanList({floorPlanUrl,...unit}).filter(safeUrl).slice(0,FLOOR_PLAN_LIMIT)})):[];
 return {...data,id:String(id),name:data.name||'Untitled project',title:data.title||data.name||'Discover this project',location:data.location||'Location to be confirmed',type:data.type||'Property',mode:data.mode||'Project',tag:data.tenure||data.tag||'To be confirmed',...priceRange(data.price,data.priceMax,units),beds:unitText(units,'bedrooms')??'—',baths:unitText(units,'bathrooms')??'—',size:unitRange(units,'size')??'—',units,images:Array.isArray(data.images)?data.images.filter(safeUrl):[],showroomImages:Array.isArray(data.showroomImages)?data.showroomImages.filter(safeUrl).slice(0,SHOWROOM_LIMIT):[],facilities:Array.isArray(data.facilities)?data.facilities:typeof data.facilities==='string'?data.facilities.split(/[,\n]/).map(v=>v.trim()).filter(Boolean):[],nearbyAmenities:Array.isArray(data.nearbyAmenities)?data.nearbyAmenities:[]};
}
export function safeUrl(url){return isMediaPath(url)||isSafeHttpsUrl(url)}
export const money=value=>'RM '+Number(value).toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2});
// Whole ringgit with no space or decimals: 3200000 → "RM3,200,000".
export const wholeMoney=value=>'RM'+Math.round(Number(value)).toLocaleString('en-MY');
// The headline price on cards and the project page: ['From', minimum], or ['Up to', maximum] when only a maximum is known,
// or ['Launched from', launch price] when the current prices are hidden.
export function startingPrice(p,format=wholeMoney,t=identity){return p?.price>0?[t('From'),format(p.price)]:p?.priceMax>0?[t('Up to'),format(p.priceMax)]:p?.launchPrice>0?[t('Launched from'),format(p.launchPrice)]:null}
// "Launched from RM225,000" under the headline, when the launch price differs from today's lowest price.
export function launchPriceText(p,format=wholeMoney,t=identity){return p?.launchPrice>0&&p.price>0?t('Launched from {price}',{price:format(p.launchPrice)}):null}
// Short prices: K is a whole number (255500 → "RM 256K"), MIL has up to two decimals (2500000 → "RM 2.5MIL").
export function compactMoney(value){const n=Number(value),short=x=>String(+x.toFixed(2));return !(n>0)?null:'RM '+(n>=999500?short(n/1e6)+'MIL':n>=1000?Math.round(n/1e3)+'K':short(n))}
// "RM 250K – RM 2.5MIL", "From RM 250K", "Up to RM 2.5MIL", or null when the project has no price.
export function priceText(p,format=money,t=identity){const parts=priceParts(p,format);return parts&&(parts[0]==='From'?t('From {price}',{price:parts[1]}):parts[0]==='Up to'?t('Up to {price}',{price:parts[1]}):parts.filter(Boolean).join(' '))}
// The same as [lead, amount] so a page can style "From" / "Up to" on its own; lead is '' for a range.
export function priceParts(p,format=money,t=identity){return p?.price>0?p.priceMax>p.price?['',`${format(p.price)} – ${format(p.priceMax)}`]:[t('From'),format(p.price)]:p?.priceMax>0?[t('Up to'),format(p.priceMax)]:null}
// withUnit(value,'mins',undefined,t) for a translated unit and fallback.
export function withUnit(value,unit,fallback,t=identity){const text=String(value??'').trim();return !text?(fallback===undefined?t('To be confirmed'):fallback):/^\d+(?:\.\d+)?$/.test(text)?t(`{value} ${unit==='mins'&&Number(text)===1?'min':unit}`,{value:text}):text}
export function groupAmenities(items=[]){const groups=new Map();for(const row of items){if(!row?.name||!row.category)continue;const label=String(row.category).trim(),key=label.toLowerCase();if(!groups.has(key))groups.set(key,{label,rows:[]});groups.get(key).rows.push(row)}return [...groups.values()]}
// kind 'coming-soon' narrows the listing to coming soon projects (lib/listing-display.js); '' keeps every project.
const kindTest=kind=>kind==='coming-soon'?p=>p.comingSoon===true:()=>true;
export function filterProjects(projects,{location='',type='',minimum=0,maximum=null,savedOnly=false,saved=[],more,kind=''}){const term=location.trim().toLowerCase(),extra=moreFilterTest(more),ofKind=kindTest(kind);return projects.filter(p=>ofKind(p)&&(!term||String(p.location||'').toLowerCase().includes(term))&&(!type||(type.startsWith('group:')?p.type!=null&&propertyCategory(p)===type.slice(6):p.type===type))&&(!savedOnly||saved.includes(p.id))&&((maximum===null&&minimum===0)||(priceLow(p)>0&&priceHigh(p)>=minimum&&(maximum===null||priceLow(p)<=maximum)))&&extra(p))}
// Listing "more filters" (after PropertyGuru / iProperty): minimum bedrooms and bathrooms, built-up size range,
// tenure, construction status, ready-by year, new launches only and developer. Empty values mean "any".
// A project matches a layout filter when any of its layouts does; projects without that data don't match.
// One developer typed several ways ("Sdn Bhd" / "Sdn. Bhd.", letter case, stray or invisible spaces) is one developer.
export const developerKey=name=>String(name??'').normalize('NFKC').toLowerCase().replace(/[​-‍﻿]/g,'').replace(/[.,]/g,'').replace(/\s+/g,' ').trim();
// A project can have several developers, saved in one Developer field joined with " & " so pages show "A & B".
// "A & B", "A + B" and "A / B" (spaces around the sign) are read as separate developers; repeats are dropped.
// A sign inside brackets never splits: "Unicorn Salute Sdn Bhd (VST / BSG joint venture)" is one developer.
// `known` are developer names with a profile: parts that together spell one of them stay one developer, so a company
// whose own name has " & " ("Eastern & Oriental") is not split once it has a profile.
const DEVELOPER_SEPARATOR=/\s+[&+/]\s+/g,count=(text,signs)=>(text.match(signs)||[]).length;
export function splitDevelopers(value,known=[]){
 const text=String(value??''),parts=[],signs=[];let from=0;
 for(const match of text.matchAll(DEVELOPER_SEPARATOR)){
  const before=text.slice(0,match.index);
  if(count(before,/[(\[（]/g)>count(before,/[)\]）]/g))continue;
  parts.push(text.slice(from,match.index));signs.push(match[0].trim());from=match.index+match[0].length;
 }
 parts.push(text.slice(from));
 const knownKeys=new Set([...known].map(developerKey).filter(Boolean)),names=[];
 for(let i=0;i<parts.length;){
  let end=i+1;
  for(let j=parts.length;knownKeys.size&&j>i+1;j--)if(knownKeys.has(developerKey(parts.slice(i,j).reduce((all,part,k)=>all+' '+signs[i+k-1]+' '+part)))){end=j;break}
  names.push(parts.slice(i,end).reduce((all,part,k)=>all+' '+signs[i+k-1]+' '+part));i=end;
 }
 const seen=new Set();
 return names.map(name=>name.replace(/\s+/g,' ').trim()).filter(name=>{const key=developerKey(name);if(!key||seen.has(key))return false;seen.add(key);return true});
}
export const joinDevelopers=names=>splitDevelopers((names||[]).join(' & ')).join(' & ');
export const MORE_FILTERS={beds:'',baths:'',sizeMin:'',sizeMax:'',tenure:'',status:'',readyBy:'',newLaunch:false,developer:''};
// Copies only known keys with the right types (e.g. from a saved listing state), falling back to "any".
export function cleanMoreFilters(value){const out={...MORE_FILTERS};if(!value||typeof value!=='object')return out;for(const key of Object.keys(MORE_FILTERS)){const v=value[key];if(key==='newLaunch')out[key]=v===true;else if(typeof v==='string'&&v.length<=120)out[key]=v}return out}
export const moreFilterCount=more=>{const m=cleanMoreFilters(more);return ['beds','baths','tenure','status','readyBy','developer'].filter(k=>m[k].trim()).length+Number(!!(m.sizeMin||m.sizeMax))+Number(m.newLaunch)};
// "Studio" counts as 0 rooms; "4 + 1" counts as 4.
const roomCount=v=>{const text=String(v??'').trim();if(/^studio$/i.test(text))return 0;const m=text.match(/\d+/);return m?Number(m[0]):null};
function moreFilterTest(more){
 const m=cleanMoreFilters(more),beds=m.beds==='studio'?0:num(m.beds),baths=num(m.baths),low=num(m.sizeMin),high=num(m.sizeMax),year=num(m.readyBy),dev=developerKey(m.developer);
 const units=p=>p.units||[];
 return p=>(beds==null||units(p).some(u=>{const n=roomCount(u.bedrooms);return n!=null&&(m.beds==='studio'?n===0:n>=beds)}))
  &&(baths==null||units(p).some(u=>{const n=roomCount(u.bathrooms);return n!=null&&n>=baths}))
  &&((low==null&&high==null)||units(p).some(u=>{const s=num(u.size);return s>0&&(low==null||s>=low)&&(high==null||s<=high)}))
  &&(!m.tenure||String(p.tenure||p.tag||'').toLowerCase()===m.tenure.toLowerCase())
  &&(!m.status||p.construction===m.status)
  &&(year==null||p.construction==='Completed'||(()=>{const q=vpQuarter(p.vp);return !!q&&+q.slice(3)<=year})())
  &&(!m.newLaunch||p.mode==='New launch')
  &&(!dev||developerKey(p.developer).includes(dev));
}
const num=v=>{if(v==null||v==='')return null;const n=Number(String(v).replace(/,/g,''));return Number.isFinite(n)?n:null};
// Price per sqft is always calculated: the project's minimum price ÷ the smallest layout size.
export function pricePerSqft(p){const sizes=(p.units||[]).map(u=>num(u.size)).filter(n=>n>0);return p.price>0&&sizes.length?Math.round(p.price/Math.min(...sizes)):null}
// Estimated VP as a quarter, e.g. "Q1 2027", or null. Older records stored a YYYY-MM-DD date, shown as its quarter.
// The VP quarter for display: "Q1 2027", or "2027 年第一季" with a Chinese `t`.
export function vpQuarterText(value,t=identity){const q=vpQuarter(value);return q&&t(`${q.slice(0,2)} {year}`,{year:q.slice(3)})}
export function vpQuarter(value){const text=String(value??'').trim();let m=text.match(/^Q([1-4])\s*(\d{4})$/i);if(m)return `Q${m[1]} ${m[2]}`;m=text.match(/^(\d{4})-(\d{2})-\d{2}$/);return m&&+m[2]>=1&&+m[2]<=12?`Q${Math.ceil(m[2]/3)} ${m[1]}`:null}
// Completion as a timestamp for sorting: the start of the VP quarter, 0 for completed projects without one, null when unknown.
export function completionTime(p){const q=vpQuarter(p.vp);return q?Date.UTC(+q.slice(3),(q[1]-1)*3,1):p.construction==='Completed'?0:null}
// "38 – 45" from the numbers given (blanks ignored), "45" when they agree, or null when there are none.
export function formatRange(values,suffix=''){const nums=values.map(num).filter(n=>n!=null&&n>=0);if(!nums.length)return null;const low=Math.min(...nums),high=Math.max(...nums),f=n=>n.toLocaleString('en-MY');return f(low)+(high>low?' – '+f(high):'')+suffix}
// "850 – 1,200" across a project's layouts, or null when no layout has a number.
export const unitRange=(units=[],key,suffix='')=>formatRange(units.map(u=>u[key]),suffix);
// Text layout fields (bedrooms, bathrooms, car parks): a range when every value is a plain number, otherwise the distinct values, e.g. "2 / 3+1".
export function unitText(units=[],key){const values=[...new Set(units.map(u=>String(u?.[key]??'').trim()).filter(Boolean))];return !values.length?null:values.every(v=>num(v)!=null)?formatRange(values):values.join(' / ')}
// Summed room counts for overview ranges; retain entered text in individual layouts.
export function unitCountRange(units=[],key){
 const values=units.map(unit=>String(unit?.[key]??'').trim()).filter(value=>/^\d+(?:\s*\+\s*\d+)*$/.test(value)).map(value=>value.split('+').reduce((sum,part)=>sum+Number(part.trim()),0));
 return formatRange(values)??unitText(units,key);
}
// The text value with the smallest leading number, as entered (e.g. "2+1"), for card "starting from" figures; null when none is given.
export function unitLeast(units=[],key){const lead=v=>parseFloat(v.replace(/,/g,'')),values=units.map(u=>String(u?.[key]??'').trim()).filter(Boolean),ranked=values.filter(v=>!Number.isNaN(lead(v))).sort((a,b)=>lead(a)-lead(b));return ranked[0]??values[0]??null}
// Listing-page room counts show just the whole number ("4 + 1" or "4+1" -> "4"); text without a number (e.g. "Studio") is kept.
export const wholeRooms=value=>{if(value==null)return null;const m=String(value).match(/\d+/);return m?String(Number(m[0])):value};
// Smallest value across a project's layouts (for "starting from" figures on cards), or null.
export function unitMin(units=[],key){const values=units.map(u=>num(u[key])).filter(n=>n!=null&&n>=0);return values.length?Math.min(...values):null}
export const largestSize=p=>{const sizes=(p.units||[]).map(u=>num(u.size)).filter(n=>n>0);return sizes.length?Math.max(...sizes):null};
export const maintenanceFee=p=>{const n=num(p.maintenance);return n>0?n:null};
export function sinkingFundText(p,t=identity){
 if(p.sinkingFundStatus==='included')return t('Included in maintenance fee');
 if(p.sinkingFundStatus==='excluded')return p.sinkingFund|| (p.sinkingFundAmount==null||p.sinkingFundAmount===''?null:t(p.sinkingFundBasis==='per_sqft'?'{amount} / sqft / month (additional)':'{amount} / month (additional)',{amount:money(p.sinkingFundAmount)}));
 return p.sinkingFund||null;
}
export const maintenanceBasis=p=>['fixed','per_shared_unit'].includes(p.maintenanceBasis)?p.maintenanceBasis:'per_sqft';
export function maintenanceText(p,t=identity){return p.maintenance==null||p.maintenance===''?null:t({fixed:'{amount} / month',per_sqft:'{amount} / sqft / month',per_shared_unit:'{amount} / shared unit / month'}[maintenanceBasis(p)],{amount:money(p.maintenance)})}
// Only what cards, filters, sorting and the compare table use, so the listing page sends far less data.
// Admin field visibility (and the unit layouts section switch) is applied here, so every listing, carousel and
// related-projects grid gets the same blanks as the project page and hidden values never reach the HTML.
// comingSoon (lib/listing-display.js) is only set when on. A mystery project's card carries no sign of it: it is
// listed like any other project.
export function cardProject(project){const p=applyFieldVisibility(project),units=sectionVisibility(p.sectionVisibility).units&&Array.isArray(p.units)?p.units:[];return {id:p.id,publicSlug:p.publicSlug??null,name:p.name,displayName:listingName(p),location:p.location,type:p.type,mode:p.mode,tag:p.tag,tenure:p.tenure??null,developer:p.developer??null,price:p.price,priceMax:p.priceMax??null,launchPrice:p.launchPrice??null,maintenance:p.maintenance??null,maintenanceBasis:p.maintenance==null?null:maintenanceBasis(p),vp:p.vp??null,construction:p.construction??null,listedAt:p.listedAt??null,updatedAt:typeof p.updatedAt==='string'?p.updatedAt:null,images:publicImages(p).slice(0,1),previewImages:publicImages(p).slice(0,4),units:units.map(u=>({size:u.size??null,bedrooms:u.bedrooms??null,bathrooms:u.bathrooms??null})),...(p.comingSoon===true&&{comingSoon:true})}}
// Page numbers to show: first, last and around the current page; null marks a gap ("…").
export const PROJECT_BATCH_SIZE=9;
export const DEFAULT_PROJECT_ORDER='name-asc';
export const projectPagePath=page=>page===1?'/projects/':`/projects/browse/${page}/`;
export const projectPageCount=(count,pageSize=PROJECT_BATCH_SIZE)=>Math.max(1,Math.ceil(count/pageSize));
export function projectPageItems(projects,page,pageSize=PROJECT_BATCH_SIZE){
 const start=(page-1)*pageSize;
 return projects.slice(start,start+pageSize);
}
export const SORTS=[['name-asc','Name: A to Z'],['newest','Newest'],['price-asc','Price: low to high'],['price-desc','Price: high to low'],['psf-asc','Price per sqft: low to high'],['psf-desc','Price per sqft: high to low'],['size-desc','Size: largest first'],['size-asc','Size: smallest first'],['completion','Completion: earliest first'],['completion-desc','Completion: latest first'],['name-desc','Name: Z to A']];
export const listingName=p=>(typeof p.displayName==='string'?p.displayName.trim():'')||p.name||'';
const byName=p=>String(listingName(p)).trim()||null;
const SORT_KEYS={newest:p=>{const t=Date.parse(p.listedAt||p.updatedAt);return Number.isFinite(t)?-t:null},'price-asc':priceLow,'price-desc':p=>priceHigh(p)?-priceHigh(p):null,'psf-asc':pricePerSqft,'psf-desc':p=>{const v=pricePerSqft(p);return v==null?null:-v},'size-asc':p=>unitMin(p.units,'size'),'size-desc':p=>{const v=unitMin(p.units,'size');return v==null?null:-v},completion:completionTime,'completion-desc':p=>{const t=completionTime(p);return t==null?null:-t},'name-asc':byName,'name-desc':byName};
// Names compare alphabetically, ignoring case, with "Tower 2" before "Tower 10".
const compare=(x,y)=>typeof x==='string'?x.localeCompare(y,'en',{numeric:true,sensitivity:'base'}):x-y;
// Stable sort; projects missing the sorted figure go last in every order.
export function sortProjects(projects,order='newest'){const key=SORT_KEYS[order]||SORT_KEYS.newest,dir=order==='name-desc'?-1:1;return projects.map((p,i)=>[key(p),i,p]).sort((a,b)=>(a[0]==null)-(b[0]==null)||(a[0]!=null&&b[0]!=null&&dir*compare(a[0],b[0]))||a[1]-b[1]).map(r=>r[2])}
