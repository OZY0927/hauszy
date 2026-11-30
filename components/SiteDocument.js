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
import {LOCALES} from '../lib/i18n';
import {getSiteUrl} from '../lib/seo';

// The whole public document, shared by the two root layouts: app/(en)/layout.js (English, unprefixed URLs) and
// app/zh/layout.js (Simplified Chinese). Separate root layouts let the server send the right <html lang> for each
// language, which crawlers that don't run JavaScript rely on.
const siteUrl=getSiteUrl();
const DEFAULTS={
 en:{title:'Hauszy — Penang Property & New Launches',description:'Explore Penang properties with Hauszy. Compare homes, commercial spaces and industrial projects across Penang Island and Seberang Perai.'},
 zh:{title:'Hauszy｜槟城房产与新盘',description:'Hauszy 带你看槟城房产：比较槟岛与威省的新盘、公寓、有地住宅、商业及工业项目，查看价格、户型和地契。'},
};
export function siteMetadata(locale='en'){
 const {title,description}=DEFAULTS[locale];
 return {...(siteUrl?{metadataBase:new URL(siteUrl)}:{}),...(process.env.GOOGLE_SITE_VERIFICATION?{verification:{google:process.env.GOOGLE_SITE_VERIFICATION}}:{}),title:{default:title,template:'%s · Hauszy'},description};
}

export default function SiteDocument({locale='en',children}){
 return <html lang={LOCALES[locale].htmlLang} data-scroll-behavior="smooth"><head><link rel="preload" as="image" href="/images/loading/tree.webp" fetchPriority="high"/></head><body><PublicScrollScript/><ProjectNavigationLoading/><SiteIntro/><Header/>{children}<Motion/><Footer/><GoogleAnalytics/><ProjectActivity/><ImageGuard/><BackgroundMusic/></body></html>;
}
