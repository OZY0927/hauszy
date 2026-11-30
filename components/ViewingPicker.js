'use client';
import {useState} from 'react';
import Icon from './Icon';
import TimeScrubber from './TimeScrubber';
import {useLocale} from '../lib/use-locale';
import {LOCALES} from '../lib/i18n';

const pad=n=>String(n).padStart(2,'0');
const dateKey=(y,m,d)=>`${y}-${pad(m+1)}-${pad(d)}`;
const monthLabel=(y,m,lang='en-MY')=>new Date(Date.UTC(y,m,1)).toLocaleDateString(lang,{month:'long',year:'numeric',timeZone:'UTC'});
const fullLabel=(y,m,d,lang='en-MY')=>new Date(Date.UTC(y,m,d)).toLocaleDateString(lang,{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
// The time value stays "10:30 am" (the enquiry form parses it); viewingTimeText shows it in the reader's language ("上午10:30").
export const viewingTimeLabel=m=>`${(Math.floor(m/60)+11)%12+1}:${pad(m%60)} ${m<720?'am':'pm'}`;
export const viewingTimeText=(label,t)=>{const match=/^(\d+:\d+) (am|pm)$/.exec(label||'');return match?t(match[2]==='am'?'{time} am':'{time} pm',{time:match[1]}):label};
// Monday-first narrow weekday names; English keeps its fixed letters.
const weekdays=(locale,lang)=>locale==='en'?['M','T','W','T','F','S','S']:Array.from({length:7},(_,i)=>new Date(Date.UTC(2024,0,1+i)).toLocaleDateString(lang,{weekday:'narrow',timeZone:'UTC'}));

export default function ViewingPicker({min,date,time,slots,onDate,onTime}){
 const {locale,t}=useLocale(),lang=LOCALES[locale].dateLocale;
 const [month,setMonth]=useState(()=>(date||min).slice(0,7));
 const [year,number]=month.split('-').map(Number),m=number-1;
 const offset=(new Date(Date.UTC(year,m,1)).getUTCDay()+6)%7,days=new Date(Date.UTC(year,m+1,0)).getUTCDate();
 function move(delta){const next=new Date(Date.UTC(year,m+delta,1));setMonth(`${next.getUTCFullYear()}-${pad(next.getUTCMonth()+1)}`)}
 return <div className="viewing-picker">
  <fieldset className="viewing-calendar"><legend>{t('Preferred viewing date')}</legend>
   <div className="viewing-month"><button type="button" aria-label={t('Previous month')} disabled={month<=min.slice(0,7)} onClick={()=>move(-1)}><Icon name="chevronLeft"/></button><strong aria-live="polite">{monthLabel(year,m,lang)}</strong><button type="button" aria-label={t('Next month')} onClick={()=>move(1)}><Icon name="chevronRight"/></button></div>
   <div className="viewing-days"><div className="viewing-weekdays" aria-hidden="true">{weekdays(locale,lang).map((day,i)=><span key={i}>{day}</span>)}</div><div className="viewing-date-grid" role="group" aria-label={monthLabel(year,m,lang)}>{Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}{Array.from({length:days},(_,i)=>{const day=i+1,key=dateKey(year,m,day);return <button type="button" key={key} data-viewing-date aria-label={fullLabel(year,m,day,lang)} aria-pressed={date===key} aria-current={key===min?'date':undefined} disabled={key<min} onClick={()=>onDate(key)}>{day}</button>})}</div></div>
  </fieldset>
  <fieldset className="viewing-times"><legend>{t('Preferred time')+' '}<small>{t('Malaysia · GMT+8')}</small></legend>
   {!date?<p className="viewing-empty">{t('Choose a date to see the time slots.')}</p>:!slots.length?<p className="viewing-empty">{t('No more times today. Please choose another date.')}</p>:<><TimeScrubber key={`${date}:${slots[0]}`} step={1} min={slots[0]} max={slots[slots.length-1]} start={slots.find(n=>viewingTimeLabel(n)===time)??slots[0]} onChange={minutes=>onTime(viewingTimeLabel(minutes))}/><span className="tms-hint">{time?t('Selected: {time}',{time:viewingTimeText(time,t)}):t('Drag the ruler or use the arrow keys to choose a time.')}</span></>}

  </fieldset>
  <small className="viewing-note">{t('Choose any minute, 9:00 am–6:30 pm. Subject to agent confirmation.')}</small>
 </div>;
}
