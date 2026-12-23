import {Fragment} from 'react';
import Link from 'next/link';
import Icon from './Icon';
import {isInLocale,textLang,translator} from '../lib/i18n';
import {safeUrl} from '../lib/project';
import DeveloperBackdrop from './DeveloperBackdrop';
import DeveloperShowcase from './DeveloperShowcase';
import DeveloperProjectRail from './DeveloperProjectRail';

// "About the developer" on a project page, for the project's developer (see projectDeveloper in lib/developers; a joint
// venture is one combined "A & B" profile). With awards, they play on an old wooden TV standing on a stone slab before a
// sand arch and a palm frond (one 3D scene); on desktop the section pins and the camera pulls back from the screen to the
// whole set while the logo, name, rule, introduction and figures arrive beside it (DeveloperShowcase). The developer's
// other projects follow, three to a row. Without awards the name and introduction share the row and the reveals in
// useProjectScrollEffects apply. Profiles come from the admin Developers tab; introductions and awards are shown as entered.

// Under the figures: a link to the developer's own page in the directory (/developers/…), with the full profile, every
// award and all their projects. A joint venture gets one link per partner that has a page.
function PageLinks({pages,t}){
 return <div className="developer-page-links">{pages.map(page=><Link key={page.href} href={page.href} className="developer-page-link">
  {t('View {name}’s profile',{name:page.name})}<Icon name="arrowRight"/>
 </Link>)}</div>;
}

// Each word in its own mask so the name can rise into view word by word (the words still read as one heading).
const Words=({text})=>String(text).split(/\s+/).filter(Boolean).map((word,i,all)=><Fragment key={i}><span className="developer-name-word"><span>{word}</span></span>{i<all.length-1?' ':''}</Fragment>);

// Headline figures under the introduction: awards and projects listed on Hauszy (this one included).
function Stats({d,t}){
 const stats=[
  d.awards.length>0&&[d.awards.length,t(d.awards.length===1?'Award':'Awards')],
  [d.projects.length+1,t('Projects on Hauszy')],
 ].filter(Boolean);
 return <dl className="developer-stats">{stats.map(([value,label])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export default function ProjectDeveloper({developer:d,pages=[],locale='en'}){
 const t=translator(locale),translated=locale!=='en',several=d.count>1,hasAwards=d.awards.length>0;
 const intro=d.intros.join(' '),lang=translated&&intro&&!isInLocale(intro,locale)?textLang(intro):undefined,logos=d.logos.filter(safeUrl);
 const heading=<div className="project-story-section-heading developer-heading">
  <span className="eyebrow">{several?t('ABOUT THE DEVELOPERS'):t('ABOUT THE DEVELOPER')}</span>
  <h2 id="developer-title" className="developer-section-title">{t(several?'Meet the developers.':'Meet the developer.')}</h2>
 </div>;
 const copy=<div className="developer-profile-copy">
  <div className="developer-profile-name">
   {logos.length>0&&<div className="developer-logos">{logos.map(logo=><span className="developer-logo" key={logo}><img src={logo} alt="" loading="lazy" decoding="async"/></span>)}</div>}
   <h3 id="developer-name"><Words text={d.name}/></h3>
  </div>
  {d.intros.length>0&&<div className="developer-profile-text" lang={lang}>{d.intros.map((p,j)=><p key={j}>{p}</p>)}</div>}
  <Stats d={d} t={t}/>
  {pages.length>0&&<PageLinks pages={pages} t={t}/>}
 </div>;
 return <section className="project-story-section project-developer" id="developer" aria-labelledby="developer-title">
  <DeveloperBackdrop/>
  <article className={'developer-profile'+(hasAwards?' has-awards':'')} aria-labelledby="developer-name">
   {hasAwards?<DeveloperShowcase awards={d.awards} label={t('Awards & recognition')} heading={heading} copy={copy}/>
    :<div className="developer-profile-intro">{heading}{copy}</div>}
   {d.projects.length>0&&<DeveloperProjectRail projects={d.projects} title={t('More by {name}',{name:d.name})}/>}
  </article>
 </section>;
}
