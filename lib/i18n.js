import zh from './messages/zh/index.js';
import ko from './messages/ko/index.js';
import ja from './messages/ja/index.js';
import zhHant from './messages/zh-hant/index.js';
import th from './messages/th/index.js';
import ms from './messages/ms/index.js';
import ta from './messages/ta/index.js';

// Languages the public site is offered in. English keeps the existing unprefixed URLs; every other language lives
// under its own path prefix (/zh/..., /zh-hant/..., /ko/...), so each language version is a separate, crawlable page.
// To add a language, follow lib/messages/README.md: an entry here, its dictionary, and `node scripts/add-locale.mjs`.
//  prefix/htmlLang/hreflang/ogLocale/dateLocale: URLs and markup. label/short: the language switcher.
//  space: what goes between words ('' for scripts written without spaces). stop/comma: sentence and list punctuation.
//  script: matches text already written in this language, so admin text in it isn't marked as English. For a
//  language written in Latin letters (Malay) it matches common words of that language rather than letters.
//  notScript (optional): text matching this is not this language, e.g. Chinese is Han text without Japanese kana.
//  latinGap: insert a space where this script meets Latin letters or digits ("位于 Bukit Mertajam").
//  tracking: whether the site's Latin letter-spacing and tight display line-heights suit the script. false (CJK,
//  Hangul) turns letter-spacing off and opens up heading line-height on those pages (app/globals.css).
export const DEFAULT_LOCALE='en';
export const LOCALES={
 en:{prefix:'',htmlLang:'en-MY',hreflang:'en-MY',ogLocale:'en_MY',dateLocale:'en-MY',label:'English',short:'EN',space:' ',stop:'.',comma:', ',script:/[A-Za-z]/,latinGap:false,tracking:true},
 zh:{prefix:'/zh',htmlLang:'zh-Hans-MY',hreflang:'zh-Hans-MY',ogLocale:'zh_MY',dateLocale:'zh-Hans-MY',label:'简体中文',short:'简中',space:'',stop:'。',comma:'、',script:/[一-鿿]/,notScript:/[぀-ヿ]/,latinGap:true,tracking:false},
 // Traditional Chinese, for readers in Taiwan, Hong Kong and Malaysians who read traditional characters. The same
 // Malaysian property terms and place names as Simplified Chinese, so no region in its language tag.
 'zh-hant':{prefix:'/zh-hant',htmlLang:'zh-Hant',hreflang:'zh-Hant',ogLocale:'zh_TW',dateLocale:'zh-Hant',label:'繁體中文',short:'繁中',space:'',stop:'。',comma:'、',script:/[一-鿿]/,notScript:/[぀-ヿ]/,latinGap:true,tracking:false},
 ja:{prefix:'/ja',htmlLang:'ja',hreflang:'ja',ogLocale:'ja_JP',dateLocale:'ja-JP',label:'日本語',short:'日本語',space:'',stop:'。',comma:'、',script:/[぀-ヿ]/,latinGap:false,tracking:false},
 ko:{prefix:'/ko',htmlLang:'ko',hreflang:'ko',ogLocale:'ko_KR',dateLocale:'ko-KR',label:'한국어',short:'한국어',space:' ',stop:'.',comma:', ',script:/[가-힣]/,latinGap:false,tracking:false},
 // Thai has no full stop: sentences and clauses are separated by a space. Dates use the Gregorian calendar (not the
 // Buddhist era th-TH defaults to) so they match the completion years written in project data.
 th:{prefix:'/th',htmlLang:'th',hreflang:'th',ogLocale:'th_TH',dateLocale:'th-TH-u-ca-gregory',label:'ไทย',short:'ไทย',space:' ',stop:'',comma:', ',script:/[฀-๿]/,latinGap:false,tracking:false},
 // Malay is written in Latin letters like English, so its script test looks for common Malay words instead.
 ms:{prefix:'/ms',htmlLang:'ms-MY',hreflang:'ms-MY',ogLocale:'ms_MY',dateLocale:'ms-MY',label:'Bahasa Melayu',short:'BM',space:' ',stop:'.',comma:', ',script:/\b(?:yang|dan|untuk|dengan|ialah|adalah|daripada|kepada|tidak|boleh|akan|ini|itu|hartanah|terletak|harga|projek|bagi|pada|oleh|telah|pemaju)\b/i,latinGap:false,tracking:true},
 // Tamil as written in Malaysia (ta-MY). Tamil script, word spaces and Latin punctuation.
 ta:{prefix:'/ta',htmlLang:'ta-MY',hreflang:'ta-MY',ogLocale:'ta_MY',dateLocale:'ta-MY',label:'தமிழ்',short:'தமிழ்',space:' ',stop:'.',comma:', ',script:/[஀-௿]/,latinGap:false,tracking:false},
};
const MESSAGES={zh,'zh-hant':zhHant,ko,ja,th,ms,ta};
export const localeInfo=locale=>LOCALES[locale]||LOCALES[DEFAULT_LOCALE];
// Every language except English, in registry order.
export const TRANSLATED_LOCALES=Object.keys(LOCALES).filter(l=>l!==DEFAULT_LOCALE);
// True when `text` is already written in the reader's language (always, on English pages).
export const isInLocale=(text,locale)=>{
 if(locale===DEFAULT_LOCALE)return true;
 const {script,notScript}=localeInfo(locale),value=String(text||'');
 return script.test(value)&&!notScript?.test(value);
};
// The lang attribute for admin text shown on a page in another language: the first translated language whose script
// it uses, else English. Lets screen readers and search engines read an English FAQ on a Korean page as English.
export const textLang=text=>localeInfo(TRANSLATED_LOCALES.find(l=>isInLocale(text,l))).htmlLang;
// Tidy code-assembled text: one space where the language's script meets Latin text or digits, and no double spaces.
export function tidy(text,locale){
 const {latinGap,script}=localeInfo(locale);
 let out=String(text);
 if(latinGap){
  const chars=script.source.slice(1,-1);
  out=out.replace(new RegExp(`([${chars}])([A-Za-z0-9])`,'g'),'$1 $2').replace(new RegExp(`([A-Za-z0-9%])([${chars}])`,'g'),'$1 $2');
 }
 return out.replace(/ {2,}/g,' ');
}

