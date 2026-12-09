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
//  [data-preview]    on a pointer device, the directory shows the hovered developer's logo fixed in the middle of the screen.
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

  // Logo preview over the directory rows (fine pointers only): fixed in the middle of the screen. The first hover opens it
  // with an upward wipe; moving to another developer wipes the new logo in from below as the old one wipes out above, on two
  // stacked layers. Scrolling under a still pointer changes the preview to whichever row is now beneath it.
  const preview=root.querySelector('.dv-cursor-preview'),layers=preview?[...preview.querySelectorAll('img')]:[];
  if(preview&&layers.length===2&&!still&&matchMedia('(hover: hover) and (pointer: fine)').matches){
   let active=null,front=0,shown='',token=0,px=-1,py=-1;
   // The -80px insets leave room for the logo's drop shadow, which clip-path would otherwise cut off.
   const SHOW='inset(-80px)',BELOW='inset(calc(100% + 80px) -80px -80px)',ABOVE='inset(-80px -80px calc(100% + 80px))';
   const timing={duration:750,easing:'cubic-bezier(.19,1,.22,1)',fill:'forwards'};
   const settle=(el,on)=>{for(const a of el.getAnimations())a.cancel();el.style.opacity=on?'1':'0'};
   // A logo with a see-through background sits on a coloured card (data-plate) so it doesn't float over the list: sand for
   // dark or colourful logos, brand red for light ones. Read from a small copy loaded with CORS (the shown image is not, so
   // it loads either way); if the pixels can't be read, the logo simply shows without a card.
   const plates=new Map();
   const plateFor=src=>{
    if(!plates.has(src))plates.set(src,new Promise(resolve=>{
     const probe=new Image();probe.crossOrigin='anonymous';
     probe.onerror=()=>resolve('');
     probe.onload=()=>{try{
      const n=48,c=document.createElement('canvas');c.width=c.height=n;
      const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(probe,0,0,n,n);
      const px=ctx.getImageData(0,0,n,n).data;let edge=0,clear=0,lum=0,solid=0;
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
       const i=(y*n+x)*4,a=px[i+3];
       if(x===0||y===0||x===n-1||y===n-1){edge++;if(a<128)clear++}
       if(a>=128){solid++;lum+=(.2126*px[i]+.7152*px[i+1]+.0722*px[i+2])/255}
      }
      resolve(clear/edge<.05?'':solid&&lum/solid>.7?'dark':'light');
     }catch{resolve('')}};
     probe.src=src;
    }));
    return plates.get(src);
   };
   const show=src=>{
    const t=++token,on=preview.classList.contains('is-on'),next=layers[1-front],prev=layers[front];
    if(on&&src===shown)return;
    if(!on&&src===shown){preview.classList.add('is-on');return}
    if(next.getAttribute('src')!==src)next.src=src;
    Promise.all([next.decode().catch(()=>{}),plateFor(src)]).then(([,plate])=>{
     if(t!==token)return;
     if(plate)next.dataset.plate=plate;else delete next.dataset.plate;
     shown=src;front=1-front;next.style.zIndex='2';prev.style.zIndex='1';settle(next,true);
     if(on){
      next.animate([{clipPath:BELOW,transform:'translateY(14%)'},{clipPath:SHOW,transform:'none'}],timing);
      prev.animate([{clipPath:SHOW,transform:'none'},{clipPath:ABOVE,transform:'translateY(-14%)'}],timing).finished.then(()=>{if(layers[front]!==prev)settle(prev,false)},()=>{});
     }else{settle(prev,false);preview.classList.add('is-on')}
    });
   };
   const hide=()=>{token++;preview.classList.remove('is-on')};
   const pick=link=>{if(link===active)return;active=link;if(link)show(link.dataset.preview);else hide()};
   const over=e=>pick(e.target.closest?.('[data-preview]')??null);
   const move=e=>{px=e.clientX;py=e.clientY};
   const leave=()=>{px=py=-1;pick(null)};
   const scrolled=()=>{if(px<0)return;const link=document.elementFromPoint(px,py)?.closest?.('[data-preview]');pick(link&&root.contains(link)?link:null)};
   root.addEventListener('pointerover',over);root.addEventListener('pointermove',move);root.addEventListener('pointerleave',leave);addEventListener('scroll',scrolled,{passive:true});
   cleanups.push(()=>{token++;root.removeEventListener('pointerover',over);root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',leave);removeEventListener('scroll',scrolled);for(const l of layers)settle(l,false);preview.classList.remove('is-on')});
  }
  return()=>{for(const fn of cleanups)fn();root.classList.remove('dv-motion')};
 },[path]);
 return null;
}
