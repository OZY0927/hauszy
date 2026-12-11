import {developerKey,splitDevelopers} from './project.js';

// Developer profiles (admin only, Firestore "developers"). A project links to a profile when its
// Developer field matches the profile name (same developerKey), so typing a name on a project is
// enough to list that developer in the Developers tab; the tab adds the company profile (logo, year established,
// headquarters, introduction), its background (history, founders and key management), photos, awards and previous
// projects (past developments not listed on Hauszy: name, location, year and one image; shown on the developer page).
export const MAX_DEVELOPER_PHOTOS=12,MAX_DEVELOPER_AWARDS=30,MAX_DEVELOPER_PREVIOUS_PROJECTS=50,MAX_DEVELOPER_PEOPLE=20;
// The earliest founding year accepted (Malaysia's oldest developers date from the early 1900s).
export const EARLIEST_ESTABLISHED=1800;
const text=(value,max)=>String(value??'').replace(/\s+/g,' ').trim().slice(0,max);

// Saved profiles and names typed on projects, merged by developerKey and sorted by name.
// Each entry: {key,id?,name,profile?,projects}. id/profile are missing for a name that has no profile yet.
export function groupDevelopers(profiles=[],projects=[]){
 const entries=new Map(),known=profiles.map(p=>p.name);
 for(const profile of profiles){const name=text(profile.name,150),key=developerKey(name);if(!key||entries.has(key))continue;entries.set(key,{key,id:profile.id,name,profile,projects:[]})}
 // A project with several developers ("A & B") is listed under each of them.
 for(const project of projects)for(const name of splitDevelopers(project.developer,known).map(n=>text(n,150))){const key=developerKey(name);if(!entries.has(key))entries.set(key,{key,name,projects:[]});entries.get(key).projects.push(project)}
 const byName=(a,b)=>String(a.name||'').localeCompare(String(b.name||''),'en',{numeric:true,sensitivity:'base'});
 return [...entries.values()].map(entry=>({...entry,projects:entry.projects.sort(byName)})).sort(byName);
}

// The Firestore document for a profile form; photo URLs must already be uploaded.
export function developerRecord(form,{logo='',photos=[]}={}){
 const awards=(form.awards||[]).map(a=>({year:text(a.year,10),title:text(a.title,200),organiser:text(a.organiser,150)})).filter(a=>a.title).slice(0,MAX_DEVELOPER_AWARDS);
 const previousProjects=(form.previousProjects||[]).map(p=>({name:text(p.name,200),location:text(p.location,200),year:text(p.year,10),image:typeof p.image==='string'?p.image.trim():''})).filter(p=>p.name).slice(0,MAX_DEVELOPER_PREVIOUS_PROJECTS);
 const keyPeople=(form.keyPeople||[]).map(p=>({name:text(p.name,150),role:text(p.role,150)})).filter(p=>p.name).slice(0,MAX_DEVELOPER_PEOPLE);
 return {name:text(form.name,150),website:text(form.website,300),yearEstablished:text(form.yearEstablished,4),headquarters:text(form.headquarters,200),intro:String(form.intro??'').trim().slice(0,3000),history:String(form.history??'').trim().slice(0,6000),keyPeople,logo,photos:photos.slice(0,MAX_DEVELOPER_PHOTOS).map(p=>({url:p.url,caption:text(p.caption,300)})),awards,previousProjects};
}

// Why a profile form cannot be saved, or '' when it can. `others` are the other entries from groupDevelopers.
export function developerProblem(form,others=[]){
 const key=developerKey(form.name);
 if(!key)return 'Enter the developer name.';
 if(others.some(entry=>entry.id&&entry.key===key))return 'A developer profile with this name already exists.';
 if(form.website&&!/^https:\/\/\S+$/.test(String(form.website).trim()))return 'Use a full website link starting with https://.';
 const year=String(form.yearEstablished??'').trim();
 if(year&&!(/^\d{4}$/.test(year)&&+year>=EARLIEST_ESTABLISHED&&+year<=new Date().getFullYear()))return `Enter the year established as four digits, from ${EARLIEST_ESTABLISHED} to ${new Date().getFullYear()}.`;
 return '';
}

// The public copy of a profile (Firestore "publicDevelopers", same id), shown in the developer section of project pages
// and on the developer page (/developers/<slug>/). Only what those show is copied; the website and photos stay in the studio.
// The newer fields (company details, background, previous projects) are copied only when filled in, so a profile without
// them still saves under an older deployed rule.
const OPTIONAL_PUBLIC=['yearEstablished','headquarters','history','keyPeople','previousProjects'];
export function publicDeveloperRecord(record){return {name:record.name,intro:record.intro||'',logo:record.logo||'',awards:record.awards||[],...Object.fromEntries(OPTIONAL_PUBLIC.filter(key=>record[key]?.length).map(key=>[key,record[key]]))}}

// Awards newest first; rows without a year go last, and equal years keep the order they were entered.
const awardYear=award=>Number(String(award?.year||'').match(/\d{4}/)?.[0])||0;
export const awardsNewestFirst=awards=>[...(awards||[])].filter(a=>a?.title).map((a,i)=>[a,i]).sort(([a,i],[b,j])=>awardYear(b)-awardYear(a)||i-j).map(([a])=>a);

