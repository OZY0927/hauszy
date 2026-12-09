import Link from 'next/link';
import CookiePreferences from '../CookiePreferences';
import {localeInfo,localize,localizedHref,translator} from '../../lib/i18n';
import {rich} from '../../lib/rich';
import {pageMetadata} from '../../lib/seo';
import {getProfile} from '../../lib/firestore-server';
import {GOOGLE_ADS_ID} from '../../lib/analytics';

// Shared by app/(en)/privacy/page.js (English) and each language's copy (app/zh/..., app/ko/...). Every heading and
// paragraph is a whole dictionary entry (links are {placeholders}), so each language translates full paragraphs.
// The English version prevails; translated copies say so.
const COPY={
 en:['Privacy Notice','How Hauszy handles enquiries, saved projects, analytics preferences and third-party services.'],
};
export const TRANSLATION_NOTICE='This translation is for reference only. If it differs from the English version, the English version prevails.';
const external=(href,label)=><a href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
// [heading, paragraphs]. 'cookies' marks where the cookie preferences control sits.
const SECTIONS=[
 ['Enquiries and viewing requests',['Enquiry and viewing forms send your name, phone number, optional email address, selected project, preferred viewing details and note through our server to the property team’s Telegram bot. Telegram and the recipient process and retain the message under their own practices; form contents are not saved to our website database. The separate WhatsApp now button prepares a message in WhatsApp, which you send yourself. Do not include identity documents, bank account details or other sensitive information in your note.']],
 ['Calculator inputs',['Calculations run in your browser. Our website does not submit your income, debt commitments or calculator answers to our database or include them in the analytics events we implement. Results are estimates for planning.']],
 ['Browser storage',['Saved project IDs and your analytics choice are stored in this browser. You can remove saved projects using the save buttons or clear site data in your browser settings. Admin sign-in uses Firebase Authentication session storage, and the admin interface can store legacy dropdown preferences locally.']],
 ['Optional project analytics',['After you accept analytics, we count project-link clicks, project page views, floor-plan opens and contact-button clicks. We store daily totals by project and interaction type in Supabase. These totals do not contain visitor identifiers, IP addresses, query strings, form answers or message contents. They measure interactions rather than unique visitors or confirmed enquiries. Requests pass through our hosting providers, which may keep technical security logs. Rejecting analytics stops these optional counts.']],
 ['Optional Google Analytics',['cookies',
  'Google Analytics loads only after you accept analytics. It measures page visits using cookies and technical information such as browser, device and network information. Our page-view events use page paths without query strings or fragments and generic page titles. We disable Google signals and advertising personalization in our tag configuration. We do not implement remarketing, enhanced conversions, form tracking or enquiry-message tracking.',
  'You can reject analytics or withdraw permission using the cookie preferences control on this page. Rejecting does not prevent you from browsing. Your choice is saved locally; clearing browser storage resets it. Withdrawal stops future collection by our tag and attempts to remove its first-party analytics cookies. It does not delete data already received by Google.',
  'Google explains its processing at {partners}. You may also use the {optout}.']],
 ['Hosting, maps and external media',[
  'Website hosting providers may process technical request and security logs. Cloudflare Web Analytics, when enabled by our hosting configuration, collects page-view and performance metrics separately from optional Google Analytics. Firebase serves public project content, provides admin authentication and may serve older images. Supabase Storage stores and serves new project, profile and gallery images. Publicly uploaded website media can be viewed by anyone with its URL. OpenStreetMap receives requests when project map tiles load; external image providers receive image requests. These services may receive your IP address and request metadata even when optional analytics is rejected. External links, including WhatsApp and social media, are governed by their providers’ policies. Service providers may process information outside Malaysia.',
  'When you select a nearby-place category, our server queries Private.coffee\'s Overpass service using the project\'s public map coordinates. The query does not include your device location, enquiry details or browser identifiers. Results are cached to reduce repeated requests. See {overpass} for its handling of server request metadata.']],
 ['Questions and requests',['For questions, corrections or requests relating to information you sent, contact {contact}. Information you send directly to the agent is handled outside this website. Ask the recipient about retention or deletion; separate provider policies apply to provider-held data.']],
];

// With Google Ads measurement switched on (NEXT_PUBLIC_GOOGLE_ADS_ID), the Google Analytics section describes it too.
export const ADS_HEADING='Optional Google Analytics and Google Ads measurement';
export const ADS_PARAGRAPH='Google Analytics and Google Ads measurement load only after you accept. They measure page visits, and whether a visit that started from one of our Google ads led to an enquiry, using cookies and technical information such as browser, device and network information. Our page-view events use page paths without query strings or fragments and generic page titles. When you send an enquiry form or tap a WhatsApp button, we record only that it happened, never your name, number or message. We disable Google signals and advertising personalization, and we do not use remarketing or enhanced conversions.';
const sections=ads=>ads?SECTIONS.map(([heading,paragraphs])=>heading==='Optional Google Analytics'?[ADS_HEADING,['cookies',ADS_PARAGRAPH,...paragraphs.slice(2)]]:[heading,paragraphs]):SECTIONS;
export function privacyMetadata(locale='en'){const [title,description]=localize(COPY.en,locale);return pageMetadata(title,description,'/privacy/',[],{locale})}
export default async function PrivacyPage({locale='en'}){
 const t=translator(locale),profile=await getProfile().catch(()=>null);
 const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile?.email||'')?profile.email:null;
 const about=label=><Link href={localizedHref('/about/',locale)}>{t(label)}</Link>;
 const links={
  partners:external('https://policies.google.com/technologies/partner-sites',t('How Google uses information from sites that use its services')),
  optout:external('https://tools.google.com/dlpage/gaoptout',t('Google Analytics browser opt-out')),
  overpass:external('https://overpass.private.coffee/#privacy-policy',t('Private.coffee\'s service and privacy information')),
  contact:email?<a href={`mailto:${email}`}>{email}</a>:about('the website contact listed on About Me'),
 };
 return <main className="policy-page"><div className="eyebrow">{t('YOUR INFORMATION')}</div><h1>{t('Privacy notice')}</h1><p>{t(GOOGLE_ADS_ID?'Updated 9 December 2026':'Updated 12 November 2026')}</p>
  {locale!=='en'&&<p>{t(TRANSLATION_NOTICE)}</p>}
  <p>{t('Hauszy is a property information and enquiry website.')+localeInfo(locale).space}{profile?.name?t('Your website contact is {name}.',{name:profile.name}):rich(t('Find the website contact on our {about}.'),{about:about('About Me page')})}</p>
  {sections(GOOGLE_ADS_ID).map(([heading,paragraphs])=>[<h2 key={heading}>{t(heading)}</h2>,...paragraphs.map(text=>text==='cookies'?<CookiePreferences key={text}/>:<p key={text}>{rich(t(text),links)}</p>)])}
 </main>;
}
