'use client';
import {useEffect,useRef} from 'react';
import Link from 'next/link';
import {projectHref} from '../lib/project-links';
import {preloadProjectImages} from '../lib/project-image-preload';
import CardPhoto from './ProjectCardPhoto';
import Icon from './Icon';
import ComingSoonCover from './ComingSoonCover';
import {listingName,startingPrice,unitMin,unitLeast,wholeRooms} from '../lib/project';
import {localizedHref} from '../lib/i18n';
import {placeLabel} from '../lib/place-names';
import {useLocale} from '../lib/use-locale';

export default function ProjectListRow({project,saved,onSave,priority=false}){
 const {locale,t}=useLocale();
 // Glass card tilt: rests flat and eases toward the pointer (ry = x*16, rx = -y*12 with x, y in -0.5..0.5,
 // the reference's ranges), smoothed 6% per frame, and settles back flat on leave.
 const surface=useRef(null),frame=useRef(0),tilt=useRef({tx:0,ty:0,cx:0,cy:0});
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 function step(){
  const t=tilt.current,el=surface.current;frame.current=0;
  if(!el)return;
  t.cx+=(t.tx-t.cx)*.06;t.cy+=(t.ty-t.cy)*.06;
  el.style.setProperty('--ry',`${(t.cx*16).toFixed(2)}deg`);
  el.style.setProperty('--rx',`${(-t.cy*12).toFixed(2)}deg`);
  if(Math.abs(t.tx-t.cx)>.001||Math.abs(t.ty-t.cy)>.001)frame.current=requestAnimationFrame(step);
 }
 const run=()=>{if(!frame.current)frame.current=requestAnimationFrame(step)};
 function moveGlass(event){
  if(event.pointerType!=='mouse'||!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches)return;
  const bounds=event.currentTarget.getBoundingClientRect();
  tilt.current.tx=Math.max(0,Math.min(1,(event.clientX-bounds.left)/bounds.width))-.5;
  tilt.current.ty=Math.max(0,Math.min(1,(event.clientY-bounds.top)/bounds.height))-.5;
  run();
 }
 function resetGlass(){tilt.current.tx=0;tilt.current.ty=0;run()}
 const name=listingName(project),href=localizedHref(projectHref(project),locale);
 const [lead,amount]=startingPrice(project)||[],size=unitMin(project.units,'size');
 const bedrooms=wholeRooms(unitLeast(project.units,'bedrooms')),bathrooms=wholeRooms(unitLeast(project.units,'bathrooms'));
 const facts=[['ruler',size!=null?size.toLocaleString('en-MY')+' '+t('sqft'):null,'Built-up size'],['bed',bedrooms,'Bedrooms'],['bath',bathrooms,'Bathrooms']].filter(([,value])=>value!==null&&value!==undefined&&value!=='');
 // A coming soon row can't be opened (lib/listing-display.js): a dark cover on its photo says so, and it has no links.
 const opens=!project.comingSoon,photo=<CardPhoto src={project.images?.[0]} alt={name} priority={priority}/>;
 return <article ref={surface} className={'catalog-list-row'+(opens?'':' is-static')} onPointerMove={moveGlass} onPointerLeave={resetGlass} onPointerCancel={resetGlass}>
  {opens?<Link className="catalog-list-photo" href={href} onNavigate={()=>preloadProjectImages(project)} aria-label={t('View {name}',{name})}>{photo}</Link>:<div className="catalog-list-photo">{photo}<ComingSoonCover/></div>}
  <div className="catalog-list-summary">
   <div className="catalog-list-title-row"><div className="catalog-list-details">
    <span className="eyebrow">{t(project.type||'PENANG PROPERTY')}</span>
    <h2>{opens?<Link href={href} onNavigate={()=>preloadProjectImages(project)}>{name}</Link>:name}</h2>
    {project.location&&<p className="catalog-list-location"><Icon name="mapPin"/>{locale==='en'?project.location:placeLabel(project.location,locale)}</p>}
   </div>{onSave&&<button type="button" className="catalog-list-save" aria-label={t(saved?'Unsave {name}':'Save {name}',{name})} title={t(saved?'Remove from saved projects':'Save project')} aria-pressed={saved} onClick={()=>onSave(project.id)}><Icon name="heart" filled={saved}/></button>}</div>
   {(facts.length>0||project.tag)&&<div className="catalog-list-specifications">{facts.map(([icon,value,label])=><span key={label} aria-label={t('{label}: {value}',{label:t(label),value})} title={t(label)}><Icon name={icon}/>{value}</span>)}{project.tag&&<span className="catalog-list-tenure">{t(project.tag)}</span>}</div>}
   <div className="catalog-list-actions"><div className="catalog-list-price">{amount&&lead&&<span>{t(lead)}</span>}<strong>{amount||(opens?t('Price on enquiry'):t('Price to be announced'))}</strong></div>{opens&&<Link className="catalog-list-link" href={href} onNavigate={()=>preloadProjectImages(project)} aria-label={t('Explore {name}',{name})}>{t('View')}<Icon name="arrowUpRight"/></Link>}</div>
  </div>
 </article>;
}
