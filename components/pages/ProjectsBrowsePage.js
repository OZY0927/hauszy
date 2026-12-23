import {notFound} from 'next/navigation';
import ProjectCatalogue from '../ProjectCatalogue';
import {getListingProjects,getProfile} from '../../lib/firestore-server';
import {withCategoryColors} from '../../lib/category-colors';
import {cardProject,projectPageCount,projectPagePath} from '../../lib/project';
import {pageMetadata} from '../../lib/seo';
import {translator} from '../../lib/i18n';

// Shared by app/(en)/projects/browse/[page]/page.js (English) and each language's copy (app/zh/..., app/ko/...).
async function getCataloguePage(params){
 const {page:segment}=await params;
 const page=Number(segment);
 if(!/^[1-9]\d*$/.test(segment)||!Number.isSafeInteger(page)||page<2)notFound();
 // The listing includes coming soon and mystery projects (lib/listing-display.js).
 const projects=await getListingProjects();
 if(page>projectPageCount(projects.length))notFound();
 return {page,projects};
}

export async function generateProjectsBrowseMetadata({params},locale='en'){
 const {page}=await getCataloguePage(params);
 const t=translator(locale);
 return pageMetadata(t('Penang Property Listings – Page {page}',{page}),t('Browse page {page} of Hauszy’s Penang property listings. Compare locations, layouts, tenure and advertised prices.',{page}),projectPagePath(page),[],{locale});
}

export default async function ProjectsBrowsePage({params,locale='en'}){
 const {page,projects}=await getCataloguePage(params);
 const profile=await getProfile().catch(()=>null);
 return <ProjectCatalogue projects={withCategoryColors(projects.map(cardProject),profile?.categoryColors)} page={page} locale={locale}/>;
}
