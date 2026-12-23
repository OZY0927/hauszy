import {phoneE164} from './phone.js';
import {LOCALES,translator} from './i18n.js';
// The agent's WhatsApp number as digits with country code ("60129846080"): the WhatsApp field, else the phone field, else ''.
export function whatsappNumber(profile){const p=profile||{};return (phoneE164(p.whatsapp)||phoneE164(p.phone)).slice(1)}
const bold=text=>`*${String(text).replace(/\*/g,'').trim()}*`,firstName=name=>String(name||'').trim().split(/\s+/)[0]||'';
const viewingDate=(value,locale)=>{const t=Date.parse(value+'T00:00:00+08:00');return Number.isFinite(t)?new Date(t).toLocaleDateString(LOCALES[locale]?.dateLocale||'en-MY',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kuala_Lumpur'}):value};
// "10:30 am" in the message's language ("上午10:30").
const clock=(time,t)=>{const match=/^(\d+:\d+) (am|pm)$/.exec(String(time));return match?t(match[2]==='am'?'{time} am':'{time} pm',{time:match[1]}):time};
// Message text for the three project buttons. kind: 'interest' (WhatsApp now), 'enquiry' or 'viewing'. locale: the page's language (a key of LOCALES).
export function projectMessage({kind='interest',agent='',project,layout,name,phone,date,time,note,url,locale='en'}){const t=translator(locale),first=firstName(agent),hi=first?t('Hi {name}, ',{name:first}):t('Hi, ');
  const opening=t(kind==='viewing'?"{hi}I'd like to book a viewing for {project}.":kind==='enquiry'?"{hi}I'd like to enquire about {project}.":"{hi}I'm interested in {project}. Please contact me, thanks!",{hi,project:bold(project)});
  const details=[layout&&t('Layout: {layout}',{layout:bold(layout)}),name&&t('Name: {name}',{name}),phone&&t('Phone: {phone}',{phone}),date&&t('Preferred date: {date}',{date:viewingDate(date,locale)}),time&&t('Preferred time: {time}',{time:clock(time,t)}),note&&t('Message: {note}',{note})].filter(Boolean);
  return [opening,details.length?'\n'+details.join('\n'):'',url?'\n'+url:''].filter(Boolean).join('\n')}
export const whatsappLink=(number,text)=>`https://api.whatsapp.com/send?phone=${number}&text=${encodeURIComponent(text)}`;
