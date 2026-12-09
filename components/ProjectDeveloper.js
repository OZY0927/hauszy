import {Fragment} from 'react';
import {isInLocale,textLang,translator} from '../lib/i18n';
import {safeUrl} from '../lib/project';
import DeveloperAwardsTV from './DeveloperAwardsTV';
import DeveloperProjectRail from './DeveloperProjectRail';
import SandBackground from './SandBackground';

// "About the developer" on a project page, for the project's developer (see projectDeveloper in lib/developers; a joint
// venture is one combined "A & B" profile): the awards play on an old-style TV on the left, with the logos, name and
// introduction (one paragraph per developer) on the right; the developer's other projects follow. Without awards the
// name and introduction share the row. Scroll reveals for this section are in useProjectScrollEffects.
// Profiles come from the admin Developers tab; introductions and awards are shown as entered.

// The full archive, folded under the TV for anyone who wants to read every award at once (only with two or more:
// a single award is already on the TV).
function AwardList({awards,t}){
 return <details className="developer-awards-more">
  <summary><span className="developer-awards-open">{t('Show all {count} awards',{count:awards.length})}</span><span className="developer-awards-close">{t('Show fewer awards')}</span></summary>
  <ol className="developer-award-list">{awards.map((award,i)=><li key={i}><span className="developer-award-year">{award.year||'—'}</span><span className="developer-award-title">{award.title}</span><span className="developer-award-organiser">{award.organiser}</span></li>)}</ol>
 </details>;
}

// Each word in its own mask so the name can rise into view word by word (the words still read as one heading).
const Words=({text})=>String(text).split(/\s+/).filter(Boolean).map((word,i,all)=><Fragment key={i}><span className="developer-name-word"><span>{word}</span></span>{i<all.length-1?' ':''}</Fragment>);

// Headline figures under the introduction: awards, the year of the first award, and projects listed on Hauszy (this one included).
function Stats({d,t}){
 const years=d.awards.map(a=>Number(String(a.year).match(/\d{4}/)?.[0])).filter(Boolean),stats=[
  d.awards.length>0&&[d.awards.length,t('Awards')],
  years.length>0&&[Math.min(...years),t('First award')],
  [d.projects.length+1,t('Projects on Hauszy')],
 ].filter(Boolean);
 return <dl className="developer-stats">{stats.map(([value,label])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export default function ProjectDeveloper({developer:d,projectName,locale='en'}){
 const t=translator(locale),translated=locale!=='en',several=d.count>1,hasAwards=d.awards.length>0;
 const intro=d.intros.join(' '),lang=translated&&intro&&!isInLocale(intro,locale)?textLang(intro):undefined,logos=d.logos.filter(safeUrl);
 // The same heading as the other sections (eyebrow, large title, note on the right); the developer's name follows below.
 return <section className="project-story-section project-developer" id="developer" aria-labelledby="developer-title">
  <SandBackground/>
  <div className="project-story-section-heading">
   <div><span className="eyebrow">{several?t('ABOUT THE DEVELOPERS'):t('ABOUT THE DEVELOPER')}</span><h2 id="developer-title" className="developer-section-title">{t(several?'Meet the developers.':'Meet the developer.')}</h2></div>
   <div className="project-story-section-note"><p>{t(several?'The companies behind {name}: their background, awards and other projects.':'The company behind {name}: its background, awards and other projects.',{name:projectName})}</p></div>
  </div>
  <article className={'developer-profile'+(hasAwards?' has-awards':'')} aria-labelledby="developer-name">
   <div className="developer-profile-intro">
    {hasAwards&&<div className="developer-profile-awards"><DeveloperAwardsTV awards={d.awards} label={t('Awards & recognition')}/>{d.awards.length>1&&<AwardList awards={d.awards} t={t}/>}</div>}
    <div className="developer-profile-copy">
     <div className="developer-profile-name">
      {logos.length>0&&<div className="developer-logos">{logos.map(logo=><span className="developer-logo" key={logo}><img src={logo} alt="" loading="lazy" decoding="async"/></span>)}</div>}
      <h3 id="developer-name"><Words text={d.name}/></h3>
     </div>
     {d.intros.length>0&&<div className="developer-profile-text" lang={lang}>{d.intros.map((p,j)=><p key={j}>{p}</p>)}</div>}
     {hasAwards&&<Stats d={d} t={t}/>}
    </div>
   </div>
   {d.projects.length>0&&<DeveloperProjectRail projects={d.projects} title={t('More by {name}',{name:d.name})}/>}
  </article>
 </section>;
}
