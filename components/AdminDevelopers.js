'use client';
import {useState} from 'react';
import {collection,doc,serverTimestamp,writeBatch} from 'firebase/firestore';
import {getFirebase,refreshSite,uploadPhoto} from '../lib/firebase-client';
import {authErrorMessage} from '../lib/auth-errors';
import {groupDevelopers,developerRecord,developerProblem,publicDeveloperRecord,MAX_DEVELOPER_PHOTOS,MAX_DEVELOPER_AWARDS} from '../lib/developers';
import {IMAGE_UNAVAILABLE_PORTRAIT,developerKey,splitDevelopers} from '../lib/project';
import PhotoPicker from './PhotoPicker';
import PreviewImage from './PreviewImage';
import Icon from './Icon';

// Admin "Developers" tab. Full profiles are private to the studio (Firestore "developers"); saving also writes the public
// copy (name, introduction, logo, awards) to "publicDevelopers", shown in the developer section of project pages.
// A project belongs to a developer when its Developer field matches the developer name (see lib/developers).
const failure=e=>e?.code==='permission-denied'?'Developer profiles are blocked by the live Firestore rules. Deploy firestore.rules, then try again.':e?.code?authErrorMessage(e):e?.message||'Something went wrong. Try again.';
const projectCount=n=>`${n} project${n===1?'':'s'}`;

