'use client';
import {useId,useMemo,useRef,useState} from 'react';
import Icon from './Icon';
import styles from './SuggestInput.module.css';
import {useLocale} from '../lib/use-locale';

// A free-text filter with a styled suggestion list, replacing the native <datalist> popup
// (which browsers draw in their own unstyleable dark chrome). Typing still filters by substring,
// so suggestions are a shortcut, never a requirement.
const fold=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'');

function Highlight({text,term}){
 const at=term?fold(text).indexOf(term):-1;
 if(at<0)return text;
 return <>{text.slice(0,at)}<mark>{text.slice(at,at+term.length)}</mark>{text.slice(at+term.length)}</>;
}

export default function SuggestInput({value,onChange,options,placeholder,icon='mapPin',noun='area',className,inputClassName}){
 const {t}=useLocale(),id=useId(),listId=`${id}-list`;
 const [open,setOpen]=useState(false),[active,setActive]=useState(-1);
 const input=useRef(null),list=useRef(null);
 const term=fold(value.trim());
 const exact=options.some(o=>fold(o.value)===term);
 // When the box already holds a chosen value, show the full list again so people can switch.
 const shown=useMemo(()=>{
  if(!term||exact)return options;
  return options.filter(o=>fold(o.value).includes(term)).sort((a,b)=>Number(!fold(a.value).startsWith(term))-Number(!fold(b.value).startsWith(term)));
 },[options,term,exact]);
 const expanded=open&&options.length>0;

 const show=i=>{setActive(i);requestAnimationFrame(()=>list.current?.querySelector(`[data-index="${i}"]`)?.scrollIntoView({block:'nearest'}))};
 const choose=v=>{onChange(v);setOpen(false);setActive(-1);input.current?.focus()};
 const onKeyDown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   if(!open){setOpen(true);show(e.key==='ArrowDown'?0:shown.length-1);return}
   if(!shown.length)return;
   show(e.key==='ArrowDown'?(active+1)%shown.length:(active<=0?shown.length-1:active-1));
  }else if(e.key==='Enter'&&expanded&&active>=0&&shown[active]){e.preventDefault();choose(shown[active].value)}
  else if(e.key==='Escape'&&expanded){e.preventDefault();e.stopPropagation();setOpen(false);setActive(-1)}
  else if(e.key==='Tab')setOpen(false);
 };

 return <div className={[styles.field,className].filter(Boolean).join(' ')} data-open={expanded||undefined}
  onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setOpen(false);setActive(-1)}}}>
  <input ref={input} type="text" className={inputClassName} role="combobox" autoComplete="off" spellCheck={false}
   aria-autocomplete="list" aria-expanded={expanded} aria-controls={listId} aria-activedescendant={expanded&&active>=0&&shown[active]?`${id}-${active}`:undefined}
   placeholder={placeholder} value={value}
   onChange={e=>{onChange(e.target.value);setOpen(true);setActive(-1)}}
   onFocus={()=>setOpen(true)} onClick={()=>setOpen(true)} onKeyDown={onKeyDown}/>
  <span className={styles.controls}>
   {value&&<button type="button" className={styles.clear} aria-label={t('Clear')} onMouseDown={e=>e.preventDefault()} onClick={()=>choose('')}><Icon name="x"/></button>}
   <button type="button" tabIndex={-1} className={styles.toggle} aria-label={t(expanded?'Hide suggestions':'Show suggestions')} onMouseDown={e=>e.preventDefault()} onClick={()=>{setOpen(v=>!v);input.current?.focus()}}><Icon name="chevronDown"/></button>
  </span>
  <div className={styles.panel} hidden={!expanded}>
   <p className={styles.meta} aria-live="polite">{shown.length?t(`{count} ${noun}${shown.length===1?'':'s'}${term&&!exact?' match':''}`,{count:shown.length}):t(`No ${noun} matches “{term}”`,{term:value.trim()})}</p>
   <ul ref={list} id={listId} role="listbox" className={styles.list}>
    {shown.map((o,i)=>{const selected=fold(o.value)===term;return <li key={o.value} id={`${id}-${i}`} data-index={i} role="option" aria-selected={selected}
     className={styles.option} data-active={i===active||undefined}
     onMouseDown={e=>e.preventDefault()} onMouseMove={()=>active!==i&&setActive(i)} onClick={e=>{e.preventDefault();choose(o.value)}}>
     <span className={styles.pin} aria-hidden="true"><Icon name={icon}/></span>
     <span className={styles.name}><Highlight text={o.value} term={exact?'':term}/></span>
     {o.count!=null&&<span className={styles.count}>{o.count}</span>}
     {selected&&<span className={styles.tick} aria-hidden="true"><Icon name="check"/></span>}
    </li>})}
   </ul>
  </div>
 </div>;
}

// Unique values with how many projects carry each, alphabetical.
export function suggestOptions(values){
 const counts=new Map();
 for(const v of values){const t=String(v||'').trim();if(t)counts.set(t,(counts.get(t)||0)+1)}
 return [...counts].map(([value,count])=>({value,count})).sort((a,b)=>a.value.localeCompare(b.value));
}
