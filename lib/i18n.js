import zh from './messages/zh/index.js';

// Languages the public site is offered in. English keeps the existing unprefixed URLs; every other language lives
// under its own path prefix (/zh/...), so each language version is a separate, crawlable page.
export const DEFAULT_LOCALE='en';
export const LOCALES={
 en:{prefix:'',htmlLang:'en-MY',hreflang:'en-MY',ogLocale:'en_MY',dateLocale:'en-MY',label:'English',short:'EN'},
 zh:{prefix:'/zh',htmlLang:'zh-Hans-MY',hreflang:'zh-MY',ogLocale:'zh_MY',dateLocale:'zh-Hans-MY',label:'简体中文',short:'中文'},
};
const MESSAGES={zh};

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
