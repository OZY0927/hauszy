import {hasProjectInfo,projectSections,visibleFacts} from './project-visibility.js';
import {money,priceText,unitRange,unitCountRange,vpQuarterText,wholeMoney} from './project.js';
import {mysteryInitial} from './listing-display.js';
import {translator} from './i18n.js';
import {placeLabel} from './place-names.js';

const counts=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];

// The caller already masked the project and applied field visibility. Whitelist
// the layout values before counting, so hidden plans cannot create extra layers.
export function mysteryTour(p,locale='en'){
 const t=translator(locale);
 const {units,details,enquiry}=projectSections(p);
 const layouts=units.map(({name,size,bedrooms,bathrooms,price})=>({name,size,bedrooms,bathrooms,price}))
  .filter(unit=>Object.values(unit).some(hasProjectInfo));
 const count=layouts.length;
 const location=hasProjectInfo(p.location)?placeLabel(p.location,locale):null;
 const type=hasProjectInfo(p.type)&&p.type!=='Property'?t(p.type):null;
 const category=hasProjectInfo(p.mode)&&p.mode!=='Project'?t(p.mode):null;
 const tenure=details&&hasProjectInfo(p.tag)?t(p.tag):null;
 const kind=tenure&&type?t('{tenure} {type}',{tenure,type:locale==='en'?type.toLowerCase():type}):tenure||type;
 const price=priceText(p,wholeMoney,t)||(p.launchPrice>0&&p.fieldVisibility?.price!==false?t('Launched from {price}',{price:wholeMoney(p.launchPrice)}):null);
 const size=unitRange(layouts,'size');
 const rooms=(key,singular,plural)=>{
  const range=unitCountRange(layouts,key);
  return !hasProjectInfo(range)?null:/^\d/.test(range)?range+' '+t(range==='1'?singular:plural):range;
 };
 const specs=[
  size&&t('{size} sqft',{size}),rooms('bedrooms','bed','beds'),rooms('bathrooms','bath','baths'),
 ].filter(Boolean);
 const facts=details?visibleFacts([
  ['Location',location],['Property type',type],['Category',category],['Tenure',tenure],['Listed price',price],
  ['Price per sqft',price&&size&&p.displayPricePerSqft?t('{amount} / sqft',{amount:money(p.displayPricePerSqft)}):null],
  ['Construction status',hasProjectInfo(p.construction)?t(p.construction):null],
  ['Completion',vpQuarterText(p.vp,t)],
 ]).map(([label,value])=>[t(label),value]):[];
 return {
  hero:{name:p.name,initial:mysteryInitial(p.name),location,kind,price,specs},
  heading:count===1?t('One layout'):t('{count} layouts',{count:locale==='en'?counts[count]??count:count}),
  layouts,facts,enquiry,
 };
}
