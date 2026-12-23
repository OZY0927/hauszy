'use client';
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {projectHref} from '../lib/project-links';
import {preloadProjectImages} from '../lib/project-image-preload';
import CardPhoto from './ProjectCardPhoto';
import CollectionCard from './CollectionCard';
import PropertyTypeFilter from './PropertyTypeFilter';
import {DEFAULT_PROJECT_ORDER,PROJECT_BATCH_SIZE,SORTS,MORE_FILTERS,cleanMoreFilters,moreFilterCount,compactMoney,filterProjects,listingName,projectPageCount,projectPagePath,startingPrice,sortProjects,unitLeast,unitMin,developerKey,splitDevelopers} from '../lib/project';
import MoreFilters from './MoreFilters';
import SuggestInput,{suggestOptions} from './SuggestInput';
import CompareProjects from './CompareProjects';
import Icon from './Icon';
import ProjectListRow from './ProjectListRow';
import {LISTING_SCROLL_KEY,listingReturnSnapshot,isListingReturn,rememberListingOrigin} from '../lib/listing-scroll';
import {basePath,localizedHref} from '../lib/i18n';
import {useLocale} from '../lib/use-locale';
// The first cards are on screen when the page opens, so their photos load straight away (the rest load lazily).
const EAGER_CARDS=3;
export function ProjectCard({project:p,saved=false,onSave,priority=false}){const {locale,t}=useLocale(),[lead,amount]=startingPrice(p)||[],name=listingName(p);return <article className="card"><div className="card-photo"><CardPhoto src={p.images[0]} alt={name} priority={priority}/><span className="badge">{t(p.mode)}</span>{onSave&&<button className={'save '+(saved?'saved':'')} onClick={()=>onSave(p.id)} aria-label={t(saved?'Unsave {name}':'Save {name}',{name})} aria-pressed={saved}><Icon name="heart" filled={saved}/></button>}</div><div className="card-body"><div className="price">{amount?<>{lead&&<small>{t(lead)} </small>}{amount}</>:t('Price on enquiry')}</div><h3>{name}</h3><div className="address"><Icon name="mapPin"/> {p.location}</div><div className="specs">{[['bedrooms','bed','bed','beds'],['bathrooms','bath','bath','baths'],['size','ruler','sqft','sqft']].map(([key,icon,one,many])=>{const v=key==='size'?unitMin(p.units,key)?.toLocaleString('en-MY'):unitLeast(p.units,key);return v!=null&&<span key={key}><Icon name={icon}/> {v}{/^\d/.test(v)&&` ${t(v==='1'?one:many)}`}</span>})}</div><div className="card-bottom"><span>{t(p.type)} · {t(p.tag)}</span><Link className="details" href={localizedHref(projectHref(p),locale)} onNavigate={()=>preloadProjectImages(p)}>{t('Explore project')+' '}<Icon name="arrowRight"/></Link></div></div></article>}

const plainClick=event=>event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey;
// Infinite scroll for people, crawlable /projects/browse/N/ links for search and AI crawlers (which never scroll).
// A plain click loads the batch in place; modified clicks and crawlers follow the real page URL.
function CatalogueBatchLink({page,onLoad,className,children}){
 const {locale}=useLocale();
 if(!page)return <button type="button" className={className} onClick={onLoad}>{children}</button>;
 return <Link className={className} href={localizedHref(projectPagePath(page),locale)} prefetch={false} data-catalogue-batch-link="" onClick={event=>{if(!plainClick(event))return;event.preventDefault();onLoad()}}>{children}</Link>;
}

