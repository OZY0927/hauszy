import {hasProjectInfo} from './project-visibility.js';
import {formatRange,maintenanceText,priceText,sinkingFundText,unitCountRange,vpQuarterText,wholeMoney} from './project.js';
import {DEFAULT_LOCALE,hasTranslations,localeInfo,tidy,translator} from './i18n.js';
import {findPlace,placeLabel,regionLabel} from './place-names.js';

// Copy written by code from a project's structured data, for translated project pages: a short overview paragraph and
// question-and-answer cards. Searchers and answer engines get real text in the page's language to match and quote,
// built only from facts already shown on the page (admin text such as summaries and FAQs is never translated).
// `v` is projectSections(p): a section the admin switched off contributes nothing.
// The sentences are templates in each language's dictionary (lib/messages/<locale>/answers.js), keyed by the English
// below. A language that hasn't translated all of them gets no generated copy rather than half-English answers.
export const ANSWER_KEYS=[
 '{type} project',
 '{name} is a {kind} in {place}{region}, developed by {developer}{tenure}.','{name} is a {kind} in {place}{region}{tenure}.',
 '{name} is a {kind} developed by {developer}{tenure}.','{name} is a {kind}{tenure}.',
 ' ({region})',', {tenure}',', ',
 'Listed price {price}','Published layouts {sizes} sq ft','{beds} bedroom layouts',
 'Vacant possession in {vp}','Vacant possession expected in {vp}',', currently {status}',
 'The project is completed.','The project is currently {status}.',
 'Penang Island','Seberang Perai',
 'Location','Where is {name}?','{name} is in {place}{region}. Use the neighbourhood map on this page to see nearby schools, hospitals, malls and transport.',', part of {region}',
 'Price','How much is {name}?','{name} is listed at {price}{sizes}. Listed prices can change at any time; confirm the latest price and available units with Hauszy.',', with published layouts of {sizes} sq ft',
 'Tenure','Is {name} freehold or leasehold?','{name} is {tenure}{title}.',', with a {title} title',
 'Handover','When is vacant possession for {name}?',
 '{name} had vacant possession in {vp}. The actual handover date follows the developer’s notice.',
 '{name} expects vacant possession in {vp}{status}. The actual handover date follows the developer’s notice.',
 '{name} is completed.','{name} is currently {status}.',
 'Layouts','What layouts does {name} have?','{name} has {count} published layouts{sizes}{beds}. See the floor plan for each layout on this page.',', built-up {sizes} sq ft',', {beds} bedrooms',
 'Maintenance fee','What is the maintenance fee for {name}?','{name} has a maintenance fee of {fee}{sinking}. Charges follow the latest notice from management.','; sinking fund: {sinking}',
 'Developer','Who is the developer of {name}?','{name} is developed by {developer}{units}.',', with {count} units in total',
];
export const hasProjectAnswers=locale=>locale!==DEFAULT_LOCALE&&hasTranslations(locale,ANSWER_KEYS);

