'use client';
import {useEffect,useRef} from 'react';
import Link from 'next/link';
import {projectHref} from '../lib/project-links';
import {IMAGE_UNAVAILABLE_PORTRAIT,compactMoney,listingName,completionTime,largestSize,maintenanceFee,maintenanceBasis,maintenanceText,priceLow,priceParts,pricePerSqft,unitRange,unitText,vpQuarter} from '../lib/project';
import {hasProjectInfo} from '../lib/project-visibility';
import {localizedHref} from '../lib/i18n';
import {useLocale} from '../lib/use-locale';
import Icon from './Icon';
const text=v=>hasProjectInfo(v)?String(v):null,fmt=n=>n.toLocaleString('en-MY');
// Optional per-language quarter numerals ("第一季"); a language not listed shows 1–4.
const QUARTERS={zh:['一','二','三','四']};
// 'Q4 2027' in the reader's language ('2027 年第四季' in Chinese).
const quarter=(value,locale,t)=>{const m=/^Q([1-4]) ([0-9]{4})$/.exec(value||'');return m?t('Q{quarter} {year}',{quarter:QUARTERS[locale]?.[m[1]-1]??m[1],year:m[2]}):value};
const completion=(p,locale,t)=>[quarter(vpQuarter(p.vp),locale,t),text(p.construction)&&t(text(p.construction))].filter(Boolean).join(' · ')||null;
// maintenanceText ends in an English unit (' / sqft / month'); translate that ending.
const FEE_UNITS=[' / sqft / month',' / shared unit / month',' / month'];
const fee=(p,t)=>{const v=maintenanceText(p),unit=v&&FEE_UNITS.find(u=>v.endsWith(u));return unit?v.slice(0,-unit.length)+t(unit):v};
// Matches priceText(p,compactMoney), with "From" / "Up to" translated.
const price=(p,t)=>{const parts=priceParts(p,compactMoney);return parts&&[t(parts[0]),parts[1]].filter(Boolean).join(' ')};
// [label, shown text, figure to rank by, 'low'|'high' is better, tag on the best]
const rowsFor=(locale,t)=>[
 ['Price',p=>price(p,t),priceLow,'low','Lowest'],
 ['Price per sqft',p=>{const v=pricePerSqft(p);return v?`RM ${fmt(v)}`:null},pricePerSqft,'low','Lowest'],
 ['Built-up size',p=>unitRange(p.units,'size',' '+t('sqft')),largestSize,'high','Largest'],
 ['Bedrooms',p=>unitText(p.units,'bedrooms')],
 ['Bathrooms',p=>unitText(p.units,'bathrooms')],
 ['Tenure',p=>text(p.tenure)&&t(text(p.tenure))],
 ['Maintenance fee',p=>fee(p,t)],
 ['Completion',p=>completion(p,locale,t),completionTime,'low','Earliest'],
 ['Property type',p=>text(p.type)&&t(text(p.type))],
 ['Developer',p=>text(p.developer)],
 ['Location',p=>text(p.location)]];
function winners(projects,value,better){if(!value)return new Set();const rows=projects.map(p=>[p.id,value(p)]).filter(([,v])=>v!=null);if(rows.length<2)return new Set();const values=rows.map(([,v])=>v),target=better==='low'?Math.min(...values):Math.max(...values);return values.every(v=>v===target)?new Set():new Set(rows.filter(([,v])=>v===target).map(([id])=>id))}
// Side-by-side table of the visitor's saved projects, in a modal dialog.
export default function CompareProjects({projects,open,onClose,onRemove}){const dialog=useRef(null),{locale,t}=useLocale(),ROWS=rowsFor(locale,t);
  useEffect(()=>{const d=dialog.current;if(!d)return;if(open&&!d.open)d.showModal();else if(!open&&d.open)d.close()},[open]);
  useEffect(()=>{if(!open)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[open]);
  return <dialog ref={dialog} className="compare-dialog" style={{'--compare-projects':projects.length}} aria-labelledby="compareTitle" onClose={onClose}>
    <button className="close" onClick={()=>dialog.current?.close()} aria-label={t('Close comparison')}><Icon name="x"/></button>
    <div className="compare-head"><div><div className="eyebrow">{t('A CLOSER LOOK AT YOUR SHORTLIST')}</div><h2 id="compareTitle">{t('Good places.')}<br/>{t('A clearer choice')}<span>{t('.')}</span></h2></div><span className="compare-count">{String(projects.length).padStart(2,'0')}<small>{t('projects to compare')}</small></span></div>
    {projects.length<2?<p className="compare-empty"><Icon name="heart"/>{' '+t('Save at least two projects to compare them.')}</p>:
    <div className="compare-scroll" tabIndex={0} role="region" aria-label={t('Project comparison table')}><table className="compare-table"><thead><tr><th scope="col"><span className="compare-hint">{t('The details')}<br/>{t('that matter.')}</span></th>{projects.map(p=><th key={p.id} scope="col"><div className="compare-project"><img src={p.images[0]||IMAGE_UNAVAILABLE_PORTRAIT} alt="" loading="lazy" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=IMAGE_UNAVAILABLE_PORTRAIT}}/>{p.comingSoon?<span className="compare-project-name"><span>{listingName(p)}</span></span>:<Link href={localizedHref(projectHref(p),locale)}><span>{listingName(p)}</span> <Icon name="arrowUpRight"/></Link>}<button type="button" className="compare-remove" onClick={()=>onRemove(p.id)} aria-label={t('Remove {name} from saved projects',{name:listingName(p)})}><Icon name="x"/> <span>{t('Remove')}</span></button></div></th>)}</tr></thead>
      <tbody>{ROWS.map(([label,show,value,better,tag])=>{const feeValue=label==='Maintenance fee'&&new Set(projects.filter(p=>maintenanceFee(p)!=null).map(maintenanceBasis)).size===1?maintenanceFee:value;const best=winners(projects,feeValue,label==='Maintenance fee'?'low':better);return <tr key={label} className={label==='Price'?'compare-price-row':undefined}><th scope="row">{t(label)}</th>{projects.map(p=>{const shown=show(p);return <td key={p.id} className={best.has(p.id)?'best':undefined}>{shown??<span className="compare-missing">{t('Not stated')}</span>}{best.has(p.id)&&<span className="compare-best"><Icon name="check"/> {t(tag||'Lowest')}</span>}</td>})}</tr>})}</tbody></table></div>}
    <p className="compare-note">{t("Figures come from each project's listing and may change. Price per sqft is the lowest layout price divided by the smallest layout size.")}</p>
  </dialog>}
