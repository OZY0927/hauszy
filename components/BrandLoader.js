'use client';
import {useLocale} from '../lib/use-locale';

// Also used by the root app/loading.js, so the language comes from the URL.
export default function BrandLoader({intro=false,leaving=false}){
 const {t}=useLocale();
 return <div className={'hauszy-loader'+(intro?' hauszy-loader-intro':'')+(leaving?' is-leaving':'')} role="status" aria-label={t('Loading Hauszy')}>
  <div className="hauszy-loader-content" aria-hidden="true">
   <div className="hauszy-loader-word">{[...'hauszy'].map((letter,index)=><span key={index} style={{'--letter-index':index}}>{letter}</span>)}</div>
   <div className="hauszy-loader-line"><span/></div>
   <p>{t('Your next move, in Penang.')}</p>
  </div>
 </div>;
}
