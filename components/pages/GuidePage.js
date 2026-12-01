import Link from 'next/link';
import {notFound} from 'next/navigation';
import GuideArticle from '../GuideArticle';
import JsonLd from '../JsonLd';
import Icon from '../Icon';
import {getPublishedGuide,getPublishedProjects} from '../../lib/firestore-server';
import {guideCoverAllowed,guidePath,guideProjectIds,relatedGuideProjects,validGuideSlug} from '../../lib/guides';
import {LOCALES,localizedHref,translator} from '../../lib/i18n';
import {absoluteUrl,pageMetadata} from '../../lib/seo';

// Shared by app/(en)/guides/[slug]/page.js (English) and each language's copy (app/zh/..., app/ko/...).
// The article itself (title, summary, body, SEO fields) is stored content and is shown as written in both languages.
// Articles are written in English, so a translated copy (/zh/, /ko/) is not a separate language version for search
// engines: every copy names the English article as canonical, carries no hreflang pair, and stays out of the sitemap.
export async function generateGuideMetadata({params},locale='en'){
 const {slug}=await params;
 const guide=validGuideSlug(slug)?await getPublishedGuide(slug):null;
 if(!guide)return {title:translator(locale)('Guide unavailable'),robots:{index:false,follow:false}};
 const image=guideCoverAllowed(guide.coverUrl)?[guide.coverUrl]:[];
 const meta=pageMetadata(guide.seoTitle||guide.title,guide.seoDescription||guide.summary,guidePath(slug),image,{locale:'en',translations:null});
 return {...meta,openGraph:{...meta.openGraph,type:'article',publishedTime:guide.publishedAt,modifiedTime:guide.updatedAt}};
}

export default async function GuidePage({params,locale='en'}){
 const t=translator(locale);
 const {slug}=await params;
 if(!validGuideSlug(slug))notFound();
 const guide=await getPublishedGuide(slug);
 if(!guide)notFound();
 const projects=guideProjectIds(guide).length?relatedGuideProjects(guide,await getPublishedProjects().catch(()=>[])):[];
 const url=absoluteUrl(guidePath(slug)),home=absoluteUrl('/');
 const data=url&&{
  '@context':'https://schema.org','@type':'Article','@id':url+'#article',
  mainEntityOfPage:url,headline:guide.title,description:guide.summary,inLanguage:LOCALES.en.htmlLang,
  datePublished:guide.publishedAt,dateModified:guide.updatedAt,
  author:guide.author==='Hauszy'?{'@type':'Organization',name:'Hauszy',url:home}:{'@type':'Person',name:guide.author},
  publisher:{'@type':'Organization',name:'Hauszy',url:home},
  ...(guideCoverAllowed(guide.coverUrl)&&{image:[absoluteUrl(guide.coverUrl)]}),
 };
 return <main className="guides-shell guide-reading">
  <JsonLd data={data}/>
  <Link href={localizedHref('/guides/',locale)} className="guide-back"><Icon name="arrowLeft"/>{t('Penang property guides')}</Link>
  {locale==='en'?<GuideArticle guide={guide} projects={projects} locale={locale}/>:<div lang={LOCALES.en.htmlLang}><GuideArticle guide={guide} projects={projects} locale={locale}/></div>}
 </main>;
}
