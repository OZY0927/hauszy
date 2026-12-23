'use client';
import {useRef,useState,useEffect} from 'react';
import {FLOOR_PLAN_LIMIT,floorPlanList,uploadLayoutFloorPlans} from '../lib/layout-floor-plans';
import {vpQuarter,SHOWROOM_LIMIT,sinkingFundText} from '../lib/project';
import {groups} from '../lib/project-fields';
import {projectEditorialFields} from '../lib/project-editorial';
import {FAQ_LIMIT,FAQ_LENGTHS} from '../lib/project-faqs';
import {isAdminToken} from '../lib/admin-access';
import {buildProject,UNIT_TEXT,editableAmenities,editableProjectNumbers,editableUnits} from '../lib/project-editor';
import {projectChanges} from '../lib/project-changes';
import {uploadProjectMedia} from '../lib/project-media';
import {parseProjectJson} from '../lib/project-import';
import {getFirebase,refreshSite,uploadPhoto} from '../lib/firebase-client';
import {doc,serverTimestamp,deleteField} from 'firebase/firestore';
import {commitProjectWithSlug} from '../lib/project-slug-write';
import {authErrorMessage} from '../lib/auth-errors';
import PhotoPicker from './PhotoPicker';
import Icon from './Icon';
import DeveloperPicker from './DeveloperPicker';
import {PROJECT_SECTIONS,PROJECT_FIELDS,sectionVisibility,fieldVisibility} from '../lib/project-sections';
import {autoMysteryName,isMystery,keepsMysterySlug,mysteryKeyFor,mysteryName,MYSTERY_NAME_LIMIT,publicDocId,publicDocIds,publicProjectRecord,slugField} from '../lib/listing-display';
import {PENANG_AREAS} from '../lib/penang-areas';
import {areaFor} from '../lib/project-map';
// Display settings aren't part of a project's JSON: an import keeps the ones the editor already has.
const DISPLAY_FIELDS=['comingSoon','mystery','mysteryName','mysteryArea','mysterySlug'];
export default function ProjectEditor({record,options,developers=[],onClose,onSave}){const dialog=useRef(null),[form,setForm]=useState(()=>({...editableProjectNumbers(record||{}),...projectEditorialFields(record||{}),sinkingFund:record?.sinkingFundStatus==='excluded'?sinkingFundText(record)||'':record?.sinkingFund||'',faqs:Array.isArray(record?.faqs)?record.faqs.map(row=>({question:row?.question||'',answer:row?.answer||'',topic:row?.topic||''})):[],status:record?.status==='Published'?'Published':'Archived',vp:vpQuarter(record?.vp)||record?.vp||'',mapCoordinates:record?.latitude!=null&&record?.longitude!=null?`${record.latitude}, ${record.longitude}`:''})),[units,setUnits]=useState(()=>editableUnits(record?.units||[])),[floorPlans,setFloorPlans]=useState((record?.units||[]).map(unit=>({key:crypto.randomUUID(),photos:floorPlanList(unit).map(url=>({url}))}))),[amenities,setAmenities]=useState(()=>editableAmenities(record?.nearbyAmenities||[])),[photos,setPhotos]=useState((record?.images||[]).map(url=>({url}))),[showroom,setShowroom]=useState((record?.showroomImages||[]).map(url=>({url}))),[json,setJson]=useState(''),[importNotice,setImportNotice]=useState(''),[busy,setBusy]=useState(false),[status,setStatus]=useState('');const initial=useRef({form:{...form,...record,...projectEditorialFields(record||{}),mapCoordinates:form.mapCoordinates},units:record?.units||[],amenities:record?.nearbyAmenities||[]});useEffect(()=>{dialog.current.showModal()},[]);function update(k,v){setForm(f=>({...f,[k]:v}))}
// While mystery is on and no area is chosen yet, pick the map area the project's coordinates fall in.
useEffect(()=>{
 if(!form.mystery||form.mysteryArea)return;
 const pair=String(form.mapCoordinates||'').split(',').map(v=>v.trim());
 if(pair.length!==2||pair.some(v=>v===''||!Number.isFinite(+v)))return;
 let cancelled=false;
 fetch('/map/penang-areas.geojson').then(r=>r.ok?r.json():null).then(areas=>{
  const {area}=areas?areaFor([+pair[1],+pair[0]],areas):{};
  if(!cancelled&&area)setForm(f=>f.mystery&&!f.mysteryArea?{...f,mysteryArea:area}:f);
 }).catch(()=>{});
 return()=>{cancelled=true};
},[form.mystery,form.mysteryArea,form.mapCoordinates]);
function importJson(){try{const imported=parseProjectJson(json,form.status);setForm({...imported.form,...Object.fromEntries(DISPLAY_FIELDS.map(key=>[key,form[key]]))});setUnits(imported.units);setFloorPlans(imported.units.map(unit=>({key:crypto.randomUUID(),photos:floorPlanList(unit).map(url=>({url}))})));setAmenities(imported.nearbyAmenities);setPhotos(imported.photos);setShowroom(imported.showroomPhotos);setImportNotice('Imported. Review the fields below, then save the project.')}catch(e){setImportNotice(e.message)}}
const projectId=useRef(record?.id||crypto.randomUUID()),uploadedPhotos=useRef(new Map());
async function save(e){
 e.preventDefault();if(busy)return;setBusy(true);setStatus('Saving...');
 try{
  const {db,auth}=getFirebase();
  if(!auth.currentUser)throw Error('Your session expired. Sign in again.');
  if(!isAdminToken(await auth.currentUser.getIdTokenResult()))throw Error('Administrator access required. Sign in again.');
  const id=projectId.current,value=buildProject(form,units,amenities,id);
  if(record?.publicSlug)value.publicSlug=record.publicSlug;
  if(record?.mysterySlug&&keepsMysterySlug(record,value))value.mysterySlug=record.mysterySlug;else delete value.mysterySlug;
  if(isMystery(value))value.mysteryKey=mysteryKeyFor(record);else delete value.mysteryKey;
  Object.assign(value,await uploadProjectMedia({units:value.units,floorPlans:floorPlans.map(selection=>selection.photos),photos,showroom:showroom.slice(0,SHOWROOM_LIMIT)},`projects/${id}`,uploadPhoto,{
   cache:uploadedPhotos.current,
   onProgress:(done,total)=>setStatus(total?`Uploading photos (${done}/${total})...`:'Saving project...'),
  }));
  setStatus('Saving project...');
  let changes={fields:value,removed:[]};
  if(record){
   let baseline;
   try{baseline=buildProject(initial.current.form,initial.current.units,initial.current.amenities,id)}catch{baseline={...record}}
   baseline.units=await uploadLayoutFloorPlans(baseline.units||[],(baseline.units||[]).map(unit=>floorPlanList(unit).map(url=>({url}))),`projects/${id}`,async photo=>photo.url);
   baseline.images=record.images||[];baseline.showroomImages=record.showroomImages||[];
   changes=projectChanges(baseline,value);
   if(!Object.keys(changes.fields).length&&!changes.removed.length){setStatus('No changes to save.');return}
  }
  const slug=await commitProjectWithSlug(db,value,(batch,newSlug)=>{
   const timestamp=serverTimestamp(),route=newSlug?{[slugField(value)]:newSlug}:{};
   const patch={...changes.fields,...Object.fromEntries(changes.removed.map(key=>[key,deleteField()])),...route,updatedAt:timestamp};
   if(record)batch.update(doc(db,'projects',id),patch);
   else batch.set(doc(db,'projects',id),{...value,...route,updatedAt:timestamp});
   const publicId=publicDocId(value);
   if(value.status==='Published'){
    // A mystery project's public copy is rebuilt whole from its masked fields, and so is the copy of a project that
    // stops being one, so no field from one version is left behind in the other.
    if(isMystery(value)||isMystery(record))batch.set(doc(db,'publicProjects',publicId),{...publicProjectRecord({...value,...route}),updatedAt:timestamp});
    else if(record?.status==='Published')batch.set(doc(db,'publicProjects',publicId),patch,{mergeFields:Object.keys(patch)});
    else batch.set(doc(db,'publicProjects',publicId),{...value,...route,updatedAt:timestamp});
    for(const other of publicDocIds(record).filter(other=>other!==publicId))batch.delete(doc(db,'publicProjects',other));
   }else if(record?.status==='Published')for(const other of publicDocIds(record,value))batch.delete(doc(db,'publicProjects',other));
  });
  if(slug){const field=slugField(value);changes.fields[field]=slug;changes.removed=changes.removed.filter(key=>key!==field)}
  // The acknowledged batch confirms persistence; no extra document read is needed.
  value.updatedAt=new Date().toISOString();
  await refreshSite(['projects']);
  const saved=record?{...record,...changes.fields,updatedAt:value.updatedAt}:{...value,...(slug?{[slugField(value)]:slug}:{})};
  for(const key of changes.removed)delete saved[key];
  await onSave(saved);
  onClose();
 }catch(e){setStatus(e.code?authErrorMessage(e):e.message)}finally{setBusy(false)}
}
function choiceOptions(key,defaults,current=form[key]){return [...new Set([...(options?.[key]||defaults.filter(Boolean)),current].filter(Boolean))]}
const visible=sectionVisibility(form.sectionVisibility),shownFields=fieldVisibility(form.fieldVisibility),hiddenFields=PROJECT_FIELDS.filter(([key])=>!shownFields[key]).length,faqs=form.faqs||[],setFaqs=rows=>update('faqs',rows),jump=i=>dialog.current.querySelector(`[data-part="${i}"]`)?.scrollIntoView({block:'start'});
const toggle=(key,label)=><button type="button" role="switch" aria-checked={!!form[key]} className={'st-switch'+(form[key]?' on':'')} onClick={()=>update(key,!form[key])}><span className="publish-track" aria-hidden="true"><span/></span><span className="publish-text">{label}</span><small>{form[key]?'On':'Off'}</small></button>;
const displayCard=part=><section key="display" className="st-card" data-part={part}><div className="st-card-head"><div><h3><Icon name="eye"/>Listing display</h3><p>How this project shows on the website once it’s published. Both can be on at once: the project then shows as a masked card that can’t be opened.</p></div></div><div className="st-card-body"><div className="st-visibility st-display">
 <div className="st-visibility-group has-fields">{toggle('comingSoon','Coming soon')}<p className="st-hint">Listed on the projects page with a “Coming soon” badge. The card can’t be opened and the project page stays closed, even to someone with the link. It doesn’t show anywhere else: home page, map, developer pages, guides or search engines.</p></div>
 <div className="st-visibility-group has-fields">{toggle('mystery','Mystery project')}<p className="st-hint">Listed under a masked name with only the property type and category, general area, layouts (size, rooms and price, no floor plans), price range, tenure and completion. The real name, developer, photos, exact location and every other detail stay in admin and are never sent to the website. It gets a short project page kept out of search engines, and a marker on its area on the map. A publication hold in the notes doesn’t apply to it.</p>
  {form.mystery&&<div className="st-grid">
   <label className="st-field">Masked name<input maxLength={MYSTERY_NAME_LIMIT} placeholder={autoMysteryName(form.name)} value={form.mysteryName??''} onChange={e=>update('mysteryName',e.target.value)}/></label>
   <label className="st-field">General area *<select value={form.mysteryArea||''} onChange={e=>update('mysteryArea',e.target.value)}><option value="">Choose an area</option>{PENANG_AREAS.map(area=><option key={area.id} value={area.id}>{area.name}</option>)}</select></label>
   <small className="st-hint st-wide">Visitors see “{mysteryName(form)}”. Leave the masked name blank to use “{autoMysteryName(form.name)}”, made from the first letter of the project name. The area is picked from the project coordinates when they fall inside one; change it if you like. A new masked name or area gives the page a new address.</small>
  </div>}
 </div>
</div></div></section>;
const visibilityCard=part=><section key="visibility"className="st-card" data-part={part}><div className="st-card-head"><div><h3><Icon name="eye"/>Public page visibility</h3><p>Choose which sections, and which details inside them, appear on this project’s information page. Hidden details are treated as blank on the page but keep their saved values. Empty optional sections and details stay hidden even when shown. Save the project to apply changes.</p></div>{hiddenFields>0&&<button type="button" className="st-btn ghost small" onClick={()=>update('fieldVisibility',fieldVisibility())}>Show all details ({hiddenFields} hidden)</button>}</div><div className="st-card-body"><div className="st-visibility">{PROJECT_SECTIONS.map(([key,label])=>{const fields=PROJECT_FIELDS.filter(([,,section])=>section===key);return <div key={key} className={'st-visibility-group'+(fields.length?' has-fields':'')}><button type="button" role="switch" aria-checked={visible[key]} className={'st-switch'+(visible[key]?' on':'')} onClick={()=>update('sectionVisibility',{...visible,[key]:!visible[key]})}><span className="publish-track" aria-hidden="true"><span/></span><span className="publish-text">{label}</span><small>{visible[key]?'Shown':'Hidden'}</small></button>{fields.length>0&&<div className="st-field-switches" role="group" aria-label={`${label} details`}>{fields.map(([field,fieldLabel])=><button key={field} type="button" role="switch" aria-checked={shownFields[field]} disabled={!visible[key]} title={visible[key]?undefined:'Show the section first'} className={'st-switch small'+(shownFields[field]?' on':'')} onClick={()=>update('fieldVisibility',{...shownFields,[field]:!shownFields[field]})}><span className="publish-track" aria-hidden="true"><span/></span><span className="publish-text">{fieldLabel}</span></button>)}</div>}</div>})}</div><p className="st-hint">Price per sqft also needs Starting price shown. Hiding Layout prices also hides a starting price that comes only from layout prices.</p></div></section>;
const groupCard=id=>part=>{const [heading,fields,,icon]=groups.find(group=>group[2]===id);return <section key={id} className="st-card" data-part={part}><div className="st-card-head"><h3><Icon name={icon}/>{heading}</h3></div><div className="st-card-body st-grid">{fields.map(([key,label,type='text',options])=><div key={key} className={['range','textarea'].includes(type)?'st-wide':undefined}>{key==='developer'?<DeveloperPicker label={label} value={form.developer??''} options={developers} onChange={v=>update('developer',v)}/>:<label className="st-field">{label}{options===true?' *':''}{type==='sinkingFund'?<><select aria-label="Sinking fund inclusion" value={form.sinkingFundStatus||''} onChange={e=>update('sinkingFundStatus',e.target.value)}><option value="">Not confirmed</option><option value="included">Included in maintenance</option><option value="excluded">Excluded</option></select>{form.sinkingFundStatus==='excluded'&&<input aria-label="Sinking fund details" type="text" maxLength={500} placeholder="e.g. 10% of maintenance fee" value={form.sinkingFund??''} onChange={e=>update('sinkingFund',e.target.value)}/>}</>:type==='maintenance'?<><select aria-label="Maintenance fee basis" value={form.maintenanceBasis||'per_sqft'} onChange={e=>update('maintenanceBasis',e.target.value)}><option value="per_sqft">Per sqft / month</option><option value="fixed">Fixed amount / month</option><option value="per_shared_unit">Per shared unit / month</option></select><input type="number" min={0} step="any" placeholder={form.maintenanceBasis==='fixed'?'e.g. 300':'e.g. 0.35'} value={form.maintenance??''} onChange={e=>update('maintenance',e.target.value)}/></>:type==='select'?<select value={form[key]||''} onChange={e=>update(key,e.target.value)}><option value="">{key==='status'?'Choose status':'Not sure yet'}</option>{choiceOptions(key,options).map(v=><option key={v}>{v}</option>)}</select>:type==='range'?<span className="st-range"><input type="number" min={0} step="any" inputMode="decimal" aria-label={label+' (from)'} placeholder={key==='price'?'e.g. 450000':'e.g. 38'} value={form[key]??''} onChange={e=>update(key,e.target.value)}/><span aria-hidden="true">to</span><input type="number" min={0} step="any" inputMode="decimal" aria-label={label+' (up to, optional)'} placeholder="Optional" value={form[key+'Max']??''} onChange={e=>update(key+'Max',e.target.value)}/></span>:type==='textarea'?<textarea rows={4} maxLength={500} placeholder="Summarize the public location, developer and layout facts backed by your sources." value={form[key]??''} onChange={e=>update(key,e.target.value)}/>:<input type={type} min={type==='number'?0:undefined} step={type==='number'?'any':undefined} inputMode={type==='number'?'decimal':undefined} required={options===true} maxLength={type==='url'?4096:500} placeholder={key==='displayName'?'Leave blank to use the project name':key==='mapCoordinates'?'e.g. 3.0685, 101.6775':key==='vp'?'e.g. Q1 2027':'Leave blank if not confirmed'} value={form[key]??''} onChange={e=>update(key,e.target.value)}/>}</label>}{type==='range'&&<small className="st-hint">{key==='price'?'Both optional. Minimum only shows "From", maximum only shows "Up to". Leave both blank to use the layout prices, or leave all prices blank for "Price on enquiry".':'For a range, fill both boxes (e.g. 38 to 45). For one number, leave "to" blank.'}</small>}{key==='publicSummary'&&<small className="st-hint">Use only facts you want to publish. This summary has its own visibility switch under Overview.</small>}</div>)}</div></section>};
const amenitiesCard=part=><section key="amenities" className="st-card" data-part={part}><div className="st-card-head"><div><h3><Icon name="locate"/>Nearby amenities</h3><p>Enter a category, name, distance and travel time. Numbers display automatically as km and mins.</p></div></div><div className="st-card-body">
    {!amenities.length&&(record?.landmarks||record?.accessibility)&&<div className="st-alert"><Icon name="info"/><p>Previous notes: {[record.landmarks,record.accessibility].filter(Boolean).join(' · ')}</p></div>}
    <datalist id="amenityCategories">{(options?.amenityCategory||['Schools','Hospitals','Shopping','Public transport','Highways','Workplaces']).map(v=><option key={v} value={v}/>)}</datalist>
    {amenities.length>0&&<div className="st-amenities"><table><thead><tr><th>Category</th><th>Landmark name</th><th>Distance (km)</th><th>Travel time (mins)</th><th/></tr></thead><tbody>{amenities.map((row,i)=><tr key={i}>{['category','name','distance','travelTime'].map(key=><td key={key} className="st-field" data-label={{category:'Category',name:'Landmark name',distance:'Distance (km)',travelTime:'Travel time (mins)'}[key]}><input aria-label={key} type={['distance','travelTime'].includes(key)?'number':'text'} min={['distance','travelTime'].includes(key)?0:undefined} step="any" inputMode={['distance','travelTime'].includes(key)?'decimal':undefined} maxLength={200} list={key==='category'?'amenityCategories':undefined} value={row[key]??''} onChange={e=>setAmenities(amenities.map((v,j)=>i===j?{...v,[key]:e.target.value}:v))}/></td>)}<td><button className="st-btn ghost danger icon-only small" type="button" aria-label={`Remove ${row.name||'amenity'}`} title="Remove" onClick={()=>setAmenities(amenities.filter((_,j)=>i!==j))}><Icon name="trash"/></button></td></tr>)}</tbody></table></div>}
    <button className="st-btn st-add" type="button" onClick={()=>setAmenities([...amenities,{category:'',name:'',distance:'',travelTime:''}])}><Icon name="plus"/>Add nearby amenity</button>
   </div></section>;
const unitsCard=part=><section key="units" className="st-card" data-part={part}><div className="st-card-head"><div><h3><Icon name="home"/>Unit layouts</h3><p>Add one layout for each type of home, for example Type A and Type B. Listings use the price range under Pricing & fees; when that is blank, they show the lowest to highest layout price.</p></div></div><div className="st-card-body">
    {units.map((unit,i)=><div className="st-unit" key={floorPlans[i].key}><div className="st-unit-head"><strong><Icon name="home"/>{unit.name||`Home layout ${i+1}`}</strong><button className="st-btn ghost danger small" type="button" onClick={()=>{setUnits(units.filter((_,j)=>i!==j));setFloorPlans(floorPlans.filter((_,j)=>i!==j))}}><Icon name="trash"/>Remove layout</button></div><div className="st-grid">{[['name','Layout name'],['price','Current lowest price (RM, optional)'],['size','Built-up size (sqft)'],['bedrooms','Bedrooms'],['bathrooms','Bathrooms'],['carParks','Car parks']].map(([key,label])=><label key={key} className="st-field">{label}<input {...UNIT_TEXT.includes(key)?{maxLength:40,placeholder:'e.g. 3 or 3+1'}:key==='name'?{}:{type:'number',min:0,step:'any',inputMode:'decimal'}} value={unit[key]??''} onChange={e=>setUnits(units.map((v,j)=>i===j?{...v,[key]:e.target.value}:v))}/></label>)}</div><div className="st-subhead"><h4>Floor plan images (optional)</h4><p>Upload up to {FLOOR_PLAN_LIMIT} JPG, PNG or WebP images, 5 MB each, in the order they should appear. Images upload when you save the project.</p></div><PhotoPicker photos={floorPlans[i]?.photos||[]} max={FLOOR_PLAN_LIMIT} cover={false} contain label={`${unit.name||'Layout '+(i+1)} floor plans`} onChange={selected=>{setFloorPlans(floorPlans.map((value,j)=>i===j?{...value,photos:selected}:value));setUnits(units.map(({floorPlanUrl,...value},j)=>i===j?{...value,floorPlanUrls:selected.filter(p=>!p.file).map(p=>p.url)}:{floorPlanUrl,...value}))}}/></div>)}
    <button type="button" className="st-btn st-add" onClick={()=>{setUnits([...units,{name:'',price:'',size:'',bedrooms:'',bathrooms:'',carParks:''}]);setFloorPlans([...floorPlans,{key:crypto.randomUUID(),photos:[]}])}}><Icon name="plus"/>{units.length?'Add another layout':'Add a layout'}</button>
   </div></section>;
const photosCard=part=><section key="photos" className="st-card" data-part={part}><div className="st-card-head"><div><h3><Icon name="images"/>Project photos</h3><p>Up to 10 JPG, PNG or WebP photos, 5 MB each. First photo is the cover.</p></div></div><div className="st-card-body"><PhotoPicker photos={photos} onChange={setPhotos}/></div></section>;
const showroomCard=part=><section key="showroom" className="st-card" data-part={part}><div className="st-card-head"><div><h3><Icon name="images"/>Showroom photos</h3><p>Up to {SHOWROOM_LIMIT} JPG, PNG or WebP photos, 5 MB each, shown in a grid on the project page. Leave empty to hide the showroom section.</p></div></div><div className="st-card-body"><PhotoPicker photos={showroom} onChange={setShowroom} max={SHOWROOM_LIMIT} label="showroom photos" cover={false}/></div></section>;
const faqCard=part=><section key="faqs" className="st-card" data-part={part}><div className="st-card-head"><div><h3><Icon name="message"/>FAQs</h3><p>Questions buyers ask about this project, shown as an index-card drawer near the bottom of the project page. Up to {FAQ_LIMIT}, in the order they should appear; the first one starts open. Leave empty to hide the FAQ section.</p></div></div><div className="st-card-body">
    {faqs.map((row,i)=><div className="st-unit" key={i}><div className="st-unit-head"><strong><Icon name="message"/>Question {i+1}</strong><span className="st-toolbar"><button className="st-btn ghost icon-only small" type="button" disabled={i===0} aria-label={`Move question ${i+1} up`} title="Move up" onClick={()=>{const next=[...faqs];[next[i-1],next[i]]=[next[i],next[i-1]];setFaqs(next)}}><Icon name="arrowUp"/></button><button className="st-btn ghost icon-only small" type="button" disabled={i===faqs.length-1} aria-label={`Move question ${i+1} down`} title="Move down" onClick={()=>{const next=[...faqs];[next[i],next[i+1]]=[next[i+1],next[i]];setFaqs(next)}}><Icon name="arrowDown"/></button><button className="st-btn ghost danger small" type="button" onClick={()=>setFaqs(faqs.filter((_,j)=>i!==j))}><Icon name="trash"/>Remove</button></span></div><div className="st-grid">
     <label className="st-field st-wide">Question<input maxLength={FAQ_LENGTHS.question} placeholder="e.g. When is vacant possession expected?" value={row.question??''} onChange={e=>setFaqs(faqs.map((v,j)=>i===j?{...v,question:e.target.value}:v))}/></label>
     <label className="st-field">Topic tab (optional)<input maxLength={FAQ_LENGTHS.topic} placeholder="e.g. Handover" value={row.topic??''} onChange={e=>setFaqs(faqs.map((v,j)=>i===j?{...v,topic:e.target.value}:v))}/></label>
     <label className="st-field st-wide">Answer<textarea rows={4} maxLength={FAQ_LENGTHS.answer} placeholder="Answer with facts you can stand behind. Line breaks are kept." value={row.answer??''} onChange={e=>setFaqs(faqs.map((v,j)=>i===j?{...v,answer:e.target.value}:v))}/></label>
    </div></div>)}
    {faqs.length<FAQ_LIMIT&&<button type="button" className="st-btn st-add" onClick={()=>setFaqs([...faqs,{question:'',answer:'',topic:''}])}><Icon name="plus"/>{faqs.length?'Add another question':'Add a question'}</button>}
   </div></section>;
const parts=[['Basics',[groupCard('basics')]],['Listing display',[displayCard]],['Location',[groupCard('location'),amenitiesCard]],['Development & construction',[groupCard('development')]],['Pricing & fees',[groupCard('pricing')]],['Unit layouts',[unitsCard]],['Photos & video',[photosCard,showroomCard,groupCard('video')]],['Summary',[groupCard('summary')]],['FAQs',[faqCard]],['Page visibility',[visibilityCard]]];
return <dialog className="st-sheet" ref={dialog} aria-labelledby="editor-title" onCancel={e=>{if(e.target!==e.currentTarget)return;if(busy)e.preventDefault();else onClose()}}><form method="post" onSubmit={save}>
 <div className="st-sheet-head"><div><div className="st-eyebrow">Project editor</div><h2 id="editor-title">{record?'Edit project':'New project'}<span className={'st-pill'+(form.status==='Published'?' good':'')}>{form.status}</span>{form.comingSoon&&<span className="st-pill">Coming soon</span>}{form.mystery&&<span className="st-pill">Mystery</span>}</h2></div><button type="button" className="st-btn ghost icon-only" disabled={busy} onClick={onClose} aria-label="Close editor"><Icon name="x"/></button></div>
 <div className="st-sheet-body">
  <nav className="st-sheet-nav" aria-label="Editor sections">{parts.map(([label],i)=><button key={label} type="button" onClick={()=>jump(i)}>{label}</button>)}</nav>
  <div className="st-sheet-scroll"><fieldset disabled={busy}>
   <div className="st-alert"><Icon name="info"/><p>Start with project name and location. Leave anything you don’t know blank.</p></div>
   <details className="st-card st-import"><summary><span><Icon name="table"/>Import from JSON</span><small>Optional<Icon name="chevronDown"/></small></summary><div className="st-card-body">
    <p>Paste one project to fill the fields below. Importing replaces all current fields, layouts, amenities and photos. Fields omitted from the JSON are cleared; omitted sectionVisibility and fieldVisibility settings reset to shown. Review it, then select Save project.</p>
    <label className="st-field" htmlFor="project-json">Project JSON</label><textarea className="st-input" id="project-json" rows={10} value={json} onChange={e=>setJson(e.target.value)} placeholder={'{"name": "Sample Residences", "location": "Penang"}'} spellCheck={false}/>
    <div className="st-toolbar"><button type="button" className="st-btn" disabled={busy||!json.trim()} onClick={importJson}><Icon name="table"/>Import JSON</button><p className="st-status" role="status">{importNotice}</p></div>
    <p className="st-hint">Publishing status: <strong>{form.status}</strong>. If the JSON has no status, the project keeps its current status (new projects start as Archived). Published projects become visible when saved.</p>
   </div></details>
   {parts.flatMap(([,cards],i)=>cards.map((card,c)=>card(c?undefined:i)))}
  </fieldset></div>
 </div>
 <div className="st-sheet-foot"><span className="st-status" role="status">{status}</span><button type="button" className="st-btn" disabled={busy} onClick={onClose}>Cancel</button><button className="st-btn accent" disabled={busy}>{busy?'Saving…':<><Icon name="save"/>Save project</>}</button></div>
</form></dialog>}
