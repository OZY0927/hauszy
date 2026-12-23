'use client';
import {useEffect,useRef} from 'react';
import PreviewImage from '../PreviewImage';
import Icon from '../Icon';
import {IMAGE_UNAVAILABLE} from '../../lib/project';
import styles from './image-gallery.module.css';
import {useLocale} from '../../lib/use-locale';

// Expanding photo panels adapted from the supplied gallery example.
export default function ImageGallery({photos=[],name,activeIndex=0,onActiveChange,onOpen,onPrevious,onNext}){
 const touchWasActive=useRef(false),track=useRef(null),settle=useRef(0),{t}=useLocale();
 const visible=photos.slice(0,9);
 // Phones get a scroll-snap strip: a swipe settles on a photo and reports it; the arrows scroll the strip to the chosen photo.
 const step=el=>el.children[1]?el.children[1].offsetLeft-el.children[0].offsetLeft:el.clientWidth;
 useEffect(()=>{const el=track.current;if(!el?.clientWidth)return;const left=activeIndex*step(el);if(Math.abs(el.scrollLeft-left)>2)el.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},[activeIndex]);
 useEffect(()=>()=>clearTimeout(settle.current),[]);
 function swiped(){clearTimeout(settle.current);settle.current=setTimeout(()=>{const el=track.current;if(!el?.clientWidth)return;const index=Math.min(photos.length-1,Math.max(0,Math.round(el.scrollLeft/step(el))));if(index!==activeIndex)onActiveChange(index)},90)}
 if(!photos.length)return null;
 return <div className={styles.gallery} role="region" aria-label={t('{name} project photography',{name})} onKeyDown={event=>{
  if(event.key==='ArrowRight'){event.preventDefault();onNext()}
  if(event.key==='ArrowLeft'){event.preventDefault();onPrevious()}
 }}>
  <div className={styles.mobileGallery}>
   <div ref={track} className={styles.mobileTrack} onScroll={swiped}>
    {photos.map((src,index)=><button type="button" key={`${index}-${src}`} className={styles.mobilePhoto} tabIndex={index===activeIndex?0:-1} aria-hidden={index!==activeIndex||undefined} onClick={()=>{onActiveChange(index);onOpen()}} aria-label={t('Open {name} photo {number} of {total}',{name,number:index+1,total:photos.length})}>
     <PreviewImage src={src} alt={t('{name} — project photo {number}',{name,number:index+1})} sizes="(max-width: 850px) 50vw, 33vw" loading="lazy" draggable={false} fallback={IMAGE_UNAVAILABLE}/>
    </button>)}
   </div>
   <div className={styles.mobileControls}>
    <button type="button" onClick={onPrevious} disabled={photos.length<2} aria-label={t('Previous project photo')}><Icon name="arrowLeft"/><span>{t('Previous')}</span></button>
    <span aria-live="polite" aria-atomic="true">{activeIndex+1} / {photos.length}</span>
    <button type="button" onClick={onNext} disabled={photos.length<2} aria-label={t('Next project photo')}><span>{t('Next')}</span><Icon name="arrowRight"/></button>
   </div>
  </div>
  <div className={styles.panels}>
   {visible.map((src,index)=>{
    const photoIndex=index,active=photoIndex===activeIndex;
    return <button type="button" key={`${photoIndex}-${src}`} className={styles.panel} aria-label={t(active?'Open {name} photo {number} of {total}':'Select {name} photo {number} of {total}',{name,number:photoIndex+1,total:photos.length})} onPointerDown={()=>{touchWasActive.current=active}} onPointerEnter={event=>{if(event.pointerType==='mouse')onActiveChange(photoIndex)}} onFocus={()=>onActiveChange(photoIndex)} onClick={event=>{
     // Touch selects a collapsed panel first; tapping the expanded image opens it.
     if(event.nativeEvent.pointerType==='touch'&&!touchWasActive.current)onActiveChange(photoIndex);
     else{onActiveChange(photoIndex);onOpen()}
    }}>
     <PreviewImage src={src} alt={t('{name} — project photo {number}',{name,number:photoIndex+1})} sizes="100vw" loading="lazy" fallback={IMAGE_UNAVAILABLE}/>
     <span className={styles.number} aria-hidden="true">{String(photoIndex+1).padStart(2,'0')}</span>
    </button>;
   })}
  </div>
  <div className={styles.footer}>
   <p>{name}<span>{t('Project photography')}</span></p>
   <div className={styles.controls}>
    <span aria-live="polite" aria-atomic="true">{String(activeIndex+1).padStart(2,'0')} / {String(photos.length).padStart(2,'0')}</span>
   </div>
   <span className={styles.hint}>{t('Explore a different perspective.')}</span>
  </div>
 </div>;
}
