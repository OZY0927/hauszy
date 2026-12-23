import JsonLd from '../JsonLd';
import PenangHome from '../PenangHome';
import {getProfile,getPublishedProjects} from '../../lib/firestore-server';
import {pickFeaturedProjects} from '../../lib/featured-projects';
import {cardProject} from '../../lib/project';
import {PENANG_PLACE,homeStructuredData,pageMetadata} from '../../lib/seo';
import {localize} from '../../lib/i18n';

// Shared by app/(en)/page.js (English) and each language's copy (app/zh/..., app/ko/...).
const COPY={
 en:{title:'Penang Property Projects & New Launches · Hauszy',description:'Compare property projects on Penang Island and in Seberang Perai by area, listed price, floor plan and tenure. Estimate purchase costs or ask about a viewing.'},
};

export function homeMetadata(locale='en'){
 const {title,description}=localize(COPY.en,locale);
 return {
  ...pageMetadata(title,description,'/',['/penang/skyline.jpg'],{locale}),
  title:{absolute:title},
  // Regional signals for local search: Penang (ISO 3166-2 MY-07), centred on George Town.
  other:{'geo.region':'MY-07','geo.placename':'Penang, Malaysia','geo.position':`${PENANG_PLACE.latitude};${PENANG_PLACE.longitude}`,ICBM:`${PENANG_PLACE.latitude}, ${PENANG_PLACE.longitude}`},
 };
}

// Phones arriving from outside the site are sent to the project listing by proxy.js (see lib/mobile-entry), before
// this page is served.
export default async function HomePage({locale='en'}){
 const {title,description}=localize(COPY.en,locale);
 let featured={projects:[]};
 const profile=getProfile().catch(()=>null);
 try{
  const projects=(await getPublishedProjects()).map(cardProject);
  // Chosen in admin Settings → Featured projects (siteContent/about.featuredProjectIds).
  featured=pickFeaturedProjects(projects,(await profile)?.featuredProjectIds);
 }catch{}
 return <>
  <JsonLd data={homeStructuredData(title,description,locale,await profile||{})}/>
  <PenangHome featuredProjects={featured.projects}/>
 </>;
}
