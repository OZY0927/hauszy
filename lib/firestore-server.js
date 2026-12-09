import 'server-only';
import {cache} from 'react';
import {firebaseConfig} from './firebase-config';
import {cardProject,normaliseProject} from './project';
import {developerDirectory} from './developers';
import {isPublicProject} from './publication';
import {supabaseOrigin} from './supabase-config';
import {hideStorageUrls} from './media';
import {publishedGuides} from './guides';
import {projectUrlSegment} from './project-links';
const root=`https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
// Storage links are rewritten to this site's /media/ path before any page sees them.
// Public reads are cached for a day and refreshed immediately when the admin saves (see app/api/revalidate),
// so Firestore reads scale with admin edits, not visitor or crawler traffic. If a refresh fails the last good copy keeps being served.
export const REVALIDATE_SECONDS=86400;
export const CACHE_TAGS=['projects','profile','guides','developers'];
export function decodeValue(v){if('nullValue'in v)return null;if('stringValue'in v)return v.stringValue;if('integerValue'in v)return Number(v.integerValue);if('doubleValue'in v)return v.doubleValue;if('booleanValue'in v)return v.booleanValue;if('timestampValue'in v)return v.timestampValue;if(v.arrayValue)return(v.arrayValue.values||[]).map(decodeValue);if(v.mapValue)return decodeFields(v.mapValue.fields||{});return null}
function decodeFields(fields){return Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,decodeValue(v)]))}
async function read(path,tag,options={}){const response=await fetch(`${root}${path}`,{...options,cache:'force-cache',next:{revalidate:REVALIDATE_SECONDS,tags:[tag]},signal:AbortSignal.timeout(12000)});if(response.status===404)return null;if(!response.ok)throw Object.assign(Error('Site content is temporarily unavailable. Please try again.'),{status:response.status});return response.json()}
// Next.js and Vercel silently skip caching any fetch response over 2 MB, and every uncached render then re-reads
// every project. All projects in one response grew past that, so they're read in pages kept well under the limit.
// The total reads are the same; each page is cached separately under the same tag.
export const PROJECTS_PER_READ=20;
async function readPublishedProjectDocuments(){
 const documents=[];
 for(let after=null;;){
  const result=await read(':runQuery','projects',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{
   from:[{collectionId:'publicProjects'}],
   where:{fieldFilter:{field:{fieldPath:'status'},op:'EQUAL',value:{stringValue:'Published'}}},
   orderBy:[{field:{fieldPath:'__name__'},direction:'ASCENDING'}],
   ...(after&&{startAt:{values:[{referenceValue:after}],before:false}}),
   limit:PROJECTS_PER_READ,
  }})});
  const page=(result||[]).filter(r=>r.document).map(r=>r.document);
  documents.push(...page);
  if(page.length<PROJECTS_PER_READ)return documents;
  after=page.at(-1).name;
 }
}
// Anonymous REST reads honour the same deployed Firestore rules as the public SDK.
// React cache() shares one result per request between the page, its metadata and the footer.
export const getPublishedProjects=cache(async()=>(await readPublishedProjectDocuments()).map(document=>normaliseProject({...decodeFields(document.fields||{}),listedAt:document.createTime},document.name.split('/').pop())).filter(isPublicProject).map(p=>hideStorageUrls(p,supabaseOrigin())));
// Looked up in the cached list so a project page, or a bot guessing ids, costs no extra Firestore reads (404s are never cached).
export const getPublishedProject=cache(async id=>(await getPublishedProjects()).find(p=>p.id===id)||null);
export const getPublishedProjectForRoute=cache(async segment=>{
 const projects=await getPublishedProjects();
 return projects.find(p=>projectUrlSegment(p)===segment)||projects.find(p=>p.id===segment)||null;
});
export const getProfile=cache(async()=>{const result=await read('/siteContent/about','profile');return result?hideStorageUrls(decodeFields(result.fields||{}),supabaseOrigin()):null});

export const getPublishedGuides=cache(async()=>{
 let result;
 try{
  result=await read(':runQuery','guides',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'guidePublications'}]}})});
 }catch(error){
  // Before the Guides Firestore rules are rolled out the collection is unreadable: show no articles.
  if(error.status===403)return [];
  throw error;
 }
 const guides=(result||[]).filter(row=>row.document).map(({document})=>({
  ...hideStorageUrls(decodeFields(document.fields||{}),supabaseOrigin()),
  slug:document.name.split('/').pop(),
 }));
 return publishedGuides(guides);
});

export const getPublishedGuide=cache(async slug=>(await getPublishedGuides()).find(guide=>guide.slug===slug)||null);

// Public developer profiles (see lib/developers), for the developer section of project pages.
// Before the publicDevelopers Firestore rule is deployed the collection is unreadable: show no profiles.
export const getPublicDevelopers=cache(async()=>{
 let result;
 try{
  result=await read(':runQuery','developers',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'publicDevelopers'}]}})});
 }catch(error){
  if(error.status===403)return [];
  throw error;
 }
 return (result||[]).filter(row=>row.document).map(({document})=>({...hideStorageUrls(decodeFields(document.fields||{}),supabaseOrigin()),id:document.name.split('/').pop()}));
});

// The public developer directory (/developers/): profiles plus the Developer field of published projects, with field
// visibility applied first so a hidden Developer field never lists or links a project (see lib/developers).
export const getDeveloperDirectory=cache(async()=>{
 const [profiles,projects]=await Promise.all([getPublicDevelopers().catch(()=>[]),getPublishedProjects()]);
 return developerDirectory(profiles,projects.map(cardProject));
});
