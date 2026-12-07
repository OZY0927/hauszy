'use client';
import {useEffect,useRef,useState} from 'react';
import CollectionCard from './CollectionCard';
import Icon from './Icon';
import {useLocale} from '../lib/use-locale';

// A developer's other projects as a sideways row of cards (scroll, swipe or the arrow buttons), in the developer section.
export default function DeveloperProjectRail({projects,title}){
 const {t}=useLocale(),rail=useRef(null),[edges,setEdges]=useState({start:true,end:true});
 useEffect(()=>{
  const el=rail.current;if(!el)return;
  const update=()=>setEdges({start:el.scrollLeft<=4,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-4});
  update();el.addEventListener('scroll',update,{passive:true});const observer=new ResizeObserver(update);observer.observe(el);
  return()=>{el.removeEventListener('scroll',update);observer.disconnect()};
 },[]);
 const move=direction=>{const el=rail.current;el?.scrollBy({left:direction*el.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 return <div className="developer-projects">
  <div className="developer-projects-head">
   <h3>{title}<span className="developer-awards-count">{projects.length}</span></h3>
   {!(edges.start&&edges.end)&&<div className="developer-projects-arrows">
    <button type="button" aria-label={t('Previous projects')} disabled={edges.start} onClick={()=>move(-1)}><Icon name="arrowLeft"/></button>
    <button type="button" aria-label={t('Next projects')} disabled={edges.end} onClick={()=>move(1)}><Icon name="arrowRight"/></button>
   </div>}
  </div>
  <ul ref={rail} className="developer-projects-rail" aria-label={title}>{projects.map(project=><li key={project.id}><CollectionCard project={project}/></li>)}</ul>
 </div>;
}