// The developer profile of one project, for its developer section. A joint venture ("A & B") is shown as one
// combined developer: the names joined with " & ", one introduction paragraph per developer (in the order named), every
// logo, the awards of all of them (an award on both profiles is listed once) and every other published project by any of
// them (each once). Returns null when there is nothing to show: no introduction, logo, awards or other projects.
// `others` are the other published projects, already with field visibility applied (so a hidden Developer field never links).
export function projectDeveloper(developer,profiles=[],others=[]){
 const byKey=new Map(profiles.filter(p=>p?.name).map(p=>[developerKey(p.name),p]));
 const known=profiles.filter(p=>p?.name).map(p=>p.name);
 const members=splitDevelopers(developer,known).map(name=>{const key=developerKey(name),profile=byKey.get(key)||null;return {key,name:profile?.name||name,profile}});
 if(!members.length)return null;
 const keys=new Set(members.map(m=>m.key));
 // One developer's introduction as a single paragraph, so each developer reads as one paragraph.
 const intros=members.map(m=>String(m.profile?.intro||"").replace(/\s+/g,' ').trim()).filter(Boolean);
 const seen=new Set(),awards=awardsNewestFirst(members.flatMap(m=>m.profile?.awards||[])).filter(a=>{const id=[a.year,a.title,a.organiser].map(v=>developerKey(v)).join("|");if(seen.has(id))return false;seen.add(id);return true});
 const projects=others.filter(p=>splitDevelopers(p.developer,known).some(n=>keys.has(developerKey(n))));
 const logos=members.map(m=>m.profile?.logo).filter(Boolean);
 if(!intros.length&&!logos.length&&!awards.length&&!projects.length)return null;
 // `members` keeps each developer apart for the structured data (one organisation per company).
 const each=members.map(m=>({key:m.key,name:m.name,logo:m.profile?.logo||"",intro:String(m.profile?.intro||"").replace(/\s+/g," ").trim(),awards:awardsNewestFirst(m.profile?.awards||[])}));
 return {key:members.map(m=>m.key).join("&"),name:members.map(m=>m.name).join(" & "),count:members.length,intros,logos,awards,projects,members:each};
}

// The public developer directory (/developers/ and /developers/<slug>/): every developer named on a published project,
// plus any public profile with something to show (an introduction, logo or awards). A joint venture ("A & B") is
// listed under each developer. `projects` are card projects with field visibility applied, so a hidden Developer field
// never links. Each entry: {key,slug,name,logo,intro,yearEstablished,headquarters,history,keyPeople,awards,previousProjects,projects}, sorted by name, slugs unique.
const slugify=value=>String(value??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100).replace(/-$/,'');
export const isDeveloperSlug=slug=>typeof slug==='string'&&slug.length<=110&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
// Previous projects (past developments not on Hauszy) for the developer page: named ones only, newest first, undated last.
const previousNewestFirst=list=>(Array.isArray(list)?list:[]).filter(p=>p&&String(p.name||'').trim()).map((p,i)=>[{name:String(p.name).trim(),location:String(p.location||'').trim(),year:String(p.year||'').trim(),image:typeof p.image==='string'?p.image:''},i]).sort(([a,i],[b,j])=>awardYear(b)-awardYear(a)||i-j).map(([p])=>p);
export const developerPath=entry=>`/developers/${entry.slug}/`;
export function developerDirectory(profiles=[],projects=[]){
 const named=profiles.filter(p=>p?.name),known=named.map(p=>p.name),entries=new Map();
 const add=(name,profile=null)=>{const clean=text(name,150),key=developerKey(clean);if(!key)return null;if(!entries.has(key))entries.set(key,{key,name:clean,profile,projects:[]});const entry=entries.get(key);if(profile&&!entry.profile)Object.assign(entry,{name:clean,profile});return entry};
 for(const profile of named)add(profile.name,profile);
 for(const project of projects)for(const name of splitDevelopers(project.developer,known))add(name)?.projects.push(project);
 const byName=(a,b)=>String(a.name).localeCompare(String(b.name),'en',{numeric:true,sensitivity:'base'});
 const used=new Set();
 return [...entries.values()].map(({key,name,profile,projects})=>({key,name,logo:profile?.logo||'',intro:String(profile?.intro||'').trim(),yearEstablished:String(profile?.yearEstablished||'').trim(),headquarters:String(profile?.headquarters||'').trim(),history:String(profile?.history||'').trim(),keyPeople:(Array.isArray(profile?.keyPeople)?profile.keyPeople:[]).filter(p=>p&&String(p.name||'').trim()).map(p=>({name:String(p.name).trim(),role:String(p.role||'').trim()})),awards:awardsNewestFirst(profile?.awards),previousProjects:previousNewestFirst(profile?.previousProjects),projects:[...projects].sort((a,b)=>byName({name:a.displayName||a.name},{name:b.displayName||b.name}))}))
  .filter(d=>d.projects.length||d.intro||d.logo||d.awards.length||d.previousProjects.length||d.history||d.keyPeople.length).sort(byName)
  .map(d=>{const base=slugify(d.name)||'developer';let slug=base;for(let n=2;used.has(slug);n++)slug=`${base}-${n}`;used.add(slug);return {...d,slug}});
}

// Headline figures for a directory entry: awards, the year of the first award, projects on Hauszy and earlier projects.
export function developerFacts(entry){
 const years=(entry.awards||[]).map(awardYear).filter(Boolean);
 return {awards:entry.awards?.length||0,firstAward:years.length?Math.min(...years):null,projects:entry.projects?.length||0,previousProjects:entry.previousProjects?.length||0};
}
