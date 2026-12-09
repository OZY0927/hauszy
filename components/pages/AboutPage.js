import {aboutStructuredData,pageMetadata} from '../../lib/seo';
import {getProfile} from '../../lib/firestore-server';
import {translator} from '../../lib/i18n';
import {safeUrl} from '../../lib/project';
import {whatsappNumber} from '../../lib/whatsapp';
import AboutJourney from '../AboutJourney';
import JsonLd from '../JsonLd';

// Shared by app/(en)/about/page.js (English) and each language's copy (app/zh/..., app/ko/...).
// The name, heading and bio typed in admin are shown as written; only the fallbacks used when they are empty are translated.
const publicText=value=>typeof value==='string'?value.trim():'';
export async function generateAboutMetadata(locale='en'){
 const t=translator(locale);
 const data=await getProfile().catch(()=>null);
 const name=publicText(data?.name);
 const title=name?t('{name} · Penang Property Specialist',{name}):t('Penang Property Specialist');
 const description=name
  ? t('{name}, your Hauszy specialist for Penang new launches and developer-direct projects across Penang — compare prices and book viewings.',{name})
  : t('Your Hauszy specialist for Penang new launches and developer-direct projects across Penang Island and Seberang Perai — compare prices and book viewings.');
 return pageMetadata(title,description,'/about/',safeUrl(data?.portrait)?[data.portrait]:[],{locale});
}
export default async function AboutPage({locale='en'}){
 const t=translator(locale);
 let data={},failed=false;try{data=await getProfile()||{}}catch{failed=true}
 const name=publicText(data.name);
 const profile={
  name:name||t('Your property contact'),
  heading:publicText(data.heading)||t('A specialist in Penang property projects'),
  bio:publicText(data.bio)||t('Hauszy focuses on Penang property projects — new launches and developer-direct condos and landed homes across Penang Island and Seberang Perai. Tell us your budget and preferred area, and we help you compare projects, confirm current prices and unit availability, and arrange viewings — from first shortlist to collecting your keys.'),
  portrait:safeUrl(data.portrait)?data.portrait:null,
  ren:Number.isFinite(data.ren)?String(data.ren):publicText(data.ren),
  agency:publicText(data.agency),
  social:data.social&&typeof data.social==='object'?data.social:null,
  whatsapp:whatsappNumber(data),
 };
 const photos=Array.isArray(data.gallery)?data.gallery.filter(p=>safeUrl(p?.url)):[];
 return <>
  <JsonLd data={aboutStructuredData({...profile,name},locale)}/>
  <AboutJourney profile={profile} photos={photos} failed={failed}/>
 </>;
}
