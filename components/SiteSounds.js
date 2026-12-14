'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import {interactionSound,changeSound,mapHoverTarget,navigationHoverTarget,playUISound,SOUND_NAMES,SOUND_REQUEST} from '../lib/ui-sounds';
import {observeVideoAudioFocus} from '../lib/video-audio-focus';
import Icon from './Icon';
import {useLocale} from '../lib/use-locale';

const KEY='hauszy-ui-sounds';
export default function SiteSounds({showControl=true}){
 const {locale,t}=useLocale();
 const [enabled,setEnabled]=useState(true),[supported,setSupported]=useState(true);
 const enabledRef=useRef(true),audio=useRef(null),lastPlayed=useRef(-Infinity),videoActive=useRef(false),path=usePathname();
 function play(name){
  if(!enabledRef.current||videoActive.current||document.visibilityState==='hidden')return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   const context=audio.current||(audio.current=new Audio());
   const sound=()=>{if(enabledRef.current&&!videoActive.current&&document.visibilityState!=='hidden'&&context.state==='running')playUISound(context,name)};
   if(context.state==='suspended')context.resume().then(sound).catch(()=>{});else sound();
  }catch{/* Unsupported or blocked audio never interferes with the interaction. */}
 }
 useEffect(()=>{
  setSupported(!!(window.AudioContext||window.webkitAudioContext));
  try{enabledRef.current=localStorage.getItem(KEY)!=='off';setEnabled(enabledRef.current)}catch{}
  const storage=e=>{if(e.key===KEY){enabledRef.current=e.newValue!=='off';setEnabled(enabledRef.current)}};
  const visibility=()=>{if(document.visibilityState==='hidden')audio.current?.suspend().catch(()=>{})};
  window.addEventListener('storage',storage);document.addEventListener('visibilitychange',visibility);
  return()=>{window.removeEventListener('storage',storage);document.removeEventListener('visibilitychange',visibility);audio.current?.close().catch(()=>{});audio.current=null};
 },[]);
 useEffect(()=>{
  if(path.startsWith('/admin'))return;
  const stopVideoObserver=observeVideoAudioFocus(document,active=>{videoActive.current=active});
  const respond=(event,change=false)=>{
   if(!event.isTrusted||!enabledRef.current||!(event.target instanceof Element))return;
   const element=change?event.target:event.target.closest('button,a,summary,[role="tab"],.leaflet-marker-icon,.pmap-station-hit,.pmap-area');
   if(!element||element.matches(':disabled,[aria-disabled="true"]')||element.closest('[data-dragging]'))return;
   const name=change?changeSound(element):interactionSound(element),now=performance.now();
   if(!name||now-lastPlayed.current<90)return;
   lastPlayed.current=now;play(name);
  };
  const click=event=>respond(event),change=event=>respond(event,true);
  let lastHover=-Infinity;
  const hover=event=>{
   if(!event.isTrusted||event.pointerType!=='mouse'||!(event.target instanceof Element)||!enabledRef.current||videoActive.current||document.visibilityState==='hidden')return;
   // Hover cannot unlock browser audio. Never queue a tone for a later gesture.
   if(audio.current?.state!=='running')return;
   // Site navigation gets the soft hover tone; project map markers and lists (/map) a short display blip.
   const name=navigationHoverTarget(event.target,event.relatedTarget)?'hover':mapHoverTarget(event.target,event.relatedTarget)?'mapHover':null;
   if(!name)return;
   const now=performance.now();
   if(now-lastHover<160)return;
   lastHover=now;play(name);
  };
  // Requested cues (requestUISound in lib/ui-sounds), e.g. the awards TV changing channel on its own. Like hover, they
  // play only once the visitor has already unlocked audio, and never closer together than the click cues.
  const requested=event=>{
   const name=event.detail?.name;
   if(!SOUND_NAMES.includes(name)||!enabledRef.current||videoActive.current||document.visibilityState==='hidden'||audio.current?.state!=='running')return;
   const now=performance.now();
   if(now-lastPlayed.current<90)return;
   lastPlayed.current=now;play(name);
  };
  document.addEventListener(SOUND_REQUEST,requested);
  document.addEventListener('click',click,true);
  document.addEventListener('change',change,true);
  document.addEventListener('pointerover',hover,true);
  return()=>{document.removeEventListener(SOUND_REQUEST,requested);document.removeEventListener('click',click,true);document.removeEventListener('change',change,true);document.removeEventListener('pointerover',hover,true);stopVideoObserver();videoActive.current=false};
 },[path]);
 function toggle(){
  const next=!enabledRef.current;enabledRef.current=next;setEnabled(next);
  try{localStorage.setItem(KEY,next?'on':'off')}catch{}
  if(next)play('chime');else if(audio.current?.state==='running')audio.current.suspend().catch(()=>{});
 }
 if(!showControl||!supported||path.startsWith('/admin'))return null;
 return <button type="button" className="site-sound-toggle" aria-label={t('Interface sounds')} aria-pressed={enabled} onClick={toggle} title={enabled?t('Turn interface sounds off'):t('Turn interface sounds on')}><Icon name={enabled?'volume':'volumeOff'}/><span>{locale==='en'?<>Sound {enabled?'on':'off'}</>:enabled?t('Sound on'):t('Sound off')}</span></button>;
}
