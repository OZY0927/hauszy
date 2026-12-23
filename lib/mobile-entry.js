import {LOCALES} from './i18n.js';
import {isAdClickSearch} from './ad-visit.js';

// Phones arriving at a home page from outside (a link, a search result, a typed address) start on that language's
// project listing instead. This is decided on the server (see proxy.js), so the phone loads one page, not the home page
// and then the listing. Moving around inside the site keeps the home page: Next's client-side navigations are fetches,
// not page loads, and full-page loads from the site itself carry its own Referer.
// Search engine crawlers stay on the home page so it stays indexed.
const HOME_PATHS=new Map(Object.values(LOCALES).flatMap(({prefix})=>[[prefix+'/',prefix],...(prefix?[[prefix,prefix]]:[])]));
const BOT=/bot|crawl|spider|slurp|lighthouse|inspectiontool|preview/i;
// Sec-CH-UA-Mobile covers Chromium browsers; the user agent covers Safari and Firefox. Tablets are not redirected.
const PHONE=/iPhone|iPod|Android.+Mobile|Mobile.+Firefox|Windows Phone/i;
// Google Ads clicks (isAdClickSearch) are never redirected: they land on the page Google's ad review (AdsBot) checked.
// The crawler exemption above means AdsBot never sees the redirect, and sending ad visitors somewhere else would count as cloaking under Google Ads policy.

export function mobileEntryDestination({method,pathname,search='',headers}){
 const prefix=HOME_PATHS.get(pathname);
 if(prefix===undefined||method!=='GET'||isAdClickSearch(search))return null;
 const header=name=>headers.get(name)||'';
 // Only a page load the browser marks as one. Next hides its RSC headers from the proxy, and a client-side navigation
 // is a fetch (Sec-Fetch-Dest: empty), so it never matches. Browsers too old to send these headers are not redirected.
 if(header('sec-fetch-mode')!=='navigate'||header('sec-fetch-dest')!=='document')return null;
 const agent=header('user-agent');
 if(!agent||BOT.test(agent))return null;
 if(header('sec-ch-ua-mobile')!=='?1'&&!PHONE.test(agent))return null;
 const host=header('host'),referer=header('referer');
 try{if(referer&&host&&new URL(referer).host===host)return null}catch{}
 return `${prefix}/projects/${search}`;
}
