'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {pageChange,projectPagePath} from '../lib/navigation-intent';

// Site links use prefetch={false}, so a click waits for the server with nothing on screen. This does two things for
// every internal link:
// - starts loading the page as soon as the pointer rests on the link, a finger touches it or it gets keyboard focus
//   (router.prefetch fetches up to the page's loading.js, or all of a static page; it does nothing in development);
// - after a click, shows a thin bar at the top if the new page has not appeared within a moment.
// Project pages are left to ProjectNavigationLoading, which covers them with its own overlay.
const SHOW_AFTER=120,GIVE_UP=15000;
export default function NavigationProgress(){
 const pathname=usePathname(),router=useRouter();
 const [state,setState]=useState('idle');
 const timers=useRef({}),pending=useRef(null);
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
   // Never leave the bar up over a navigation that stalled or failed.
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
  // The new page (or its loading screen) is showing: run the bar to the end and fade it out.
  if(!pending.current)return;
  pending.current=null;clear();
  setState(current=>current==='loading'?'done':'idle');
  timers.current.hide=setTimeout(()=>setState('idle'),500);
 },[pathname]);
 return <div className="hz-nav-progress" data-state={state} aria-hidden="true"/>;
}
