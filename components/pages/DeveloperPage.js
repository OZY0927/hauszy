import Link from 'next/link';
import {notFound} from 'next/navigation';
import DeveloperMotion from '../DeveloperMotion';
import JsonLd from '../JsonLd';
import Icon from '../Icon';
import PreviewImage from '../PreviewImage';
import {indexLabel,titleChars} from './DevelopersPage';
import {getDeveloperDirectory} from '../../lib/firestore-server';
import {developerPath,isDeveloperSlug} from '../../lib/developers';
import {listingName,safeUrl,startingPrice,wholeMoney} from '../../lib/project';
import {projectHref} from '../../lib/project-links';
import {placeLabel} from '../../lib/place-names';
import {LOCALES,isInLocale,localizedHref,textLang,translator} from '../../lib/i18n';
import {absoluteUrl,organizationId,pageMetadata,searchSnippet} from '../../lib/seo';
import ScrollTimeline from '../ui/scroll-timeline';

// One developer's page (/developers/<slug>/), shared by app/(en)/developers/[slug]/page.js and each language's copy.
// The layout follows editorial studio sites (see app/developers.css): small indexed labels, oversized type, ruled lists.
// 1 Company profile: the name as an oversized title with the logo, year established and headquarters in the label grid,
//   headline figures, and the introduction lit word by word as it scrolls past.
// 2 Company background: the history as a large statement, founders and key management as a team grid, the awards as a
//   timeline whose line draws itself as you scroll (components/ui/scroll-timeline).
// 3 Development track record: previous projects, then the projects on Hauszy as full-width panels that stack.
// Everything the admin types (introduction, history, people, awards) is shown as entered.
const findDeveloper=async slug=>isDeveloperSlug(slug)?(await getDeveloperDirectory()).find(d=>d.slug===slug)||null:null;

export async function generateDeveloperMetadata({params},locale='en'){
 const t=translator(locale),{slug}=await params;
 const d=await findDeveloper(slug).catch(()=>null);
 if(!d)return {title:t('Developer unavailable'),robots:{index:false,follow:false}};
 const description=searchSnippet(d.intro||t('{name}: projects in Penang you can view on Hauszy, with the developer’s background and awards.',{name:d.name}));
 const images=[d.projects.map(p=>p.images?.[0]).find(safeUrl),safeUrl(d.logo)&&d.logo].filter(Boolean).slice(0,1);
 return pageMetadata(t('{name} · Penang developer',{name:d.name}),description,developerPath(d),images,{locale});
}

// The introduction split into words, each lit in turn as the paragraph scrolls through the screen (DeveloperMotion).
const LitWords=({text})=>String(text).split(/(\s+)/).map((part,i)=>/^\s+$/.test(part)?part:<span key={i} className="dv-lit">{part}</span>);

