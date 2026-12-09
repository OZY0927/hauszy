'use client';
import {useEffect,useRef,useState} from 'react';
import {preload} from 'react-dom';
import Link from 'next/link';
import Icon from './Icon';
import PreviewImage from './PreviewImage';
import ProjectHeroScroll from './ProjectHeroScroll';
import ImageGallery from './ui/image-gallery';
import PriceNotice from './PriceNotice';
import {IMAGE_UNAVAILABLE} from '../lib/project';
import {previewSrcSet,previewUrl} from '../lib/media';
import {useLocale} from '../lib/use-locale';
import {localizedHref} from '../lib/i18n';
import {placeLabel} from '../lib/place-names';
import {cameFromListing} from '../lib/listing-scroll';
import {useSwipe} from '../lib/use-swipe';

const HERO_SIZES='100vw';
// A full-bleed project opening or an editorial carousel, sharing the same full-size lightbox.
export default function ProjectGallery({photos=[],name,hero=null}){
 const {locale,t}=useLocale(),[index,setIndex]=useState(0),[open,setOpen]=useState(false),[failed,setFailed]=useState(false);
 const dialog=useRef(null),items=photos.filter(Boolean),count=items.length,current=Math.min(index,Math.max(0,count-1));
 // Puts the opening photo in the <head>, so phones start downloading it before the page's scripts.
 if(hero&&count)preload(previewUrl(items[0]),{as:'image',fetchPriority:'high',imageSrcSet:previewSrcSet(items[0]),imageSizes:HERO_SIZES});
 function show(){if(count){dialog.current.showModal();setOpen(true)}}
 function go(direction){if(count<2)return;setFailed(false);setIndex((current+direction+count)%count)}
 const swipe=useSwipe(go);
 useEffect(()=>{if(!open)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[open]);
 const controls=count>1?<div className="project-gallery-controls gallery-controls"><button type="button" onClick={()=>go(-1)} aria-label={t('Previous project photo')}><Icon name="arrowLeft"/></button><span>{String(current+1).padStart(2,'0')} <i>/</i> {String(count).padStart(2,'0')}</span><button type="button" onClick={()=>go(1)} aria-label={t('Next project photo')}><Icon name="arrowRight"/></button></div>:null;
 return <>
  {hero?<ProjectHeroScroll enabled><section className="project-story-hero has-photo" data-project-id={hero.id} aria-labelledby="project-story-title" {...(count>1?swipe:{})}>
   {count>0&&!failed?<button type="button" className="project-story-cover gallery-tile" onClick={show} aria-label={t('Open project photo {number}',{number:current+1})}><PreviewImage key={items[current]} src={items[current]} alt={t('{name} - project photo {number}',{name,number:current+1})} loading="eager" fetchPriority="high" sizes={HERO_SIZES} onError={()=>setFailed(true)}/></button>:<div className="project-story-cover"><img src={IMAGE_UNAVAILABLE} width={1200} height={900} alt={t('Image unavailable for {name}',{name})} loading="eager" fetchPriority="high"/></div>}
   <div className="project-story-hero-shade"/>
   <Link className="project-story-back" href={localizedHref('/projects',locale)} onClick={event=>{if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!cameFromListing(window.location.pathname))return;event.preventDefault();window.history.back()}}><Icon name="arrowLeft"/>{' '+t('All projects')}</Link>
   <div className="project-story-hero-copy">{hero.location&&<p>{locale==='en'?hero.location:placeLabel(hero.location,locale)}</p>}<h1 id="project-story-title">{name}</h1>{(hero.type||hero.mode)&&<span>{[hero.type,hero.mode].filter(Boolean).map(value=>t(value)).join(" · ")}</span>}</div>
   <div className="project-story-hero-bottom"><div>{controls}{count>0&&<button type="button" className="project-photo-open gallery-tile" onClick={show}><Icon name="images"/>{locale==='en'?<> View all {count} photos</>:' '+t('View all {count} photos',{count})}</button>}</div>{hero.target&&<a className="project-hero-discover" href={'#'+hero.target}>{t('Discover the project')+' '}<Icon name="arrowDown"/></a>}{hero.price&&<PriceNotice><span className="project-hero-price"><small>{t(hero.price[0])}</small><strong>{hero.price[1]}</strong>{hero.launch&&<span className="project-hero-launch">{hero.launch}</span>}</span></PriceNotice>}</div>
  </section></ProjectHeroScroll>:<ImageGallery photos={items} name={name} activeIndex={current} onActiveChange={value=>{setIndex(value);setFailed(false)}} onOpen={show} onPrevious={()=>go(-1)} onNext={()=>go(1)}/>}

  {count>0&&<dialog ref={dialog} className="photo-lightbox project-story-lightbox project-dialog" aria-label={t('{name} photo gallery',{name})} onClose={()=>setOpen(false)} {...swipe} onClick={event=>{if(event.target===dialog.current)dialog.current.close()}} onKeyDown={event=>{if(event.key==='ArrowRight'){event.preventDefault();go(1)}if(event.key==='ArrowLeft'){event.preventDefault();go(-1)}}}>
   <button className="close project-dialog-close" type="button" onClick={()=>dialog.current.close()} aria-label={t('Close gallery')}><Icon name="x"/></button>{open&&<img key={current} src={items[current]} alt={t('{name} photo {number}',{name,number:current+1})} onError={event=>{const image=event.currentTarget;image.onerror=null;image.src=IMAGE_UNAVAILABLE}}/>}{controls}
  </dialog>}
 </>;
}
