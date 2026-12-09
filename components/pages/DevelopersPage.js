import Link from 'next/link';
import DeveloperMotion from '../DeveloperMotion';
import JsonLd from '../JsonLd';
import Icon from '../Icon';
import {getDeveloperDirectory} from '../../lib/firestore-server';
import {developerFacts,developerPath} from '../../lib/developers';
import {safeUrl} from '../../lib/project';
import {LOCALES,localizedHref,translate,translator} from '../../lib/i18n';
import {absoluteUrl,pageMetadata} from '../../lib/seo';

// The developer directory (/developers/), shared by app/(en)/developers/page.js and each language's copy.
// Built from the public developer profiles (admin Developers tab) and the Developer field of published projects (see
// developerDirectory in lib/developers). Names, introductions and awards are shown as entered.
// The look borrows from editorial studio sites: a dark, grainy canvas, oversized uppercase names, small indexed labels
// and image previews that follow the pointer. Motion lives in components/DeveloperMotion.js and app/developers.css.
const DESCRIPTION='Meet the developers behind Penang’s new homes: their background, awards and every project you can view on Hauszy, in one place.';

export function developersMetadata(locale='en'){
 return pageMetadata(translator(locale)('Penang property developers'),translate(locale,DESCRIPTION),'/developers/',['/penang/skyline.jpg'],{locale});
}

// A two-digit index ("01") like the section numbers on the page.
export const indexLabel=n=>String(n).padStart(2,'0');
// Characters per line for an oversized title (sets --chars, which sizes the type in app/developers.css). Long names wrap onto
// two or three lines rather than shrinking to fit one, and full-width scripts (Chinese, Japanese, Korean) count 1.5
// because their glyphs are about that much wider than capital Latin letters.
export function titleChars(text){
 const n=[...String(text)].reduce((sum,c)=>sum+(/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/.test(c)?1.5:1),0),lines=n>30?3:n>14?2:1;
 return Math.max(6,Math.ceil(n/lines)+2);
}

export default async function DevelopersPage({locale='en'}){
 const t=translator(locale);
 let developers=[],error=false;
 try{developers=await getDeveloperDirectory()}catch{error=true}
 const projectCount=new Set(developers.flatMap(d=>d.projects.map(p=>p.id))).size;
 const awardCount=developers.reduce((sum,d)=>sum+d.awards.length,0);
 const url=absoluteUrl(localizedHref('/developers/',locale));
 const data=url&&developers.length?{'@context':'https://schema.org','@type':'CollectionPage','@id':url,url,name:t('Penang property developers'),description:translate(locale,DESCRIPTION),
  inLanguage:LOCALES[locale].htmlLang,isPartOf:{'@id':absoluteUrl('/')+'#website'},
  mainEntity:{'@type':'ItemList',itemListElement:developers.map((d,i)=>({'@type':'ListItem',position:i+1,name:d.name,url:absoluteUrl(localizedHref(developerPath(d),locale))}))}}:null;
 return <main className="dv-shell dv-index-page">
  <JsonLd data={data}/>
  <DeveloperMotion/>
  <span className="dv-grain" aria-hidden="true"/>
  <header className="dv-hero">
   <div className="dv-hero-meta">
    <span className="dv-label">/01</span>
    <span className="dv-label">{t('PENANG PROPERTY DEVELOPERS')}</span>
    <p className="dv-label dv-hero-note">{t('Who builds Penang’s new homes, and what they have built.')}</p>
   </div>
   <h1 className="dv-display" style={{"--chars":titleChars(t("Developers"))}} data-scramble>{t('Developers')}</h1>
   <div className="dv-hero-foot">
    <p>{t(DESCRIPTION)}</p>
    {developers.length>0&&<dl className="dv-counts">
     <div><dt>{t('Developers')}</dt><dd data-count={developers.length}>{developers.length}</dd></div>
     <div><dt>{t('Projects on Hauszy')}</dt><dd data-count={projectCount}>{projectCount}</dd></div>
     {awardCount>0&&<div><dt>{t('Awards')}</dt><dd data-count={awardCount}>{awardCount}</dd></div>}
    </dl>}
   </div>
   <span className="dv-scroll-cue dv-label" aria-hidden="true">{t('(SCROLL)')}</span>
  </header>

  <section className="dv-section" aria-labelledby="dv-list-title">
   <div className="dv-section-head">
    <span className="dv-label">/02</span>
    <h2 id="dv-list-title" className="dv-label">{t('THE DEVELOPERS')}</h2>
    <p className="dv-label">{t('Select a developer to see its profile, awards and projects.')}</p>
   </div>
   {error?<p className="dv-empty">{t('Developers could not be loaded. Please try again shortly.')}</p>
    :developers.length===0?<p className="dv-empty">{t('No developers are listed at the moment.')}</p>
    :<ol className="dv-list">
     {developers.map((d,i)=>{
      const facts=developerFacts(d),photos=d.projects.map(p=>p.images?.[0]).filter(safeUrl).slice(0,4);
      return <li key={d.slug} className="dv-row" data-dv-reveal>
       <Link href={localizedHref(developerPath(d),locale)} className="dv-row-link" data-preview={photos[0]||undefined}>
        <span className="dv-label dv-row-index">/{indexLabel(i+1)}</span>
        <span className="dv-row-name"><span className="dv-row-name-text">{d.name}</span><span className="dv-row-name-text dv-row-name-ghost" aria-hidden="true">{d.name}</span></span>
        <span className="dv-row-meta">
         <span><span className="dv-label">{t('Projects')}</span><strong>{indexLabel(facts.projects)}</strong></span>
         <span><span className="dv-label">{t('Awards')}</span><strong>{facts.awards?indexLabel(facts.awards):'—'}</strong></span>
         <span className="dv-row-arrow"><Icon name="arrowUpRight"/></span>
        </span>
        {photos.length>0&&<span className="dv-row-strip" aria-hidden="true">{photos.map(src=><img key={src} src={src} alt="" loading="lazy" decoding="async"/>)}</span>}
       </Link>
      </li>;
     })}
    </ol>}
  </section>
  <div className="dv-cursor-preview" aria-hidden="true"><img alt=""/></div>
 </main>;
}
