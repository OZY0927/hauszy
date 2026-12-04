import JsonLd from '../JsonLd';
import PenangHome from '../PenangHome';
import {getProfile,getPublishedProjects} from '../../lib/firestore-server';
import {getFeaturedProjectPool} from '../../lib/featured-projects-server';
import {cardProject} from '../../lib/project';
import {PENANG_PLACE,homeStructuredData,pageMetadata} from '../../lib/seo';
import {localize,localizedHref} from '../../lib/i18n';

// Shared by app/(en)/page.js (English) and each language's copy (app/zh/..., app/ko/...).
const COPY={
 en:{title:'Penang Property Projects & New Launches | Hauszy',description:'Compare property projects on Penang Island and in Seberang Perai by area, listed price, floor plan and tenure. Estimate purchase costs or ask about a viewing.'},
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

// Phones arriving at the home page from outside (a link, a search result, a typed address) start on the project
// listing instead. Runs while the page is still being parsed, so it fires only on a fresh document load: tapping
// Home inside the site (a client-side navigation), reloading, or going Back keeps the home page. Search engine
// crawlers are left on the home page so it stays indexed. 800px matches the site's mobile header breakpoint.
const mobileEntryScript=href=>`(()=>{try{if(document.readyState!=='loading'||!matchMedia('(max-width: 800px)').matches)return;if(/bot|crawl|spider|slurp|lighthouse|inspectiontool|preview/i.test(navigator.userAgent))return;const n=performance.getEntriesByType('navigation')[0];if(n&&n.type!=='navigate')return;if(document.referrer&&new URL(document.referrer).origin===location.origin)return;location.replace(${JSON.stringify(href)}+location.search+location.hash)}catch{}})()`;

export default async function HomePage({locale='en'}){
 const {title,description}=localize(COPY.en,locale);
 let featured={projects:[],popular:false};
 const profile=getProfile().catch(()=>null);
 try{
  const projects=(await getPublishedProjects()).map(cardProject);
  featured=await getFeaturedProjectPool(projects);
 }catch{}
 return <>
  <script dangerouslySetInnerHTML={{__html:mobileEntryScript(localizedHref('/projects/',locale))}}/>
  <JsonLd data={homeStructuredData(title,description,locale,await profile||{})}/>
  <PenangHome featuredProjects={featured.projects} popularProjects={featured.popular}/>
 </>;
}
