'use client';
import Icon from './Icon';
import SuggestInput from './SuggestInput';
import {useLocale} from '../lib/use-locale';
// Extra listing filters (after PropertyGuru / iProperty): bedrooms, bathrooms, built-up size, tenure, construction
// status, ready-by year, developer and new launches. `value` is a MORE_FILTERS object; `onChange` receives a patch.
const BEDS=[['','Any'],['studio','Studio'],['1','1+'],['2','2+'],['3','3+'],['4','4+'],['5','5+']];
const BATHS=[['','Any'],['1','1+'],['2','2+'],['3','3+'],['4','4+']];
const TENURE=[['','Any'],['Freehold','Freehold'],['Leasehold','Leasehold']];
const STATUS=[['','Any status'],['Completed','Completed'],['Under construction','Under construction'],['Not started','Not started']];
const firstYear=new Date().getFullYear();
// Completed projects always count as ready.
const READY=[['','Any time'],...Array.from({length:5},(_,i)=>{const y=String(firstYear+i);return [y,`By end ${y}`]})];

function Chips({label,icon,options,value,onPick,wide}){
 const {t}=useLocale();
 return <div className={'catalog-more-group'+(wide?' is-wide':'')} role="group" aria-label={t(label)}>
  <span className="catalog-more-label"><Icon name={icon}/>{t(label).toUpperCase()}</span>
  <div className="catalog-chip-row">{options.map(([v,text])=><button key={v||'any'} type="button" className="catalog-chip" aria-pressed={value===v} onClick={()=>onPick(v)}>{t(text)}</button>)}</div>
 </div>;
}

export default function MoreFilters({value,onChange,developers=[]}){
 const {t}=useLocale();
 const size=key=>event=>{const n=event.target.value;onChange({[key]:n===''?'':String(Math.max(0,Math.round(+n)))})};
 return <fieldset className="catalog-more">
  <legend className="catalog-screen-reader">{t('More filters')}</legend>
  <Chips label="Bedrooms" icon="bed" options={BEDS} wide value={value.beds} onPick={beds=>onChange({beds})}/>
  <Chips label="Bathrooms" icon="bath" options={BATHS} value={value.baths} onPick={baths=>onChange({baths})}/>
  <Chips label="Tenure" icon="shieldCheck" options={TENURE} value={value.tenure} onPick={tenure=>onChange({tenure})}/>
  <div className="catalog-more-group catalog-more-size">
   <span className="catalog-more-label"><Icon name="ruler"/>{t('BUILT-UP SIZE (SQFT)')}</span>
   <div className="catalog-more-pair">
    <label><span>{t('Min')}</span><input type="number" min="0" step="50" inputMode="numeric" placeholder={t('Any')} aria-label={t('Minimum built-up size in sqft')} value={value.sizeMin} onChange={size('sizeMin')}/></label>
    <label><span>{t('Max')}</span><input type="number" min="0" step="50" inputMode="numeric" placeholder={t('Any')} aria-label={t('Maximum built-up size in sqft')} value={value.sizeMax} onChange={size('sizeMax')}/></label>
   </div>
  </div>
  <label className="catalog-more-group">
   <span className="catalog-more-label"><Icon name="building"/>{t('CONSTRUCTION')}</span>
   <select className="catalog-more-input" value={value.status} onChange={e=>onChange({status:e.target.value})}>{STATUS.map(([v,text])=><option key={v||'any'} value={v}>{t(text)}</option>)}</select>
  </label>
  <label className="catalog-more-group">
   <span className="catalog-more-label"><Icon name="calendar"/>{t('READY BY (VP)')}</span>
   <select className="catalog-more-input" value={value.readyBy} onChange={e=>onChange({readyBy:e.target.value})}>{READY.map(([v,text])=><option key={v||'any'} value={v}>{v?t('By end {year}',{year:v}):t(text)}</option>)}</select>
  </label>
  <label className="catalog-more-group">
   <span className="catalog-more-label"><Icon name="badgeCheck"/>{t('DEVELOPER')}</span>
   <SuggestInput inputClassName="catalog-more-input" icon="badgeCheck" noun="developer" placeholder={t('e.g. Eco World')} value={value.developer} onChange={developer=>onChange({developer})} options={developers.map(value=>({value}))}/>
  </label>
  <label className="catalog-more-group catalog-more-toggle">
   <input type="checkbox" checked={value.newLaunch} onChange={e=>onChange({newLaunch:e.target.checked})}/>
   <span className="catalog-switch" aria-hidden="true"/>
   <span><strong>{t('New launches only')}</strong><small>{t('Only projects marked as a new launch')}</small></span>
  </label>
 </fieldset>;
}