const has=hasProjectInfo;
function facts(p,v,t,locale){
 const found=has(p.location)?findPlace(p.location):null;
 const units=v.units||[];
 const sizes=formatRange(units.map(u=>u.size))??(v.details&&has(p.size)?String(p.size):null);
 const beds=unitCountRange(units,'bedrooms');
 return {
  name:p.name,place:has(p.location)?placeLabel(p.location,locale):'',region:regionLabel(found?.region,locale),
  developer:v.details&&has(p.developer)?String(p.developer).trim():'',
  // Option labels are lowercased so they read mid-sentence in languages written with capitals (no-op for other scripts).
  type:v.details&&has(p.type)?t(p.type).toLowerCase():'',
  tenure:v.details&&has(p.tag)?t(p.tag).toLowerCase():'',
  title:v.details&&has(p.titleType)?t(p.titleType).toLowerCase():'',
  status:v.details&&has(p.construction)?t(p.construction).toLowerCase():'',
  completed:v.details&&p.construction==='Completed',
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
// Fill an optional fragment: '' when its value is missing.
const part=(t,template,vars,present)=>present?t(template,vars):'';

// One paragraph, e.g. "Iconic Harmony 位于大山脚 Bukit Mertajam（威省），是 Iconic Maison 发展的公寓项目，永久地契。…"
export function projectOverview(p,v,locale){
 if(!hasProjectAnswers(locale))return null;
 const t=translator(locale),{space,stop}=localeInfo(locale),f=facts(p,v,t,locale),parts=[];
 const kind=f.type?t('{type} project',{type:f.type}):t('property project');
 const region=part(t,' ({region})',{region:f.region},f.place&&f.region),tenure=part(t,', {tenure}',{tenure:f.tenure},f.tenure);
 const vars={name:f.name,kind,place:f.place,region,developer:f.developer,tenure};
 parts.push(t(f.place?(f.developer?'{name} is a {kind} in {place}{region}, developed by {developer}{tenure}.':'{name} is a {kind} in {place}{region}{tenure}.'):f.developer?'{name} is a {kind} developed by {developer}{tenure}.':'{name} is a {kind}{tenure}.',vars));
 const money=[f.price&&t('Listed price {price}',{price:f.price}),f.sizes&&t('Published layouts {sizes} sq ft',{sizes:f.sizes}),f.beds&&t('{beds} bedroom layouts',{beds:f.beds})].filter(Boolean);
 // Joined with the language's clause comma (", " / "，"), not its list comma ("、").
 if(money.length)parts.push(money.join(t(', '))+stop);
 const status=part(t,', currently {status}',{status:f.status},f.status&&!f.completed);
 if(f.vp)parts.push(t(f.completed?'Vacant possession in {vp}':'Vacant possession expected in {vp}',{vp:f.vp})+status+stop);
 else if(f.status)parts.push(f.completed?t('The project is completed.'):t('The project is currently {status}.',{status:f.status}));
 return tidy(parts.join(space),locale);
}

// Question cards, only for facts the page shows. Each has a stable anchor so answers can be linked and cited.
export function projectFaqs(p,v,locale){
 if(!hasProjectAnswers(locale))return [];
 const t=translator(locale),f=facts(p,v,t,locale),name=f.name,out=[];
 const add=(anchor,topic,question,answer)=>out.push({anchor:`faq-${locale}-${anchor}`,topic:t(topic),question:tidy(t(question,{name}),locale),answer:tidy(answer,locale)});
 if(f.place)add('location','Location','Where is {name}?',t('{name} is in {place}{region}. Use the neighbourhood map on this page to see nearby schools, hospitals, malls and transport.',{name,place:f.place,region:part(t,', part of {region}',{region:f.region},f.region)}));
 if(f.price)add('price','Price','How much is {name}?',t('{name} is listed at {price}{sizes}. Listed prices can change at any time; confirm the latest price and available units with Hauszy.',{name,price:f.price,sizes:part(t,', with published layouts of {sizes} sq ft',{sizes:f.sizes},f.sizes)}));
 if(f.tenure)add('tenure','Tenure','Is {name} freehold or leasehold?',t('{name} is {tenure}{title}.',{name,tenure:f.tenure,title:part(t,', with a {title} title',{title:f.title},f.title)}));
 if(f.vp||f.status)add('completion','Handover','When is vacant possession for {name}?',f.vp
  ?(f.completed?t('{name} had vacant possession in {vp}. The actual handover date follows the developer’s notice.',{name,vp:f.vp})
   :t('{name} expects vacant possession in {vp}{status}. The actual handover date follows the developer’s notice.',{name,vp:f.vp,status:part(t,', currently {status}',{status:f.status},f.status)}))
  :f.completed?t('{name} is completed.',{name}):t('{name} is currently {status}.',{name,status:f.status}));
 if(f.layouts)add('layouts','Layouts','What layouts does {name} have?',t('{name} has {count} published layouts{sizes}{beds}. See the floor plan for each layout on this page.',{name,count:f.layouts,sizes:part(t,', built-up {sizes} sq ft',{sizes:f.sizes},f.sizes),beds:part(t,', {beds} bedrooms',{beds:f.beds},f.beds)}));
 if(f.maintenance)add('maintenance','Maintenance fee','What is the maintenance fee for {name}?',t('{name} has a maintenance fee of {fee}{sinking}. Charges follow the latest notice from management.',{name,fee:f.maintenance,sinking:part(t,'; sinking fund: {sinking}',{sinking:f.sinking},f.sinking)}));
 if(f.developer)add('developer','Developer','Who is the developer of {name}?',t('{name} is developed by {developer}{units}.',{name,developer:f.developer,units:part(t,', with {count} units in total',{count:f.totalUnits},f.totalUnits)}));
 return out;
}
