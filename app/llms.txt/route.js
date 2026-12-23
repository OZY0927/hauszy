import {getProfile,getPublishedGuides,getPublishedProjects} from '../../lib/firestore-server';
import {GUIDE_TOOLS,guidePath} from '../../lib/guides';
import {projectHref} from '../../lib/project-links';
import {cardProject,priceText,wholeMoney} from '../../lib/project';
import {LOCALES} from '../../lib/i18n';
import {absoluteUrl,profileName,profileSameAs} from '../../lib/seo';

// /llms.txt (https://llmstxt.org): a plain Markdown map of the site for AI assistants and answer engines.
// It lists only public pages and the same published facts the pages show.
export const revalidate=86400;
const line=text=>String(text??'').replace(/\s+/g,' ').trim();

export async function GET(){
 const site=absoluteUrl('/');
 if(!site)return new Response('Not found',{status:404});
 const [projects,guides,profile]=await Promise.all([
  // A failed read should error and retry, not cache an empty list for a day.
  getPublishedProjects(),
  getPublishedGuides(),
  getProfile().catch(()=>null),
 ]);
 const agent=profileName(profile),links=profileSameAs(profile);
 const out=[
  '# Hauszy',
  '',
  '> Hauszy compares new launches and developer property projects in Penang, Malaysia, across Penang Island and Seberang Perai (the mainland). Each project page lists area, property type, tenure, unit sizes, listed price range, floor plans, facilities, maintenance fees and answers to common questions. Hauszy also publishes buyer guides and free purchase calculators.',
  '',
  `- Coverage: Penang, Malaysia only. Prices are developer list prices in Malaysian ringgit (RM) and can change; confirm before relying on them.`,
  agent?`- Agent: ${line(agent)}${profile?.agency?`, ${line(profile.agency)}`:''}${profile?.ren?` (${/^ren/i.test(String(profile.ren))?line(profile.ren):'REN '+line(profile.ren)})`:''}. Profile: ${absoluteUrl('/about/')}`:null,
  `- Languages: every page except guides is available in ${Object.values(LOCALES).map(l=>l.label||l.htmlLang).join(', ')}. Guides are written in English.`,
  links.length?`- Elsewhere: ${links.join(', ')}`:null,
  '',
  '## Guides',
  '',
  ...guides.map(g=>`- [${line(g.title)}](${absoluteUrl(guidePath(g.slug))}): ${line(g.summary)}`),
  '',
  '## Tools',
  '',
  ...GUIDE_TOOLS.map(([path,name])=>`- [${name}](${absoluteUrl(path)})`),
  '',
  '## Projects',
  '',
  `- [All Penang property projects](${absoluteUrl('/projects/')})`,
  `- [Penang project map](${absoluteUrl('/map/')}): every project on a map of Penang's districts, with the Mutiara Line LRT (under construction, target 2031), the KTM railway and the proposed Penang Transport Master Plan lines; each station lists the projects within 1 km. Proposed lines are not approved and station positions are approximate.`,
  ...projects.map(cardProject).sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(p=>{
   const facts=[p.location,p.type,p.tenure,priceText(p,wholeMoney)].map(line).filter(Boolean).join(' · ');
   return `- [${line(p.name)}](${absoluteUrl(projectHref(p))})${facts?': '+facts:''}`;
  }),
  '',
  '## Optional',
  '',
  `- [About](${absoluteUrl('/about/')})`,
  `- [Privacy](${absoluteUrl('/privacy/')})`,
  `- [Terms](${absoluteUrl('/terms/')})`,
  `- [Sitemap](${absoluteUrl('/sitemap.xml')})`,
  '',
 ];
 return new Response(out.filter(x=>typeof x==='string').join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
