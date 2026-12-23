'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname} from 'next/navigation';
import Script from 'next/script';
import Link from 'next/link';
import {firebaseConfig} from '../lib/firebase-config';
import {ADS_CONSENT_KEY,GOOGLE_ADS_ID,GOOGLE_ADS_LABELS,analyticsPage,CONSENT_KEY,deniedConsent,isWhatsAppHref} from '../lib/analytics';
import {localeInfo,localizedHref} from '../lib/i18n';
import {useLocale} from '../lib/use-locale';
const tag=process.env.NEXT_PUBLIC_GOOGLE_TAG_ID||firebaseConfig.measurementId;
const validTag=process.env.NEXT_PUBLIC_ANALYTICS_ENABLED==='true'&&/^G-[A-Z0-9]+$/.test(tag||'');
// The gtag.js library is the same for Analytics and Ads; load it with whichever ID is configured.
const loaderId=validTag?tag:GOOGLE_ADS_ID;
const COOKIE=/^_ga(?:_|$)|^_gid$|^_gat|^_gcl_/;
export default function GoogleAnalytics(){
 const {locale,t}=useLocale();
 const path=usePathname(),[consent,setConsent]=useState(null),[adsConsent,setAdsConsent]=useState(null),[ready,setReady]=useState(false),[settings,setSettings]=useState(false),[loaded,setLoaded]=useState(false),last=useRef(''),configured=useRef(false),adsAllowed=useRef(false);
 const page=analyticsPage(path,'https://placeholder.invalid'),allowed=!!page&&consent==='accepted';
 // With Ads measurement on, Accept covers it too; an analytics-only acceptance from before is asked again.
 const ads=!!GOOGLE_ADS_ID&&allowed&&adsConsent==='accepted';
 useEffect(()=>{try{const saved=localStorage.getItem(CONSENT_KEY),savedAds=localStorage.getItem(ADS_CONSENT_KEY);if(['accepted','declined'].includes(saved))setConsent(saved);if(['accepted','declined'].includes(savedAds))setAdsConsent(savedAds)}catch{}setLoaded(true);const reopen=()=>setSettings(true);window.addEventListener('hauszy-open-consent',reopen);return()=>window.removeEventListener('hauszy-open-consent',reopen)},[]);
 useEffect(()=>{if(!loaderId)return;if(validTag)window[`ga-disable-${tag}`]=!allowed;adsAllowed.current=ads;if(!allowed){last.current='';return}
 window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
 if(!configured.current){window.gtag('consent','default',deniedConsent);window.gtag('set','ads_data_redaction',true);window.gtag('js',new Date());configured.current=true;}
 // Advertising measurement may store a click ID (_gcl_aw) to count conversions; ad personalisation stays denied.
 window.gtag('consent','update',{...deniedConsent,analytics_storage:'granted',...(ads?{ad_storage:'granted',ad_user_data:'granted'}:{})});
 // No query strings, referrers, form data, calculator inputs or private page titles.
 if(validTag)window.gtag('config',tag,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,ignore_referrer:true,...analyticsPage(path,window.location.origin)});
 if(ads)window.gtag('config',GOOGLE_ADS_ID,{send_page_view:false,allow_ad_personalization_signals:false});
 if(validTag&&ready&&last.current!==path){window.gtag('event','page_view',{send_to:tag,...analyticsPage(path,window.location.origin)});last.current=path;}
 },[allowed,ads,path,ready]);
 // Leads: a sent enquiry or viewing form ("hauszy-lead" from EnquiryCard) and WhatsApp chat links. Only that it
 // happened is sent, never names, numbers or messages. Counted only with Ads measurement accepted.
 useEffect(()=>{
  if(!GOOGLE_ADS_ID)return;
  const lead=method=>{
   if(!adsAllowed.current||!window.gtag)return;
   const params={method,...analyticsPage(window.location.pathname,window.location.origin)};
   if(validTag)window.gtag('event','generate_lead',{send_to:tag,...params});
   const conversion=GOOGLE_ADS_LABELS[method];
   if(conversion)window.gtag('event','conversion',{send_to:`${GOOGLE_ADS_ID}/${conversion}`});
  };
  const form=event=>lead(event.detail?.method==='viewing_form'?'viewing_form':'enquiry_form');
  const click=event=>{const link=event.target instanceof Element?event.target.closest('a[href]'):null;if(link&&isWhatsAppHref(link.href))lead('whatsapp')};
  window.addEventListener('hauszy-lead',form);document.addEventListener('click',click,true);
  return()=>{window.removeEventListener('hauszy-lead',form);document.removeEventListener('click',click,true)};
 },[]);
 function choose(value){setConsent(value);setAdsConsent(value);setSettings(false);try{localStorage.setItem(CONSENT_KEY,value);if(GOOGLE_ADS_ID)localStorage.setItem(ADS_CONSENT_KEY,value)}catch{}
 window.dispatchEvent(new Event('hauszy-consent-change'));
 if(value==='declined'){if(validTag)window[`ga-disable-${tag}`]=true;adsAllowed.current=false;window.gtag?.('consent','update',deniedConsent);last.current='';for(const cookie of document.cookie.split(';')){const name=cookie.split('=')[0].trim();if(COOKIE.test(name)){const domains=window.location.hostname.split('.');document.cookie=`${name}=; Max-Age=0; path=/`;for(let i=0;i<domains.length-1;i++)document.cookie=`${name}=; Max-Age=0; path=/; domain=.${domains.slice(i).join('.')}`;}}}
 }
 if(!page)return null;
 const asking=consent===null||(!!GOOGLE_ADS_ID&&consent==='accepted'&&adsConsent===null);
 return <>{loaderId&&allowed&&<Script id="hauszy-google-tag" src={`https://www.googletagmanager.com/gtag/js?id=${loaderId}`} strategy="afterInteractive" onReady={()=>setReady(true)}/>}{loaded&&(asking||settings)&&<section className="cookie-banner" aria-label={t('Analytics preferences')}><div className="cookie-panel-top"><span>{t('YOUR PRIVACY')}</span><button className="cookie-close" type="button" aria-label={t('Decline analytics and close')} onClick={()=>choose('declined')}>{t('Close')}</button></div><div><h2>{t('Your privacy, your choice.')}</h2><p>{(GOOGLE_ADS_ID?t('We use optional analytics and ad measurement cookies to understand how you explore Hauszy and whether our ads help people find us. You can browse without them.'):t('We use optional analytics cookies to understand how you explore Hauszy and improve your experience. You can browse without them.'))+localeInfo(locale).space}<Link href={localizedHref('/privacy/',locale)}>{t('Privacy notice')}</Link></p></div><div className="cookie-actions"><button type="button" className="cookie-decline" onClick={()=>choose('declined')}>{t('Decline')}</button><button type="button" className="cookie-accept" onClick={()=>choose('accepted')}>{t('Accept')}</button></div></section>}</>;
}