export default async function DeveloperPage({params,locale='en'}){
 const t=translator(locale),translated=locale!=='en';
 const {slug}=await params;
 if(!isDeveloperSlug(slug))notFound();
 const d=await findDeveloper(slug);
 if(!d)notFound();
 const logo=safeUrl(d.logo)?d.logo:'',totalProjects=d.projects.length+d.previousProjects.length;
 const lang=translated&&d.intro&&!isInLocale(d.intro,locale)?textLang(d.intro):undefined;
 const paragraphs=d.intro.split(/\n{2,}|\r\n\r\n/).map(p=>p.replace(/\s+/g,' ').trim()).filter(Boolean);
 const history=d.history.split(/\r?\n\s*\r?\n/).map(p=>p.replace(/\s+/g,' ').trim()).filter(Boolean);
 const historyLang=translated&&d.history&&!isInLocale(d.history,locale)?textLang(d.history):undefined;
 const hqLang=translated&&d.headquarters&&!isInLocale(d.headquarters,locale)?textLang(d.headquarters):undefined;
 const href=localizedHref(developerPath(d),locale),url=absoluteUrl(href);
 const founders=d.keyPeople.filter(p=>/found/i.test(p.role)),managers=d.keyPeople.filter(p=>!/found/i.test(p.role));
 const data=url&&{'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':url+'#developer',name:d.name,url,...(d.intro&&{description:d.intro}),...(d.yearEstablished&&{foundingDate:d.yearEstablished}),
   ...(d.headquarters&&{location:{'@type':'Place',name:d.headquarters}}),
   ...(founders.length&&{founder:founders.map(p=>({'@type':'Person',name:p.name,jobTitle:p.role}))}),
   ...(managers.length&&{employee:managers.map(p=>({'@type':'Person',name:p.name,...(p.role&&{jobTitle:p.role})}))}),...(logo&&{logo:absoluteUrl(logo)}),
   ...(d.awards.length&&{award:d.awards.map(a=>[a.title,a.organiser,a.year].filter(Boolean).join(', '))})},
  {'@type':'ProfilePage','@id':url,url,name:d.name,inLanguage:LOCALES[locale].htmlLang,mainEntity:{'@id':url+'#developer'},isPartOf:{'@id':absoluteUrl('/')+'#website'},publisher:{'@id':organizationId()},
   ...(d.projects.length&&{hasPart:{'@type':'ItemList',itemListElement:d.projects.map((p,i)=>({'@type':'ListItem',position:i+1,name:listingName(p),url:absoluteUrl(localizedHref(projectHref(p),locale))}))}})},
  {'@type':'BreadcrumbList',itemListElement:[[t('Home'),'/'],[t('Developers'),'/developers/'],[d.name,developerPath(d)]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:absoluteUrl(localizedHref(path,locale))}))},
 ]};
 let section=1;const next=()=>'/'+indexLabel(++section);
 return <main className="dv-shell dv-profile-page">
  <JsonLd data={data}/>
  <DeveloperMotion/>
  <span className="dv-grain" aria-hidden="true"/>
  <header className="dv-hero dv-profile-hero">
   <div className="dv-hero-meta">
    <Link href={localizedHref('/developers/',locale)} className="dv-label dv-back"><Icon name="arrowLeft"/>{t('All developers')}</Link>
    <span className="dv-label">{t('DEVELOPER PROFILE')}</span>
   </div>
   {logo&&<span className="dv-profile-logo"><img src={logo} alt="" decoding="async"/></span>}
   <h1 className="dv-display dv-profile-name" style={{"--chars":titleChars(d.name)}} data-scramble>{d.name}</h1>
   {/* Three figures only: year established, headquarters, and every project (on Hauszy plus earlier ones). */}
   <dl className="dv-counts dv-profile-counts">
    {d.yearEstablished&&<div><dt>{t('Established')}</dt><dd>{d.yearEstablished}</dd></div>}
    {d.headquarters&&<div className="dv-count-place"><dt>{t('Headquarters')}</dt><dd lang={hqLang}>{translated?placeLabel(d.headquarters,locale):d.headquarters}</dd></div>}
    <div><dt>{t('Total projects')}</dt><dd data-count={totalProjects}>{totalProjects}</dd></div>
   </dl>
  </header>

  {paragraphs.length>0&&<section className="dv-section dv-about" aria-labelledby="dv-about-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-about-title" className="dv-label">{t('THE COMPANY')}</h2></div>
   <div className="dv-about-text" lang={lang} data-lit>{paragraphs.map((p,i)=><p key={i}><LitWords text={p}/></p>)}</div>
  </section>}

  {history.length>0&&<section className="dv-section dv-history" aria-labelledby="dv-history-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-history-title" className="dv-label">{t('COMPANY HISTORY')}</h2>{d.yearEstablished&&<p className="dv-label">{t('Since {year}.',{year:d.yearEstablished})}</p>}</div>
   <div className="dv-history-text" lang={historyLang}>
    <p className="dv-history-lead" data-dv-reveal>{history[0]}</p>
    {history.length>1&&<div className="dv-history-rest">{history.slice(1).map((p,i)=><p key={i} data-dv-reveal>{p}</p>)}</div>}
   </div>
  </section>}

  {d.keyPeople.length>0&&<section className="dv-section dv-people" aria-labelledby="dv-people-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-people-title" className="dv-label">{t('FOUNDERS & KEY MANAGEMENT')}</h2><p className="dv-label">{t('The people behind {name}.',{name:d.name})}</p></div>
   <span className="dv-people-word" aria-hidden="true">{t('THE TEAM')}</span>
   <ul className="dv-people-grid">{d.keyPeople.map((p,i)=><li key={i} data-dv-reveal>
    <span className="dv-label dv-people-index">/{indexLabel(i+1)}</span>
    <strong className="dv-people-name">{p.name}</strong>
    {p.role&&<span className="dv-label dv-people-role">{p.role}</span>}
   </li>)}</ul>
  </section>}

  {d.awards.length>0&&<section className="dv-section dv-awards" aria-labelledby="dv-awards-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-awards-title" className="dv-label">{t('RECOGNITIONS')}</h2><p className="dv-label">{t('Listed newest first.')}</p></div>
   <ScrollTimeline milestones={d.awards.map((a,i)=>({id:String(i),date:a.year?String(a.year):undefined,title:a.title,description:a.organiser||undefined}))}/>
  </section>}

  {d.previousProjects.length>0&&<section className="dv-section dv-track" aria-labelledby="dv-track-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-track-title" className="dv-label">{t('TRACK RECORD')}</h2><p className="dv-label">{t('Earlier developments by {name} that are not listed on Hauszy.',{name:d.name})}</p></div>
   <ol className="dv-track-grid">{d.previousProjects.map((p,i)=><li key={i} className="dv-track-item" data-dv-reveal>
    <figure>
     <span className="dv-track-photo">{safeUrl(p.image)?<img src={p.image} alt={p.name} loading="lazy" decoding="async"/>:<span className="dv-track-blank" aria-hidden="true">{p.year||'—'}</span>}</span>
     <figcaption><span className="dv-label dv-track-year">{p.year||'—'}</span><strong className="dv-track-name">{p.name}</strong>{p.location&&<span className="dv-label dv-track-place">{translated?placeLabel(p.location,locale):p.location}</span>}</figcaption>
    </figure>
   </li>)}</ol>
  </section>}

  <section className="dv-section dv-projects" aria-labelledby="dv-projects-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-projects-title" className="dv-label">{t('PROJECTS ON HAUSZY')}</h2><p className="dv-label">{t('Every project by {name} you can view on Hauszy.',{name:d.name})}</p></div>
   {d.projects.length===0?<p className="dv-empty">{t('No projects by this developer are listed at the moment.')}</p>
    :<ol className="dv-panels">{d.projects.map((p,i)=>{
     const name=listingName(p),[lead,amount]=startingPrice(p,wholeMoney,t)||[],image=p.images?.[0];
     return <li key={p.id} className="dv-panel" style={{'--i':i}}>
      <Link href={localizedHref(projectHref(p),locale)} className="dv-panel-link" aria-label={t('Explore {name}',{name})}>
       {/* The small preview copy (phone sizes from srcset), not the full upload: the first panel is often the page's main image. */}
       {safeUrl(image)&&<PreviewImage className="dv-panel-image" src={image} alt="" sizes="(max-width: 850px) 100vw, 50vw" loading={i?'lazy':'eager'} decoding="async"/>}
       <span className="dv-panel-shade" aria-hidden="true"/>
       <span className="dv-label dv-panel-index">/{indexLabel(i+1)}</span>
       <span className="dv-panel-name">{name}</span>
       <span className="dv-panel-meta">
        {p.location&&<span><span className="dv-label">{t('Location')}</span>{translated?placeLabel(p.location,locale):p.location}</span>}
        {p.type&&<span><span className="dv-label">{t('Type')}</span>{t(p.type)}</span>}
        <span><span className="dv-label">{amount?t(lead):t('Price')}</span>{amount||t('Price on enquiry')}</span>
        <span className="dv-panel-cta">{t('View project')}<Icon name="arrowUpRight"/></span>
       </span>
      </Link>
     </li>;
    })}</ol>}
  </section>

  <section className="dv-outro" aria-labelledby="dv-outro-title">
   <span className="dv-label">{t('NEXT STEP')}</span>
   <h2 id="dv-outro-title">{t('Looking at a {name} home?',{name:d.name})}<br/><em>{t('Let’s compare it with the rest of Penang.')}</em></h2>
   <div className="dv-outro-links">
    <Link href={localizedHref('/projects/',locale)} className="dv-pill">{t('Browse Penang projects')}<Icon name="arrowUpRight"/></Link>
    <Link href={localizedHref('/developers/',locale)} className="dv-pill dv-pill-ghost">{t('All developers')}<Icon name="arrowUpRight"/></Link>
   </div>
   <p className="dv-outro-word" style={{"--chars":titleChars(d.name)}} aria-hidden="true">{d.name}</p>
  </section>
 </main>;
}
