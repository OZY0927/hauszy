import {GradientBackground} from './ui/oceanic-shimmer';
import ProjectBrowser from './ProjectBrowser';
import BackToTop from './BackToTop';
import JsonLd from './JsonLd';
import {catalogueStructuredData} from '../lib/seo';
import {translator} from '../lib/i18n';
import {isStandardProject} from '../lib/listing-display';
import {
 DEFAULT_PROJECT_ORDER,listingName,PROJECT_BATCH_SIZE,projectPageItems,projectPagePath,sortProjects,
} from '../lib/project';

const LISTING_GRADIENT={base:'#F5EBDE',stops:['252, 248, 242','245, 235, 222','239, 223, 202','231, 207, 178']};

export default function ProjectCatalogue({projects,page=1,error=false,locale='en'}){
 const t=translator(locale);
 // Structured data lists only projects with an indexable page: no coming soon or mystery ones.
 const batch=projectPageItems(sortProjects(projects,DEFAULT_PROJECT_ORDER),page)
  .filter(isStandardProject).map(project=>({id:project.id,publicSlug:project.publicSlug,name:listingName(project)}));

 return <main className="projects-page">
  <JsonLd data={catalogueStructuredData(projectPagePath(page),batch,(page-1)*PROJECT_BATCH_SIZE,locale)}/>
  <div className="listing-background" aria-hidden="true"><div className="listing-background-viewport">
   <GradientBackground colors={LISTING_GRADIENT}/>
  </div></div>
  <section className="all-projects-heading">
   <h1 id="project-listing-title" className="eyebrow" tabIndex={-1}>{page>1?t('Penang Property Listings – Page {page}',{page}):t('Penang Property Listings & New Launches')}</h1>
   <div className="listing-slogan page-slogan"><span className="listing-title-lead">{t('YOUR NEXT MOVE')}</span><span className="listing-title-place">{t('IN PENANG')}</span></div>
  </section>
  <ProjectBrowser key={page} projects={projects} error={error} initialPage={page}/>
  <BackToTop/>
 </main>
}
