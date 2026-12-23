import {isMediaPath} from './media.js';
import {isSafeHttpsUrl} from './secure-url.js';
import {formatDate} from './i18n.js';

export const GUIDE_CATEGORIES=['Buyer Guide','Condo Comparison','Project Update'];
export const GUIDE_TOOLS=[
 ['/tools/upfront-cash-calculator/','Upfront Cash Calculator'],
 ['/tools/loan-calculator/','Housing Loan Calculator'],
 ['/tools/loan-eligibility/','Loan Eligibility Calculator'],
 ['/tools/roi-calculator/','Rental Yield & ROI Calculator'],
];
export const guidePath=slug=>`/guides/${slug}/`;
export const validGuideSlug=slug=>typeof slug==='string'&&slug.length<=80&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
export const suggestGuideSlug=title=>title.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80).replace(/-$/,'');
// English keeps its original formatting; other languages use the shared formatter ("2026年11月20日").
export const guideDateLabel=(date,locale='en')=>locale==='en'?new Date(date).toLocaleDateString('en-MY',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Kuala_Lumpur'}):formatDate(date,locale,{day:'numeric',month:'long',year:'numeric'});
export const guideCoverAllowed=url=>isMediaPath(url)||isSafeHttpsUrl(url)||(typeof url==='string'&&/^\/penang\/[a-z0-9-]+\.(?:jpg|webp|png)$/i.test(url));

const validProjectId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(id);
// Older drafts and publications saved one project. An explicit empty list clears that selection.
const projectIdList=guide=>guide?.projectIds??(guide?.projectId?[guide.projectId]:[]);
export function guideProjectIds(guide){
 const ids=projectIdList(guide);
 return Array.isArray(ids)?[...new Set(ids.filter(validProjectId))]:[];
}

export function relatedGuideProjects(guide,publishedProjects){
 const byId=new Map(publishedProjects.map(project=>[project.id,project]));
 return guideProjectIds(guide).map(id=>byId.get(id)).filter(Boolean);
}

// Markdown anchors can point to the Hauszy site or to a fully qualified HTTPS reference.
export function guideHref(value){
 if(isSafeHttpsUrl(value))return value;
 if(typeof value!=='string'||/[\u0000-\u0020\u007f\\]/.test(value))return '';
 if(/^\/(?!\/)/.test(value)||/^#[\w-]+$/.test(value))return value;
 return '';
}

function inputText(value,limit,label){
 if(value==null)return '';
 if(typeof value!=='string'||value.trim().length>limit)throw Error(`Keep ${label} under ${limit.toLocaleString('en-MY')} characters.`);
 return value.trim();
}

function normalizeSources(rows,publishing){
 if(!Array.isArray(rows)||rows.length>12)throw Error('Use up to 12 sources.');
 return rows.map(row=>{
  const label=inputText(row?.label,120,'each source label');
  const url=inputText(row?.url,4096,'each source URL');
  const checkedOn=inputText(row?.checkedOn,10,'each source date');
  if(url&&!isSafeHttpsUrl(url))throw Error('Source links must start with https://.');
  if(checkedOn&&(!/^\d{4}-\d{2}-\d{2}$/.test(checkedOn)||!Number.isFinite(Date.parse(checkedOn))||new Date(checkedOn).toISOString().slice(0,10)!==checkedOn))throw Error('Enter a valid source check date.');
  if(publishing&&(label||url||checkedOn)&&(!label||!url))throw Error('Give each source a label and a URL before publishing.');
  return {label,url,checkedOn};
 }).filter(source=>source.label||source.url||source.checkedOn);
}

export function guideContent(form,publishing){
 const title=inputText(form.title,120,'the title');
 const summary=inputText(form.summary,320,'the short answer');
 const body=inputText(form.body,40000,'the article');
 const author=inputText(form.author,100,'the author name');
 const seoTitle=inputText(form.seoTitle,80,'the search title');
 const seoDescription=inputText(form.seoDescription,180,'the search description');
 if(!title)throw Error('Enter a title.');
 if(publishing&&(!summary||!body||!author))throw Error('Add a short answer, article body and author before publishing.');
 if(!GUIDE_CATEGORIES.includes(form.category))throw Error('Choose an article category.');
 const coverUrl=inputText(form.coverUrl,4096,'the cover URL');
 const coverAlt=inputText(form.coverAlt,180,'the cover description');
 if(coverUrl&&!guideCoverAllowed(coverUrl))throw Error('Upload a cover or use a valid HTTPS image URL.');
 if(publishing&&coverUrl&&!coverAlt)throw Error('Describe the cover photo before publishing.');
 const projectIds=projectIdList(form);
 if(!Array.isArray(projectIds)||projectIds.some(id=>!validProjectId(id)))throw Error('Choose related projects from the list.');
 const tools=GUIDE_TOOLS.filter(([path])=>Array.isArray(form.tools)&&form.tools.includes(path)).map(([path])=>path);
 return {title,summary,body,author,seoTitle,seoDescription,category:form.category,coverUrl,coverAlt,projectIds:[...new Set(projectIds)],tools,sources:normalizeSources(form.sources||[],publishing)};
}

export const GUIDE_IMPORT_FIELDS=['slug','title','category','summary','body','author','seoTitle','seoDescription','coverUrl','coverAlt','projectIds','tools','sources'];

// Turns one pasted JSON article into editor fields. Omitted fields are cleared, so the
// result matches the JSON exactly; the content is checked with the same rules as saving.
export function parseGuideJson(text){
 let data;
 try{data=JSON.parse(text)}catch{throw Error('That is not valid JSON. Check for missing quotes or commas.')}
 if(Array.isArray(data)){if(data.length!==1)throw Error('Import one article at a time.');data=data[0]}
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Paste one article as a JSON object, for example {"title": "…", "body": "…"}.');
 const unknown=Object.keys(data).filter(key=>!GUIDE_IMPORT_FIELDS.includes(key));
 const textValue=key=>data[key]==null?'':data[key];
 const form={
  title:textValue('title'),category:data.category??GUIDE_CATEGORIES[0],summary:textValue('summary'),body:textValue('body'),
  author:data.author??'Hauszy',seoTitle:textValue('seoTitle'),seoDescription:textValue('seoDescription'),
  coverUrl:textValue('coverUrl'),coverAlt:textValue('coverAlt'),
  projectIds:data.projectIds??[],tools:data.tools??[],sources:data.sources??[],
 };
 if(!Array.isArray(form.tools)||form.tools.some(tool=>!GUIDE_TOOLS.some(([path])=>path===tool)))throw Error(`tools must list calculator paths: ${GUIDE_TOOLS.map(([path])=>path).join(', ')}.`);
 const content=guideContent(form,false);
 const slug=data.slug==null||data.slug===''?suggestGuideSlug(content.title):data.slug;
 if(!validGuideSlug(slug))throw Error('slug must use lowercase letters, numbers and single hyphens.');
 return {form:{...content,slug},unknown};
}

export function guideRecords({slug,form,current,action,now}){
 if(!validGuideSlug(slug))throw Error('Use an article URL with lowercase letters, numbers and single hyphens.');
 const publishing=action==='publish';
 const content=guideContent(action==='withdraw'?current:form,publishing);
 const publishedAt=current?.publishedAt||(publishing?now:'');
 const hasDraftChanges=action==='draft'&&current?.isPublished===true;
 const draft={...content,isPublished:publishing||hasDraftChanges,hasDraftChanges,publishedAt,updatedAt:now,revision:(current?.revision||0)+1};
 const publication=publishing?{...content,status:'Published',publishedAt,updatedAt:now}:action==='withdraw'?{status:'Withdrawn'}:null;
 return {draft,publication};
}

// Every public article comes from the guidePublications collection; withdrawn ones are skipped.
export function publishedGuides(publications){
 return publications
  .filter(guide=>validGuideSlug(guide.slug)&&guide.status==='Published'&&guide.title&&guide.summary&&guide.body)
  .sort((a,b)=>String(b.publishedAt||'').localeCompare(String(a.publishedAt||''))||a.title.localeCompare(b.title));
}

// Question headings in an article ("## Can foreigners buy property in Penang?") and the text under each, as
// plain text, for FAQPage markup. Only visible article text is used; tables are left out because they read
// badly as a spoken or quoted answer.
const plainMarkdown=text=>text
 .replace(/!\[[^\]]*\]\([^)]*\)/g,'')
 .replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
 .replace(/(\*\*|__|\*|_|`)(.+?)\1/g,'$2')
 .replace(/^\s*(?:[-*+]|\d+[.)])\s+/,'')
 .replace(/^>\s?/,'')
 .trim();
export function guideFaqs(body){
 const faqs=[];let current=null;
 for(const line of String(body||'').split(/\r?\n/)){
  const heading=line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
  if(heading){
   if(current?.answer.length)faqs.push({question:current.question,answer:current.answer.join(' ')});
   const question=plainMarkdown(heading[1]);
   current=question.endsWith('?')||question.endsWith('？')?{question,answer:[]}:null;
   continue;
  }
  if(!current||/^\s*\|/.test(line))continue;
  const text=plainMarkdown(line);
  if(text&&!/^[-:|\s]+$/.test(text))current.answer.push(text);
 }
 if(current?.answer.length)faqs.push({question:current.question,answer:current.answer.join(' ')});
 return faqs;
}
