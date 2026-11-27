import JsonLd from '../components/JsonLd';
import PenangHome from '../components/PenangHome';
import PenangPropertyGuide from '../components/PenangPropertyGuide';
import {PENANG_PLACE} from '../lib/penang-guide';
import {getPublishedProjects} from '../lib/firestore-server';
import {getFeaturedProjectPool} from '../lib/featured-projects-server';
import {cardProject} from '../lib/project';
import {homeStructuredData,pageMetadata} from '../lib/seo';

const homeTitle='Penang Property Projects & New Launches | Hauszy';
const description='Compare new property projects on Penang Island and Seberang Perai by area, price, layout and tenure, plus a guide to Penang areas and buying costs.';
export const metadata={
 ...pageMetadata(homeTitle,description,'/',['/penang/skyline.jpg']),
 title:{absolute:homeTitle},
 // Regional signals for local search: Penang (ISO 3166-2 MY-07), centred on George Town.
 other:{'geo.region':'MY-07','geo.placename':'Penang, Malaysia','geo.position':`${PENANG_PLACE.latitude};${PENANG_PLACE.longitude}`,ICBM:`${PENANG_PLACE.latitude}, ${PENANG_PLACE.longitude}`},
};

export default async function Home(){
 let featured={projects:[],popular:false};
 try{
  const projects=(await getPublishedProjects()).map(cardProject);
  featured=await getFeaturedProjectPool(projects);
 }catch{}
 return <>
  <JsonLd data={homeStructuredData(homeTitle,description)}/>
  <PenangHome featuredProjects={featured.projects} popularProjects={featured.popular}><PenangPropertyGuide/></PenangHome>
 </>;
}
