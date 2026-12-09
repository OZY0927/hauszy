'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {stillScroll} from '../lib/scroll-motion';

// Motion for the developer pages (components/pages/DevelopersPage.js and DeveloperPage.js), in the spirit of
// editorial studio sites:
//  [data-scramble]   the oversized title resolves from scrambled glyphs, left to right, on load.
//  [data-count]      headline figures count up from zero the first time they come into view.
//  [data-dv-reveal]  rows rise and fade in as they scroll into view.
//  [data-lit]        the introduction lights up word by word as it scrolls through the screen.
//  [data-preview]    on a pointer device, the directory shows the developer's logo in the middle of the hovered row.
// Everything is already in its final state without JS. Reduced motion and narrow screens (stillScroll) skip the
// scroll-driven parts; the title and counters then simply show their final text.
const GLYPHS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/&*+';

function scramble(el){
 const final=el.textContent,chars=[...final],start=performance.now(),duration=Math.min(1400,500+chars.length*45);
 el.setAttribute('aria-label',final);
 let frame=0;
 const tick=now=>{
  const progress=Math.min(1,(now-start)/duration),settled=Math.floor(progress*chars.length*1.15);
  el.textContent=chars.map((c,i)=>i<settled||!/[A-Za-z0-9]/.test(c)?c:GLYPHS[(Math.random()*GLYPHS.length)|0]).join('');
  if(progress<1)frame=requestAnimationFrame(tick);else{el.textContent=final;el.classList.add('is-settled')}
 };
 frame=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(frame);el.textContent=final;el.classList.add('is-settled')};
}

function countUp(el){
 const target=Number(el.dataset.count);if(!Number.isFinite(target)||target<=0)return()=>{};
 const width=el.textContent.length,start=performance.now(),duration=1100;let frame=0;
 const tick=now=>{const p=Math.min(1,(now-start)/duration),eased=1-Math.pow(1-p,3);el.textContent=String(Math.round(target*eased)).padStart(width,'0');if(p<1)frame=requestAnimationFrame(tick)};
 frame=requestAnimationFrame(tick);
 return()=>{cancelAnimationFrame(frame);el.textContent=String(target)};
}

export default function DeveloperMotion(){
 const path=usePathname();
 useEffect(()=>{
  const root=document.querySelector('.dv-shell');if(!root)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,still=stillScroll(),cleanups=[];
  root.classList.add('dv-motion');
  if(!reduced)for(const el of root.querySelectorAll('[data-scramble]'))cleanups.push(scramble(el));
  else for(const el of root.querySelectorAll('[data-scramble]'))el.classList.add('is-settled');

  // Counters and reveals start when they come into view.
  if('IntersectionObserver' in window&&!reduced){
   for(const el of root.querySelectorAll('[data-count]'))el.textContent='0'.padStart(el.textContent.length,'0');
   const io=new IntersectionObserver(entries=>{for(const {target,isIntersecting} of entries){if(!isIntersecting)continue;io.unobserve(target);if(target.hasAttribute('data-count'))cleanups.push(countUp(target));else target.classList.add('is-in')}},{rootMargin:'0px 0px -8% 0px',threshold:.1});
   for(const el of root.querySelectorAll('[data-count]'))io.observe(el);
   if(!still)root.querySelectorAll('[data-dv-reveal]').forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight)return;el.style.setProperty('--dv-delay',Math.min(i%6,5)*70+'ms');el.classList.add('dv-pending');io.observe(el)});
   cleanups.push(()=>io.disconnect());
  }

  // Word-by-word light-up of the introduction, driven by where the paragraph sits on screen.
  const lit=root.querySelector('[data-lit]');
  if(lit&&!still){
   const words=[...lit.querySelectorAll('.dv-lit')];let frame=0;
   lit.classList.add('is-lighting');
   const update=()=>{frame=0;const r=lit.getBoundingClientRect(),h=innerHeight,progress=Math.max(0,Math.min(1,(h*.85-r.top)/(r.height+h*.35)));const on=Math.round(progress*words.length);words.forEach((w,i)=>w.classList.toggle('is-on',i<on))};
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
   update();addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
   cleanups.push(()=>{cancelAnimationFrame(frame);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);lit.classList.remove('is-lighting')});
  }

  // Logo preview over the directory rows (fine pointers only): centred across the page and on the hovered row, gliding
  // from row to row as the pointer moves down the list, and following the row if the page scrolls.
  const preview=root.querySelector('.dv-cursor-preview'),img=preview?.querySelector('img');
  if(preview&&!still&&matchMedia('(hover: hover) and (pointer: fine)').matches){
   let x=0,y=0,cx=0,cy=0,frame=0,active=null;
   const aim=()=>{if(!active)return;const box=active.getBoundingClientRect();x=innerWidth/2;y=box.top+box.height/2};
   const loop=()=>{aim();cx+=(x-cx)*.18;cy+=(y-cy)*.18;preview.style.transform=`translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;frame=active&&Math.abs(x-cx)+Math.abs(y-cy)>.4?requestAnimationFrame(loop):0};
   const run=()=>{if(!frame)frame=requestAnimationFrame(loop)};
   const over=e=>{const link=e.target.closest?.('[data-preview]');if(link===active)return;active=link;if(link){if(img.getAttribute('src')!==link.dataset.preview)img.src=link.dataset.preview;if(!preview.classList.contains('is-on')){aim();cx=x;cy=y}preview.classList.add('is-on');run()}else preview.classList.remove('is-on')};
   const leave=()=>{active=null;preview.classList.remove('is-on')};
   root.addEventListener('pointerover',over);root.addEventListener('pointerleave',leave);addEventListener('scroll',run,{passive:true});
   cleanups.push(()=>{cancelAnimationFrame(frame);root.removeEventListener('pointerover',over);root.removeEventListener('pointerleave',leave);removeEventListener('scroll',run)});
  }
  return()=>{for(const fn of cleanups)fn();root.classList.remove('dv-motion')};
 },[path]);
 return null;
}
