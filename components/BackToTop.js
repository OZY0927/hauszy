'use client';
import {useEffect,useRef,useState} from 'react';
import Icon from './Icon';
import {useLocale} from '../lib/use-locale';

export default function BackToTop(){
 const {t}=useLocale();
 const [visible,setVisible]=useState(false),ring=useRef(null),progress=useRef(0);
 useEffect(()=>{
  // The ring is written straight to the DOM so scrolling never re-renders React; only showing/hiding does.
  let frame=0;const update=()=>{frame=0;setVisible(window.scrollY>600);const distance=document.documentElement.scrollHeight-window.innerHeight;progress.current=distance>0?Math.min(1,Math.max(0,window.scrollY/distance)):0;ring.current?.style.setProperty('stroke-dashoffset',100-progress.current*100)};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[]);
 function goToTop(){
  document.getElementById('project-listing-title')?.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 return visible?<button type="button" className="listing-back-to-top" onClick={goToTop} aria-label={t('Back to top')}><svg className="back-top-progress" viewBox="0 0 64 64" aria-hidden="true"><circle className="back-top-track" cx="32" cy="32" r="28"/><circle ref={ring} className="back-top-value" cx="32" cy="32" r="28" pathLength="100" style={{strokeDashoffset:100-progress.current*100}}/></svg><Icon name="arrowUp"/><span className="back-top-label" aria-hidden="true">{t('Back to top')}</span></button>:null;
}
