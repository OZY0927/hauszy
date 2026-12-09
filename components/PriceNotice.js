'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import styles from './PriceNotice.module.css';
import {useLocale} from '../lib/use-locale';
import {isAdVisit} from '../lib/ad-visit';

const DISMISSED_KEY='hauszy:spa-price-notice-dismissed';
const NOTICE='The prices shown are {spa} For the {promotions} and {packages}, please {contact} to find out more.';
// Fills a translated sentence's {name} slots with bold phrases, so other languages can reorder them.
const bold=(text,parts)=>text.split(/{(spa|promotions|packages|contact)}/).map((piece,i)=>i%2?<strong key={i}>{parts[piece]}</strong>:piece);
export default function PriceNotice({children}){
 const {locale,t}=useLocale();
 const dialog=useRef(null),timer=useRef(null),previousOverflow=useRef(null);
 const [mounted,setMounted]=useState(false),[closing,setClosing]=useState(false),[opened,setOpened]=useState(false);
 const description=useId();
 function restoreScroll(){if(previousOverflow.current!==null){document.body.style.overflow=previousOverflow.current;previousOverflow.current=null}}
 function open(){if(!dialog.current||dialog.current.open)return;setClosing(false);setOpened(true);previousOverflow.current=document.body.style.overflow;document.body.style.overflow='hidden';dialog.current.showModal()}
 function close(){
  if(closing)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){dialog.current.close();return}
  setClosing(true);timer.current=setTimeout(()=>dialog.current?.close(),220);
 }
 useEffect(()=>{setMounted(true);return()=>{clearTimeout(timer.current);restoreScroll()}},[]);
 function dismiss(){try{localStorage.setItem(DISMISSED_KEY,'true')}catch{}close()}
 useEffect(()=>{
  if(!mounted)return;
  const path=location.pathname.replace(/\/$/,'');
  if(window.__hauszyPriceNoticePath!==path)return;
  let arrival;
  const showWhenReady=()=>{
   if(window.__hauszyPriceNoticePath!==path)return;
   // Visitors from an ad see the price labels inline instead of a pop-up over the page they came for.
   try{if(isAdVisit()||localStorage.getItem(DISMISSED_KEY)==='true'){window.__hauszyPriceNoticePath=null;return}}catch{}
   if(document.querySelector('[data-project-navigation-loading],[data-project-route-fallback],dialog[open]')){arrival=setTimeout(showWhenReady,200);return}
   window.__hauszyPriceNoticePath=null;open();
  };
  arrival=setTimeout(showWhenReady,300);
  return()=>clearTimeout(arrival);
 },[mounted]);
 return <><div className={styles.trigger}>{children}<span className={styles.priceLabel}>{t('SPA price')}</span></div>{mounted&&createPortal(
  <dialog ref={dialog} className={styles.dialog} data-closing={closing} aria-label={t('Price notice')} aria-describedby={description} onCancel={event=>{event.preventDefault();close()}} onClose={()=>{clearTimeout(timer.current);restoreScroll();setClosing(false)}}>
   <button type="button" className={styles.close} onClick={close} aria-label={t('Close price notice')} autoFocus><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div className={styles.art} aria-hidden="true"><div className={styles.orbit}/>{opened&&<img src="/images/nyonya-notice-3d-terracotta.webp" width={720} height={720} alt="" decoding="async"/>}</div>
   <div className={styles.copy}><p id={description}>{locale==='en'?<>The prices shown are <strong>Sale and Purchase Agreement (SPA) prices.</strong> For the <strong>latest promotions</strong> and <strong>available packages</strong>, please <strong>contact us</strong> to find out more.</>:bold(t(NOTICE),{spa:t('Sale and Purchase Agreement (SPA) prices.'),promotions:t('latest promotions'),packages:t('available packages'),contact:t('contact us')})}</p><button type="button" className={styles.dismiss} onClick={dismiss}>{t('Do not show again')}</button></div>
  </dialog>,document.body)}</>;
}
