'use client';
import {useEffect,useState} from 'react';
import BrandLoader from './BrandLoader';

// The Hauszy logo on a visitor's first arrival (from a search engine, a link or a typed address). It stays for at
// least a moment and until the page's own loading screens are gone, so a first visit only ever shows the logo;
// moving between pages inside the site shows the 3D landmark loaders instead (PageLoading, ProjectLoading).
const MINIMUM=1300,GIVE_UP=12000;
const loading=()=>!!document.querySelector('[data-project-navigation-loading],[data-project-route-fallback]');
export default function SiteIntro(){
 const [state,setState]=useState('shown');
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setState('gone');return}
  const started=performance.now();let wait,giveUp,gone;
  const observer=new MutationObserver(()=>check());
  const leave=()=>{observer.disconnect();clearTimeout(wait);clearTimeout(giveUp);setState('leaving');gone=setTimeout(()=>setState('gone'),300)};
  const check=()=>{
   clearTimeout(wait);
   if(loading())return;
   wait=setTimeout(()=>{if(!loading())leave()},Math.max(0,MINIMUM-(performance.now()-started)));
  };
  observer.observe(document.body,{childList:true,subtree:true});
  giveUp=setTimeout(leave,GIVE_UP);
  check();
  return()=>{observer.disconnect();clearTimeout(wait);clearTimeout(giveUp);clearTimeout(gone)};
 },[]);
 return state==='gone'?null:<BrandLoader intro leaving={state==='leaving'}/>;
}
