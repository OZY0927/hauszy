import {projectHref} from './project-links.js';
import {LOCALES,languageAlternates,localizedHref,tidy,translate,translator} from './i18n.js';
import {isSafeHttpsUrl} from './secure-url.js';
import {isMediaPath} from './media.js';
import {propertyCategory} from './property-category.js';
import {publicImages} from './project.js';

// The verified public origin is the fallback on Vercel production builds.
export function getSiteUrl(){
 const raw=process.env.NEXT_PUBLIC_SITE_URL||(process.env.VERCEL_ENV==='production'?'https://www.hauszy.com':null);
 if(!raw)return null;
 const url=new URL(raw);
 if(!['https:','http:'].includes(url.protocol)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('NEXT_PUBLIC_SITE_URL must be a website origin, for example https://your-domain.com');
 return url.origin;
}
export function absoluteUrl(path='/'){const origin=getSiteUrl();return origin?new URL(path,origin).href:undefined}
// `path` is the English path and `locale` the language of this copy. Every public page exists in all languages, so
// hreflang alternates are emitted by default; pass `translations` to narrow them.
// Link previews always get a picture: pages without their own image share the Penang skyline.
export const DEFAULT_SHARE_IMAGE='/penang/skyline.jpg';
export function pageMetadata(title,description,path,images=[],{locale='en',translations=Object.keys(LOCALES)}={}){
 if(!images.length)images=[DEFAULT_SHARE_IMAGE];
 const own=locale==='en'?path:localizedHref(path,locale),url=absoluteUrl(own);
 const languages=url&&translations?languageAlternates(path,absoluteUrl,translations):null;
 return {title,description,...(url?{alternates:{canonical:url,...(languages?{languages}:{})}}:{}),openGraph:{title,description,type:'website',locale:LOCALES[locale].ogLocale,...(languages?{alternateLocale:translations.filter(l=>l!==locale).map(l=>LOCALES[l].ogLocale)}:{}),siteName:'Hauszy',...(url?{url}:{}),...(images.length?{images}: {})},twitter:{card:images.length?'summary_large_image':'summary',title,description,...(images.length?{images}: {})}};
}
// Every page title ends with the brand after a middle dot (the site-wide template in SiteDocument). Search results
// show about 60 characters of a title.
export const TITLE_SUFFIX=' · Hauszy';
export const TITLE_LENGTH=60;
// Search results show about 155 characters of a description. Longer text is cut at the last full sentence that fits,
// or at a word with an ellipsis when no sentence ends early enough, so it never stops mid-word.
export const SNIPPET_LENGTH=155;
export function searchSnippet(text,max=SNIPPET_LENGTH){
 const clean=String(text??'').replace(/\s+/g,' ').trim();
 if(clean.length<=max)return clean;
 const head=clean.slice(0,max+1),sentence=Math.max(...['. ','! ','? '].map(end=>head.lastIndexOf(end)),...['。','！','？'].map(end=>head.lastIndexOf(end)));
 if(sentence>=max*.45)return head.slice(0,sentence+1).trim();
 const word=head.lastIndexOf(' ',max-1);
 return (word>max*.6?head.slice(0,word):head.slice(0,max-1)).replace(/[\s,;:–—-]+$/,'')+'…';
}
export const publicPaths=['/','/projects/','/guides/','/about/','/tools/loan-calculator/','/tools/upfront-cash-calculator/','/tools/loan-eligibility/','/tools/roi-calculator/','/privacy/','/terms/'];
// George Town, the state capital; used for the home page's place markup and geo meta tags.
export const PENANG_PLACE={name:'Penang',alternateName:['Pulau Pinang','Penang State'],latitude:5.4145,longitude:100.3292,wikipedia:'https://en.wikipedia.org/wiki/Penang'};
// One brand entity for the whole site. Pages refer to it by @id so search and AI engines can tie the website, the
// guides and the agent profile to the same organisation.
export const LOGO_PATH='/apple-icon.png';
export const organizationId=()=>{const site=absoluteUrl('/');return site&&site+'#organization'};
// The agent is one person in every language, so the Person @id is always the English profile URL.
export const profilePersonId=()=>{const url=absoluteUrl('/about/');return url&&url+'#profile'};
// Public profile links (Facebook, Instagram, ...) typed in the admin profile; only https addresses are used.
export function profileSameAs(profile){
 const social=profile?.social&&typeof profile.social==='object'?Object.values(profile.social):[];
 return [...new Set([...social,...(Array.isArray(profile?.sameAs)?profile.sameAs:[])].filter(isSafeHttpsUrl))];
}
export const profileName=profile=>typeof profile?.name==='string'?profile.name.trim():'';
const imageUrl=src=>isMediaPath(src)||isSafeHttpsUrl(src)||(typeof src==='string'&&/^\/(?!\/)/.test(src))?absoluteUrl(src):null;
export function organizationNode(profile={}){
 const id=organizationId();
 if(!id)return null;
 const site=absoluteUrl('/'),sameAs=profileSameAs(profile),name=profileName(profile);
 const email=typeof profile?.email==='string'&&/^[^s@]+@[^s@]+.[^s@]+$/.test(profile.email)?profile.email:null;
 return {
  '@type':'RealEstateAgent','@id':id,name:'Hauszy',url:site,
  logo:{'@type':'ImageObject',url:absoluteUrl(LOGO_PATH)},image:absoluteUrl(DEFAULT_SHARE_IMAGE),
  description:'Hauszy compares new launches and developer-direct property projects across Penang Island and Seberang Perai, with buyer guides and purchase calculators.',
  areaServed:{'@type':'AdministrativeArea','@id':site+'#penang',name:PENANG_PLACE.name},
  address:{'@type':'PostalAddress',addressRegion:'Penang',addressCountry:'MY'},
  ...(email&&{email}),
  ...(name&&{employee:{'@id':profilePersonId()}}),
  ...(sameAs.length&&{sameAs}),
 };
}
export function homeStructuredData(name,description,locale='en',profile={}){
 const url=absoluteUrl('/');
 if(!url)return null;
 const place=url+'#penang',page=absoluteUrl(localizedHref('/',locale)),inLanguage=LOCALES[locale].htmlLang;
 return {
  '@context':'https://schema.org','@graph':[
   {'@type':'WebSite','@id':url+'#website',name:'Hauszy',url,inLanguage:'en-MY',description:'Penang property projects, buyer guides and buying calculators.',about:{'@id':place},publisher:{'@id':url+'#organization'}},
   organizationNode(profile),
   {'@type':'WebPage','@id':page,name,url:page,description,inLanguage,isPartOf:{'@id':url+'#website'},about:{'@id':place},significantLink:[absoluteUrl('/projects/'),absoluteUrl('/guides/')]},
   {'@type':'AdministrativeArea','@id':place,name:PENANG_PLACE.name,alternateName:PENANG_PLACE.alternateName,
    geo:{'@type':'GeoCoordinates',latitude:PENANG_PLACE.latitude,longitude:PENANG_PLACE.longitude},
    containedInPlace:{'@type':'Country',name:'Malaysia'},sameAs:[PENANG_PLACE.wikipedia]},
  ],
 };
}

// Structured data helpers take an optional `locale`. English output is unchanged; other languages get their own page
// URL, inLanguage and translated code-written names. Text from the database (names, bios, FAQs) is never translated.
export function aboutStructuredData({name,agency,ren,portrait,bio,jobTitle,sameAs,social},locale='en'){
 sameAs=profileSameAs({sameAs,social});
 const t=translator(locale),url=absoluteUrl(localizedHref('/about/',locale)),site=absoluteUrl('/');
 if(!url||!name)return null;
 return {
  '@context':'https://schema.org','@type':'ProfilePage','@id':url,url,inLanguage:LOCALES[locale].htmlLang,
  isPartOf:{'@id':site+'#website'},
  mainEntity:{
   '@type':'Person','@id':profilePersonId(),name,url,
   jobTitle:jobTitle||t('Penang Property Specialist'),
   ...(bio&&{description:bio}),
   areaServed:[
    {'@type':'Place',name:t('Penang Island, Malaysia')},
    {'@type':'Place',name:t('Seberang Perai, Penang, Malaysia')},
   ],
   knowsAbout:['Penang property','New property launches','Developer-direct projects','Condominiums','Landed homes','Property viewings'].map(x=>t(x)),
   ...(portrait&&{image:absoluteUrl(portrait)}),
   ...(agency&&{worksFor:{'@type':'Organization',name:agency}}),
   affiliation:{'@id':site+'#organization'},
   ...(ren&&{identifier:{'@type':'PropertyValue',propertyID:'REN',value:ren}}),
   ...(sameAs.length&&{sameAs}),
  },
 };
}

export function toolStructuredData({title:name,description,alternates},locale='en'){
 const url=alternates?.canonical;
 if(!url)return null;
 return {
  '@context':'https://schema.org','@type':'WebPage','@id':url,url,name,description,inLanguage:LOCALES[locale].htmlLang,
  isPartOf:{'@id':absoluteUrl('/')+'#website'},
  mainEntity:{'@type':'WebApplication',name,url,applicationCategory:'FinanceApplication',operatingSystem:'Any (web browser)',isAccessibleForFree:true,
   offers:{'@type':'Offer',price:0,priceCurrency:'MYR'},provider:{'@id':absoluteUrl('/')+'#organization'}},
  breadcrumb:{
   '@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:translate(locale,'Home'),item:absoluteUrl(localizedHref('/',locale))},
    {'@type':'ListItem',position:2,name,item:url},
   ],
  },
 };
}

