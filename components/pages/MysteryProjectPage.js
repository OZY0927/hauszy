import Link from 'next/link';
import Icon from '../Icon';
import ProjectDetails from '../ProjectDetails';
import ProjectLayouts from '../ProjectLayouts';
import EnquiryCard from '../EnquiryCard';
import {ProjectStory} from '../ProjectSectionNav';
import {hasProjectInfo,projectSections} from '../../lib/project-visibility';
import {IMAGE_UNAVAILABLE_PORTRAIT,safeUrl,startingPrice,wholeMoney} from '../../lib/project';
import {whatsappNumber,whatsappLink,projectMessage} from '../../lib/whatsapp';
import {localizedHref,translator} from '../../lib/i18n';
import {placeLabel} from '../../lib/place-names';

// The short page of a mystery project (lib/listing-display.js). Its public data holds only the masked name, general area,
// property type and category, layouts without floor plans, price, tenure and completion, so this page shows just those:
// no photos, developer, map, neighbourhood, facilities, FAQs, video or related projects, and no structured data. Search
// engines are asked not to index it (generateProjectMetadata in ./ProjectPage.js). Visitors see nothing that calls it a
// mystery project: it reads as a project whose photos and details are given on request.
export default function MysteryProjectPage({project,profile,locale='en'}){
 // The display settings stay on the server: the parts below that run in the browser get the project without them.
 const {mystery,comingSoon,mysteryArea,...p}=project;
 const t=translator(locale),translated=locale!=='en',visibility=projectSections(p);
 const [lead,amount]=startingPrice(p,wholeMoney,t)||[];
 const area=hasProjectInfo(p.location)?(translated?placeLabel(p.location,locale):p.location):null;
 const kind=[p.type,p.mode].filter(hasProjectInfo).map(value=>t(value)).join(' · ');
 const agent={name:String(profile?.name||'').trim(),ren:profile?.ren||'',agency:profile?.agency||'',portrait:safeUrl(profile?.portrait)?profile.portrait:'',whatsapp:whatsappNumber(profile)};
 return <ProjectStory key={p.id}>
  <section className="brief-hero" aria-labelledby="project-story-title">
   <div className="brief-hero-copy">
    <Link className="brief-hero-back" href={localizedHref('/projects',locale)}><Icon name="arrowLeft"/>{t('All Penang projects')}</Link>
    <h1 id="project-story-title">{p.name}</h1>
    {(area||kind)&&<p className="brief-hero-meta">{area&&<span><Icon name="mapPin"/>{area}</span>}{kind&&<span>{kind}</span>}</p>}
    {amount&&<p className="brief-hero-price">{lead&&<span>{lead} </span>}<strong>{amount}</strong></p>}
    <p className="brief-hero-note">{t('Ask us for photos, the developer and the exact location.')}</p>
    {visibility.enquiry&&<a className="project-story-pill" href="#enquiry">{t('Ask for the full details')+' '}<Icon name="arrowUpRight"/></a>}
   </div>
   <div className="brief-hero-art"><img src={IMAGE_UNAVAILABLE_PORTRAIT} alt={t('Image unavailable for {name}',{name:p.name})} decoding="async"/></div>
  </section>

  {visibility.details&&<ProjectDetails project={p} locale={locale}/>}

  {visibility.units.length>0&&<ProjectLayouts units={visibility.units.map(unit=>({...unit,floorPlanUrls:[],enquiryHref:agent.whatsapp?whatsappLink(agent.whatsapp,projectMessage({kind:'enquiry',agent:profile?.name,project:p.name,layout:unit.name||t('Unit layout'),...(translated?{locale}:{})})):'#enquiry'}))} enquiry={visibility.enquiry}/>}

  {visibility.enquiry&&<section className="project-story-contact"><div className="project-story-section project-story-contact-grid"><div className="project-story-contact-copy" data-reveal><span className="eyebrow">{t('PROJECT ENQUIRIES')}</span><h2>{t('Ask about')}{t('a viewing.')&&<><br/>{t('a viewing.')}</>}</h2><p>{t('Contact Hauszy to confirm the latest price and available units for {name}, or request a viewing time.',{name:p.name})}</p>{area&&<span className="project-story-contact-location"><Icon name="mapPin"/>{area}</span>}</div><EnquiryCard project={p} agent={agent}/></div></section>}
 </ProjectStory>;
}
