'use client';
import {useEffect,useState} from 'react';
import {doc,getDocFromServer,setDoc,serverTimestamp} from 'firebase/firestore';
import {getFirebase,refreshSite} from '../lib/firebase-client';
import {optionGroups} from '../lib/project-options';
import {authErrorMessage} from '../lib/auth-errors';
import {categoryColor,cleanCategoryColors,validColor} from '../lib/category-colors';
import Icon from './Icon';
// The "Project category" list also carries a badge colour per value, shown on the listing cards.
const COLOR_KEY='mode',sameColors=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
const clean=values=>[...new Set((values||[]).map(v=>v.trim()).filter(Boolean))],same=(a,b)=>JSON.stringify(clean(a))===JSON.stringify(clean(b)),fold=v=>v.trim().toLowerCase();
// Indexes of values that repeat an earlier one, ignoring case and spaces.
const repeats=values=>new Set(values.map((v,i)=>fold(v)&&values.findIndex(w=>fold(w)===fold(v))<i?i:-1).filter(i=>i>=0));
export default function CategoryEditor({options,onSave,ready,error,onRetry}){
 const [saved,setSaved]=useState(options),[draft,setDraft]=useState(options),[active,setActive]=useState(optionGroups[0].key),[entry,setEntry]=useState(''),[busy,setBusy]=useState(false),[status,setStatus]=useState({text:'',tone:''});
 const [savedColors,setSavedColors]=useState({}),[colors,setColors]=useState({}),[colorsReady,setColorsReady]=useState(false),[colorsTry,setColorsTry]=useState(0);
 useEffect(()=>{let on=true;setColorsReady(false);getDocFromServer(doc(getFirebase().db,'siteContent','about')).then(s=>{if(!on)return;const raw=s.data()?.categoryColors||{},valid=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,validColor(v)]).filter(([,v])=>v));setSavedColors(valid);setColors(valid);setColorsReady(true)}).catch(()=>{if(on)setStatus({text:'Category colours could not be loaded, so they can’t be changed right now.',tone:'bad'})});return()=>{on=false}},[colorsTry]);
 const nextColors=cleanCategoryColors(colors,clean(draft[COLOR_KEY])),colorsChanged=colorsReady&&!sameColors(nextColors,cleanCategoryColors(savedColors,clean(draft[COLOR_KEY])));
 const group=optionGroups.find(g=>g.key===active),values=draft[active]||[],dupes=repeats(values),taken=values.some(v=>fold(v)&&fold(v)===fold(entry)),changed=key=>!same(draft[key],saved[key])||(key===COLOR_KEY&&colorsChanged),dirty=optionGroups.some(g=>changed(g.key)),locked=busy||!ready;
 useEffect(()=>{if(!dirty)return;const warn=e=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty]);
 const setValues=next=>{setDraft({...draft,[active]:next});setStatus({text:'',tone:''})};
 function add(e){e.preventDefault();const v=entry.trim();if(!v||taken)return;setValues([...values,v]);setEntry('')}
 // Renaming a category keeps its colour.
 function rename(i,value){const old=values[i];setValues(values.map((w,j)=>j===i?value:w));if(active===COLOR_KEY&&colors[old.trim()]&&value.trim()){const {[old.trim()]:c,...rest}=colors;setColors({...rest,[value.trim()]:c})}}
 function move(i,step){const next=[...values];[next[i],next[i+step]]=[next[i+step],next[i]];setValues(next)}
 async function save(){setBusy(true);setStatus({text:'Saving…',tone:''});try{const value=Object.fromEntries(optionGroups.map(({key,label})=>{const list=clean(draft[key]);if(list.some(v=>v.length>80))throw Error(`${label}: keep each value under 80 characters.`);if(repeats(list).size){setActive(key);throw Error(`${label}: remove the repeated value before saving.`)}return [key,list]}));await setDoc(doc(getFirebase().db,'adminSettings','projectOptions'),{options:value,updatedAt:serverTimestamp()});onSave(value);setSaved(value);setDraft(value);
  const finalColors=cleanCategoryColors(colors,value[COLOR_KEY]);
  if(colorsReady&&!sameColors(finalColors,savedColors)){
   await setDoc(doc(getFirebase().db,'siteContent','about'),{categoryColors:finalColors,updatedAt:serverTimestamp()},{mergeFields:['categoryColors','updatedAt']});
   setSavedColors(finalColors);setColors(finalColors);
   if(!await refreshSite(['profile'])){setStatus({text:'Saved, but the website refresh failed. Category colours will update on the listing page within a day.',tone:'bad'});return}
  }
  setStatus({text:'Saved. Project dropdowns and listing badges now use these values.',tone:'good'})}catch(e){setStatus({text:e.code?authErrorMessage(e):e.message,tone:'bad'})}finally{setBusy(false)}}
 return <section className="st-view" aria-label="Categories & options">
  {error?<div className="st-alert bad" role="alert"><Icon name="circleAlert"/><p>{error}</p><button type="button" className="st-btn small" onClick={onRetry}><Icon name="refresh"/>Try again</button></div>:<>
  <div className="st-options">
   <nav className="st-card st-option-groups" aria-label="Dropdowns">{optionGroups.map(({key,label})=><button key={key} type="button" aria-current={key===active?'true':undefined} onClick={()=>{setActive(key);setEntry('')}}><span>{label}</span><small>{changed(key)&&<i title="Unsaved changes" aria-label="Unsaved changes"/>}{clean(draft[key]).length}</small></button>)}</nav>
   <div className="st-card">
    <div className="st-card-head"><div><h3>{group.label}</h3><p>{clean(values).length} value{clean(values).length===1?'':'s'}{active===COLOR_KEY&&<> · pick each category’s badge colour for the listing cards{!colorsReady&&<> (<button type="button" className="st-link" onClick={()=>setColorsTry(n=>n+1)}>reload colours</button>)</>}</>}</p></div>{group.defaults.length>0&&<button type="button" className="st-link" disabled={locked||same(values,group.defaults)} onClick={()=>setValues(group.defaults)}><Icon name="refresh"/>Reset to defaults</button>}</div>
    <div className="st-card-body">
    <form className="st-option-add st-field" onSubmit={add}><input value={entry} maxLength={80} placeholder={`Add a new ${group.label.toLowerCase()}`} aria-label={`New ${group.label} value`} disabled={locked} onChange={e=>setEntry(e.target.value)}/><button className="st-btn primary" disabled={locked||!entry.trim()||taken}><Icon name="plus"/>Add</button></form>
    {taken&&<p className="st-option-hint">“{entry.trim()}” is already in this list.</p>}
    {!ready?<div className="st-empty"><p>Loading dropdown values…</p></div>:values.length===0?<div className="st-empty"><Icon name="sliders"/><p>No values yet. Add the first one above.</p></div>:<ol className="st-option-list st-field">{values.map((v,i)=><li key={i} className={dupes.has(i)?'repeat':undefined}>
     <span className="st-option-index">{i+1}</span>
     <input value={v} maxLength={80} aria-label={`${group.label} value ${i+1}`} aria-invalid={dupes.has(i)||!v.trim()||undefined} disabled={locked} onChange={e=>rename(i,e.target.value)}/>
     {active===COLOR_KEY&&v.trim()&&<input type="color" className="st-option-color" title="Badge colour on listing cards" aria-label={`${v} badge colour`} value={categoryColor(colors,v.trim())} disabled={locked||!colorsReady} onChange={e=>{setColors({...colors,[v.trim()]:e.target.value});setStatus({text:'',tone:''})}}/>}
     <button type="button" title="Move up" aria-label={`Move ${v||'value'} up`} disabled={locked||i===0} onClick={()=>move(i,-1)}><Icon name="arrowUp"/></button>
     <button type="button" title="Move down" aria-label={`Move ${v||'value'} down`} disabled={locked||i===values.length-1} onClick={()=>move(i,1)}><Icon name="arrowDown"/></button>
     <button type="button" className="st-option-remove" title="Remove" aria-label={`Remove ${v||'value'}`} disabled={locked} onClick={()=>setValues(values.filter((_,j)=>j!==i))}><Icon name="trash"/></button>
     {dupes.has(i)&&<small>Repeats an earlier value</small>}{!v.trim()&&<small>Empty values are dropped on save</small>}
    </li>)}</ol>}
    </div>
   </div>
  </div>
  <div className={`st-savebar${dirty?' dirty':''}`}><p className={`st-status ${status.tone}`} role="status">{status.text||(dirty?'You have unsaved changes.':'All changes saved.')}</p><button type="button" className="st-btn" disabled={busy||!dirty} onClick={()=>{setDraft(saved);setColors(savedColors);setStatus({text:'',tone:''})}}>Discard</button><button type="button" className="st-btn accent" disabled={locked||!dirty} onClick={save}><Icon name="save"/>{busy?'Saving…':'Save changes'}</button></div></>}
 </section>;
}
