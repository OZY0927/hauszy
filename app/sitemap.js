import {getDeveloperDirectory,getPublishedGuides,getPublishedProjects} from '../lib/firestore-server';
import {developerPath} from '../lib/developers';
import {absoluteUrl,publicPaths} from '../lib/seo';
import {guidePath} from '../lib/guides';
import {projectHref} from '../lib/project-links';
import {LOCALES,languageAlternates,localizedHref} from '../lib/i18n';
export const revalidate=86400;
// Every public page exists in each language. Each copy is listed, and each lists all copies as hreflang alternates.
const locales=Object.keys(LOCALES);
const entries=(path,extra={})=>{const languages=languageAlternates(path,absoluteUrl,locales);return locales.map(l=>({url:absoluteUrl(localizedHref(path,l)),...extra,alternates:{languages}}))};
export default async function sitemap(){
 if(!absoluteUrl('/'))return [];
 // Let a transient database error fail and retry rather than caching an incomplete project sitemap.
 const [projects,guides,developers]=await Promise.all([getPublishedProjects(),getPublishedGuides(),getDeveloperDirectory()]);
 return [
  ...publicPaths.flatMap(path=>entries(path)),
  ...projects.flatMap(p=>entries(projectHref(p),typeof p.updatedAt==='string'&&Number.isFinite(Date.parse(p.updatedAt))?{lastModified:p.updatedAt}: {})),
  ...developers.flatMap(d=>entries(developerPath(d))),
  // Guide articles are written in English: only the English URL is listed (translated copies name it as canonical).
  ...guides.map(guide=>({url:absoluteUrl(guidePath(guide.slug)),lastModified:guide.updatedAt})),
 ];
}
