'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Icon from './Icon';
import {useLocale} from '../lib/use-locale';
import {requestUISound} from '../lib/ui-sounds';

// A developer's awards on an old-style television (developer section of project pages). The set powers on when it
// scrolls into view, then changes channel to the next award every few seconds, with a burst of static between.
// It holds still while hovered or focused, while off screen, when paused with the power button, and for visitors who
// prefer reduced motion (they change awards with the knobs, without static or flicker). Each change of channel has a
// short static sound when the visitor has interface sounds on (see the channel cue in lib/ui-sounds).
const HOLD=4200,TUNE=460,BOOT=1100;
const pad=n=>String(n).padStart(2,'0');

export default function DeveloperAwardsTV({awards,label}){
 const {t}=useLocale(),count=awards.length,many=count>1;
 const root=useRef(null),timers=useRef([]),seen=useRef(false);
 const [index,setIndex]=useState(0),[tuning,setTuning]=useState(false),[power,setPower]=useState('on');
 const [visible,setVisible]=useState(false),[paused,setPaused]=useState(false),[held,setHeld]=useState(false),[reduced,setReduced]=useState(false),[hiddenTab,setHiddenTab]=useState(false),[manual,setManual]=useState(false);

 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setReduced(media.matches);
  const tab=()=>setHiddenTab(document.hidden);
  update();tab();media.addEventListener('change',update);document.addEventListener('visibilitychange',tab);
  return()=>{media.removeEventListener('change',update);document.removeEventListener('visibilitychange',tab);timers.current.forEach(clearTimeout)};
 },[]);
 // Off until first seen, so the power-on plays where the visitor can watch it. Never switched off again.
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const observer=new IntersectionObserver(([entry])=>{
   setVisible(entry.isIntersecting);
   if(entry.isIntersecting){if(!seen.current){seen.current=true;setPower(p=>p==='off'?'booting':p)}}
   else if(!seen.current)setPower(p=>p==='on'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'off':p);
  },{threshold:.4});
  observer.observe(el);return()=>observer.disconnect();
 },[]);
 useEffect(()=>{if(power!=='booting')return;const id=setTimeout(()=>setPower('on'),BOOT);return()=>clearTimeout(id)},[power]);

 const tune=useCallback(next=>{
  timers.current.forEach(clearTimeout);timers.current=[];
  if(reduced){setIndex(next);return}
  setTuning(true);
  timers.current.push(setTimeout(()=>setIndex(next),TUNE/2),setTimeout(()=>setTuning(false),TUNE));
 },[reduced]);
 const step=direction=>{setManual(true);tune((index+direction+count)%count)};

 const playing=many&&power==='on'&&visible&&!paused&&!held&&!reduced&&!hiddenTab;
 // An automatic change asks for the channel sound itself; the knobs get it from the site's click sounds (lib/ui-sounds).
 useEffect(()=>{if(!playing)return;const id=setTimeout(()=>{requestUISound('channel');tune((index+1)%count)},HOLD);return()=>clearTimeout(id)},[playing,index,count,tune]);

 const award=awards[index]||awards[0];
 return <figure ref={root} className={`crt is-${power}${tuning?' is-tuning':''}${playing?' is-playing':''}`} style={{'--turn':`${index*(300/Math.max(count,1))}deg`,'--hold':`${HOLD}ms`}}
  onMouseEnter={()=>setHeld(true)} onMouseLeave={()=>setHeld(false)}
  onFocus={()=>setHeld(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setHeld(false)}}>
  <figcaption className="crt-caption"><span>{label}</span><span className="developer-awards-count">{count}</span></figcaption>
  <div className="crt-set">
   <div className="crt-antenna" aria-hidden="true"><span/><span/><i/></div>
   <div className="crt-cabinet">
    <div className="crt-bezel">
     <div className="crt-screen">
      <div className="crt-picture" aria-live={manual&&!playing?'polite':'off'} aria-atomic="true">
       <div className="crt-osd"><span aria-hidden="true">CH {pad(index+1)}</span><span className="crt-osd-count">{t('Award {index} of {count}',{index:index+1,count})}</span></div>
       <div className="crt-program" key={index}>
        <span className="crt-year">{award.year||'★'}</span>
        <p className="crt-title">{award.title}</p>
        {award.organiser&&<p className="crt-organiser">{award.organiser}</p>}
       </div>
       {many&&<div className="crt-progress" aria-hidden="true"><span key={index}/></div>}
      </div>
      {many&&<div className="crt-crawl" aria-hidden="true"><div>{[0,1].map(copy=><span key={copy}>{awards.map((a,i)=><span key={i}>★ {a.year?a.year+' · ':''}{a.title}</span>)}</span>)}</div></div>}
      <span className="crt-static" aria-hidden="true"/><span className="crt-scanlines" aria-hidden="true"/><span className="crt-roll" aria-hidden="true"/><span className="crt-glare" aria-hidden="true"/>
     </div>
    </div>
    <div className="crt-panel">
     <span className="crt-badge" aria-hidden="true">{pad(index+1)}<small>/{pad(count)}</small></span>
     {many&&<div className="crt-knobs">
      <button type="button" className="crt-knob" aria-label={t('Previous award')} onClick={()=>step(-1)}><span/><Icon name="chevronLeft"/></button>
      <button type="button" className="crt-knob" aria-label={t('Next award')} onClick={()=>step(1)}><span/><Icon name="chevronRight"/></button>
     </div>}
     <span className="crt-speaker" aria-hidden="true"/>
     {many&&<button type="button" className="crt-power" aria-pressed={paused} aria-label={paused?t('Play awards'):t('Pause awards')} onClick={()=>{setPaused(p=>!p);setManual(true)}}>
      <span className="crt-led" aria-hidden="true"/>
      <svg viewBox="0 0 16 16" aria-hidden="true">{paused?<path d="M4 2.5v11l9-5.5z" fill="currentColor"/>:<path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/>}</svg>
     </button>}
    </div>
   </div>
   <div className="crt-feet" aria-hidden="true"><span/><span/></div>
  </div>
 </figure>;
}
