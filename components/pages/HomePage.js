import JsonLd from '../JsonLd';
import PenangHome from '../PenangHome';
import {getPublishedProjects} from '../../lib/firestore-server';
import {getFeaturedProjectPool} from '../../lib/featured-projects-server';
import {cardProject} from '../../lib/project';
import {PENANG_PLACE,homeStructuredData,pageMetadata} from '../../lib/seo';

// Shared by app/page.js (English) and app/zh/page.js (Simplified Chinese).
const COPY={
 en:{title:'Penang Property Projects & New Launches | Hauszy',description:'Compare property projects on Penang Island and in Seberang Perai by area, listed price, floor plan and tenure. Estimate purchase costs or ask about a viewing.'},
 zh:{title:'槟城房产项目与新盘 | Hauszy',description:'按地区、标价、户型和地契比较槟岛及威省的房产项目。估算购房费用，或预约看房。'},
};

export function homeMetadata(locale='en'){
 const {title,description}=COPY[locale];
 return {
  ...pageMetadata(title,description,'/',['/penang/skyline.jpg'],{locale}),
  title:{absolute:title},
  // Regional signals for local search: Penang (ISO 3166-2 MY-07), centred on George Town.
  other:{'geo.region':'MY-07','geo.placename':'Penang, Malaysia','geo.position':`${PENANG_PLACE.latitude};${PENANG_PLACE.longitude}`,ICBM:`${PENANG_PLACE.latitude}, ${PENANG_PLACE.longitude}`},
 };
}

export default async function HomePage({locale='en'}){
 const {title,description}=COPY[locale];
 let featured={projects:[],popular:false};
 try{
  const projects=(await getPublishedProjects()).map(cardProject);
  featured=await getFeaturedProjectPool(projects);
 }catch{}
 return <>
  <JsonLd data={homeStructuredData(title,description,locale)}/>
  <PenangHome featuredProjects={featured.projects} popularProjects={featured.popular}/>
 </>;
}
