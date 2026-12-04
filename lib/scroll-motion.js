import {useEffect,useState} from 'react';

// Scroll-driven animation (pinned scenes, scrubbed transforms, reveal-on-scroll, scroll-linked speed) is switched off
// for anyone who asks for reduced motion, and at phone and small-tablet widths, where the page simply scrolls.
// 850px is where the project page's GSAP scenes already stopped. CSS uses the same width: see project-listing.css and
// project-entry.css. The home page's pinned scroll scenes (PenangHome, home-redesign.css) are deliberately left out and
// still play on phones; they stop only for reduced motion.
export const STILL_SCROLL='(prefers-reduced-motion: reduce), (max-width: 850px)';
export const MOVING_SCROLL='(prefers-reduced-motion: no-preference) and (min-width: 851px)';
export const stillScroll=()=>matchMedia(STILL_SCROLL).matches;

// For components that decide while rendering. False on the server and first render, like framer's useReducedMotion.
export function useStillScroll(){
 const [still,setStill]=useState(false);
 useEffect(()=>{
  const media=matchMedia(STILL_SCROLL),update=()=>setStill(media.matches);
  update();media.addEventListener('change',update);
  return()=>media.removeEventListener('change',update);
 },[]);
 return still;
}
