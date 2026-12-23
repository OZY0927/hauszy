import {basePath} from './i18n.js';

const clean=path=>path.replace(/\/$/,'')||'/';
// Paths that are files or API calls rather than pages (/llms.txt, /media/…/photo.webp, /api/…).
const notPage=path=>/^\/(api|media|_next)\//.test(path)||/\.[a-z0-9]{2,5}$/i.test(path);

// The page a link leads to, if following it changes page within the site: {href, path}. Links to the same page
// (a #section, a ?filter), other sites, files and API calls give null.
export function pageChange(href,current){
 let url,here;
 try{url=new URL(href,current);here=new URL(current)}catch{return null}
 if(url.origin!==here.origin||!/^https?:$/.test(url.protocol))return null;
 const path=clean(url.pathname);
 if(notPage(path)||path===clean(here.pathname))return null;
 return {href:url.pathname+url.search+url.hash,path};
}

// Project listing and project pages, in any language; they have their own loading overlay (ProjectNavigationLoading).
export const projectPagePath=path=>/^\/projects(?:\/[^/]+)?$/.test(basePath(clean(path)));
