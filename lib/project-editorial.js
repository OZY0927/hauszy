import {hasProjectInfo} from './project-visibility.js';
import {unitRange} from './project.js';
import {tidy,translator} from './i18n.js';

export const editorialFields=[
 ['publicSummary','Public project summary','textarea'],
];

// Stored source fields from before the summary dropped its links; removed on the next save.
export const retiredEditorialFields=['officialSourceUrl','progressSourceUrl','sourcesCheckedOn'];

const starterContent={
 '1f0f04ab-2fe3-4c22-8916-bb7cf813c039':{
  publicSummary:'Seiras Residences is a freehold serviced apartment development by Paramount Property in Utropolis Batu Kawan. The two published layouts are both 1,033 sq ft. Type A is dual-key and Type B is triple-key. Paramount reported that Seiras topped out on 22 October 2026.',
  needsConstruction:true,
 },
 'a1aa9beb-4209-41f4-979b-c3583b595736':{
  publicSummary:'Alton Skyvillas is a freehold condominium by Dutamas Permai in Jelutong. Its published plans include a 1,132 sq ft Type A with three bedrooms and two bathrooms and a 1,658 sq ft Type B1 with three bedrooms and five bathrooms.',
 },
 '05da735a-f2db-448b-83ad-350c7aa325bc':{
  publicSummary:'Iconic Harmony is a freehold mixed development by Iconic Maison in Alma, Bukit Mertajam. The published residential layout is 900 sq ft with three bedrooms and two bathrooms. The development also includes commercial shop lots.',
 },
};

export function projectEditorialFields(project={}){
 const starter=starterContent[project.id];
 return Object.fromEntries(editorialFields.map(([key])=>[
  key,Object.hasOwn(project,key)?project[key]??'':starter?.[key]??'',
 ]));
}

// Written summary for a translated page when the admin gave none: "X 是位于 Jelutong、由 Y 发展的永久地契公寓。"
function translatedSummary(project,visibility,t,locale){
 const tenure=visibility.details&&/^(freehold|leasehold)$/i.test(project.tag)?t(project.tag[0].toUpperCase()+project.tag.slice(1).toLowerCase()):'';
 // Lowercased, as in the English summary, so the words read mid-sentence in languages with capitals (no-op for other
 // scripts); the template sets the word order of tenure and type.
 const base=(hasProjectInfo(project.type)&&project.type!=='Property'?t(project.type):t('property project')).toLowerCase();
 const type=tenure?t('{tenure} {type}',{tenure:tenure.toLowerCase(),type:base}):base;
 const details=[hasProjectInfo(project.location)&&t('in {location}',{location:project.location}),visibility.details&&hasProjectInfo(project.developer)&&t('by {developer}',{developer:project.developer})].filter(Boolean);
 const sizes=unitRange(visibility.units,'size',t(' sq ft'));
 const layouts=sizes?t(sizes.includes('–')?'Listed built-up sizes span {sizes}.':'The listed built-up size is {sizes}.',{sizes}):'';
 return tidy(t(details.length?'{name} is a {type} {details}.':'{name} is a {type}.',{name:project.name,type,details:details.join(t(' and '))})+layouts,locale);
}

// Code-written text (labels and the fallback summary) follows `locale`; summaries entered in admin stay as written.
export function projectEditorial(project,visibility,locale='en'){
 const t=translator(locale);
 const info=projectEditorialFields(project);
 const starter=starterContent[project.id];
 const isStarter=starter&&info.publicSummary===starter.publicSummary;
 const isStarterVisible=visibility.details&&visibility.units.length&&
  [project.location,project.type,project.developer,project.tag,project.size,project.beds,project.baths].every(hasProjectInfo)&&
  (!starter?.needsConstruction||hasProjectInfo(project.construction));
 const location=hasProjectInfo(project.location)?` in ${project.location}`:'';
 const tenure=visibility.details&&/^(freehold|leasehold)$/i.test(project.tag)?project.tag.toLowerCase()+' ':'';
 const type=tenure+(hasProjectInfo(project.type)&&project.type!=='Property'?project.type.toLowerCase():'property project');
 const developer=visibility.details&&hasProjectInfo(project.developer)?` by ${project.developer}`:'';
 const sizes=unitRange(visibility.units,'size',' sq ft');
 const layouts=sizes?(sizes.includes('–')?` Listed built-up sizes span ${sizes}.`:` The listed built-up size is ${sizes}.`):'';
 const summary=typeof info.publicSummary==='string'&&info.publicSummary.trim()&&(!isStarter||isStarterVisible)
  ?info.publicSummary.trim():locale!=='en'?translatedSummary(project,visibility,t,locale):`${project.name} is ${/^[aeiou]/i.test(type)?'an':'a'} ${type}${developer}${location}.${layouts}`;
 return {summary};
}
