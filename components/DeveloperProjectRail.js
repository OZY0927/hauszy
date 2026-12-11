'use client';
import Link from 'next/link';
import CardPhoto from './ProjectCardPhoto';
import Icon from './Icon';
import {projectHref} from '../lib/project-links';
import {propertyCategory} from '../lib/property-category';
import {preloadProjectImages} from '../lib/project-image-preload';
import {listingName} from '../lib/project';
import {localizedHref} from '../lib/i18n';
import {placeLabel} from '../lib/place-names';
import {useLocale} from '../lib/use-locale';

// "Penang" is added after the area, unless the location already names the state.
const withState=location=>!location||/penang|pinang/i.test(location)?location:`${location}, Penang`;

// A developer's other projects under the developer section: three to a row (the row scrolls sideways when there are
// more), each a landscape photo with the category, name and location beneath.
export default function DeveloperProjectRail({projects,title}){
 const {locale,t}=useLocale();
 return <div className="developer-projects">
  <h3 className="developer-projects-title">{title}</h3>
  <ul className="developer-projects-rail" aria-label={title}>{projects.map(p=>{
   const name=listingName(p),location=withState(p.location);
   return <li key={p.id}>
    <Link className="developer-project" href={localizedHref(projectHref(p),locale)} onNavigate={()=>preloadProjectImages(p)}>
     <span className="developer-project-photo"><CardPhoto src={p.images?.[0]} alt={name}/></span>
     <span className="developer-project-type">{t(propertyCategory(p)==='Commercial'?'Commercial':'Residential')}</span>
     <span className="developer-project-name">{name}</span>
     {location&&<span className="developer-project-place"><Icon name="mapPin"/>{locale==='en'?location:placeLabel(location,locale)}</span>}
    </Link>
   </li>;
  })}</ul>
 </div>;
}
