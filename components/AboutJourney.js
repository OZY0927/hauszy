'use client';
import {stillScroll} from '../lib/scroll-motion';
import {useEffect,useRef} from 'react';
import Link from 'next/link';
import Gallery from './Gallery';
import Icon from './Icon';
import {whatsappLink} from '../lib/whatsapp';
import {localeInfo,localizedHref} from '../lib/i18n';
import {useLocale} from '../lib/use-locale';
import {staticSrcSet} from '../lib/static-images';
import PreviewImage from './PreviewImage';
// English keys; each title is two lines. Translated at render time.
const steps=[
 {title:['Set your budget.','Choose an area.'],copy:'Share your price range, preferred Penang neighbourhood and property type. Include the space you need and any regular commute.',image:'/penang/colonial-corner.webp',alt:'A motorcyclist passing a white colonial corner building with green shutters',label:'01 / SET YOUR BRIEF'},
 {title:['Compare projects.','Build a shortlist.'],copy:'Review floor plans, built-up sizes, tenure and any listed maintenance fees. Ask which units are still available and what they currently cost.',image:'/penang/coast.jpg',alt:'An evening along the Penang coastline',label:'02 / COMPARE'},
 {title:['Pick a project.','Arrange a viewing.'],copy:'Send the project name and your preferred viewing time. Ask whether you’ll see a show unit or the actual property.',image:'/penang/hills.jpg',alt:'Penang homes against a backdrop of green hills',label:'03 / REQUEST A VIEWING'},
];
export default function AboutJourney({profile:p,photos,failed}){
 const {locale,t}=useLocale(),sp=localeInfo(locale).space;
 const root=useRef(null);
 useEffect(()=>{
  const el=root.current;if(!el||stillScroll())return;
  el.classList.add('aj-motion');let frame=0,last=-1,read=-1;
  // Elements are found once; rects are read before anything is written, and --aj-travel lives on the scene that uses it.
  const hero=el.querySelector('.aj-hero'),scene=hero.querySelector('.aj-hero-scene'),statement=el.querySelector('.aj-statement'),words=[...statement.querySelectorAll('span')];
  const update=()=>{frame=0;const box=hero.getBoundingClientRect(),bounds=statement.getBoundingClientRect(),travel=Math.min(Math.max(-box.top,0),box.height),progress=Math.max(0,Math.min(1,(innerHeight*.8-bounds.top)/(bounds.height*.85)));
   if(travel!==last){last=travel;scene.style.setProperty('--aj-travel',`${travel}px`)}
   const count=words.filter((word,i)=>i/words.length<=progress).length;if(count!==read){read=count;words.forEach((word,i)=>word.classList.toggle('is-read',i<count))}
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('aj-visible');observer.unobserve(entry.target)}}),{threshold:.12});
  el.querySelectorAll('[data-aj-reveal]').forEach(node=>observer.observe(node));update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);el.classList.remove('aj-motion')};
 },[]);
 // Text written without spaces (Chinese) has no words to split, so such a bio is revealed clause by clause instead.
 const statement=locale!=='en'&&!/\s/.test(p.bio)?p.bio.split(/(?<=[，。；！？、])/).map(word=>[word,'']):p.bio.split(/\s+/).map(word=>[word,' ']);
 return <main className="about-journey" ref={root}>
  <section className="aj-hero" aria-labelledby="aj-title">
   <span className="aj-tag">{t('THE PERSON BEHIND HAUSZY')}</span>
   <h1 id="aj-title"><span>{t('A Penang focus.')}</span>{' '}<span>{t('A personal')+sp}<em>{t('touch.')}</em></span></h1>
   <p>{t('Compare Penang property projects.')}<br/>{t('Ask about prices, units and viewings.')}</p>
   <div className="aj-hero-scene">
    <figure className="aj-landscape aj-landscape-left"><img src="/penang/vintage-rickshaw.webp" srcSet={staticSrcSet('/penang/vintage-rickshaw.webp')} sizes="(max-width: 800px) 45vw, 32vw" alt={t('A vintage trishaw and tropical plant against a vivid blue wall')} width="1402" height="1122"/><figcaption>{t('ROOTED IN PENANG')}</figcaption></figure>
    <a className="aj-portrait" href="#meet"><div className="aj-portrait-image">{p.portrait?<PreviewImage src={p.portrait} sizes="340px" alt={p.name} fetchPriority="high"/>:<span>hauszy</span>}</div><div className="aj-portrait-caption"><span>{t('MEET YOUR PROPERTY CONTACT')}</span><strong>{p.name}</strong><Icon name="arrowDown"/></div></a>
    <figure className="aj-landscape aj-landscape-right"><img src="/penang/skyline.jpg" srcSet={staticSrcSet('/penang/skyline.jpg')} sizes="(max-width: 800px) 45vw, 32vw" alt={t('Penang skyline and the bridge')}/><figcaption>{t('ISLAND & MAINLAND')}</figcaption></figure>
   </div>
   <div className="aj-hero-bottom"><span>{t('PENANG, MALAYSIA')}</span><a href="#meet">{t('Get to know me')+' '}<Icon name="arrowDown"/></a><span>{t('A PERSONAL APPROACH')}</span></div>
  </section>
  <section className="aj-mission" id="meet"><span className="aj-tag">{t('A LITTLE GUIDANCE HELPS')}</span><h2 data-aj-reveal>{p.heading}</h2><p className="aj-statement">{statement.map(([word,gap],i)=><span key={i}>{word}{gap}</span>)}</p><div className="aj-signature"><strong>{p.name}</strong><span>{[p.ren,p.agency].filter(Boolean).join(' · ')||t('Your Penang property contact')}</span></div>{failed&&<p role="status">{t('Profile updates could not be loaded. Please try again later.')}</p>}<Link className="aj-button aj-button-light" href={localizedHref('/projects',locale)}>{t('Explore Penang projects')+' '}<Icon name="arrowUpRight"/></Link></section>
  <section className="aj-path"><div className="aj-path-heading" data-aj-reveal><span className="aj-tag">{t('FROM SEARCH TO VIEWING')}</span><h2>{t('How to shortlist')}<br/>{t('a Penang')+sp}<em>{t('property.')}</em></h2><p>{t('Start with what fits your budget.')}<br/>{t('Confirm the details before you visit.')}</p></div>{steps.map((step,i)=><article className={'aj-step aj-step-'+i} key={step.label}><div className="aj-step-image" data-aj-reveal><img src={step.image} srcSet={staticSrcSet(step.image)} sizes="(max-width: 800px) 100vw, 50vw" alt={t(step.alt)} loading="lazy" decoding="async"/><span aria-hidden="true">0{i+1}</span></div><div className="aj-step-copy" data-aj-reveal><span className="aj-tag">{t(step.label)}</span><h3>{t(step.title[0])}<br/>{t(step.title[1])}</h3><p>{t(step.copy)}</p></div></article>)}</section>
  <section className="aj-moments"><div className="aj-moments-heading" data-aj-reveal><span className="aj-tag">{t('MOMENTS THAT MATTER')}</span><h2>{t('New keys.')}<br/><em>{t('Happy beginnings.')}</em></h2><p>{t('The people and moments behind the property journeys.')}</p></div>{photos.length?<Gallery photos={photos} deals/>:<p className="aj-empty">{t('Contact Hauszy below for current project updates and viewing options.')}</p>}</section>
  <section className="aj-contact" data-aj-reveal><span className="aj-tag">{t('PENANG PROPERTY ENQUIRIES')}</span><h2>{t('It starts with')}<br/>{locale==='en'&&'a '}<em>{t('conversation.')}</em></h2><p>{t('Send the project name or your preferred area and budget.')}</p><div>{p.whatsapp&&<a className="aj-button" href={whatsappLink(p.whatsapp,t('Hi {name}, I’d like some guidance with my Penang property search.',{name:p.name}))} target="_blank" rel="noopener noreferrer">{t('Ask on WhatsApp')+' '}<Icon name="arrowUpRight"/></a>}<Link className="aj-contact-projects" href={localizedHref('/projects',locale)}>{t('Browse Penang projects')+' '}<Icon name="arrowRight"/></Link></div><span className="aj-contact-name">{p.name}{p.ren&&` · ${p.ren}`}{p.agency&&` · ${p.agency}`}</span></section>
 </main>;
}
