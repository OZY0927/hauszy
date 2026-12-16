'use client';
import {stillScroll} from '../lib/scroll-motion';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
// Fades sections and cards in as they scroll into view. Page headings animate in CSS on load instead (see globals.css),
// so nothing already on screen flickers, including content discovered after hydration.
// Content stays visible without JS or with reduced motion.
const TARGETS='.search-wrap,.section-heading,.listing-toolbar,.cards>.card,.property-gallery,.property-content>section,.amenity-grid>div,.unit-preview,.nearby-category,.enquiry-card,.about>div,.agent-card,.success-gallery>figure,.lc-panel,.lc-hero,.footer-main>*,[data-reveal]';
export default function Motion(){const path=usePathname();useEffect(()=>{
  if(!('IntersectionObserver' in window)||stillScroll())return;
  document.documentElement.classList.add('motion-ready');
  const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const el=e.target;io.unobserve(el);el.classList.add('in-view');setTimeout(()=>{el.classList.remove('reveal','in-view');el.style.removeProperty('--reveal-delay')},900+(parseInt(el.style.getPropertyValue('--reveal-delay'))||0))}},{rootMargin:'0px 0px -6% 0px',threshold:.06});
  const revealed=new WeakSet();
  let frame=0;const scan=()=>{frame=0;for(const el of document.querySelectorAll(TARGETS)){if(revealed.has(el)||el.closest('[data-motion-pending],.project-story'))continue;revealed.add(el);if(el.getBoundingClientRect().top<innerHeight)continue;const peers=[...el.parentElement.children].filter(s=>s.matches(TARGETS));el.style.setProperty('--reveal-delay',Math.min(peers.indexOf(el),5)*80+'ms');el.classList.add('reveal');io.observe(el)}};
  scan();const mo=new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(scan)});mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-motion-pending']});
  return()=>{io.disconnect();mo.disconnect();cancelAnimationFrame(frame);for(const el of document.querySelectorAll('.reveal:not(.in-view)'))el.classList.remove('reveal')}},[path]);
 // Pages fade in on in-app navigation but not on first load (see globals.css). When the visitor first leaves the page
 // (a link click or back/forward), mark the first page's <main> so switching the rule on doesn't replay it; every page
 // reached afterwards mounts a new, unmarked <main>. Marking on load instead would touch a streamed page's <main>
 // before React hydrates it, which React reports as a hydration mismatch.
 useEffect(()=>{
  const leave=event=>{
   if(event.type==='click'&&!event.target.closest?.('a[href]'))return;
   removeEventListener('click',leave,true);removeEventListener('popstate',leave,true);
   document.querySelector('main')?.setAttribute('data-first-page','');document.documentElement.classList.add('page-navigated');
  };
  addEventListener('click',leave,true);addEventListener('popstate',leave,true);
  return()=>{removeEventListener('click',leave,true);removeEventListener('popstate',leave,true)};
 },[]);
 // Endless decorative CSS loops (button shines, pulses, floating icons) keep the browser animating, and often
 // repainting, even while scrolled far out of view. Mark their elements data-offscreen while out of view so globals.css
 // pauses them; an attribute rather than Animation.pause() leaves each component's own play-state rules in charge.
 useEffect(()=>{
  if(!('IntersectionObserver' in window)||!document.getAnimations)return;
  const watched=new WeakSet();
  const io=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(target.closest('[data-motion-pending]')){
     io.unobserve(target);
     watched.delete(target);
     continue;
    }
    target.toggleAttribute('data-offscreen',!isIntersecting);
   }
  },{rootMargin:'200px 0px'});
  let timer=0;
  // A streamed page can still be hydrating after the root layout's effects have run, and an attribute added to its
  // server HTML first is reported as a hydration mismatch. React tags each element it has hydrated with a
  // __reactFiber$ key, so elements without one are left for a later scan. Elements React never renders (map markers drawn by
  // Leaflet, …) never get one, so the wait ends after 10 seconds.
  const since=performance.now(),hydrated=el=>performance.now()-since>10000||Object.keys(el).some(k=>k.startsWith('__reactFiber$'));
  const scan=()=>{timer=0;let waiting=false;for(const animation of document.getAnimations()){
   const target=animation.effect?.target;
   if(!target||watched.has(target)||target.closest('[data-motion-pending]')||typeof CSSAnimation==='undefined'||!(animation instanceof CSSAnimation))continue;
   if(animation.effect.getTiming().iterations!==Infinity)continue;
   if(!hydrated(target)){waiting=true;continue}
   watched.add(target);io.observe(target);
  }if(waiting&&!timer)timer=setTimeout(scan,500)};
  // New loops start as components mount or toggle classes; rescan shortly after DOM changes settle.
  const mo=new MutationObserver(()=>{if(!timer)timer=setTimeout(scan,400)});
  scan();mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-motion-pending']});
  return()=>{clearTimeout(timer);mo.disconnect();io.disconnect();for(const el of document.querySelectorAll('[data-offscreen]'))el.removeAttribute('data-offscreen')};
 },[path]);
 return null}
