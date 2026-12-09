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
import Header from './Header';
import PublicScrollScript from './PublicScrollScript';
import SiteIntro from './SiteIntro';
import Motion from './Motion';
import Footer from './Footer';
import GoogleAnalytics from './GoogleAnalytics';
import ProjectActivity from './ProjectActivity';
import ImageGuard from './ImageGuard';
import BackgroundMusic from './SiteBackgroundMusic';
import ProjectNavigationLoading from './ProjectNavigationLoading';
import {LOCALES,localize} from '../lib/i18n';
import {TITLE_SUFFIX,getSiteUrl} from '../lib/seo';

// The whole public document, shared by every root layout: app/(en)/layout.js (English, unprefixed URLs) and one per
// other language in app/<locale>/layout.js. Separate root layouts let the server send the right <html lang> for each
// language, which crawlers that don't run JavaScript rely on.
const siteUrl=getSiteUrl();
const DEFAULTS={
 en:{title:'Hauszy — Penang Property & New Launches',description:'Explore Penang properties with Hauszy. Compare homes, commercial spaces and industrial projects across Penang Island and Seberang Perai.'},
};
export function siteMetadata(locale='en'){
 const {title,description}=localize(DEFAULTS.en,locale);
 return {...(siteUrl?{metadataBase:new URL(siteUrl)}:{}),...(process.env.GOOGLE_SITE_VERIFICATION?{verification:{google:process.env.GOOGLE_SITE_VERIFICATION}}:{}),title:{default:title,template:'%s'+TITLE_SUFFIX},description};
}

export default function SiteDocument({locale='en',children}){
 // data-unspaced: the language is written without word spaces (Chinese, Japanese). Its headings ignore the English
 // two-row <br/> splits and wrap by width instead (see app/globals.css), so short headings sit on one row.
 // data-untracked: the script (CJK, Hangul) takes no Latin letter-spacing and needs roomier heading line-height.
 return <html lang={LOCALES[locale].htmlLang} data-unspaced={LOCALES[locale].space===''?'':undefined} data-untracked={LOCALES[locale].tracking?undefined:''} data-scroll-behavior="smooth"><head><link rel="preload" as="image" href="/images/loading/tree.webp" fetchPriority="high"/></head><body><PublicScrollScript/><ProjectNavigationLoading/><SiteIntro/><Header/>{children}<Motion/><Footer/><GoogleAnalytics/><ProjectActivity/><ImageGuard/><BackgroundMusic/></body></html>;
}
