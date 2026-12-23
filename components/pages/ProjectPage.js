import {ContainerScroll} from '../ui/container-scroll-animation';
import HighlightNumber from '../HighlightNumber';
import ProjectFacilities from '../ProjectFacilities';
import {pageMetadata,projectStructuredData,faqAnchors} from '../../lib/seo';
import JsonLd from '../JsonLd';
import Link from 'next/link';
import {notFound,permanentRedirect} from 'next/navigation';
import {getDeveloperDirectory,getProfile,getPublicDevelopers,getPublishedProjectForRoute,getPublishedProjects} from '../../lib/firestore-server';
import {projectHref,projectUrlSegment} from '../../lib/project-links';
import {whatsappNumber,whatsappLink,projectMessage} from '../../lib/whatsapp';
import {hasProjectInfo,visibleFacts,projectSections,applyFieldVisibility} from '../../lib/project-visibility';
import {sinkingFundText,maintenanceText,unitCountRange,safeUrl,startingPrice,launchPriceText,priceText,wholeMoney,cardProject,listingName,publicImages} from '../../lib/project';
import ProjectGallery from '../ProjectGallery';
import ProjectSectionNav,{ProjectStory} from '../ProjectSectionNav';
import ShowroomGallery from '../ShowroomGallery';
import ProjectLayouts from '../ProjectLayouts';
import ProjectNeighbourhood from '../ProjectNeighbourhood';
import EnquiryCard from '../EnquiryCard';
import FloatingVideo from '../FloatingVideo';
import {videoSource} from '../../lib/video';
import RelatedProjectGrid from '../RelatedProjectGrid';
import Icon from '../Icon';
import ProjectScrollIntroduction from '../ProjectScrollIntroduction';
import ProjectDetails from '../ProjectDetails';
import ProjectDeveloper from '../ProjectDeveloper';
import {developerPath,projectDeveloper} from '../../lib/developers';
import {fieldVisibility} from '../../lib/project-sections';
import {projectEditorial} from '../../lib/project-editorial';
import {FaqDrawer} from '../ui/faq-drawer';
import {isInLocale,localeInfo,localizedHref,textLang,tidy,translator} from '../../lib/i18n';
import {placeLabel} from '../../lib/place-names';
import {projectFaqs,projectOverview} from '../../lib/project-answers';
import {isMystery} from '../../lib/listing-display';
import MysteryProjectPage from './MysteryProjectPage';


// Shared by app/(en)/projects/[id]/page.js (English) and each language's copy (app/zh/..., app/ko/...).
// Project data from admin (names, headlines, summaries, layouts, facilities, FAQs) is shown as entered in both.
// Placeholder values ("To be confirmed") are dropped before translating, so a translation never slips past the filter.
// On translated pages the location gains its local name ("大山脚 Bukit Mertajam") so either spelling matches a search.
function projectDescription(p,t,locale='en'){
 const facts=[
  hasProjectInfo(p.type)&&t(p.type),
  hasProjectInfo(p.tag)&&t(p.tag),
  hasProjectInfo(p.size)?t('{size} sqft',{size:p.size}):null,
  priceText(p,wholeMoney,t),
 ].filter(hasProjectInfo);
 const located=hasProjectInfo(p.location);
 return tidy(facts.length
  ?t(located?'{name} in {location}. {facts}.':'{name}. {facts}.',{name:p.name,location:placeLabel(p.location,locale),facts:facts.join(' · ')})
  :t(located?'{name} in {location}. Explore the project details.':'{name}. Explore the project details.',{name:p.name,location:placeLabel(p.location,locale)}),locale);
}