export default function ProjectBrowser({projects=[],error=false,home=false,initialPage=1}){
const {locale,t}=useLocale();
const [location,setLocation]=useState(''),[type,setType]=useState(''),[minimum,setMin]=useState(0),[maximum,setMax]=useState(null);
// kind: '' for every project, or 'coming-soon' for those only (lib/listing-display.js). Mystery projects have no tab:
// they are listed like any other project.
const [kind,setKind]=useState('');
const [savedOnly,setSavedOnly]=useState(false),[saved,setSaved]=useState([]),[order,setOrder]=useState(DEFAULT_PROJECT_ORDER),[comparing,setComparing]=useState(false),[resultStart,setResultStart]=useState(null),[visibleCount,setVisibleCount]=useState(PROJECT_BATCH_SIZE);
const [gridColumns,setGridColumns]=useState(null);
const [more,setMore]=useState(MORE_FILTERS),patchMore=patch=>setMore(value=>({...value,...patch})),moreKey=JSON.stringify(more);
const [filtersOpen,setFiltersOpen]=useState(false),[view,setView]=useState('grid'),[compactTools,setCompactTools]=useState(false),[preferencesReady,setPreferencesReady]=useState(false);
const cards=useRef(null),sentinel=useRef(null),earlierSentinel=useRef(null),userScrolled=useRef(false),prependHeight=useRef(null),filterToggle=useRef(null),filterBar=useRef(null),floatingTrigger=useRef(null),filterForm=useRef(null),restoringListing=useRef(false),returnPosition=useRef(null);
useEffect(()=>{try{const value=JSON.parse(localStorage.getItem('hauszy-saved')||'[]');if(Array.isArray(value))setSaved(value.map(String))}catch{}setPreferencesReady(true)},[]);
useEffect(()=>{if(!restoringListing.current){setResultStart(null);setVisibleCount(PROJECT_BATCH_SIZE)}},[location,type,minimum,maximum,moreKey,savedOnly,kind,order]);
useEffect(()=>{if(home)return;try{if(!restoringListing.current)setView(localStorage.getItem('hauszy-project-view')==='list'?'list':'grid')}catch{}},[home]);
useLayoutEffect(()=>{
 if(home||!isListingReturn(window.__hauszyHistoryTarget,window.location.pathname))return;
 window.__hauszyHistoryTarget=null;
 const path=window.location.pathname.replace(/\/+$/,'');
 let state;
 try{
  const raw=sessionStorage.getItem(LISTING_SCROLL_KEY+path)||(path==='/projects'?sessionStorage.getItem(LISTING_SCROLL_KEY):null);
  state=listingReturnSnapshot(raw,projects.length);
 }catch{}
 if(!state)return;
 restoringListing.current=true;
 returnPosition.current=state.y;
 setLocation(state.location);setType(state.type);setMin(state.minimum);setMax(state.maximum);setMore(cleanMoreFilters(state.more));setSavedOnly(state.savedOnly);setKind(state.kind);
 setOrder(SORTS.some(([value])=>value===state.order)?state.order:DEFAULT_PROJECT_ORDER);
 setView(state.view);
 setResultStart(state.resultOffset!==undefined?state.resultOffset:state.resultPage!==undefined?(state.resultPage-1)*PROJECT_BATCH_SIZE:null);
 setVisibleCount(state.visibleCount||PROJECT_BATCH_SIZE);
},[home,initialPage,projects.length]);
useLayoutEffect(()=>{if(home||!preferencesReady||returnPosition.current===null)return;let second;const first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>{window.scrollTo({top:returnPosition.current,left:0,behavior:'instant'});returnPosition.current=null;restoringListing.current=false})});return()=>{cancelAnimationFrame(first);cancelAnimationFrame(second)}},[home,preferencesReady,location,type,minimum,maximum,moreKey,savedOnly,kind,order,view,resultStart,visibleCount,saved]);
function rememberListing(event){
 if(home||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const anchor=event.target.closest?.('a[href]');
 if(!anchor)return;
 const url=new URL(anchor.href,window.location.href);
 if(url.origin!==window.location.origin||!/^\/projects\/[^/]+\/?$/.test(basePath(url.pathname)))return;
 const path=window.location.pathname.replace(/\/+$/,'');
 try{sessionStorage.setItem(LISTING_SCROLL_KEY+path,JSON.stringify({y:window.scrollY,resultOffset:start,visibleCount:end-start,location,type,minimum,maximum,more,savedOnly,kind,order,view}))}catch{}
 rememberListingOrigin(url.pathname);
}
function save(id){const value=saved.includes(id)?saved.filter(v=>v!==id):[...saved,id];setSaved(value);try{localStorage.setItem('hauszy-saved',JSON.stringify(value))}catch{}}
const ceiling=Math.ceil(Math.max(1000000,...projects.map(p=>p.priceMax||p.price||0),minimum,maximum||0)/100000)*100000;
const locationOptions=useMemo(()=>suggestOptions(projects.map(p=>p.location)),[projects]);
const found=sortProjects(filterProjects(projects,{location,type,minimum,maximum,more:home?undefined:more,savedOnly,saved,kind:home?'':kind}),order);
const savedProjects=saved.map(id=>projects.find(p=>p.id===id)).filter(Boolean);
const customResults=Boolean(location.trim()||type||minimum>0||maximum!==null||moreFilterCount(more)||savedOnly||kind||order!==DEFAULT_PROJECT_ORDER);
// Collection tabs: All, then Coming soon when the listing has any, then Saved. Picking one clears the others.
const kindCounts={'coming-soon':projects.filter(p=>p.comingSoon).length};
const collection=savedOnly?'saved':kind||'all',pickCollection=value=>{setSavedOnly(value==='saved');setKind(value==='coming-soon'?value:'')};
const kindTabs=[['coming-soon',t('Coming soon'),'clock']].filter(([value])=>kindCounts[value]>0||kind===value);
// The listing shows a window [start,end) of the results. Batches are always PROJECT_BATCH_SIZE so each one lines up
// with a server-rendered /projects/browse/N/ page; scrolling widens the window instead of replacing it.
const lastStart=(projectPageCount(found.length)-1)*PROJECT_BATCH_SIZE;
const start=Math.min(Math.floor((resultStart??(customResults?0:(initialPage-1)*PROJECT_BATCH_SIZE))/PROJECT_BATCH_SIZE)*PROJECT_BATCH_SIZE,lastStart);
const end=Math.min(found.length,start+visibleCount);
const shown=home?found.slice(0,6):found.slice(start,end);
const hasMore=!home&&!error&&end<found.length,hasEarlier=!home&&!error&&start>0&&found.length>0;
// Page URLs only describe the default, unfiltered order; filtered results load more with plain buttons.
const batchPage=index=>customResults?null:Math.floor(index/PROJECT_BATCH_SIZE)+1;
const hasResults=found.length>0;
function loadMore(){setVisibleCount(count=>Math.max(count,end-start)+PROJECT_BATCH_SIZE)}
function loadEarlier(){
 const previous=Math.max(0,start-PROJECT_BATCH_SIZE);
 prependHeight.current=document.documentElement.scrollHeight;
 setResultStart(previous);setVisibleCount(end-previous);
}
// Keep the cards the visitor is reading in place when an earlier batch is added above them.
useLayoutEffect(()=>{if(prependHeight.current===null)return;window.scrollBy({top:document.documentElement.scrollHeight-prependHeight.current,left:0,behavior:'instant'});prependHeight.current=null},[start]);
useEffect(()=>{
 if(!hasMore||!sentinel.current||!('IntersectionObserver' in window))return;
 let active=true;
 const observer=new IntersectionObserver(entries=>{if(active&&entries.some(entry=>entry.isIntersecting)){active=false;observer.disconnect();loadMore()}},{rootMargin:'0px 0px 600px 0px'});
 observer.observe(sentinel.current);
 return()=>{active=false;observer.disconnect()};
// eslint-disable-next-line react-hooks/exhaustive-deps
},[hasMore,start,end,found.length]);
// Scrolling back up loads the earlier batch too, like scrolling down does. It waits for the visitor's own input so a
// refresh or a return from a project page doesn't prepend cards while the browser is still restoring the scroll position.
useEffect(()=>{
 if(!hasEarlier||!earlierSentinel.current||!('IntersectionObserver' in window))return;
 let visible=false,done=false;
 const inputs=['wheel','touchmove','keydown','pointerdown'];
 const stop=()=>{observer.disconnect();inputs.forEach(name=>window.removeEventListener(name,arm))};
 const fire=()=>{if(done||!visible||!userScrolled.current||restoringListing.current||prependHeight.current!==null)return;done=true;stop();loadEarlier()};
 const arm=()=>{userScrolled.current=true;fire()};
 const observer=new IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);fire()},{rootMargin:'600px 0px 0px 0px'});
 observer.observe(earlierSentinel.current);
 if(!userScrolled.current)inputs.forEach(name=>window.addEventListener(name,arm,{passive:true}));
 return()=>{done=true;stop()};
