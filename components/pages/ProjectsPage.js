import {pageMetadata} from '../../lib/seo';
import ProjectCatalogue from '../ProjectCatalogue';
import {getPublishedProjects} from '../../lib/firestore-server';
import {cardProject} from '../../lib/project';

// Shared by app/projects/page.js (English) and app/zh/projects/page.js (Simplified Chinese).
const COPY={
 en:{title:"Penang Property Listings & New Launches",description:"Filter Penang Island and Seberang Perai property listings by area, budget and property type. Compare floor plans, tenure and listed prices."},
 zh:{title:'槟城房产项目与新盘一览',description:'按地区、预算和房产类型筛选槟岛及威省的房产项目，比较户型图、地契和标价，找到适合你的槟城新盘。'},
};

export function projectsMetadata(locale='en'){
 const {title,description}=COPY[locale];
 return locale==='en'?pageMetadata(title,description,"/projects/"):pageMetadata(title,description,'/projects/',[],{locale});
}

export default async function ProjectsPage({locale='en'}){
 let projects=[],error=false;
 try{projects=(await getPublishedProjects()).map(cardProject)}catch{error=true}
 return <ProjectCatalogue projects={projects} error={error} locale={locale}/>;
}
