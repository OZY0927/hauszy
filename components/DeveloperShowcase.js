'use client';
import {useLayoutEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {MOVING_SCROLL} from '../lib/scroll-motion';
import DeveloperAwardsTV from './DeveloperAwardsTV';

// The developer section's one scroll moment (desktop, motion allowed): the section pins to the screen and opens close up
// on the TV, its screen filling the view with the award. Scrolling pulls the camera back and round until the whole set
// stands on its slab in the left half; the heading, then the developer's name (word by word), the rule, introduction and
// figures arrive in the right half as it settles. Then the page scrolls on. On phones and for reduced motion there is no
// pin: the set simply stands settled beside (or above) the details. `heading` and `copy` are the server-rendered parts.
export default function DeveloperShowcase({awards,label,heading,copy}){
 const root=useRef(null),motion=useRef({scrolled:false,progress:1}),[scrolled,setScrolled]=useState(false);
 useLayoutEffect(()=>{
  const el=root.current;if(!el)return;
  gsap.registerPlugin(ScrollTrigger);
  const media=gsap.matchMedia();
  media.add(MOVING_SCROLL,()=>{
   Object.assign(motion.current,{scrolled:true,progress:0});setScrolled(true);
   const q=s=>el.querySelectorAll(s);
   const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:el,start:'top top',end:'+=130%',pin:true,scrub:.7,anticipatePin:1}});
   tl.to(motion.current,{progress:1,duration:1},0)
    .fromTo(q('.developer-heading'),{opacity:0,y:24},{opacity:1,y:0,duration:.25},.5)
    .fromTo(q('.developer-logo'),{opacity:0,scale:.7},{opacity:1,scale:1,duration:.2,ease:'back.out(1.6)'},.58)
    .fromTo(q('.developer-name-word>span'),{yPercent:115},{yPercent:0,duration:.25,stagger:.05,ease:'power3.out'},.62)
    .fromTo(q('.developer-profile-text'),{'--rule':0},{'--rule':1,duration:.2},.74)
    .fromTo(q('.developer-profile-text>p,.developer-stats>div,.developer-page-links'),{opacity:0,y:20},{opacity:1,y:0,duration:.2,stagger:.04},.78)
    .to({},{duration:.15});
   // The pinned scene is a full screen tall (so the close-up fills it), but once settled the set ends about a fifth of
   // the way up from its bottom edge. The projects below are pulled up into that empty strip (never above the bottom
   // of the details column) through --scene-slack, which the CSS subtracts from their top margin.
   const article=el.closest('.developer-profile');
   const measure=()=>{
    const box=el.getBoundingClientRect(),copy=el.querySelector('.developer-profile-copy')?.getBoundingClientRect();
    const free=Math.min(box.height*.2,copy?box.bottom-copy.bottom:box.height*.2),slack=Math.max(0,Math.round(free-40))+'px';
    if(article&&article.style.getPropertyValue('--scene-slack')!==slack){article.style.setProperty('--scene-slack',slack);ScrollTrigger.refresh()}
   };
   const sized=new ResizeObserver(()=>requestAnimationFrame(measure));sized.observe(el);
   return()=>{sized.disconnect();article?.style.removeProperty('--scene-slack');Object.assign(motion.current,{scrolled:false,progress:1});setScrolled(false)};
  });
  return()=>media.revert();
 },[]);
 return <div ref={root} className={'developer-scene'+(scrolled?' is-scrolled':'')}>
  {heading}
  <div className="developer-profile-awards">
   <DeveloperAwardsTV awards={awards} label={label} motion={motion}/>
  </div>
  {copy}
 </div>;
}