export async function generateProjectMetadata({params},locale='en'){
 const t=translator(locale);
 const {id}=await params;
 const project=await getPublishedProjectForRoute(id);
 if(!project)return {title:t('Project unavailable'),robots:{index:false,follow:false}};
 const p=applyFieldVisibility({...project,name:listingName(project)});
 const location=hasProjectInfo(p.location)?String(p.location).trim():'';
 const title=location&&!p.name.toLowerCase().includes(location.toLowerCase())?t('{name} in {location}',{name:p.name,location:placeLabel(location,locale)}):p.name;
 // A mystery project's page is for people browsing the listing or given the link, never for search results.
 if(isMystery(p))return {...pageMetadata(title,projectDescription(p,t,locale),projectHref(p),[],{locale}),robots:{index:false,follow:true}};
 return pageMetadata(title,projectDescription(p,t,locale),projectHref(p),publicImages(p).slice(0,1),{locale});
}
function Facts({rows}){return <dl className="property-facts">{visibleFacts(rows).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
// The tenure highlight is set as a large figure, so it shows just the term: a trailing explanation in brackets
// ("フリーホールド（永久所有権）" → "フリーホールド") stays in sentences and the details table, where there is room for it.
const shortTerm=text=>String(text).replace(/s*[（(][^（()）]*[）)]$/,'');
function SectionHeading({label,title,children}){return <div className="project-story-section-heading"><div><span className="eyebrow">{label}</span><h2>{title}</h2></div>{children&&<div className="project-story-section-note">{children}</div>}</div>}

export default async function ProjectPage({params,locale='en'}){
 const t=translator(locale),translated=locale!=='en',{stop}=localeInfo(locale);
 const {id:segment}=await params;
 const [project,all,profile,developerProfiles,directory]=await Promise.all([getPublishedProjectForRoute(segment),getPublishedProjects().catch(()=>null),getProfile().catch(()=>null),getPublicDevelopers().catch(()=>[]),getDeveloperDirectory().catch(()=>[])]);
 if(!project)notFound();
 if(projectUrlSegment(project)!==segment)permanentRedirect(localizedHref(projectHref(project),locale));
 const id=project.id;
 const p=applyFieldVisibility({...project,name:listingName(project)});
 if(isMystery(p))return <MysteryProjectPage project={p} profile={profile} locale={locale}/>;
 const visibility=projectSections(p),related=(all||[]).filter(v=>v.id!==id).map(cardProject).sort((a,b)=>Number(b.mode!=null&&b.mode===p.mode)-Number(a.mode!=null&&a.mode===p.mode)).slice(0,12);
 // The developer section follows the Developer field: hiding that field hides the section too.
 const developer=projectDeveloper(p.developer,developerProfiles,(all||[]).filter(v=>v.id!==id).map(cardProject));
 // Each developer's own page in the directory (a joint venture links to each partner that has one).
 const developerPages=developer?developer.members.map(m=>directory.find(e=>e.key===m.key)).filter(Boolean).map(e=>({name:e.name,href:localizedHref(developerPath(e),locale)})):[];
 const editorial=visibility.overview&&fieldVisibility(project.fieldVisibility).editorial?projectEditorial(p,visibility,locale):null;
 // Translated pages: a code-written overview and answers in the page language from the project's own data. Admin FAQs
 // stay visible, marked with their own language; the FAQPage markup carries the generated answers to match the page.
 // The summary shows once: the generated overview stands in for an admin summary written in another language.
 const generatedFaqs=translated?projectFaqs(p,visibility,locale):[],faqs=[...generatedFaqs,...visibility.faqs.map(faq=>translated&&!isInLocale(faq.question+faq.answer,locale)?{...faq,lang:textLang(faq.question+faq.answer)}:faq)];
 const overview=translated&&visibility.overview&&!isInLocale(editorial?.summary||'',locale)?projectOverview(p,visibility,locale):null;
 const summaryLang=translated&&editorial&&!isInLocale(editorial.summary,locale)?textLang(editorial.summary):undefined;
 const purchaseTool=p.mode==='New launch'&&['Residential','Commercial under HDA'].includes(p.titleType)
  ? [localizedHref('/tools/upfront-cash-calculator/',locale),t('Estimate upfront purchase costs')]
  : p.titleType==='Residential'?[localizedHref('/tools/loan-calculator/',locale),t('Estimate monthly loan repayments')]:null;
 const sections=[...(visibility.overview||visibility.photos?[['overview','The project']]:[]),...(visibility.photos&&p.images.length?[['project-photos','Gallery']]:[]),...(visibility.details?[['details','Details']]:[]),...(visibility.location?[['location','Neighbourhood']]:[]),...(visibility.units.length?[['units','Layouts']]:[]),...(visibility.facilities.length?[['amenities','Facilities']]:[]),...(visibility.maintenance?[['maintenance','Charges']]:[]),...(visibility.showroom.length?[['showroom','Showroom']]:[]),...(developer?[['developer','Developer']]:[]),...(faqs.length?[['faq','FAQs']]:[])].map(([section,label])=>[section,t(label)]);
 return <ProjectStory key={id} previewImages={[...(visibility.photos?p.images:[]),...visibility.units.flatMap(unit=>unit.floorPlanUrls),...visibility.showroom]}>
  <JsonLd data={projectStructuredData(p,projectDescription(p,t,locale),translated?generatedFaqs:visibility.faqs,locale,developer)}/>
  <ProjectGallery photos={visibility.photos?p.images:[]} name={p.name} hero={{id:p.id,location:hasProjectInfo(p.location)?p.location:null,type:p.type,mode:p.mode,price:startingPrice(p,wholeMoney,t),launch:launchPriceText(p,wholeMoney,t),target:sections[0]?.[0]||(visibility.enquiry?'enquiry':null)}}/>
  <ProjectSectionNav sections={sections} enquiry={visibility.enquiry}/>

  {(visibility.overview||visibility.photos)&&<ProjectScrollIntroduction photos={visibility.photos?p.images:[]}>
   {visibility.overview&&<div className={`project-story-intro-main${editorial||overview?' has-project-summary':''}`}>
    <div className="eyebrow">{t('THE PROJECT')}</div>
    <h2>{hasProjectInfo(p.title)&&p.title.trim().toLowerCase()!==p.name.trim().toLowerCase()?p.title:<>{t('Project')}<br/>{t('overview.')}</>}</h2>
    {overview&&<p className="project-summary">{overview}</p>}
    {editorial&&!overview&&<p className="project-summary" lang={summaryLang}>{editorial.summary}</p>}
    {visibility.enquiry&&<a className="project-story-pill" href="#enquiry">{t('Enquire about this project')+' '}<Icon name="arrowUpRight"/></a>}
   </div>}
  </ProjectScrollIntroduction>}

  {visibility.photos&&p.images.length>0&&<section className="project-story-section project-story-photography" id="project-photos"><ContainerScroll titleComponent={<SectionHeading label={t('TAKE A LOOK AROUND')} title={<>{t('A first look at')}<br/>{p.name}{stop}</>}><p>{t('Explore the project, one photo at a time.')}</p></SectionHeading>}><ProjectGallery photos={p.images} name={p.name}/></ContainerScroll></section>}

  {visibility.overview&&[p.beds,p.baths,p.size,p.tag].some(hasProjectInfo)&&<section className="project-story-highlights" aria-label={t('Project highlights')}><div className="project-story-highlights-inner">{[[unitCountRange(p.units,'bedrooms'),'Bedrooms','bed'],[unitCountRange(p.units,'bathrooms'),'Bathrooms','bath'],[p.size,'Built-up · sqft','ruler'],[p.tag,'Tenure','key']].filter(([v])=>hasProjectInfo(v)).map(([value,label,icon])=><div key={label} data-reveal><Icon name={icon}/><HighlightNumber value={icon==='key'?shortTerm(t(value)):value}/><span>{t(label)}</span></div>)}</div></section>}

  {visibility.details&&<ProjectDetails project={p} purchaseTool={visibility.maintenance?null:purchaseTool} locale={locale}/>}

  {visibility.location&&<ProjectNeighbourhood project={{id:p.id,name:p.name,location:p.location,latitude:p.latitude??null,longitude:p.longitude??null}} hasCoordinates={visibility.hasCoordinates} amenities={visibility.nearby}/>}

  {visibility.units.length>0&&<ProjectLayouts units={visibility.units.map(unit=>({...unit,enquiryHref:whatsappNumber(profile)?whatsappLink(whatsappNumber(profile),projectMessage({kind:'enquiry',agent:profile?.name,project:p.name,layout:unit.name||t('Unit layout'),...(translated?{locale}:{})})):'#enquiry'}))} enquiry={visibility.enquiry}/>}

  {visibility.facilities.length>0&&<section className="project-story-section project-story-facilities" id="amenities"><ProjectFacilities facilities={visibility.facilities}/></section>}

  {visibility.maintenance&&<section className="project-story-section project-story-charges" id="maintenance">
   <SectionHeading label={t('ONGOING PROPERTY COSTS')} title={<><span className="charges-heading-line">{t('Maintenance')}</span><span className="charges-heading-line">{t('and sinking fund.')}</span></>}/>
   <Facts rows={[[t('Maintenance fee'),hasProjectInfo(p.maintenance)?maintenanceText(p,t):null],[t('Sinking fund'),sinkingFundText(p,t)]]}/>
  </section>}

  {visibility.showroom.length>0&&<section className="project-story-section project-story-showroom" id="showroom"><SectionHeading label={t('STEP INSIDE')} title={locale==='en'?<>Picture the<br/>possibilities.</>:t('Picture the possibilities.')}><p>{t('A look inside the showroom.')}</p></SectionHeading><ShowroomGallery photos={visibility.showroom} name={p.name}/><p className="project-story-fine-print">{t('Showroom units are for illustration only and may include furnishings and finishes not included in the sale.')}</p></section>}

  {developer&&<ProjectDeveloper developer={developer} pages={developerPages} locale={locale}/>}

  {faqs.length>0&&<section className="project-story-section project-story-faq" id="faq" aria-labelledby="project-faq-title">
   <FaqDrawer items={faqs.map((faq,i)=>({...faq,id:faqAnchors(faqs)[i]}))} name={`faq-${id}`} drawer={t('{name} · FAQ',{name:p.name})} locale={locale}
    heading={<><span className="eyebrow">{t('FREQUENTLY ASKED')}</span><h2 id="project-faq-title">{translated?<>{p.name}<br/>{t('FAQs')}{stop}</>:<>Questions about<br/>{p.name}.</>}</h2><p>{t('Answers to what buyers ask most about this project. Pull a card to read it.')}</p></>}
    askNote={visibility.enquiry?t('Not in the drawer? Ask Hauszy and we will confirm the details for you.'):null}
    askLabel={t('Ask a question')} askHref={visibility.enquiry?'#enquiry':undefined}/>
  </section>}

  {visibility.enquiry&&<section className="project-story-contact"><div className="project-story-section project-story-contact-grid"><div className="project-story-contact-copy" data-reveal><span className="eyebrow">{t('PROJECT ENQUIRIES')}</span><h2>{t('Ask about')}{t('a viewing.')&&<><br/>{t('a viewing.')}</>}</h2><p>{translated?t('Contact Hauszy to confirm the latest price and available units for {name}, or request a viewing time.',{name:p.name}):<>Contact Hauszy to confirm the latest price and available units for {p.name}, or request a viewing time.</>}</p><span className="project-story-contact-location"><Icon name="mapPin"/>{hasProjectInfo(p.location)?p.location:t('Penang')}</span></div><EnquiryCard project={p} agent={{name:String(profile?.name||'').trim(),ren:profile?.ren||'',agency:profile?.agency||'',portrait:safeUrl(profile?.portrait)?profile.portrait:'',whatsapp:whatsappNumber(profile)}}/></div></section>}
  {visibility.video&&videoSource(p.videoUrl)&&<FloatingVideo url={p.videoUrl} name={p.name}/>}
  {visibility.related&&related.length>0&&<section className="project-story-section project-story-related" id="keep-exploring"><SectionHeading label={t('KEEP EXPLORING')} title={<>{t('Another place.')}<br/>{t('Another possibility.')}</>}><Link className="project-story-pill" href={localizedHref('/projects',locale)}>{t('All Penang projects')+' '}<Icon name="arrowUpRight"/></Link></SectionHeading><RelatedProjectGrid projects={related}/></section>}
 </ProjectStory>;
}
