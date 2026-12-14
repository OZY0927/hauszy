'use client';
import {useEffect,useRef,useState} from 'react';
import Icon from './Icon';
import useProjectScrollEffects from './useProjectScrollEffects';
import {useLocale} from '../lib/use-locale';
import {prepareProjectImages} from '../lib/project-image-preload';
import {stillScroll} from '../lib/scroll-motion';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

// Resolves once an <img> already in the page has loaded or failed (12s at most).
function onScreenPhoto(image){
 if(!image||image.complete)return Promise.resolve();
 return new Promise(resolve=>{const timer=setTimeout(resolve,12000),done=()=>{clearTimeout(timer);resolve()};image.addEventListener('load',done,{once:true});image.addEventListener('error',done,{once:true})});
}
// Hold imperative reveal mutations until React has hydrated the project content.
export function ProjectStory({children,previewImages=[]}){
 const [ready,setReady]=useState(false);
 const story=useRef(null);
 useEffect(()=>{
  let cancelled=false;
  // Lazy loading cannot predict images entering through transformed/pinned scenes. Phones and reduced motion have no
  // such scenes (stillScroll), so there images stay lazy and only the photo already on screen is awaited: fetching
  // every photo (or a second, larger copy of the first) would compete with it.
  const still=stillScroll();
  if(!still)story.current.querySelectorAll('img').forEach(image=>{if(!image.closest('dialog,#keep-exploring'))image.loading='eager'});
  (still?onScreenPhoto(story.current.querySelector('img')):prepareProjectImages(previewImages)).then(()=>{if(!cancelled&&story.current)story.current.dataset.imagesReady='true'});
  return()=>{cancelled=true};
 },[previewImages]);
 useEffect(()=>setReady(true),[]);
 useProjectScrollEffects(story,ready);
 return <main ref={story} className="project-story" data-motion-pending={ready?undefined:''}>{children}</main>;
}

export default function ProjectSectionNav({sections,enquiry}){
 const {t}=useLocale();
 const [active,setActive]=useState(sections[0]?.[0]||''),[visible,setVisible]=useState(false);
 const links=useRef(null);
 const navigation=useRef(null);
 const arrival=useRef(null);
 useEffect(()=>()=>arrival.current?.cancel(),[]);
 function jump(event,id){
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const target=document.getElementById(id);if(!target)return;
  event.preventDefault();arrival.current?.cancel();
  setActive(id);
  history.pushState(history.state,'','#'+id);
  // Jump over the intervening pinned scenes, then slide only the destination in.
  const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||80;
  window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-margin),behavior:'instant'});
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.update();
  for(const trigger of ScrollTrigger.getAll()){
   // getTween() gives 0 (not null) when a trigger has no smoothing tween, so check it before use.
   const tween=trigger.getTween();if(tween)tween.progress(1);
   if(!trigger.vars.scrub&&trigger.trigger&&target.contains(trigger.trigger)&&trigger.isActive)trigger.animation?.progress(1);
  }
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)arrival.current=target.animate([{opacity:.65,translate:'0 20px'},{opacity:1,translate:'0 0'}],{duration:360,easing:'cubic-bezier(.22,1,.36,1)'});
 }
 useEffect(()=>{
  let frame=0;
  const update=()=>{frame=0;const shell=document.querySelector('.project-story');if(!shell)return;pick();const rect=shell.getBoundingClientRect(),hero=shell.querySelector('.project-hero-scroll');setVisible((hero?hero.getBoundingClientRect().bottom<innerHeight*.6:window.scrollY>120)&&rect.bottom>140);navigation.current?.style.setProperty('--project-progress',Math.max(0,Math.min(1,-rect.top/Math.max(1,shell.offsetHeight-innerHeight))).toFixed(4))};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  // The current section is the last one whose top has passed 35% of the screen. (An IntersectionObserver only reports
  // sections whose visibility changed, so the highlight ran one section behind.)
  const ids=[...sections.map(([id])=>id),...(enquiry?['enquiry']:[])];
  const pick=()=>{const line=innerHeight*.35;let current=ids[0];for(const id of ids){const target=document.getElementById(id);if(target&&target.getBoundingClientRect().top<=line)current=id}if(current)setActive(current)};
  update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[sections,enquiry]);
 useEffect(()=>{
  const scroller=links.current,item=scroller?.querySelector('[aria-current="location"]');
  if(!scroller||!item)return;
  if(item.offsetLeft<scroller.scrollLeft||item.offsetLeft+item.offsetWidth>scroller.scrollLeft+scroller.clientWidth)scroller.scrollTo({left:item.offsetLeft-scroller.clientWidth/2+item.offsetWidth/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 },[active]);
 if(!sections.length&&!enquiry)return null;
 return <nav ref={navigation} className={'project-section-nav'+(visible?' is-visible':'')} aria-label={t('Project sections')} inert={!visible}>
  <div className="project-section-links" ref={links}>{sections.map(([id,label])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined} onClick={event=>jump(event,id)}>{label}</a>)}</div>
  {enquiry&&<a className="project-section-enquire" href="#enquiry" aria-current={active==='enquiry'?'location':undefined} onClick={event=>jump(event,'enquiry')}>{t('Enquire')+' '}<Icon name="arrowUpRight"/></a>}
 </nav>;
}
