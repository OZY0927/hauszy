import {developerKey,splitDevelopers} from './project.js';

// Developer profiles (admin only, Firestore "developers"). A project links to a profile when its
// Developer field matches the profile name (same developerKey), so typing a name on a project is
// enough to list that developer in the Developers tab; the tab adds the logo, photos, introduction and awards.
export const MAX_DEVELOPER_PHOTOS=12,MAX_DEVELOPER_AWARDS=30;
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
 return {name:text(form.name,150),website:text(form.website,300),intro:String(form.intro??'').trim().slice(0,3000),logo,photos:photos.slice(0,MAX_DEVELOPER_PHOTOS).map(p=>({url:p.url,caption:text(p.caption,300)})),awards};
}

// Why a profile form cannot be saved, or '' when it can. `others` are the other entries from groupDevelopers.
export function developerProblem(form,others=[]){
 const key=developerKey(form.name);
 if(!key)return 'Enter the developer name.';
 if(others.some(entry=>entry.id&&entry.key===key))return 'A developer profile with this name already exists.';
 if(form.website&&!/^https:\/\/\S+$/.test(String(form.website).trim()))return 'Use a full website link starting with https://.';
 return '';
}

// The public copy of a profile (Firestore "publicDevelopers", same id), shown in the developer section of project pages.
// Only what that section shows is copied; the website and images stay in the studio.
export function publicDeveloperRecord(record){return {name:record.name,intro:record.intro||'',logo:record.logo||'',awards:record.awards||[]}}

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
 const each=members.map(m=>({name:m.name,logo:m.profile?.logo||"",intro:String(m.profile?.intro||"").replace(/\s+/g," ").trim(),awards:awardsNewestFirst(m.profile?.awards||[])}));
 return {key:members.map(m=>m.key).join("&"),name:members.map(m=>m.name).join(" & "),count:members.length,intros,logos,awards,projects,members:each};
}
