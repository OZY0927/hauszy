import Link from 'next/link';
import {notFound} from 'next/navigation';
import DeveloperMotion from '../DeveloperMotion';
import JsonLd from '../JsonLd';
import Icon from '../Icon';
import {indexLabel,titleChars} from './DevelopersPage';
import {getDeveloperDirectory} from '../../lib/firestore-server';
import {developerFacts,developerPath,isDeveloperSlug} from '../../lib/developers';
import {listingName,safeUrl,startingPrice,wholeMoney} from '../../lib/project';
import {projectHref} from '../../lib/project-links';
import {placeLabel} from '../../lib/place-names';
import {LOCALES,isInLocale,localizedHref,textLang,translator} from '../../lib/i18n';
import {absoluteUrl,organizationId,pageMetadata,searchSnippet} from '../../lib/seo';

// One developer's page (/developers/<slug>/), shared by app/(en)/developers/[slug]/page.js and each language's copy.
// Sections, each with a small index label like the directory: the name as an oversized title with the logo and
// headline figures, the introduction lit word by word as it scrolls past, the awards as a ruled list, and the projects
// on Hauszy as full-width panels that stack as they scroll. Introductions and awards are shown as entered.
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
 const facts=developerFacts(d),logo=safeUrl(d.logo)?d.logo:'';
 const lang=translated&&d.intro&&!isInLocale(d.intro,locale)?textLang(d.intro):undefined;
 const places=[...new Set(d.projects.map(p=>String(p.location||'').split(',').map(s=>s.trim()).filter(Boolean).at(-2)||String(p.location||'').trim()).filter(Boolean))].slice(0,4);
 const paragraphs=d.intro.split(/\n{2,}|\r\n\r\n/).map(p=>p.replace(/\s+/g,' ').trim()).filter(Boolean);
 const href=localizedHref(developerPath(d),locale),url=absoluteUrl(href);
 const data=url&&{'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':url+'#developer',name:d.name,url,...(d.intro&&{description:d.intro}),...(logo&&{logo:absoluteUrl(logo)}),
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
    {places.length>0&&<p className="dv-label dv-hero-note">{places.map(place=>translated?placeLabel(place,locale):place).join(' · ')}</p>}
   </div>
   {logo&&<span className="dv-profile-logo"><img src={logo} alt="" decoding="async"/></span>}
   <h1 className="dv-display dv-profile-name" style={{"--chars":titleChars(d.name)}} data-scramble>{d.name}</h1>
   <dl className="dv-counts dv-profile-counts">
    <div><dt>{t('Projects on Hauszy')}</dt><dd data-count={facts.projects}>{facts.projects}</dd></div>
    {facts.awards>0&&<div><dt>{t('Awards')}</dt><dd data-count={facts.awards}>{facts.awards}</dd></div>}
    {facts.firstAward&&<div><dt>{t('First award')}</dt><dd>{facts.firstAward}</dd></div>}
    {facts.previousProjects>0&&<div><dt>{t('Earlier projects')}</dt><dd data-count={facts.previousProjects}>{facts.previousProjects}</dd></div>}
   </dl>
  </header>

  {paragraphs.length>0&&<section className="dv-section dv-about" aria-labelledby="dv-about-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-about-title" className="dv-label">{t('THE COMPANY')}</h2></div>
   <div className="dv-about-text" lang={lang} data-lit>{paragraphs.map((p,i)=><p key={i}><LitWords text={p}/></p>)}</div>
  </section>}

  {d.awards.length>0&&<section className="dv-section dv-awards" aria-labelledby="dv-awards-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-awards-title" className="dv-label">{t('RECOGNITIONS')}</h2><p className="dv-label">{t('Listed newest first.')}</p></div>
   <ol className="dv-award-list">{d.awards.map((a,i)=><li key={i} data-dv-reveal><span className="dv-award-year">{a.year||'—'}</span><span className="dv-award-title">{a.title}</span><span className="dv-label dv-award-organiser">{a.organiser}</span></li>)}</ol>
  </section>}

  <section className="dv-section dv-projects" aria-labelledby="dv-projects-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-projects-title" className="dv-label">{t('PROJECTS ON HAUSZY')}</h2><p className="dv-label">{t('Every project by {name} you can view on Hauszy.',{name:d.name})}</p></div>
   {d.projects.length===0?<p className="dv-empty">{t('No projects by this developer are listed at the moment.')}</p>
    :<ol className="dv-panels">{d.projects.map((p,i)=>{
     const name=listingName(p),[lead,amount]=startingPrice(p,wholeMoney,t)||[],image=p.images?.[0];
     return <li key={p.id} className="dv-panel" style={{'--i':i}}>
      <Link href={localizedHref(projectHref(p),locale)} className="dv-panel-link" aria-label={t('Explore {name}',{name})}>
       {safeUrl(image)&&<img className="dv-panel-image" src={image} alt="" loading={i?'lazy':'eager'} decoding="async"/>}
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

  {d.previousProjects.length>0&&<section className="dv-section dv-track" aria-labelledby="dv-track-title">
   <div className="dv-section-head"><span className="dv-label">{next()}</span><h2 id="dv-track-title" className="dv-label">{t('TRACK RECORD')}</h2><p className="dv-label">{t('Earlier developments by {name} that are not listed on Hauszy.',{name:d.name})}</p></div>
   <ol className="dv-track-grid">{d.previousProjects.map((p,i)=><li key={i} className="dv-track-item" data-dv-reveal>
    <figure>
     <span className="dv-track-photo">{safeUrl(p.image)?<img src={p.image} alt={p.name} loading="lazy" decoding="async"/>:<span className="dv-track-blank" aria-hidden="true">{p.year||'—'}</span>}</span>
     <figcaption><span className="dv-label dv-track-year">{p.year||'—'}</span><strong className="dv-track-name">{p.name}</strong>{p.location&&<span className="dv-label dv-track-place">{translated?placeLabel(p.location,locale):p.location}</span>}</figcaption>
    </figure>
   </li>)}</ol>
  </section>}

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