// eslint-disable-next-line react-hooks/exhaustive-deps
},[hasEarlier,start,end,found.length]);
// Keep the address bar on the page URL of the batch being read, so a share or refresh lands on matching content.
// Passing Next's own history state keeps the router from treating this as a navigation (no page view, no loader).
useEffect(()=>{
 if(home||error||customResults||!found.length)return;
 let frame=0;
 const sync=()=>{
  frame=0;
  const items=cards.current?.children;if(!items?.length)return;
  const line=window.innerHeight/3;
  let index=items.length-1;
  for(let i=0;i<items.length;i++)if(items[i].getBoundingClientRect().bottom>line){index=i;break}
  const path=localizedHref(projectPagePath(batchPage(start+index)),locale);
  if(window.location.pathname!==path)window.history.replaceState(window.history.state,'',path+window.location.search+window.location.hash);
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync)};
 window.addEventListener('scroll',schedule,{passive:true});
 return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule)};
// eslint-disable-next-line react-hooks/exhaustive-deps
},[home,error,customResults,found.length,start,end,view]);
useLayoutEffect(()=>{
 const grid=cards.current;
 if(home||view!=='grid'||!grid)return;
 function measureColumns(){
  const style=getComputedStyle(grid);
  const cardWidth=parseFloat(style.getPropertyValue('--catalogue-card-width'));
  const gap=parseFloat(style.columnGap);
  const width=grid.getBoundingClientRect().width-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  if(!(width>0)||!(cardWidth>0)||!Number.isFinite(gap))return;
  const columns=Math.max(1,Math.floor((width+gap)/(cardWidth+gap)));
  setGridColumns(columns);
 }
 measureColumns();
 if(typeof ResizeObserver==='undefined'){
  window.addEventListener('resize',measureColumns);
  return ()=>window.removeEventListener('resize',measureColumns);
 }
 const observer=new ResizeObserver(measureColumns);
 observer.observe(grid);
 return ()=>observer.disconnect();
},[home,view,hasResults,error]);
useEffect(()=>{if(home||!filtersOpen)return;const outside=event=>{if(!filterBar.current?.contains(event.target)&&!floatingTrigger.current?.contains(event.target))setFiltersOpen(false)};const escape=event=>{if(event.key==='Escape'){setFiltersOpen(false);(compactTools?floatingTrigger.current:filterToggle.current)?.focus()}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}},[home,filtersOpen,compactTools]);
useEffect(()=>{if(home)return;let frame=0;const update=()=>{frame=0;const rect=filterBar.current?.getBoundingClientRect();if(rect){const threshold=window.innerWidth<=800?88:108;setCompactTools(previous=>rect.bottom<=threshold+(previous?16:0))}};const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)}},[home]);
useEffect(()=>{if(home||!filtersOpen)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';const target=filterForm.current;const frame=requestAnimationFrame(()=>target?.querySelector('button')?.focus());const trap=event=>{if(event.key!=='Tab')return;const items=[...target.querySelectorAll('button:not(:disabled),input,select,a[href]')].filter(el=>el.getClientRects().length&&!el.closest('[inert]'));const first=items[0],last=items[items.length-1];if(event.shiftKey&&(document.activeElement===first||!target.contains(document.activeElement))){event.preventDefault();last?.focus()}else if(!event.shiftKey&&(document.activeElement===last||!target.contains(document.activeElement))){event.preventDefault();first?.focus()}};document.addEventListener('keydown',trap);return()=>{cancelAnimationFrame(frame);document.body.style.overflow=previous;document.removeEventListener('keydown',trap)}},[home,compactTools,filtersOpen]);
function changeView(value){setView(value);try{localStorage.setItem('hauszy-project-view',value)}catch{}}
function reset(){setLocation('');setType('');setMin(0);setMax(null);setMore(MORE_FILTERS);if(home)setSavedOnly(false)}const developers=[...new Map(projects.flatMap(p=>splitDevelopers(p.developer)).map(name=>[developerKey(name),name])).values()].sort((a,b)=>a.localeCompare(b));
const sqft=v=>Number(v).toLocaleString('en-MY');
const moreChips=[
 more.beds&&['beds',more.beds==='studio'?t('Studio'):t('{count}+ bed',{count:more.beds}),{beds:''}],
 more.baths&&['baths',t('{count}+ bath',{count:more.baths}),{baths:''}],
 (more.sizeMin||more.sizeMax)&&['size',more.sizeMin&&more.sizeMax?t('{min} – {max} sqft',{min:sqft(more.sizeMin),max:sqft(more.sizeMax)}):more.sizeMin?t('From {size} sqft',{size:sqft(more.sizeMin)}):t('Up to {size} sqft',{size:sqft(more.sizeMax)}),{sizeMin:'',sizeMax:''}],
 more.tenure&&['tenure',t(more.tenure),{tenure:''}],
 more.status&&['status',t(more.status),{status:''}],
 more.readyBy&&['ready',t('Ready by {year}',{year:more.readyBy}),{readyBy:''}],
 more.developer.trim()&&['developer',more.developer.trim(),{developer:''}],
 more.newLaunch&&['launch',t('New launches'),{newLaunch:false}],
].filter(Boolean);
const rangeText=!minimum&&maximum===null?t('Any budget'):`${compactMoney(minimum)||'RM 0'} – ${maximum===null?t('Any'):compactMoney(maximum)||'RM 0'}`;
const narrowGridTools=!home&&view==='grid'&&(gridColumns===1||shown.length===1);
return <div style={!home&&view==='grid'&&shown.length?{'--catalogue-visible-projects':shown.length}:undefined} data-motion-pending={preferencesReady?undefined:''} onClickCapture={rememberListing} className={home?'home-project-browser':`project-catalog catalog-top catalog-sidebar-mode catalog-view-${view}${compactTools?' catalog-tools-compact':''}${narrowGridTools?' catalog-tools-narrow':''}`}>{!home&&<button ref={floatingTrigger} inert={!compactTools} tabIndex={compactTools?0:-1} type="button" className="catalog-floating-trigger" aria-label={t('Open project filters and sorting')} title={t('Project filters and sorting')} aria-expanded={filtersOpen} aria-controls="catalog-filter-form" onClick={()=>setFiltersOpen(value=>!value)}><Icon name={filtersOpen?'x':'sliders'}/>{(location||type||minimum>0||maximum!==null||moreFilterCount(more)>0)&&<span className="catalog-floating-dot"/>}</button>}{!home&&<button type="button" className={`catalog-sidebar-backdrop${filtersOpen?' is-open':''}`} inert={!filtersOpen} tabIndex={-1} aria-label={t('Close project filters')} onClick={()=>{setFiltersOpen(false);(compactTools?floatingTrigger.current:filterToggle.current)?.focus()}}/>}<section ref={filterBar} className={'search-wrap'+(!home?' catalog-filters'+(filtersOpen?' is-open':''):'')} aria-label={t('Project filters')}>{!home&&<div className="catalog-filter-heading">
 <div className="catalog-collection-tabs" role="group" aria-label={t('Project collection')}><button type="button" aria-pressed={collection==='all'} onClick={()=>{pickCollection('all');setFiltersOpen(false)}}>{t('All projects')+' '}<span>{projects.length}</span></button>{kindTabs.map(([value,label,icon])=><button key={value} type="button" aria-pressed={collection===value} onClick={()=>{pickCollection(value);setFiltersOpen(false)}}><Icon name={icon}/>{label+' '}<span>{kindCounts[value]}</span></button>)}<button type="button" aria-pressed={savedOnly} onClick={()=>{pickCollection('saved');setFiltersOpen(false)}}><Icon name="heart"/>{t('Saved')+' '}<span>{savedProjects.length}</span></button></div>
 <span className="catalog-bar-count" aria-live="polite"><strong>{found.length}</strong> {t(found.length===1?'result':'results')}</span>
 <div className="catalog-bar-actions">
 <button type="button" ref={filterToggle} className="catalog-filter-toggle" aria-expanded={filtersOpen} aria-controls="catalog-filter-form" onClick={()=>setFiltersOpen(v=>!v)}><Icon name="sliders"/><span>{t('Filters')}</span>{(location||type||minimum>0||maximum!==null||moreFilterCount(more)>0)&&<b>{Number(!!location)+Number(!!type)+Number(minimum>0||maximum!==null)+moreFilterCount(more)}</b>}<Icon name={filtersOpen?'x':'chevronDown'}/></button>
 <label className="catalog-sort-control"><Icon name="sort"/><span className="catalog-screen-reader">{t('Sort projects')}</span><select aria-label={t('Sort projects')} value={order} onChange={e=>setOrder(e.target.value)}>{SORTS.map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}</select></label>
 <button type="button" className="catalog-compare-button" aria-label={t('Compare {count} saved projects',{count:savedProjects.length})} disabled={savedProjects.length<2} title={savedProjects.length<2?t('Save at least two projects to compare'):undefined} onClick={()=>{setFiltersOpen(false);setComparing(true)}}><Icon name="compare"/><span>{t('Compare')}</span><b>{savedProjects.length}</b></button>
 <div className="catalog-view-toggle" role="group" aria-label={t('Project view')}><button type="button" aria-label={t('Grid view')} title={t('Grid view')} aria-pressed={view==='grid'} onClick={()=>changeView('grid')}><Icon name="grid"/></button><button type="button" aria-label={t('List view')} title={t('List view')} aria-pressed={view==='list'} onClick={()=>changeView('list')}><Icon name="list"/></button></div>
 </div></div>}<form ref={filterForm} className={!home?'catalog-filter-sidebar':undefined} role={!home?'dialog':undefined} aria-modal={!home&&filtersOpen?true:undefined} aria-label={!home?t('Project filters and sorting'):undefined} inert={!home&&!filtersOpen} aria-hidden={!home&&!filtersOpen} id={home?undefined:"catalog-filter-form"} onSubmit={e=>{e.preventDefault();if(home)document.getElementById('listings')?.scrollIntoView({behavior:'smooth'});else {setFiltersOpen(false);requestAnimationFrame(()=>(compactTools?floatingTrigger.current:filterToggle.current)?.focus())}}}>{!home&&<div className="catalog-sidebar-heading"><div><span className="eyebrow">{t(compactTools?'FILTER & SORT':'FILTERS')}</span><h2>{t('Find your space.')}</h2></div><button type="button" aria-label={t('Close filters and sorting')} onClick={()=>{setFiltersOpen(false);(compactTools?floatingTrigger.current:filterToggle.current)?.focus()}}><Icon name="x"/></button></div>}{!home&&compactTools&&<div className="catalog-floating-options"><div className="catalog-collection-tabs" role="group" aria-label={t('Project collection')}><button type="button" aria-pressed={collection==='all'} onClick={()=>pickCollection('all')}>{t('All projects')}</button>{kindTabs.map(([value,label,icon])=><button key={value} type="button" aria-pressed={collection===value} onClick={()=>pickCollection(value)}><Icon name={icon}/>{label+' '}<span>{kindCounts[value]}</span></button>)}<button type="button" aria-pressed={savedOnly} onClick={()=>pickCollection('saved')}><Icon name="heart"/>{t('Saved')+' '}<span>{savedProjects.length}</span></button></div><label className="catalog-floating-sort"><span className="catalog-screen-reader">{t('Sort projects')}</span><Icon name="sort"/><select aria-label={t('Sort projects')} value={order} onChange={e=>setOrder(e.target.value)}>{SORTS.map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}</select></label><button type="button" className="catalog-compare-button" disabled={savedProjects.length<2} onClick={()=>{setFiltersOpen(false);setComparing(true)}} aria-label={t('Compare {count} saved projects',{count:savedProjects.length})}><Icon name="compare"/>{t('Compare')+' '}<b>{savedProjects.length}</b></button></div>}<label className="location"><Icon name="mapPin"/>{' '+t('LOCATION')}<SuggestInput className="location-suggest" placeholder={t('e.g. Bayan Lepas, Batu Kawan')} value={location} onChange={setLocation} options={locationOptions}/></label>{home?<label><Icon name="building"/>{' '+t('PROPERTY TYPE')}<select value={type} onChange={e=>setType(e.target.value)}><option value="">{t('All property types')}</option>{[...new Set(projects.map(p=>p.type).filter(Boolean))].map(v=><option key={v} value={locale==='en'?undefined:v}>{t(v)}</option>)}</select></label>:<PropertyTypeFilter value={type} onChange={setType}/>}<div className="price-filter"><div className="price-filter-heading"><span><Icon name="banknote"/>{' '+t('PRICE RANGE')}</span><output>{rangeText}</output></div><div className="dual-price-range"><div className="range-track" style={{background:`linear-gradient(to right,var(--line) ${minimum/ceiling*100}%,var(--primary) ${minimum/ceiling*100}%,var(--primary) ${(maximum??ceiling)/ceiling*100}%,var(--line) ${(maximum??ceiling)/ceiling*100}%)`}}/><input id="priceMin" type="range" aria-label={t('Minimum project price')} min="0" max={ceiling} step="1000" value={minimum} onChange={e=>setMin(Math.min(+e.target.value,maximum??ceiling))}/><input id="price" type="range" aria-label={t('Maximum project price')} min="0" max={ceiling} step="1000" value={maximum??ceiling} onChange={e=>setMax(Math.max(minimum,+e.target.value))}/></div><div className="price-range-ends"><label className="exact-price-label">{t('Min RM')+' '}<input type="number" min="0" aria-label={t('Exact minimum price in RM')} value={minimum||''} placeholder="0" onChange={e=>{const n=Math.max(0,+e.target.value);setMin(n);if(maximum!==null&&n>maximum)setMax(n)}}/></label><label className="exact-price-label">{t('Max RM')+' '}<input type="number" min="0" aria-label={t('Exact maximum price in RM')} value={maximum??''} placeholder={t('Any')} onChange={e=>{const n=e.target.value===''?null:Math.max(0,+e.target.value);setMax(n);if(n!==null&&n<minimum)setMin(n)}}/></label></div></div>{!home&&<MoreFilters value={more} onChange={patchMore} developers={developers}/>}{home?<button className="search-btn">{t('Find my space')+' '}<Icon name="search"/></button>:<p className="catalog-filter-note"><span aria-live="polite">{locale==='en'?<>{found.length} {found.length===1?'space matches':'spaces match'} your search</>:t(found.length===1?'{count} space matches your search':'{count} spaces match your search',{count:found.length})}</span><span>{t('Filters update automatically.')}</span></p>}{!home&&<button className="catalog-apply-filters" type="submit">{locale==='en'?<>Show {found.length} projects </>:t('Show {count} projects',{count:found.length})+' '}<Icon name="arrowRight"/></button>}</form></section><section className="collection" id="listings"><div className="section-heading" hidden={!home}><div><div className="eyebrow">{t('PENANG ISLAND & MAINLAND')}</div><h2>{t('Start your Penang shortlist.')}</h2></div><p>{t('Compare locations, layouts and prices.')}<br/>{t('Find a space that fits your plans.')}</p></div>{home?<div className="listing-toolbar"><div className="chips"><button className={!savedOnly?'selected':''} onClick={()=>setSavedOnly(false)}>{t('All projects')}</button><button className={savedOnly?'selected':''} onClick={()=>setSavedOnly(true)}><Icon name="heart"/>{' '+t('Saved projects')}</button><button className="compare-chip" disabled={savedProjects.length<2} title={savedProjects.length<2?t('Save at least two projects to compare'):undefined} onClick={()=>setComparing(true)}><Icon name="compare"/>{' '+t('Compare saved')}{savedProjects.length?` (${savedProjects.length})`:''}</button></div><div className="listing-meta"><span>{found.length} {t(found.length===1?'project':'projects')}</span><label className="sort-by"><Icon name="sort"/>{' '+t('Sort by')}<select value={order} onChange={e=>setOrder(e.target.value)}>{SORTS.map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}</select></label></div></div>:<div className="listing-toolbar catalog-summary-bar"><div className="catalog-current-search"><span>{savedOnly?t('YOUR SHORTLIST'):kind==='coming-soon'?t('COMING SOON'):t('THE COLLECTION')} /{found.length} {t(found.length===1?'PROJECT':'PROJECTS')}</span><div className="catalog-active-chips" aria-label={t('Active filters')}>{location&&<button type="button" aria-label={t('Remove location filter')} onClick={()=>setLocation('')}>{location}<Icon name="x"/></button>}{type&&<button type="button" aria-label={t('Remove property type filter')} onClick={()=>setType('')}>{t(type.replace(/^group:/,''))}<Icon name="x"/></button>}{(minimum>0||maximum!==null)&&<button type="button" aria-label={t('Remove budget filter')} onClick={()=>{setMin(0);setMax(null)}}>{rangeText}<Icon name="x"/></button>}{moreChips.map(([key,text,clear])=><button type="button" key={key} aria-label={t('Remove {filter} filter',{filter:text})} onClick={()=>patchMore(clear)}>{text}<Icon name="x"/></button>)}</div></div>{(location||type||minimum>0||maximum!==null||moreChips.length>0)&&<button type="button" className="catalog-reset-all" onClick={reset}>{t('Reset filters')}<Icon name="refresh"/></button>}</div>}<CompareProjects projects={savedProjects} open={comparing} onClose={()=>setComparing(false)} onRemove={save}/>{error?<div className="empty-state" role="alert"><Icon name="circleAlert"/>{' '+t('Projects could not be loaded.')+' '}<button className="outline" onClick={()=>window.location.reload()}><Icon name="refresh"/>{' '+t('Try again')}</button></div>:found.length?<>{hasEarlier&&<div className="catalogue-earlier" ref={earlierSentinel}><CatalogueBatchLink className="outline" page={batchPage(start-1)} onLoad={loadEarlier}><Icon name="arrowUp"/>{' '+t('Show earlier projects')}</CatalogueBatchLink></div>}<div className="cards" ref={home?undefined:cards} tabIndex={home?undefined:-1} aria-label={home?undefined:t('Project results')}>{shown.map((p,i)=>home?<ProjectCard key={p.id} project={p} saved={saved.includes(p.id)} onSave={save} priority={i<EAGER_CARDS}/>:view==='list'?<ProjectListRow key={p.id} project={p} saved={saved.includes(p.id)} onSave={save} priority={i<EAGER_CARDS}/>:<CollectionCard key={p.id} project={p} saved={saved.includes(p.id)} onSave={save} variant="tour" priority={i<EAGER_CARDS}/>)}</div></>:<div className="empty-state">{t(savedOnly?(savedProjects.length?'No saved projects match your filters.':'Your shortlist starts here. Tap the heart on a project to save it.') : projects.length?'No projects match your filters.':'Penang property listings will appear here as they become available. Please check back soon.')}</div>}{!home&&!error&&found.length>0&&<div className="catalogue-pagination catalogue-load-more"><p role="status" aria-live="polite">{locale==='en'?<>{start>0?`Showing ${start+1}–${end}`:`Showing ${end}`} of {found.length} {found.length===1?'project':'projects'}{!hasMore&&found.length>PROJECT_BATCH_SIZE?' · All projects shown':''}</>:t(start>0?'Showing {first}–{last} of {total} projects':'Showing {last} of {total} projects',{first:start+1,last:end,total:found.length})+(!hasMore&&found.length>PROJECT_BATCH_SIZE?' · '+t('All projects shown'):'')}</p>{hasMore&&<div ref={sentinel}><CatalogueBatchLink className="outline" page={batchPage(end)} onLoad={loadMore}>{t('Load more projects')+' '}<Icon name="chevronDown"/></CatalogueBatchLink></div>}</div>}{home?<Link className="outline all-project-link" href={localizedHref('/projects',locale)}>{t('View all Penang projects')+' '}<Icon name="arrowRight"/></Link>:null}</section></div>}