function DeveloperForm({entry,entries,onSaved,onClose}){
 const profile=entry.profile||{},[form,setForm]=useState({name:entry.name||'',website:profile.website||'',intro:profile.intro||'',awards:profile.awards?.length?profile.awards:[]}),[logo,setLogo]=useState(profile.logo?[{url:profile.logo}]:[]),[photos,setPhotos]=useState(profile.photos||[]),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[dirty,setDirty]=useState(false);
 // The name is the link to projects, so it stays fixed while projects use it.
 // The other developers of a joint-venture project.
 const partners=p=>splitDevelopers(p.developer,entries.filter(e=>e.id).map(e=>e.name)).filter(name=>developerKey(name)!==developerKey(form.name));
 const nameLocked=entry.projects.length>0,others=entries.filter(other=>other.key!==entry.key);
 const change=fn=>(...args)=>{setDirty(true);fn(...args)},update=(key,value)=>{setDirty(true);setForm(f=>({...f,[key]:value}))},setAward=(i,key,value)=>update('awards',form.awards.map((a,j)=>i===j?{...a,[key]:value}:a));
 function close(){if(!dirty||window.confirm('Leave without saving your changes to this developer?'))onClose()}
 async function save(e){e.preventDefault();const problem=developerProblem(form,others);if(problem){setStatus(problem);return}setBusy(true);setStatus('Uploading images and saving…');try{const {db}=getFirebase(),ref=entry.id?doc(db,'developers',entry.id):doc(collection(db,'developers')),folder='developers/'+ref.id,uploaded=[];for(const photo of photos)uploaded.push({url:await uploadPhoto(photo,folder),caption:photo.caption||''});const record=developerRecord(form,{logo:logo.length?await uploadPhoto(logo[0],folder):'',photos:uploaded});const batch=writeBatch(db);batch.set(ref,{...record,createdAt:profile.createdAt||serverTimestamp(),updatedAt:serverTimestamp()});batch.set(doc(db,'publicDevelopers',ref.id),{...publicDeveloperRecord(record),updatedAt:serverTimestamp()});await batch.commit();await refreshSite(['developers']);setDirty(false);onSaved({...record,id:ref.id,createdAt:profile.createdAt||new Date()},`${record.name} is saved.`)}catch(e){setStatus(failure(e));setBusy(false)}}
 return <form method="post" onSubmit={save}>
  <button type="button" className="st-back st-dev-back" onClick={close}><Icon name="arrowLeft"/>All developers</button>
  <div className="st-card st-card-body">
   <section className="st-split"><div className="st-split-intro"><h2>{entry.id?'Developer details':entry.projects.length?'Add developer details':'New developer'}</h2><p>{entry.projects.length?'This name comes from the Developer field of the projects below.':'To link a project, type this exact name in the project’s Developer field.'}</p></div><div className="st-grid">
    <label className="st-field">Developer name *<input required maxLength={150} readOnly={nameLocked} aria-describedby="st-dev-name-hint" value={form.name} onChange={e=>update('name',e.target.value)}/><small className="st-hint" id="st-dev-name-hint">{nameLocked?'Linked to projects by this name. To rename, change the Developer field on each project.':'Must match the Developer field on its projects.'}</small></label>
    <label className="st-field">Website (optional)<input type="url" inputMode="url" maxLength={300} placeholder="https://" value={form.website} onChange={e=>update('website',e.target.value.trim())}/></label>
    <label className="st-field st-wide">Brief introduction<textarea rows={5} maxLength={3000} placeholder="Who they are, when they started and what they are known for." value={form.intro} onChange={e=>update('intro',e.target.value)}/></label>
   </div></section>
   <section className="st-split"><div className="st-split-intro"><h2>Logo</h2><p>A square or wide logo on a plain background works best.</p></div><PhotoPicker photos={logo} onChange={change(setLogo)} max={1} label="logo" cover={false} contain/></section>
   <section className="st-split"><div className="st-split-intro"><h2>Images</h2><p>Completed developments, sales galleries or company photos. Up to {MAX_DEVELOPER_PHOTOS} images, 5 MB each.</p></div><PhotoPicker photos={photos} onChange={change(setPhotos)} max={MAX_DEVELOPER_PHOTOS} label="developer images" captions/></section>
   <section className="st-split"><div className="st-split-intro"><h2>Award archive</h2><p>Awards and recognition, newest first. Rows without an award name are not saved.</p></div><div className="st-dev-awards">
    {form.awards.map((award,i)=><div className="st-dev-award" key={i}><label className="st-field">Year<input inputMode="numeric" maxLength={10} placeholder="e.g. 2024" value={award.year||''} onChange={e=>setAward(i,'year',e.target.value)}/></label><label className="st-field">Award<input maxLength={200} placeholder="e.g. Best Mixed Development" value={award.title||''} onChange={e=>setAward(i,'title',e.target.value)}/></label><label className="st-field">Presented by<input maxLength={150} placeholder="e.g. The Edge Malaysia" value={award.organiser||''} onChange={e=>setAward(i,'organiser',e.target.value)}/></label><button type="button" className="st-btn ghost danger icon-only small" aria-label={`Remove award ${i+1}`} title="Remove" onClick={()=>update('awards',form.awards.filter((_,j)=>j!==i))}><Icon name="trash"/></button></div>)}
    {form.awards.length===0&&<p className="st-hint">No awards added yet.</p>}
    <button type="button" className="st-btn small" disabled={form.awards.length>=MAX_DEVELOPER_AWARDS} onClick={()=>update('awards',[...form.awards,{year:'',title:'',organiser:''}])}><Icon name="plus"/>Add award</button>
   </div></section>
   <section className="st-split"><div className="st-split-intro"><h2>Projects on your website</h2><p>Every project whose Developer field matches this name, published or archived.</p></div>{entry.projects.length?<ul className="st-dev-projects">{entry.projects.map(p=><li key={p.id}><span className="st-thumb"><PreviewImage src={p.images?.[0]} alt="" loading="lazy" fallback={IMAGE_UNAVAILABLE_PORTRAIT}/></span><div><strong>{p.name}</strong><small><Icon name="mapPin"/>{p.location||'Location not set'}</small>{partners(p).length>0&&<small><Icon name="users"/>Joint venture with {partners(p).join(' & ')}</small>}</div><span className={'st-pill'+(p.status==='Published'?' good':'')}>{p.status==='Published'?'Published':'Archived'}</span></li>)}</ul>:<p className="st-hint">No projects use this developer yet. Type “{form.name||'the developer name'}” in a project’s Developer field to link it.</p>}</section>
  </div>
  <div className={'st-savebar'+(dirty?' dirty':'')}><p className="st-status" role="status">{status||(dirty?'You have unsaved changes.':'The introduction, logo and awards show on this developer’s project pages.')}</p><button type="button" className="st-btn ghost" disabled={busy} onClick={close}>Cancel</button><button className="st-btn accent" disabled={busy}><Icon name="save"/>{busy?'Saving…':'Save developer'}</button></div>
 </form>;
}

