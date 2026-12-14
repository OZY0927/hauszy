import {absoluteUrl,pageMetadata,PENANG_PLACE} from '../../lib/seo';
import {getPublishedProjects} from '../../lib/firestore-server';
import {cardProject,compactMoney,listingName,priceLow} from '../../lib/project';
import {projectSections} from '../../lib/project-visibility';
import {projectHref} from '../../lib/project-links';
import {LOCALES,localize,localizedHref,translator} from '../../lib/i18n';
import JsonLd from '../JsonLd';
import ProjectMapExplorer from '../ProjectMapExplorer';

// Shared by app/(en)/map/page.js (English) and each language's copy (app/zh/(main)/map/page.js, …).
const COPY={
 en:{title:'Penang Property Map: Projects & LRT Lines',description:'Browse Penang property projects on a map of districts and areas, with the Mutiara Line LRT, KTM rail and proposed transit routes.'},
};

export function mapMetadata(locale='en'){
 const {title,description}=localize(COPY.en,locale);
 return locale==='en'?pageMetadata(title,description,'/map/'):pageMetadata(title,description,'/map/',[],{locale});
}

// Only projects whose location section is shown and that have map coordinates are placed on the map.
export function mapProjects(projects){
 return projects.flatMap(p=>{
  if(!projectSections(p).hasCoordinates)return [];
  const card=cardProject(p),low=priceLow(card);
  return [{id:p.id,name:listingName(card),href:projectHref(p),lat:+p.latitude,lng:+p.longitude,price:low?compactMoney(low):null}];
 });
}

function mapStructuredData({locale,t,title,description,projects}){
 const site=absoluteUrl('/'),url=absoluteUrl(localizedHref('/map/',locale));
 if(!site||!url)return null;
 const inLanguage=LOCALES[locale].htmlLang;
 return {'@context':'https://schema.org','@graph':[
  {'@type':'CollectionPage','@id':url,url,name:title,description,inLanguage,isPartOf:{'@id':site+'#website'},publisher:{'@id':site+'#organization'},
   about:{'@type':'AdministrativeArea','@id':site+'#penang',name:PENANG_PLACE.name},
   breadcrumb:{'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:t('Home'),item:absoluteUrl(localizedHref('/',locale))},
    {'@type':'ListItem',position:2,name:t('Project map'),item:url},
   ]},
   mainEntity:{'@type':'ItemList',name:t('Penang property projects on the map'),numberOfItems:projects.length,
    itemListElement:[...projects].sort((a,b)=>a.name.localeCompare(b.name)).map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,url:absoluteUrl(localizedHref(p.href,locale))}))}},
 ]};
}

// The page language comes from the URL inside the client component (useLocale), like the other client screens.
export default async function MapPage({locale='en'}){
 let projects=[],error=false;
 try{projects=mapProjects(await getPublishedProjects())}catch{error=true}
 const t=translator(locale),{title,description}=localize(COPY.en,locale);
 return <main className="pmap-page">
  <JsonLd data={mapStructuredData({locale,t,title,description,projects})}/>
  <ProjectMapExplorer projects={projects} error={error}/>
 </main>;
}
