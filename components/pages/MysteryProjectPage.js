import Link from 'next/link';
import {hasProjectInfo} from '../../lib/project-visibility';
import {safeUrl,unitRange,wholeMoney} from '../../lib/project';
import {whatsappLink,whatsappNumber,projectMessage} from '../../lib/whatsapp';
import {localizedHref,translator} from '../../lib/i18n';
import {mysteryTour} from '../../lib/mystery-tour';
import glyphs from '../../lib/mystery-glyphs.json';
import Icon from '../Icon';
import EnquiryCard from '../EnquiryCard';
import MysteryTour from '../MysteryTour';
import s from '../MysteryTour.module.css';

// Trace the same contours as the stone, including the open spaces in A, B, etc.
function InitialOutline({initial}){
 return <svg className={s.outline} viewBox="-565 -505 1130 1010" aria-hidden="true" fill="none" stroke="currentColor">
  {glyphs[initial].map((ring,i)=><path key={i} d={`M${ring.map(([x,y])=>x+','+(-y)).join('L')}Z`}
   vectorEffect="non-scaling-stroke" pathLength="1"/>)}
 </svg>;
}

// The route has already masked this project. Pass only public display fields to client components.
export default function MysteryProjectPage({project,profile,locale='en'}){
 const t=translator(locale);
 const {id,name,price,priceMax}=project;
 const {hero,heading,layouts,facts,enquiry}=mysteryTour(project,locale);
 const agent={
  name:String(profile?.name||'').trim(),ren:profile?.ren||'',agency:profile?.agency||'',
  portrait:safeUrl(profile?.portrait)?profile.portrait:'',whatsapp:whatsappNumber(profile),
 };
 const rows=layouts.map((unit,index)=>{
  const label=hasProjectInfo(unit.name)?unit.name:t('Layout {number}',{number:index+1});
  const size=unitRange([unit],'size');
  const link=enquiry&&agent.whatsapp?whatsappLink(agent.whatsapp,projectMessage({
   kind:'enquiry',agent:agent.name,project:name,layout:label,locale,
  })):null;
  return {
   name:label, size:size?t('{size} sqft',{size}):hasProjectInfo(unit.size)?unit.size:null,
   bedrooms:hasProjectInfo(unit.bedrooms)?unit.bedrooms:null,bathrooms:hasProjectInfo(unit.bathrooms)?unit.bathrooms:null,
   price:unit.price>0?wholeMoney(unit.price):null,
   ask:enquiry?t('Ask about {layout}',{layout:label}):null,link,
  };
 });
 const hasDetails=facts.length>0||enquiry;
 const labels={
  layouts:t('Layouts'),view:t('View layouts'),more:hasDetails?t('Project details'):t('All Penang projects'),heading,
  hint:enquiry?t('Select a layout to ask about pricing and availability.'):null,
  layout:t('Layout'),size:t('Built-up'),bedrooms:t('Beds'),bathrooms:t('Baths'),
  prev:t('Previous'),next:t('Next'),
 };
 return <MysteryTour key={`${id}-${rows.length}`} hero={hero} rows={rows} labels={labels} enquiry={enquiry}>
  {hasDetails&&<section id="details" className={s.facts} aria-label={labels.more}>
   <div className={s.drawing}><InitialOutline initial={hero.initial}/></div>
   <div className={s.copy}>
    <h2>{name}</h2>
    {enquiry&&<>
     <p>{t('Ask us for photos, the developer and the exact location.')}</p>
     <a className={s.cta} href="#enquiry">{t('Ask for the full details')} <Icon name="arrowUpRight"/></a>
    </>}
   </div>
   {facts.length>0&&<dl>{facts.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>}
  </section>}
  {enquiry&&<section className={s.contact}>
   <div className={s.copy}><h2>{t('Arrange a viewing')}</h2><p>{t('Contact Hauszy to confirm the latest price and available units for {name}, or request a viewing time.',{name})}</p></div>
   <EnquiryCard project={{id,name,price,priceMax,launchPrice:project.launchPrice,units:layouts}} agent={agent}/>
  </section>}
  <div className={s.end} id={hasDetails?undefined:'details'}>
   <Link href={localizedHref('/projects/',locale)}><Icon name="arrowLeft"/>{t('All Penang projects')}</Link>
   <a href="#top">{t('Back to top')} <Icon name="arrowUp"/></a>
  </div>
 </MysteryTour>;
}
