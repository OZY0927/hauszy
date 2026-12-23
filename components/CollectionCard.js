'use client';
import Link from 'next/link';
import {projectHref} from '../lib/project-links';
import {propertyCategory} from '../lib/property-category';
import {categoryTextColor} from '../lib/category-colors';
import {preloadProjectImages} from '../lib/project-image-preload';
import {listingName,startingPrice,unitMin,unitLeast,wholeRooms} from '../lib/project';
import CardPhoto from './ProjectCardPhoto';
import Icon from './Icon';
import ComingSoonCover from './ComingSoonCover';
import {localizedHref} from '../lib/i18n';
import {placeLabel} from '../lib/place-names';
import {useLocale} from '../lib/use-locale';
// Progressive-blur layers for the tour card: [blur in px, % down the card where the layer starts fading in].
const TOUR_BLUR=[[3,40],[6,54],[10,68],[16,82]];

// Up to three headline stats for the tour card, in order of usefulness, skipping any the project lacks.
function tourStats(p,size){
 const beds=wholeRooms(unitLeast(p.units,'bedrooms')),baths=wholeRooms(unitLeast(p.units,'bathrooms'));
 return [
  beds!=null&&{value:beds,label:'Bedrooms'},
  baths!=null&&{value:baths,label:'Bathrooms'},
  size!=null&&{value:size.toLocaleString('en-MY'),label:'sqft'},
  p.tag&&{value:p.tag,label:'Status',text:true},
 ].filter(Boolean).slice(0,3);
}

// Full-image card for the dedicated property collection. The "tour" variant (project listing grid) puts the
// details on a blurred, tinted lower half with a stats row and a white price button.
export default function CollectionCard({project:p,saved=false,onSave,titleOnly=false,variant,priority=false}){
 const {locale,t}=useLocale(),href=localizedHref(projectHref(p),locale);
 const [lead,amount]=startingPrice(p)||[],name=listingName(p),size=unitMin(p.units,'size');
 const hasRooms=unitLeast(p.units,'bedrooms')!=null||unitLeast(p.units,'bathrooms')!=null;
 if(variant==='tour'){
  const stats=tourStats(p,size);
  // A coming soon card can't be opened (lib/listing-display.js): a dark cover says so, its body is plain content and
  // its price isn't a button. A mystery project needs nothing here: its public data has no photos, so it looks like
  // any other project without them.
  const opens=!p.comingSoon,Body=opens?Link:'div';
  return <article data-category={propertyCategory(p)} className={'property-tile tour-card'+(opens?'':' is-static')}>
   <div className="tour-card-frame">
    <div className="property-tile-photo"><CardPhoto src={p.images[0]} alt={name} priority={priority}/></div>
    {/* Progressive blur: copies of the photo blurred more and more strongly, each masked to fade in a little lower,
        so the blur builds steadily to the bottom (steadier than backdrop-filter under the press tilt). They load exactly
        like the main photo (same file, same priority) so they paint with it instead of later, as the page's main content. */}
    {TOUR_BLUR.map(([blur,start])=><div key={blur} className="tour-card-blur" aria-hidden="true" style={{'--b':blur+'px','--s':start+'%'}}><CardPhoto src={p.images[0]} alt="" priority={priority}/></div>)}
    <div className="tour-card-tint" aria-hidden="true"/>
    {!opens&&<ComingSoonCover/>}
    {p.modeColor&&<span className="tour-card-category" style={{'--category':p.modeColor,'--category-ink':categoryTextColor(p.modeColor)}}>{t(p.mode)}</span>}
    <Body {...opens?{onNavigate:()=>preloadProjectImages(p),href,'aria-label':t('Explore {name}',{name})}:{}} className={'property-tile-link tour-card-body'+(opens?'':' is-static')}>
     <h3 className="tour-card-name">{name}</h3>
     {(p.location||p.type)&&<div className="tour-card-meta">{p.location&&<p className="tour-card-addr">{locale==='en'?p.location:placeLabel(p.location,locale)}</p>}{p.type&&<span className="tour-card-type">{t(p.type)}</span>}</div>}
     {stats.length>0&&<><span className="tour-card-rule" aria-hidden="true"/>
      <dl className="tour-card-stats">{stats.map(s=><div key={s.label} className={'tour-card-stat'+(s.text?' is-text':'')}><dt>{t(s.label)}</dt><dd>{s.text?t(s.value):s.value}</dd></div>)}</dl></>}
     <span className={'tour-card-cta'+(opens?'':' is-static')}>{amount?<><span>{t(lead)}</span> {amount}</>:opens?t('Price on enquiry'):t('Price to be announced')}</span>
    </Body>
    {onSave&&<button type="button" className={'property-tile-save'+(saved?' is-saved':'')} onClick={()=>onSave(p.id)} aria-label={t(saved?'Unsave {name}':'Save {name}',{name})} aria-pressed={saved}><Icon name="heart" filled={saved}/></button>}
   </div>
  </article>;
 }
 return <article data-category={propertyCategory(p)} className={'property-tile'+(titleOnly?' property-tile-title-only':'')}>
  <div className="property-tile-photo"><CardPhoto src={p.images[0]} alt={name} priority={priority}/></div>
  <Link onNavigate={()=>preloadProjectImages(p)} className="property-tile-link" href={href} aria-label={t('Explore {name}',{name})}>
   {titleOnly?<h3 className="property-tile-centered-name">{name}</h3>:<><div className="property-tile-info"><span className="property-tile-type">{t(p.type)}</span><h3>{name}</h3><p>{locale==='en'?p.location:placeLabel(p.location,locale)}</p>
    <div className="property-tile-facts">{size!=null&&<span>{size.toLocaleString('en-MY')}{' '+t('sqft')}</span>}{p.tag&&<span>{t(p.tag)}</span>}</div>
    {hasRooms&&<div className="property-tile-facts property-tile-rooms">{[['bedrooms','bed','bed','beds'],['bathrooms','bath','bath','baths']].map(([key,icon,singular,plural])=>{const value=unitLeast(p.units,key);return value!=null&&<span className="property-tile-room" key={key} aria-label={t(key==='bedrooms'?'Bedrooms starting from {value}':'Bathrooms starting from {value}',{value})}><Icon name={icon}/>{value}{/^\d/.test(value)?` ${t(value==='1'?singular:plural)}`:''}</span>})}</div>}
   </div>
   <div className="property-tile-bottom"><div className="property-tile-price"><span>{amount?t(lead):t('Let’s talk about your next move')}</span><strong>{amount||t('Price on enquiry')}</strong></div><span className="property-tile-arrow"><Icon name="arrowUpRight"/></span></div></>}
  </Link>
  {onSave&&<button type="button" className={'property-tile-save'+(saved?' is-saved':'')} onClick={()=>onSave(p.id)} aria-label={t(saved?'Unsave {name}':'Save {name}',{name})} aria-pressed={saved}><Icon name="heart" filled={saved}/></button>}
 </article>
}
