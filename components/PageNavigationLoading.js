'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import PageLoading from './PageLoading';
import {pageChange,projectPagePath} from '../lib/navigation-intent';

// Site links use prefetch={false}, so a click waited for the server with nothing on screen. For every internal link:
// - the page starts loading as soon as the pointer rests on the link, a finger touches it or it gets keyboard focus
//   (router.prefetch fetches up to the page's loading.js, or all of a static page; it does nothing in development);
// - after a click, the 3D landmark loader covers the screen if the new page has not appeared within a moment.
//   When the page's own loading screen (the same loader) takes over, this one simply goes; when the page itself is
//   there, it opens out from the centre.
// Project pages are left to ProjectNavigationLoading, which has its own overlay.
const SHOW_AFTER=120,REVEAL=450,GIVE_UP=15000;
export default function PageNavigationLoading(){
 const pathname=usePathname(),router=useRouter();
 const [state,setState]=useState('idle');
 const timers=useRef({}),pending=useRef(null),shown=useRef('idle');
 const clear=()=>{for(const id of Object.values(timers.current))clearTimeout(id);timers.current={}};
 useEffect(()=>{
  const warmed=new Set();
  const target=event=>{
   const link=event.target.closest?.('a[href]');
   // Catalogue batch links load more cards in place; the listing handles them without navigating.
   if(!link||link.hasAttribute('download')||link.hasAttribute('data-catalogue-batch-link')||(link.target&&link.target!=='_self'))return null;
   return pageChange(link.href,location.href);
  };
  const warm=event=>{
   const to=target(event);
   if(!to||warmed.has(to.href))return;
   warmed.add(to.href);
   try{router.prefetch(to.href)}catch{}
  };
  const click=event=>{
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const to=target(event);
   if(!to||projectPagePath(to.path))return;
   clear();pending.current=to.path;
   timers.current.show=setTimeout(()=>{if(pending.current)setState('loading')},SHOW_AFTER);
   // Never cover a navigation that stalled or failed for good.
   timers.current.giveUp=setTimeout(()=>{pending.current=null;setState('idle')},GIVE_UP);
  };
  document.addEventListener('pointerover',warm,{passive:true});
  document.addEventListener('touchstart',warm,{passive:true});
  document.addEventListener('focusin',warm);
  // Capture phase: Next's Link handles (and prevents) the click while it bubbles.
  document.addEventListener('click',click,true);
  return()=>{
   clear();
   document.removeEventListener('pointerover',warm);
   document.removeEventListener('touchstart',warm);
   document.removeEventListener('focusin',warm);
   document.removeEventListener('click',click,true);
  };
 },[router]);
 useEffect(()=>{
  if(!pending.current)return;
  pending.current=null;clear();
  // Not shown yet, or the page's loading screen is up (hidden behind this overlay): go without a flash.
  if(shown.current!=='loading'||document.querySelector('[data-project-route-fallback]')){setState('idle');return}
  setState('revealing');
  timers.current.hide=setTimeout(()=>setState('idle'),REVEAL);
 },[pathname]);
 shown.current=state;
 return state==='idle'?null:<PageLoading navigation revealing={state==='revealing'}/>;
}
