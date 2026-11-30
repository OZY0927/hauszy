'use client';
import {useEffect,useRef,useState} from 'react';
import Icon from './Icon';
import PreviewImage from './PreviewImage';
import {IMAGE_UNAVAILABLE} from '../lib/project';
import {useLocale} from '../lib/use-locale';

// Zoom limits for the floor plan: 1 = whole plan fits the viewport.
const MIN_ZOOM=1,MAX_ZOOM=4,TAP_ZOOM=2.5,START={s:1,x:0,y:0};
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

// plans: one or more floor plan images for a layout; extra plans show as thumbnails and are paged inside the viewer.
export default function FloorPlanViewer({plans=[],name}){
  const {locale,t}=useLocale();
  const dialog=useRef(null),viewport=useRef(null);
  const [open,setOpen]=useState(false),[failed,setFailed]=useState(false),[view,setViewState]=useState(START),[dragging,setDragging]=useState(false),[index,setIndex]=useState(0);
  const count=plans.length,src=plans[index]||plans[0],label=i=>count>1?t('Floor plan {index} of {count} for {name}',{index:i+1,count,name}):t('Floor plan for {name}',{name});
  // English lowercases the label inside a sentence ("Open floor plan for …"); other languages keep it as is.
  const lower=text=>locale==='en'?text.toLowerCase():text;
  const current=useRef(START),pointers=useRef(new Map()),gesture=useRef(null),lastTap=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=previous};
  },[open]);
  // Keeps the plan covering the viewport: no panning past its edges, zoom within MIN_ZOOM–MAX_ZOOM.
  function setView(next){const box=viewport.current?.getBoundingClientRect();if(!box)return;const s=clamp(next.s,MIN_ZOOM,MAX_ZOOM),v={s,x:clamp(next.x,box.width*(1-s),0),y:clamp(next.y,box.height*(1-s),0)};current.current=v;setViewState(v)}
  // Zooms to scale s while keeping the plan point under (px,py) in place.
  function zoomAt(s,px,py,from=current.current){const k=clamp(s,MIN_ZOOM,MAX_ZOOM)/from.s;setView({s:from.s*k,x:px-(px-from.x)*k,y:py-(py-from.y)*k})}
  const local=e=>{const box=viewport.current.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top}};
  useEffect(()=>{
    const el=viewport.current;if(!open||!el)return;
    const wheel=e=>{e.preventDefault();const p=local(e);zoomAt(current.current.s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),p.x,p.y)};
    el.addEventListener('wheel',wheel,{passive:false});
    return ()=>el.removeEventListener('wheel',wheel);
  },[open]);
  function startGesture(){
    const list=[...pointers.current.values()];
    if(list.length>=2){const [a,b]=list;gesture.current={type:'pinch',from:current.current,dist:Math.hypot(a.x-b.x,a.y-b.y)||1,mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}}
    else if(list.length===1)gesture.current={type:'pan',from:current.current,start:list[0],moved:false};
    else gesture.current=null;
  }
  function down(e){if(e.button>0)return;viewport.current.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,local(e));startGesture();setDragging(true)}
  function move(e){
    if(!pointers.current.has(e.pointerId))return;
    pointers.current.set(e.pointerId,local(e));const g=gesture.current,list=[...pointers.current.values()];if(!g)return;
    if(g.type==='pinch'&&list.length>=2){const [a,b]=list,mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},s=clamp(g.from.s*Math.hypot(a.x-b.x,a.y-b.y)/g.dist,MIN_ZOOM,MAX_ZOOM),k=s/g.from.s;setView({s,x:mid.x-(g.mid.x-g.from.x)*k,y:mid.y-(g.mid.y-g.from.y)*k})}
    else if(g.type==='pan'){const p=list[0],dx=p.x-g.start.x,dy=p.y-g.start.y;if(Math.hypot(dx,dy)>6)g.moved=true;setView({s:g.from.s,x:g.from.x+dx,y:g.from.y+dy})}
  }
  function up(e){
    if(!pointers.current.has(e.pointerId))return;
    const p=pointers.current.get(e.pointerId),g=gesture.current;pointers.current.delete(e.pointerId);
    // Double tap or double click: zoom in on that spot, or back out when already zoomed.
    if(e.type==='pointerup'&&g?.type==='pan'&&!g.moved&&!pointers.current.size){const t=lastTap.current,now=e.timeStamp;if(t&&now-t.time<320&&Math.hypot(p.x-t.x,p.y-t.y)<30){lastTap.current=null;if(current.current.s>MIN_ZOOM)setView(START);else zoomAt(TAP_ZOOM,p.x,p.y)}else lastTap.current={...p,time:now}}
    startGesture();if(!pointers.current.size)setDragging(false);
  }
  function keys(e){
    const box=viewport.current.getBoundingClientRect(),cx=box.width/2,cy=box.height/2,{s,x,y}=current.current,step=60;
    const action={'+':()=>zoomAt(s*1.25,cx,cy),'=':()=>zoomAt(s*1.25,cx,cy),'-':()=>zoomAt(s/1.25,cx,cy),'0':()=>setView(START),ArrowLeft:()=>setView({s,x:x+step,y}),ArrowRight:()=>setView({s,x:x-step,y}),ArrowUp:()=>setView({s,x,y:y+step}),ArrowDown:()=>setView({s,x,y:y-step})}[e.key];
    if(action){e.preventDefault();action()}
  }
  // Opens (or pages to) plan i with the zoom reset.
  function goTo(i){current.current=START;setViewState(START);setFailed(false);setIndex((i+count)%count)}
  function show(i=0){goTo(i);dialog.current.showModal();setOpen(true)}
  function close(){dialog.current.close()}
  return <>
    <div className="floorplan-placeholder"><button type="button" className="floorplan-open" onClick={()=>show(0)} aria-label={t('Open {plan}',{plan:lower(label(0))})}><PreviewImage className="sample-floorplan" src={plans[0]} alt={label(0)} loading="lazy" fallback={IMAGE_UNAVAILABLE}/><small><Icon name="maximize"/> {count>1?t('Open floor plans ({count})',{count}):t('Open floor plan')}</small></button>{count>1&&<div className="floorplan-thumbs">{plans.map((plan,i)=><button type="button" key={i+plan} onClick={()=>show(i)} aria-label={t('Open {plan}',{plan:lower(label(i))})}><PreviewImage src={plan} alt="" loading="lazy" draggable={false} fallback={IMAGE_UNAVAILABLE}/></button>)}</div>}</div>
    <dialog ref={dialog} className="floorplan-dialog project-dialog" aria-label={count>1?t('{name} · Floor plan {index} of {count}',{name,index:index+1,count}):t('{name} · Floor plan',{name})} onClose={()=>{setOpen(false);pointers.current.clear();setDragging(false)}} onClick={event=>{if(event.target===dialog.current)close()}}>
      <div className="floorplan-dialog-heading"><div className="floorplan-dialog-actions">{count>1&&<><button type="button" onClick={()=>goTo(index-1)} aria-label={t('Previous floor plan')}><Icon name="chevronLeft"/></button><button type="button" onClick={()=>goTo(index+1)} aria-label={t('Next floor plan')}><Icon name="chevronRight"/></button></>}<button type="button" className="project-dialog-close" onClick={close} aria-label={t('Close floor plan')} autoFocus><Icon name="x"/></button></div></div>
      <div className={`floorplan-viewport${view.s>MIN_ZOOM?' is-zoomed':''}${dragging?' is-dragging':''}`} ref={viewport} tabIndex={0} role="region" aria-label={t('Zoomable floor plan. Use plus and minus to zoom, arrow keys to move, 0 to reset.')} onKeyDown={keys} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {open&&(failed?<div className="floorplan-canvas"><img src={IMAGE_UNAVAILABLE} alt={t('Image unavailable for {plan}',{plan:lower(label(index))})} draggable={false}/></div>:<div className="floorplan-canvas" style={{transform:`translate(${view.x}px,${view.y}px) scale(${view.s})`}}><img key={index} src={src} alt={label(index)} onError={()=>setFailed(true)} draggable={false}/></div>)}
      </div>
    </dialog>
  </>;
}
