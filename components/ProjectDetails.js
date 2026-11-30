import Link from 'next/link';
import {hasProjectInfo,visibleFacts} from '../lib/project-visibility';
import {money,formatRange,pricePerSqft,priceText,wholeMoney,vpQuarterText} from '../lib/project';
import {translator} from '../lib/i18n';
import ProjectDetailsCards from './ProjectDetailsCards';
import Icon from './Icon';

// Fixed option values stored in the database (type, tenure, title, status), shown translated after placeholders are dropped.
const OPTION_FACTS=new Set(['Property type','Tenure','Title','Construction status']);

export default function ProjectDetails({project:p,purchaseTool,locale='en'}){
 const t=translator(locale);
 const price='displayPricePerSqft' in p?p.displayPricePerSqft:pricePerSqft(p);
 const facts=visibleFacts([
  ['Project name',p.name],['Developer',p.developer],['Project location',p.location],['Property type',p.type],
  ['Built-up size',hasProjectInfo(p.size)?t('{size} sqft',{size:p.size}):null],['Listed price',priceText(p,wholeMoney,t)],
  ['Price per sqft',price?t('{amount} / sqft',{amount:money(price)}):null],['Tenure',p.tag],['Title',p.titleType],
  ['Total units',p.totalUnits],['Towers / blocks',p.towers],['Total floors',formatRange([p.floors,p.floorsMax])],
  ['Units per floor',formatRange([p.unitsPerFloor,p.unitsPerFloorMax])],['Total lifts',p.totalLifts],
  ['Construction status',p.construction],['Estimated vacant possession',vpQuarterText(p.vp,t)],
 ]).map(([label,value])=>[label,OPTION_FACTS.has(label)?t(value):value]);
 const icons={'Project name':'home','Developer':'building','Project location':'mapPin','Property type':'key','Built-up size':'ruler','Listed price':'banknote','Price per sqft':'banknote','Tenure':'shieldCheck','Title':'badgeCheck','Total units':'grid','Towers / blocks':'building','Total floors':'arrowUp','Units per floor':'grid','Total lifts':'sort','Construction status':'industry','Estimated vacant possession':'calendar'};
 return <section className="project-story-section project-details" id="details" aria-labelledby="project-details-title">
  <div className="project-details-inner">
   <div className="project-details-intro project-story-section-heading">
    <div><span className="eyebrow">{t('PROPERTY FACTS')}</span><h2 id="project-details-title">{t('Project details.')}<br/><em>{t('At a glance.')}</em></h2></div><div className="project-details-intro-note"><p>{t('Use these listed details to compare projects.')}<br/>{t('Confirm current information before booking.')}</p>
     <div className="project-details-summary">{locale==='en'?<>{facts.length} project details <span>Listed information.</span></>:<>{t('{count} project details',{count:facts.length})+' '}<span>{t('Listed information.')}</span></>}</div>
     {purchaseTool&&<Link className="project-story-pill" href={purchaseTool[0]}>{purchaseTool[1]} <Icon name="arrowUpRight"/></Link>}
    </div>
   </div>
   <div className="project-details-aura" aria-hidden="true"/>
   <ProjectDetailsCards facts={facts.map(([label,value])=>[t(label),value,icons[label]])}/>
  </div>
 </section>;
}
