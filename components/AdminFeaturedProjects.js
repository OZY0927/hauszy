'use client';
import {useEffect,useState} from 'react';
import {doc,getDocFromServer,setDoc,serverTimestamp} from 'firebase/firestore';
import {getFirebase} from '../lib/firebase-client';
import {authErrorMessage} from '../lib/auth-errors';
import {featuredProjectIds,HOT_PROJECT_LIMIT} from '../lib/featured-projects';
import Icon from './Icon';
import {isStandardProject} from '../lib/listing-display';

// Coming soon and mystery projects never show on the home page, so they can't be featured.
const published=p=>p.status==='Published'&&isStandardProject(p);
const label=p=>p?(p.location?`${p.name} · ${p.location}`:p.name)||'Untitled project':'';

// Choose which published projects appear, in order, in the home page's featured ring.
export default function AdminFeaturedProjects({user,projects=[]}){
 const [ids,setIds]=useState([]),[saved,setSaved]=useState('[]'),[adding,setAdding]=useState(''),[loading,setLoading]=useState(true),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[attempt,setAttempt]=useState(0),[status,setStatus]=useState({text:'',tone:''});
 useEffect(()=>{
  let active=true;setLoading(true);setReady(false);setStatus({text:'',tone:''});
  getDocFromServer(doc(getFirebase().db,'siteContent','about')).then(snapshot=>{
   if(!active)return;const value=featuredProjectIds(snapshot.data()?.featuredProjectIds);setIds(value);setSaved(JSON.stringify(value));setReady(true);
  }).catch(error=>{if(active)setStatus({text:authErrorMessage(error),tone:'bad'})}).finally(()=>{if(active)setLoading(false)});
  return()=>{active=false};
 },[user.uid,attempt]);
 const byId=new Map(projects.map(p=>[p.id,p])),available=projects.filter(p=>published(p)&&!ids.includes(p.id)).sort((a,b)=>label(a).localeCompare(label(b)));
 const full=ids.length>=HOT_PROJECT_LIMIT,changed=JSON.stringify(ids)!==saved,locked=loading||busy||!ready;
 const update=next=>{setIds(next);setStatus({text:'',tone:''})};
 const move=(index,step)=>{const next=[...ids];[next[index],next[index+step]]=[next[index+step],next[index]];update(next)};
 function add(){if(adding&&!full&&!ids.includes(adding)){update([...ids,adding]);setAdding('')}}
 async function save(event){
  event.preventDefault();if(locked)return;
  setBusy(true);setStatus({text:'Saving featured projects…',tone:''});
  let stored=false;
  try{
   await setDoc(doc(getFirebase().db,'siteContent','about'),{featuredProjectIds:ids,updatedAt:serverTimestamp()},{mergeFields:['featuredProjectIds','updatedAt']});
   stored=true;setSaved(JSON.stringify(ids));
   const token=await user.getIdToken();
   const response=await fetch('/api/revalidate/',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({tags:['profile']})});
   if(!response.ok)throw Error('refresh-failed');
   setStatus({text:ids.length?'Saved. The home page now shows your chosen projects.':'Saved. The home page will show a random selection of published projects.',tone:'good'});
  }catch(error){setStatus({text:stored?'Your choice was saved, but the website refresh failed. Select Save featured projects to retry.':error.code?authErrorMessage(error):'Could not save featured projects. Please try again.',tone:'bad'})}finally{setBusy(false)}
 }
 return <form method="post" className="st-card st-featured" onSubmit={save}>
  <div className="st-card-head"><div><h3><Icon name="sparkles"/>Featured projects</h3><p>Choose up to {HOT_PROJECT_LIMIT} published projects for the home page’s featured section, in the order they appear.</p></div></div>
  <div className="st-card-body">
   {ids.length>0&&<ol className="st-option-list st-featured-list" aria-label="Featured projects">{ids.map((id,index)=>{
    const p=byId.get(id),hidden=!p||!published(p);
    return <li key={id}>
     <span className="st-featured-name"><b>{index+1}.</b> {p?label(p):'Deleted project'}</span>
     <button type="button" aria-label={`Move ${label(p)||'project'} up`} disabled={locked||index===0} onClick={()=>move(index,-1)}><Icon name="arrowUp"/></button>
     <button type="button" aria-label={`Move ${label(p)||'project'} down`} disabled={locked||index===ids.length-1} onClick={()=>move(index,1)}><Icon name="arrowDown"/></button>
     <button type="button" className="st-option-remove" aria-label={`Remove ${label(p)||'project'}`} disabled={locked} onClick={()=>update(ids.filter(x=>x!==id))}><Icon name="x"/></button>
     {hidden&&<small>{p?'Not published, so it is hidden from the home page.':'This project no longer exists. Remove it.'}</small>}
    </li>;
   })}</ol>}
   {ready&&!ids.length&&<p className="st-note"><Icon name="info"/>No projects chosen. The home page shows a random selection of published projects.</p>}
   <div className="st-featured-add">
    <label className="st-field">Add a project<select value={adding} disabled={locked||full||!available.length} onChange={event=>setAdding(event.target.value)}>
     <option value="">{full?`Limit of ${HOT_PROJECT_LIMIT} reached`:available.length?'Choose a published project…':'No more published projects'}</option>
     {available.map(p=><option key={p.id} value={p.id}>{label(p)}</option>)}
    </select></label>
    <button type="button" className="st-btn" disabled={locked||full||!adding} onClick={add}><Icon name="plus"/>Add</button>
   </div>
   <button className="st-btn primary" disabled={locked||(!changed&&status.tone!=='bad')}><Icon name="save"/>{busy?'Saving…':'Save featured projects'}</button>
   {!loading&&!ready&&<button type="button" className="st-btn" onClick={()=>setAttempt(value=>value+1)}>Try again</button>}
   <p className={`st-status ${status.tone}`} role="status">{loading?'Loading featured projects…':status.text}</p>
  </div>
 </form>;
}