// Every public page has a translated version; only these areas stay English-only (admin, APIs, media files).
const UNTRANSLATED=/^\/(?:admin|api|media)(?:\/|$)/;

const clean=path=>{const p=String(path||'/').split(/[?#]/)[0];return p.length>1?p.replace(/\/+$/,''):'/'};

export function localeFromPath(path){
 const p=clean(path);
 for(const [locale,{prefix}] of Object.entries(LOCALES))if(prefix&&(p===prefix||p.startsWith(prefix+'/')))return locale;
 return DEFAULT_LOCALE;
}

// The English path a (possibly prefixed) path corresponds to: /zh/ -> /, /zh/about -> /about.
export function basePath(path){
 const p=clean(path),{prefix}=LOCALES[localeFromPath(p)];
 return prefix?(p.slice(prefix.length)||'/'):p;
}

export const isTranslated=(locale,path)=>locale===DEFAULT_LOCALE||(!!LOCALES[locale]&&!UNTRANSLATED.test(basePath(path)));

// Where an internal link should point for a reader of `locale`. English links are returned exactly as written, so
// English pages render byte-for-byte as before. External links, anchors and mailto/tel links are never changed.
export function localizedHref(href,locale){
 if(typeof href!=='string'||!href.startsWith('/')||href.startsWith('//'))return href;
 const {prefix}=LOCALES[locale]||LOCALES[DEFAULT_LOCALE];
 const current=localeFromPath(href);
 if(current===locale)return href;
 const base=basePath(href);
 if(prefix&&!isTranslated(locale,base))return href;
 // Keep the caller's trailing slash, query and hash.
 const rest=href.slice(clean(href).length),tail=base==='/'?'/'+rest.replace(/^\//,''):base+rest;
 return prefix+tail;
}

// The same page in another language.
export const switchLocalePath=(path,locale)=>localizedHref(isTranslated(locale,path)?(basePath(path)==='/'?'/':basePath(path)+'/'):'/',locale);

const fill=(text,vars)=>vars?String(text).replace(/\{(\w+)\}/g,(m,key)=>Object.hasOwn(vars,key)?String(vars[key]):m):text;

// Translate an English UI string. Missing translations fall back to the English text, so nothing ever renders blank
// or as a raw key. `vars` fill {name} placeholders in either language: t('Page {page}',{page:2}).
export function translate(locale,text,vars){
 if(text==null)return text;
 const out=locale===DEFAULT_LOCALE?text:MESSAGES[locale]?.[text]??text;
 return fill(out,vars);
}
export const translator=locale=>(text,vars)=>translate(locale,text,vars);
// Translate every string in an English array or object ({title,description}), e.g. a page's metadata.
export const localize=(value,locale)=>Array.isArray(value)?value.map(v=>translate(locale,v)):Object.fromEntries(Object.entries(value).map(([k,v])=>[k,translate(locale,v)]));
// Whether `locale` has its own text for every key (English always does).
export const hasTranslations=(locale,keys)=>locale===DEFAULT_LOCALE||keys.every(key=>Object.hasOwn(MESSAGES[locale]||{},key));
export const identity=(text,vars)=>fill(text,vars);

// Dates in the reader's language: "20 Nov 2026" / "2026年11月20日".
export function formatDate(value,locale,options={day:'numeric',month:'short',year:'numeric'}){
 const date=new Date(value);
 return Number.isFinite(+date)?date.toLocaleDateString(LOCALES[locale]?.dateLocale||'en-MY',{timeZone:'Asia/Kuala_Lumpur',...options}):'';
}

// hreflang alternates for a page that exists in every language listed in `locales`.
export function languageAlternates(path,absolute,locales=Object.keys(LOCALES)){
 const languages={};
 for(const locale of locales)languages[LOCALES[locale].hreflang]=absolute(localizedHref(path,locale));
 languages['x-default']=absolute(path);
 return languages;
}