export default function AdminDevelopers({profiles,projects,ready,error,onRetry,onChange}){
 const [open,setOpen]=useState(null),[search,setSearch]=useState(''),[filter,setFilter]=useState(''),[status,setStatus]=useState(''),[pending,setPending]=useState('');
 const entries=groupDevelopers(profiles,projects),current=open&&(open.key?entries.find(e=>e.key===open.key)||open:open);
 const counts={'':entries.length,profile:entries.filter(e=>e.id).length,name:entries.filter(e=>!e.id).length};
 const shown=entries.filter(e=>(!filter||(filter==='profile')===!!e.id)&&e.name.toLowerCase().includes(search.trim().toLowerCase()));
 function saved(record,message){onChange(list=>list.some(p=>p.id===record.id)?list.map(p=>p.id===record.id?record:p):list.concat(record));setOpen(null);setStatus(message)}
 async function remove(entry){if(pending||!window.confirm(`Delete the profile for “${entry.name}”? Its logo, images, introduction and awards are removed, and project pages stop showing them. ${entry.projects.length?`Its ${projectCount(entry.projects.length)} keep the developer name, so it stays listed here without details.`:''} This cannot be undone.`))return;setPending(entry.id);try{const {db}=getFirebase(),batch=writeBatch(db);batch.delete(doc(db,'developers',entry.id));batch.delete(doc(db,'publicDevelopers',entry.id));await batch.commit();await refreshSite(['developers']);onChange(list=>list.filter(p=>p.id!==entry.id));setStatus(`The profile for ${entry.name} was deleted.`)}catch(e){setStatus(failure(e))}finally{setPending('')}}
 if(current)return <DeveloperForm key={current.id||current.key||'new'} entry={current} entries={entries} onSaved={saved} onClose={()=>setOpen(null)}/>;
 return <>
  {error?<div className="st-alert warn" role="alert"><Icon name="circleAlert"/><p>{error}</p><button type="button" className="st-btn small" onClick={onRetry}>Try again</button></div>:status&&<div className="st-alert" role="status"><Icon name="info"/><p>{status}</p></div>}
  <div className="st-toolbar"><div className="st-segment" role="group" aria-label="Filter developers">{[['','All'],['profile','With details'],['name','Name only']].map(([value,label])=><button key={label} type="button" aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label}<small>{counts[value]}</small></button>)}</div><label className="st-search st-field"><Icon name="search"/><input type="search" placeholder="Search developers" aria-label="Search developers" value={search} onChange={e=>setSearch(e.target.value)}/></label><button type="button" className="st-btn accent" disabled={!ready} onClick={()=>{setStatus('');setOpen({name:'',projects:[]})}}><Icon name="plus"/>New developer</button></div>
  <div className="st-card">{shown.length>0&&<div className="st-dev-row st-dev-head" aria-hidden="true"><span>Developer</span><span>Projects</span><span>Details</span><span/></div>}
   {shown.map(entry=><article className="st-dev-row" key={entry.key}><div className="st-row-main"><span className="st-thumb st-dev-logo">{entry.profile?.logo?<PreviewImage src={entry.profile.logo} alt="" loading="lazy"/>:entry.name[0]?.toUpperCase()}</span><div><h3>{entry.name}</h3><p>{entry.profile?.awards?.length?<><Icon name="badgeCheck"/>{entry.profile.awards.length} award{entry.profile.awards.length===1?'':'s'}</>:entry.profile?.website?<><Icon name="globe"/>{entry.profile.website.replace(/^https:\/\/(www\.)?/,'').replace(/\/$/,'')}</>:entry.id?'Profile saved':'Added from a project’s Developer field'}</p></div></div><span className="st-dev-count">{projectCount(entry.projects.length)}</span><span><span className={'st-pill'+(entry.id?' good':'')}>{entry.id?'With details':'Name only'}</span></span><div className="st-row-actions"><button type="button" className="st-btn small" disabled={!ready||!!pending} onClick={()=>{setStatus('');setOpen({key:entry.key})}}><Icon name={entry.id?'pencil':'plus'}/>{entry.id?'Edit':'Add details'}</button>{entry.id&&<button type="button" className="st-btn danger icon-only small" disabled={!!pending} aria-label={`Delete the profile for ${entry.name}`} title="Delete profile" onClick={()=>remove(entry)}><Icon name="trash"/></button>}</div></article>)}
   {entries.length===0?<div className="st-empty"><Icon name="commercial"/><strong>{ready?'No developers yet.':'Loading developers…'}</strong><p>Type a developer name in a project’s Developer field, or add a developer here with its logo, introduction and awards.</p></div>:shown.length===0&&<div className="st-empty"><Icon name="search"/><strong>No matching developers.</strong><p>Try another search or filter.</p></div>}
  </div>
 </>;
}