// `path` is the English path; it is localised here.
export function catalogueStructuredData(path,items,offset,locale='en'){
 const url=absoluteUrl(localizedHref(path,locale));
 if(!url||!items.length)return null;
 return {
  '@context':'https://schema.org','@type':'CollectionPage',url,
  name:translate(locale,'Penang Property Listings'),inLanguage:LOCALES[locale].htmlLang,isPartOf:{'@id':absoluteUrl('/')+'#website'},
  mainEntity:{
   '@type':'ItemList',itemListElement:items.map((project,index)=>({
    '@type':'ListItem',position:offset+index+1,name:project.name,url:absoluteUrl(localizedHref(projectHref(project),locale)),
   })),
  },
 };
}
// Stable, readable anchors for each question, so answers can be linked and cited directly.
// A FAQ may carry its own fixed `anchor` (code-written answers do); admin FAQs get one derived from the question.
export function faqAnchors(faqs=[]){
 const seen=new Map();
 return faqs.map((faq,i)=>{
  if(faq?.anchor)return faq.anchor;
  const base='faq-'+(String(faq?.question||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60).replace(/-+$/,'')||String(i+1));
  const count=(seen.get(base)||0)+1;seen.set(base,count);
  return count>1?`${base}-${count}`:base;
 });
}
// FAQs passed here must be the ones visible on the page: search engines penalise markup for hidden content.
export function projectStructuredData(project,description,faqs=[],locale='en'){
 const t=translator(locale),inLanguage=LOCALES[locale].htmlLang;
 description??=tidy(project.location?t('{name} in {location}. Explore layouts, facilities and project details.',{name:project.name,location:project.location}):t('{name}. Explore layouts, facilities and project details.',{name:project.name}),locale);
 const path=localizedHref(projectHref(project),locale),url=absoluteUrl(path);if(!url)return null;
 const anchors=faqAnchors(faqs);
 const faqPage=faqs.length?{'@type':'FAQPage','@id':url+'#faq',url:url+'#faq',name:t('Questions about {name}',{name:project.name}),inLanguage,isPartOf:{'@id':url},about:{'@id':url+'#place'},
  mainEntity:faqs.map((faq,i)=>({'@type':'Question','@id':url+'#'+anchors[i],url:url+'#'+anchors[i],name:faq.question,acceptedAnswer:{'@type':'Answer',text:faq.answer,url:url+'#'+anchors[i]}}))}:null;
 const site=absoluteUrl('/'),images=publicImages(project).map(imageUrl).filter(Boolean).slice(0,6);
 const low=Number(project.price)>0?Number(project.price):null,high=Number(project.priceMax)>0?Number(project.priceMax):null;
 // A listing page (a kind of WebPage) can carry offers; the project itself is the place being listed.
 const offers=low||high?{'@type':'AggregateOffer',priceCurrency:'MYR',lowPrice:low??high,highPrice:high??low,url}:null;
 const placeType={Apartment:'ApartmentComplex',Landed:'Residence'}[propertyCategory(project)]||'Place';
 const posted=typeof project.listedAt==='string'&&Number.isFinite(Date.parse(project.listedAt))?project.listedAt:null;
 return {'@context':'https://schema.org','@graph':[
 {'@type':'RealEstateListing','@id':url,name:project.name,url,description,inLanguage,isPartOf:{'@id':site+'#website'},provider:{'@id':site+'#organization'},...(posted?{datePosted:posted}:{}),...(images.length?{primaryImageOfPage:images[0]}:{}),...(offers?{offers}:{}),...(faqPage?{hasPart:{'@id':faqPage['@id']}}:{}),mainEntity:{'@type':placeType,'@id':url+'#place',name:project.name,...(images.length?{image:images}:{}),...(project.location?{address:{'@type':'PostalAddress',addressLocality:project.location,addressRegion:'Penang',addressCountry:'MY'}}:{}),containedInPlace:{'@type':'AdministrativeArea','@id':site+'#penang',name:PENANG_PLACE.name},...(Number.isFinite(project.latitude)&&Number.isFinite(project.longitude)&&Math.abs(project.latitude)<=90&&Math.abs(project.longitude)<=180?{geo:{'@type':'GeoCoordinates',latitude:project.latitude,longitude:project.longitude}}:{})}},
 {'@type':'BreadcrumbList',itemListElement:[[t('Home'),localizedHref('/',locale)],[t('Projects'),localizedHref('/projects/',locale)],[project.name,path]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:absoluteUrl(path)}))},
 ...(faqPage?[faqPage]:[])
 ]};
}
export const serializeJsonLd=data=>JSON.stringify(data).replace(/</g,'\\u003c');
