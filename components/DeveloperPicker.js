'use client';
import {useId,useState} from 'react';
import {developerKey,joinDevelopers,splitDevelopers} from '../lib/project';
import Icon from './Icon';

// Project editor Developer field: one or more developers shown as removable chips. The project keeps one text value,
// the names joined with " & " (see splitDevelopers), so public pages show "A & B" without changes.
export default function DeveloperPicker({label,value,onChange,options=[]}){
 const id=useId(),[draft,setDraft]=useState(''),names=splitDevelopers(value),taken=new Set(names.map(developerKey));
 const add=text=>{const next=splitDevelopers(text);setDraft('');if(next.length)onChange(joinDevelopers([...names,...next]))};
 const remove=i=>onChange(joinDevelopers(names.filter((_,j)=>j!==i)));
 // Picking a saved developer from the suggestions adds it straight away; typed names are added with Enter, Add or on leaving the box.
 function type(text){if(options.some(o=>o===text)&&!taken.has(developerKey(text)))add(text);else setDraft(text)}
 return <div className="st-field st-dev-picker"><label htmlFor={id}>{label}</label>
  {names.length>0&&<ul className="st-dev-chips" aria-label="Developers of this project">{names.map((name,i)=><li key={developerKey(name)}><span>{name}</span><button type="button" aria-label={`Remove ${name}`} title="Remove" onClick={()=>remove(i)}><Icon name="x"/></button></li>)}</ul>}
  <span className="st-dev-add"><input id={id} list={id+'-names'} maxLength={150} autoComplete="off" placeholder={names.length?'Add another developer':'Choose or type a developer'} value={draft} onChange={e=>type(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add(draft)}}} onBlur={()=>add(draft)}/><button type="button" className="st-btn small" disabled={!draft.trim()} onClick={()=>add(draft)}><Icon name="plus"/>Add</button></span>
  <datalist id={id+'-names'}>{options.filter(o=>!taken.has(developerKey(o))).map(o=><option key={o} value={o}/>)}</datalist>
  <small className="st-hint">{names.length>1?'This project is listed under each developer in the Developers tab and shows as “'+names.join(' & ')+'” on the website.':'Add each developer separately for joint ventures. Every name is listed in the Developers tab, where you can add its logo, introduction and awards.'}</small>
 </div>;
}
