import {notFound} from 'next/navigation';
import ProjectCatalogue from '../ProjectCatalogue';
import {getPublishedProjects} from '../../lib/firestore-server';
import {cardProject,projectPageCount,projectPagePath} from '../../lib/project';
import {pageMetadata} from '../../lib/seo';

// Shared by app/projects/browse/[page]/page.js (English) and app/zh/projects/browse/[page]/page.js (Chinese).
async function getCataloguePage(params){
 const {page:segment}=await params;
 const page=Number(segment);
 if(!/^[1-9]\d*$/.test(segment)||!Number.isSafeInteger(page)||page<2)notFound();
 const projects=await getPublishedProjects();
 if(page>projectPageCount(projects.length))notFound();
 return {page,projects};
}

export async function generateProjectsBrowseMetadata({params},locale='en'){
 const {page}=await getCataloguePage(params);
 if(locale==='zh')return pageMetadata(`槟城房产项目 – 第 ${page} 页`,`浏览 Hauszy 槟城房产项目第 ${page} 页，比较地点、户型、地契和标价。`,projectPagePath(page),[],{locale});
 return pageMetadata(`Penang Property Listings – Page ${page}`,`Browse page ${page} of Hauszy’s Penang property listings. Compare locations, layouts, tenure and advertised prices.`,projectPagePath(page));
}

export default async function ProjectsBrowsePage({params,locale='en'}){
 const {page,projects}=await getCataloguePage(params);
 return <ProjectCatalogue projects={projects.map(cardProject)} page={page} locale={locale}/>;
}
