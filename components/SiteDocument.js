import '../app/globals.css';
import '../app/ui-utilities.css';
import 'leaflet/dist/leaflet.css';
import '../app/typography.css';
import '../app/home-redesign.css';
import '../app/project-listing.css';
import '../app/catalog-controls.css';
import '../app/project-entry.css';
import '../app/project-typography.css';
import '../app/project-interactions.css';
import '../app/project-glass.css';
import '../app/project-gallery.css';
import '../app/project-details.css';
import '../app/project-dialogs.css';
import '../app/guides.css';
import '../app/developers.css';
import '../app/map.css';
import '../app/listing-display.css';
import Header from './Header';
import PublicScrollScript from './PublicScrollScript';
import SiteIntro from './SiteIntro';
import Motion from './Motion';
import Footer from './Footer';
import GoogleAnalytics from './GoogleAnalytics';
import ProjectActivity from './ProjectActivity';
import ImageGuard from './ImageGuard';
import AdVisit from './AdVisit';
import BackgroundMusic from './SiteBackgroundMusic';
import ProjectNavigationLoading from './ProjectNavigationLoading';
import PageNavigationLoading from './PageNavigationLoading';
import {LOCALES,localize} from '../lib/i18n';
import {TITLE_SUFFIX,getSiteUrl} from '../lib/seo';

// The whole public document, shared by every root layout: app/(en)/layout.js (English, unprefixed URLs) and one per
// other language in app/<locale>/layout.js. Separate root layouts let the server send the right <html lang> for each
// language, which crawlers that don't run JavaScript rely on.
const siteUrl=getSiteUrl();
const DEFAULTS={
 en:{title:'Hauszy — Penang Property & New Launches',description:'Explore Penang properties with Hauszy. Compare homes, commercial spaces and industrial projects across Penang Island and Seberang Perai.'},
};
// Search Console and Bing Webmaster Tools ownership checks, set in the hosting environment.
const verification={
 ...(process.env.GOOGLE_SITE_VERIFICATION?{google:process.env.GOOGLE_SITE_VERIFICATION}:{}),
 ...(process.env.BING_SITE_VERIFICATION?{other:{'msvalidate.01':process.env.BING_SITE_VERIFICATION}}:{}),
};
export function siteMetadata(locale='en'){
 const {title,description}=localize(DEFAULTS.en,locale);
 return {...(siteUrl?{metadataBase:new URL(siteUrl)}:{}),...(Object.keys(verification).length?{verification}:{}),title:{default:title,template:'%s'+TITLE_SUFFIX},description,
  applicationName:'Hauszy',category:'real estate',creator:'Hauszy',publisher:'Hauszy',
  // Large image previews and full snippets in Google Search and Discover; pages that must stay out (admin, 404) set noindex themselves.
  robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},
  // The phone number on the page is the agent's WhatsApp; let it stay a normal link rather than an auto-detected one.
  formatDetection:{telephone:false,address:false,email:false},
  // Regional targeting hints read by Bing and some local search tools (Penang is MY-07).
  other:{'geo.region':'MY-07','geo.placename':'Penang, Malaysia','geo.position':'5.4145;100.3292','ICBM':'5.4145, 100.3292'},
 };
}
// Browser toolbar and status bar colour on phones, matching the page background.
export const siteViewport={themeColor:'#FCF8F2',colorScheme:'light'};

export default function SiteDocument({locale='en',children}){
 // data-unspaced: the language is written without word spaces (Chinese, Japanese). Its headings ignore the English
 // two-row <br/> splits and wrap by width instead (see app/globals.css), so short headings sit on one row.
 // data-untracked: the script (CJK, Hangul) takes no Latin letter-spacing and needs roomier heading line-height.
 return <html lang={LOCALES[locale].htmlLang} data-unspaced={LOCALES[locale].space===''?'':undefined} data-untracked={LOCALES[locale].tracking?undefined:''} data-scroll-behavior="smooth"><head><link rel="preload" as="font" type="font/woff2" href="/fonts/manrope-latin.woff2" crossOrigin=""/><link rel="preload" as="image" href="/images/loading/tree.webp" fetchPriority="high"/></head><body><AdVisit/><PublicScrollScript/><PageNavigationLoading/><ProjectNavigationLoading/><SiteIntro/><Header/>{children}<Motion/><Footer/><GoogleAnalytics/><ProjectActivity/><ImageGuard/><BackgroundMusic/></body></html>;
}
