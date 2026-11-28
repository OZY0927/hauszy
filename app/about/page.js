import {aboutStructuredData,pageMetadata} from '../../lib/seo';
import {getProfile} from '../../lib/firestore-server';
import {safeUrl} from '../../lib/project';
import {whatsappNumber} from '../../lib/whatsapp';
import AboutJourney from '../../components/AboutJourney';
import JsonLd from '../../components/JsonLd';

const publicText=value=>typeof value==='string'?value.trim():'';
export async function generateMetadata(){
 const data=await getProfile().catch(()=>null);
 const name=publicText(data?.name);
 const title=name?`${name} | Penang Property Specialist`:'Penang Property Specialist';
 const description=name
  ? `${name}, your Hauszy specialist for Penang new launches and developer-direct projects across Penang — compare prices and book viewings.`
  : 'Your Hauszy specialist for Penang new launches and developer-direct projects across Penang Island and Seberang Perai — compare prices and book viewings.';
 return pageMetadata(title,description,'/about/',safeUrl(data?.portrait)?[data.portrait]:[]);
}
export default async function About(){
 let data={},failed=false;try{data=await getProfile()||{}}catch{failed=true}
 const name=publicText(data.name);
 const profile={
  name:name||'Your property contact',
  heading:publicText(data.heading)||'A specialist in Penang property projects',
  bio:publicText(data.bio)||'Hauszy focuses on Penang property projects — new launches and developer-direct condos and landed homes across Penang Island and Seberang Perai. Tell us your budget and preferred area, and we help you compare projects, confirm current prices and unit availability, and arrange viewings — from first shortlist to collecting your keys.',
  portrait:safeUrl(data.portrait)?data.portrait:null,
  ren:Number.isFinite(data.ren)?String(data.ren):publicText(data.ren),
  agency:publicText(data.agency),
  whatsapp:whatsappNumber(data),
 };
 const photos=Array.isArray(data.gallery)?data.gallery.filter(p=>safeUrl(p?.url)):[];
 return <>
  <JsonLd data={aboutStructuredData({...profile,name})}/>
  <AboutJourney profile={profile} photos={photos} failed={failed}/>
 </>;
}
