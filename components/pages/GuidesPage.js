import Link from 'next/link';
import Icon from '../Icon';
import {getPublishedGuides} from '../../lib/firestore-server';
import {guideCoverAllowed,guideDateLabel,guidePath} from '../../lib/guides';
import {localizedHref,translator} from '../../lib/i18n';
import {pageMetadata} from '../../lib/seo';

// Shared by app/guides/page.js (English) and app/zh/guides/page.js (Simplified Chinese).
const DESCRIPTION={
 en:'Read Hauszy’s Penang property buyer guides, condo layout comparisons and sourced project updates. Plan your budget and know what to ask before viewing.',
 zh:'Hauszy 槟城购房指南：买房须知、公寓户型比较和附来源的项目动态。先规划预算，看房前知道该问什么。',
};

export function guidesMetadata(locale='en'){
 return pageMetadata(translator(locale)('Penang Property Guides'),DESCRIPTION[locale],'/guides/',['/penang/skyline.jpg'],{locale});
}

// Guide titles, summaries and articles come from the database and stay as written; categories are fixed options.
export default async function GuidesPage({locale='en'}){
 const t=translator(locale);
 const guides=await getPublishedGuides();
 return <main className="guides-shell">
  <header className="guides-heading">
   <span className="eyebrow">{t('PENANG ISLAND & SEBERANG PERAI')}</span>
   <h1>{t('Penang property')}<br/><em>{t('guides.')}</em></h1>
   <p>{t('Know what to ask before buying, see how layouts compare, and follow updates that matter to your shortlist.')}</p>
  </header>
  {guides.length>0?<div className="guides-grid">
   {guides.map(guide=><article className="guide-card" key={guide.slug}>
    <Link href={localizedHref(guidePath(guide.slug),locale)}>
     {guideCoverAllowed(guide.coverUrl)&&<img src={guide.coverUrl} alt={guide.coverAlt||''} loading="lazy" decoding="async"/>}
     <div className="guide-card-copy"><span className="eyebrow">{t(guide.category)}</span>
      <h2>{guide.title}</h2><p>{guide.summary}</p>
      <div className="guide-card-bottom"><time dateTime={guide.publishedAt}>{guideDateLabel(guide.publishedAt,locale)}</time><span>{t('Read guide')+' '}<Icon name="arrowUpRight"/></span></div>
     </div>
    </Link>
   </article>)}
  </div>:<p className="guides-empty">{t('There are no published guides at the moment.')}</p>}
 </main>;
}
