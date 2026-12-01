import Link from 'next/link';
import {canonicalGuideProjectHref,projectHref} from '../lib/project-links';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {GUIDE_TOOLS,guideDateLabel,guideHref,guideCoverAllowed} from '../lib/guides';
import {localizedHref,translator} from '../lib/i18n';
import Icon from './Icon';

// Article text comes from the database and is never translated; only the surrounding labels and internal links follow
// the reader's language.
function markdownComponentsFor(locale){
 const t=translator(locale);
 function MarkdownLink({href,children}){
  if(!href)return <span>{children}</span>;
  const destination=canonicalGuideProjectHref(href);
  return destination.startsWith('/')?<Link href={localizedHref(destination,locale)}>{children}</Link>:<a href={destination}>{children}</a>;
 }
 function ScrollTable({children}){
  return <div className="guide-table" role="region" aria-label={t('Article comparison table')} tabIndex={0}><table>{children}</table></div>;
 }
 return {a:MarkdownLink,h1:'h2',table:ScrollTable};
}
const MARKDOWN_COMPONENTS={};
const markdownComponents=locale=>MARKDOWN_COMPONENTS[locale]??=markdownComponentsFor(locale);

// `byline` ({name, href}) replaces the stored author with a named, linked person on the public page.
export default function GuideArticle({guide,projects=[],preview=false,locale='en',byline=null}){
 const t=translator(locale),en=locale==='en',date=value=>guideDateLabel(value,locale);
 const tools=GUIDE_TOOLS.filter(([path])=>guide.tools?.includes(path));
 const sources=(guide.sources||[]).filter(source=>source.label&&guideHref(source.url));
 return <article className="guide-article">
  <header className="guide-article-heading">
   <span className="eyebrow">{t(guide.category)}</span>
   <h1>{guide.title||t('Untitled guide')}</h1>
   <p className="guide-answer">{guide.summary}</p>
   {(guide.author||guide.publishedAt)&&<p className="guide-byline">
    {byline?<span>{en?<>By <Link href={byline.href} rel="author">{byline.name}</Link></>:<Link href={byline.href} rel="author">{t('By {author}',{author:byline.name})}</Link>}</span>:guide.author&&<span>{en?<>By {guide.author}</>:t('By {author}',{author:guide.author})}</span>}
    {guide.publishedAt&&<time dateTime={guide.publishedAt}>{date(guide.publishedAt)}</time>}
    {guide.updatedAt&&guide.publishedAt&&date(guide.updatedAt)!==date(guide.publishedAt)&&<span>{en?'Updated ':t('Updated')}<time dateTime={guide.updatedAt}>{date(guide.updatedAt)}</time></span>}
   </p>}
  </header>
  {(guideCoverAllowed(guide.coverUrl)||(preview&&guide.coverUrl?.startsWith('blob:')))&&<img className="guide-article-cover" src={guide.coverUrl} alt={guide.coverAlt||''} fetchPriority={preview?undefined:'high'}/>}
  <div className="guide-prose">
   <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents(locale)} urlTransform={guideHref} disallowedElements={['img','input']} skipHtml>{guide.body||''}</Markdown>
   {!!sources.length&&<section className="guide-article-extra" aria-labelledby="guide-sources-title">
    <h2 id="guide-sources-title">{t('Sources')}</h2>
    <ul>{sources.map((source,index)=><li key={source.url+index}><a href={source.url}>{source.label}</a>{source.checkedOn&&<small>{en?'Checked ':t('Checked')}<time dateTime={source.checkedOn}>{date(source.checkedOn)}</time></small>}</li>)}</ul>
   </section>}
   {(projects.length>0||tools.length>0)&&<section className="guide-article-extra" aria-labelledby="guide-related-title">
    <h2 id="guide-related-title">{t('Keep exploring')}</h2>
    <div className="guide-related">
     {projects.map(project=><Link key={project.id} className="project-story-pill" href={localizedHref(projectHref(project),locale)}>{en?<>View {project.name} <Icon name="arrowUpRight"/></>:<>{t('View {name}',{name:project.name})+' '}<Icon name="arrowUpRight"/></>}</Link>)}
     {tools.map(([path,name])=><Link key={path} className="project-story-pill" href={localizedHref(path,locale)}>{t(name)} <Icon name="arrowUpRight"/></Link>)}
    </div>
   </section>}
  </div>
 </article>;
}
