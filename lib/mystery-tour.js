import {hasProjectInfo,projectSections,visibleFacts} from './project-visibility.js';
import {money,priceText,unitRange,unitCountRange,vpQuarter,wholeMoney} from './project.js';

export const english=(text,values={})=>text.replace(/\{(\w+)\}/g,(_,key)=>values[key]);

// Use only the public alias. Match the convention used for "The M Residences".
export function mysteryInitial(name){
 const alias=String(name??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').trim().replace(/^the\s+/i,'');
 return alias.match(/[a-z0-9]/i)?.[0].toUpperCase()||'X';
}

const counts=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];

// The caller already masked the project and applied field visibility. Whitelist
// the layout values before counting, so hidden plans cannot create extra layers.
export function mysteryTour(p,{area=p.location,completion=vpQuarter(p.vp),t=english}={}){
 const {units,details,enquiry}=projectSections(p);
 const layouts=units.map(({name,size,bedrooms,bathrooms,price})=>({name,size,bedrooms,bathrooms,price}))
  .filter(unit=>Object.values(unit).some(hasProjectInfo));
 const count=layouts.length;
 const location=hasProjectInfo(area)?area:null;
 const type=hasProjectInfo(p.type)&&p.type!=='Property'?t(p.type):null;
 const category=hasProjectInfo(p.mode)&&p.mode!=='Project'?t(p.mode):null;
 const tenure=details&&hasProjectInfo(p.tag)?t(p.tag):null;
 const price=priceText(p,wholeMoney,t)||(p.launchPrice>0&&p.fieldVisibility?.price!==false?t('Launched from {price}',{price:wholeMoney(p.launchPrice)}):null);
 const size=unitRange(layouts,'size');
 const rooms=(key,singular,plural)=>{
  const range=unitCountRange(layouts,key);
  return !hasProjectInfo(range)?null:/^\d/.test(range)?range+' '+t(range==='1'?singular:plural):range;
 };
 const specs=[
  size&&t('{size} sq ft',{size}),rooms('bedrooms','bed','beds'),rooms('bathrooms','bath','baths'),
 ].filter(Boolean);
 const facts=visibleFacts([
  ['Location',location],['Property type',type],['Category',category],['Tenure',tenure],['Listed price',price],
  ['Price per sqft',details&&price&&size&&p.displayPricePerSqft?t('{amount} / sqft',{amount:money(p.displayPricePerSqft)}):null],
  ['Construction',details&&hasProjectInfo(p.construction)?t(p.construction):null],
  ['Estimated handover',details?completion:null],
 ]).map(([label,value])=>[t(label),value]);
 return {
  hero:{name:p.name,initial:mysteryInitial(p.name),location,type,tenure,price,specs},
  heading:count===1?t('One layout'):t('{count} layouts',{count:t(counts[count]||String(count))}),
  layouts,facts,enquiry,
 };
}
