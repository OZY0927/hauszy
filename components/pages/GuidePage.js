import Link from 'next/link';
import {notFound} from 'next/navigation';
import GuideArticle from '../GuideArticle';
import JsonLd from '../JsonLd';
import Icon from '../Icon';
import {getProfile,getPublishedGuide,getPublishedProjects} from '../../lib/firestore-server';
import {guideCoverAllowed,guideFaqs,guidePath,guideProjectIds,relatedGuideProjects,validGuideSlug} from '../../lib/guides';
import {LOCALES,localizedHref,translator} from '../../lib/i18n';
import {DEFAULT_SHARE_IMAGE,LOGO_PATH,TITLE_LENGTH,TITLE_SUFFIX,absoluteUrl,organizationId,pageMetadata,profileName,profilePersonId,searchSnippet} from '../../lib/seo';

// Shared by app/(en)/guides/[slug]/page.js (English) and each language's copy (app/zh/..., app/ko/...).
// The article itself (title, summary, body, SEO fields) is stored content and is shown as written in both languages.
// Articles are written in English, so a translated copy (/zh/, /ko/) is not a separate language version for search
// engines: every copy names the English article as canonical, carries no hreflang pair, and stays out of the sitemap.
export async function generateGuideMetadata({params},locale='en'){
 const {slug}=await params;
 const guide=validGuideSlug(slug)?await getPublishedGuide(slug):null;
 if(!guide)return {title:translator(locale)('Guide unavailable'),robots:{index:false,follow:false}};
 const image=guideCoverAllowed(guide.coverUrl)?[guide.coverUrl]:[];
 const title=guide.seoTitle||guide.title;
 const meta=pageMetadata(title,searchSnippet(guide.seoDescription||guide.summary),guidePath(slug),image,{locale:'en',translations:null});
 // Search results show about 60 characters of a title: a long one goes without the " · Hauszy" suffix, so the end of
 // the guide's own title is not the part cut off.
 return {...meta,...(title.length+TITLE_SUFFIX.length>TITLE_LENGTH?{title:{absolute:title}}:{}),openGraph:{...meta.openGraph,type:'article',publishedTime:guide.publishedAt,modifiedTime:guide.updatedAt}};
}

export default async function GuidePage({params,locale='en'}){
 const t=translator(locale);
 const {slug}=await params;
 if(!validGuideSlug(slug))notFound();
 const guide=await getPublishedGuide(slug);
 if(!guide)notFound();
 const [projects,profile]=await Promise.all([
  guideProjectIds(guide).length?getPublishedProjects().then(all=>relatedGuideProjects(guide,all)).catch(()=>[]):[],
  getProfile().catch(()=>null),
 ]);
 // Guides written as "Hauszy" are credited to the agent named in the profile, so readers and search engines can see
 // who stands behind the advice. Other bylines are shown as written.
 const agent=guide.author==='Hauszy'?profileName(profile):'';
 const byline=agent?{name:agent,href:localizedHref('/about/',locale)}:null;
 const url=absoluteUrl(guidePath(slug)),home=absoluteUrl('/'),org=organizationId();
 const organization={'@type':'Organization','@id':org,name:'Hauszy',url:home,logo:{'@type':'ImageObject',url:absoluteUrl(LOGO_PATH)}};
 const faqs=guideFaqs(guide.body);
 const data=url&&{'@context':'https://schema.org','@graph':[
  {
   '@type':'Article','@id':url+'#article',
   mainEntityOfPage:url,headline:guide.title,description:guide.summary,inLanguage:LOCALES.en.htmlLang,
   datePublished:guide.publishedAt,dateModified:guide.updatedAt,
   author:agent?{'@type':'Person','@id':profilePersonId(),name:agent,url:absoluteUrl('/about/'),worksFor:{'@id':org}}:guide.author==='Hauszy'?organization:{'@type':'Person',name:guide.author},
   publisher:organization,
   image:[absoluteUrl(guideCoverAllowed(guide.coverUrl)?guide.coverUrl:DEFAULT_SHARE_IMAGE)],
   ...(guide.category&&{articleSection:guide.category}),
   ...(Array.isArray(guide.sources)&&guide.sources.length&&{citation:guide.sources.filter(x=>x?.url&&x?.label).map(x=>({'@type':'CreativeWork',name:x.label,url:x.url}))}),
  },
  {'@type':'BreadcrumbList',itemListElement:[['Home','/'],['Penang property guides','/guides/'],[guide.title,guidePath(slug)]].map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:absoluteUrl(path)}))},
  ...(faqs.length?[{'@type':'FAQPage','@id':url+'#faq',url,inLanguage:LOCALES.en.htmlLang,isPartOf:{'@id':url+'#article'},
   mainEntity:faqs.map(faq=>({'@type':'Question',name:faq.question,acceptedAnswer:{'@type':'Answer',text:faq.answer}}))}]:[]),
 ]};
 return <main className="guides-shell guide-reading">
  <JsonLd data={data}/>
  <Link href={localizedHref('/guides/',locale)} className="guide-back"><Icon name="arrowLeft"/>{t('Penang property guides')}</Link>
  {locale==='en'?<GuideArticle guide={guide} projects={projects} locale={locale} byline={byline}/>:<div lang={LOCALES.en.htmlLang}><GuideArticle guide={guide} projects={projects} locale={locale} byline={byline}/></div>}
 </main>;
}
