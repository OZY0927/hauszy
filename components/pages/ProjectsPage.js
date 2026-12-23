import {pageMetadata} from '../../lib/seo';
import ProjectCatalogue from '../ProjectCatalogue';
import {getListingProjects,getProfile} from '../../lib/firestore-server';
import {withCategoryColors} from '../../lib/category-colors';
import {cardProject} from '../../lib/project';
import {localize} from '../../lib/i18n';

// Shared by app/(en)/projects/page.js (English) and each language's copy (app/zh/..., app/ko/...).
const COPY={
 en:{title:"Penang Property Listings & New Launches",description:"Filter Penang Island and Seberang Perai property listings by area, budget and property type. Compare floor plans, tenure and listed prices."},
};

export function projectsMetadata(locale='en'){
 const {title,description}=localize(COPY.en,locale);
 return locale==='en'?pageMetadata(title,description,"/projects/"):pageMetadata(title,description,'/projects/',[],{locale});
}

export default async function ProjectsPage({locale='en'}){
 let projects=[],error=false;
 // The listing includes coming soon and mystery projects (lib/listing-display.js).
 try{projects=(await getListingProjects()).map(cardProject)}catch{error=true}
 const profile=await getProfile().catch(()=>null);
 projects=withCategoryColors(projects,profile?.categoryColors);
 return <ProjectCatalogue projects={projects} error={error} locale={locale}/>;
}
