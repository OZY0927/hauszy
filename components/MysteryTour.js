'use client';

import {useEffect,useRef,useState} from 'react';
import Icon from './Icon';
import {createSculpture} from '../lib/mystery-sculpture';
import s from './MysteryTour.module.css';

const PAGE_SIZE=5;
function LayoutLabel({name}){
 const parts=String(name).match(/^(.+?)\s+\((.+)\)$/);
 return parts?<span>{parts[1]} <small>{parts[2]}</small></span>:<span>{name}</span>;
}

const clamp=x=>Math.max(0,Math.min(x,1));
function ease(from,to,value){
 const t=clamp((value-from)/(to-from));
 return t*t*(3-2*t);
}

// Use the sculpture's scroll frame for the rest of the tour. Measure against
// the untransformed section so the reveals can reverse without feeding back.
function sectionMotion(page,scene){
 const sections=[...page.querySelectorAll(`.${s.facts},.${s.contact}`)].map(section=>({
  section,
  items:[...section.querySelectorAll(`.${s.copy},dl>div,.enquiry-card`)],
 }));
 function progress(el,key,value){
  const next=value.toFixed(3);
  if(el.style.getPropertyValue(key)!==next)el.style.setProperty(key,next);
 }
 return height=>{
  const positions=sections.map(({section,items})=>{
   const top=section.getBoundingClientRect().top;
   const entry=ease(1,.28,top/height);
   const reveals=items.map(item=>ease(.98,.71,(top+item.offsetTop)/height));
   return {section,items,entry,reveals};
  });
  progress(scene,'--cover',positions[0].entry);
  for(const {section,items,entry,reveals} of positions){
   progress(section,'--entry',entry);
   items.forEach((item,i)=>progress(item,'--arrival',reveals[i]));
  }
 };
}

