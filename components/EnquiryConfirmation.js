'use client';
import {useEffect,useRef} from 'react';
import {useLocale} from '../lib/use-locale';
export default function EnquiryConfirmation({delivered=false,direct=false,viewing,project,agent,link,onEdit,onClose}){
 const heading=useRef(null),{locale,t}=useLocale();
 useEffect(()=>{heading.current?.focus()},[]);
 return <section className="enquiry-confirmation" aria-labelledby="enquiry-confirmation-title">
  <div className="enquiry-confirmation-mark" aria-hidden="true"><span/><svg viewBox="0 0 80 80" fill="none"><circle className="confirmation-ring" cx="40" cy="40" r="29"/><path className="confirmation-tick" d="M26 40l10 10 19-21"/></svg></div>
  <div className="eyebrow">{t('YOUR NEXT STEP')}</div>
  <h2 id="enquiry-confirmation-title" ref={heading} tabIndex={-1}>{delivered?(viewing?t('Viewing request sent.'):t('Enquiry sent.')):direct?t('Continue in WhatsApp.'):viewing?t('Viewing request ready.'):t('Your enquiry is ready.')}</h2>
  <p className="confirmation-project">{project}</p>
  <p>{delivered?<>{t('Your request has been sent to our property team. We’ll contact you using the phone number you provided.')}</>:locale==='en'?(direct?<>Your message is ready for {agent||'your property contact'}. Complete your enquiry in WhatsApp.</>:<>Tap <strong>Send in WhatsApp</strong> to send your {viewing?'viewing request':'enquiry'} to {agent||'the agent'}.</>):direct?t('Your message is ready for {agent}. Complete your enquiry in WhatsApp.',{agent:agent||t('your property contact')}):(([before,after])=><>{before}<strong>{t('Send in WhatsApp')}</strong>{after}</>)(t('Tap {action} to send your {item} to {agent}.',{item:viewing?t('viewing request'):t('enquiry'),agent:agent||t('the agent')}).split('{action}'))}</p>
  {viewing&&<p className="fine-print">{t('Your preferred viewing date and time are subject to the agent’s confirmation.')}</p>}
  {!delivered&&<a className="search-btn" href={link} target="_blank" rel="noopener noreferrer">{t('Open WhatsApp')}</a>}
  {!delivered&&<p className="fine-print">{t('If WhatsApp didn’t open automatically, use the button above. This website cannot confirm message delivery.')}</p>}
  <div className="confirmation-actions">{!direct&&!delivered&&<button type="button" onClick={onEdit}>{t('Edit details')}</button>}<button type="button" onClick={onClose}>{t('Done')}</button></div>
 </section>;
}