export default function MysteryTour({hero,rows,labels,enquiry,children}){
 const journey=useRef(null),stage=useRef(null),canvas=useRef(null),overview=useRef(null),compare=useRef(null);
 const [ready,setReady]=useState(false);
 const [showingLayouts,setShowingLayouts]=useState(false);
 const [selected,setSelected]=useState(0);
 const [hover,setHover]=useState(null);
 const highlight=useRef(0),repaint=useRef(null);
 const count=rows.length,first=Math.floor(selected/PAGE_SIZE)*PAGE_SIZE;
 const columns=['size','bedrooms','bathrooms'].filter(key=>rows.some(row=>row[key]!=null));
 const current=rows[selected];
 const target=count&&!showingLayouts?'#units':'#details';

 useEffect(()=>{
  highlight.current=hover??selected;
  repaint.current?.();
 },[hover,selected]);

 useEffect(()=>{
  // The shared Motion observer must wait for the enquiry controls to hydrate.
  setReady(true);
  const root=journey.current,scene=stage.current;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const phone=matchMedia('(max-width:850px) and (orientation:portrait)');
  const model=createSculpture(canvas.current,hero.initial,count);
  const updateSections=sectionMotion(root.parentElement,scene);
  let frame=0,previous=-1;
  function draw(){
   frame=0;
   const height=scene.offsetHeight;
   if(!height||!root.isConnected)return;
   const distance=-root.getBoundingClientRect().top/height;
   if(!reduced.matches)updateSections(height);
   const p=!count?0:reduced.matches?Number(distance>.32):clamp(distance/1.24);
   const comparing=p>.79;
   setShowingLayouts(comparing);
   if(previous!==p){
    previous=p;
    const q=ease(.035,.96,p),come=ease(.68,.925,p),go=ease(.02,.335,p);
    const mobile=phone.matches;
    const x=mobile?50:72-46*q;
    const y=mobile?66-(height<625?41:40)*q:50;
    const scale=1+.115*Math.sin(Math.PI*p)-(mobile?(height<625 ? .32 : .21)*q:0);
    const art=canvas.current.parentElement;
    art.style.left=x+'%';
    art.style.top=y+'%';
    art.style.transform='translate(-50%,-50%) scale('+scale+')';
    scene.style.setProperty('--light',(-13*q)+'%');
    overview.current.style.setProperty('--departure',go);
    if(count){
     const table=compare.current;
     table.style.opacity=come;
     table.style.transform='translateY(calc(-50% + '+4*(1-come)+'svh))';
     table.style.setProperty('--progress',p);
     table.inert=!comparing;
    }
   }
   model?.draw(p,highlight.current);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  function resize(){previous=-1;schedule()}
  const observer=new ResizeObserver(resize);
  observer.observe(scene);
  observer.observe(root);
  observer.observe(root.parentElement);
  reduced.addEventListener('change',resize);
  phone.addEventListener('change',resize);
  window.addEventListener('scroll',schedule,{passive:true});
  repaint.current=schedule;
  draw();
  return ()=>{
   cancelAnimationFrame(frame);
   repaint.current=null;
   observer.disconnect();
   reduced.removeEventListener('change',resize);
   phone.removeEventListener('change',resize);
   window.removeEventListener('scroll',schedule);
   model?.dispose();
  };
 },[hero.initial,count]);

 function choose(index){
  setSelected(index);
  setHover(null);
 }
 return <main className={`project-story ${s.page}`} data-images-ready="true" data-motion-pending={ready?undefined:''} id="top">
  <div ref={journey} className={count?s.journey:s.still} id="overview">
   {count>0&&<div className={s.anchor} id="units"><span id="layouts"/></div>}
   <div ref={stage} className={s.stage}>
    <div className={s.stone} aria-hidden="true">
     <canvas ref={canvas} className={s.object} data-initial={hero.initial} data-layers={count} width="760" height="760">{hero.initial}</canvas>
    </div>
    <section ref={overview} className={s.overview}>
     {hero.location&&<p className={s.address}>{hero.location}</p>}
     <h1 id="project-story-title" className={hero.name.length>34?s.long:hero.name.length>20?s.medium:undefined}>{hero.name}</h1>
     {(hero.tenure||hero.type)&&<p className={s.kind}>{[hero.tenure,hero.type&&hero.tenure?hero.type.toLowerCase():hero.type].filter(Boolean).join(' ')}</p>}
     {hero.price&&<p className={s.price}>{hero.price}</p>}
    </section>
    {count>0&&<section ref={compare} className={s.compare} aria-label={labels.layouts}>
     <h2>{labels.heading}</h2>
     {labels.hint&&<p className={s.sub}>{labels.hint}</p>}
     <div style={{'--columns':['1.35fr',...columns.map(key=>key==='size'?'1.24fr':'.68fr')].join(' ')}}>
      <div className={s.legend}><span>{labels.layout}</span>{columns.map(key=><span key={key}>{labels[key]}</span>)}</div>
      {rows.slice(first,ready?first+PAGE_SIZE:count).map((row,i)=>{
       const index=first+i;
       return <button type="button" key={index} className={s.unit} aria-pressed={selected===index}
        style={{'--order':i}} onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(index)}} onPointerLeave={()=>setHover(null)}
        onFocus={()=>setHover(index)} onBlur={()=>setHover(null)} onClick={()=>choose(index)}>
        <LayoutLabel name={row.name}/>
        {columns.map(key=><span key={key}><span className={s.sr}>{labels[key]} </span>{row[key]??'—'}</span>)}
       </button>;
      })}
     </div>
     <div className={s.bar}>
      {count>PAGE_SIZE?<div className={s.pager}>
       <button type="button" disabled={!first} aria-label={labels.prev} onClick={()=>choose(first-PAGE_SIZE)}><Icon name="chevronLeft"/></button>
       <span aria-live="polite">{first+1}–{Math.min(first+PAGE_SIZE,count)} / {count}</span>
       <button type="button" disabled={first+PAGE_SIZE>=count} aria-label={labels.next} onClick={()=>choose(first+PAGE_SIZE)}><Icon name="chevronRight"/></button>
      </div>:<span>{current.price||hero.location}</span>}
      {count>PAGE_SIZE&&current.price&&<span>{current.price}</span>}
      {enquiry&&<a href={current.link||'#enquiry'} target={current.link?'_blank':undefined} rel="noopener noreferrer">{current.ask} <Icon name="arrowUpRight"/></a>}
     </div>
    </section>}
    <div className={s.bottom}>
     <a className={s.cue} href={target}><i><Icon name="arrowDown"/></i><span key={target}>{target==='#units'?labels.view:labels.more}</span></a>
     <div className={s.specs}>{hero.specs.map((fact,i)=><span key={i}>{fact}</span>)}</div>
    </div>
   </div>
  </div>
  {children}
 </main>;
}
