'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import Icon from './Icon';
import {LOCALES,localizedHref,switchLocalePath} from '../lib/i18n';
import {useLocale} from '../lib/use-locale';

const GUIDE_LINK=['/guides','list','Buyer guides','Compare projects and prepare for a viewing'];
const DEVELOPERS_LINK=['/developers','building','Developers','See who builds Penang’s new homes'];
const TOOLS=[
 ['/tools/loan-calculator','calculator','Loan calculator','Plan your monthly repayments'],
 ['/tools/upfront-cash-calculator','wallet','Upfront cash','Understand your starting costs'],
 ['/tools/loan-eligibility','shieldCheck','Loan eligibility','Estimate your borrowing range'],
 ['/tools/roi-calculator','trendingUp','ROI calculator','Explore your potential returns'],
];
const PAGES=[['/','Home'],['/projects','Penang projects'],['/about','About me']];

export default function Header(){
 const path=usePathname(),{locale,t}=useLocale(),href=h=>localizedHref(h,locale);
 // Active state compares English paths, so /zh/ and /ko/ highlight Home just like /.
 const here=localizedHref(path,'en');
 const drawer=useRef(null),tools=useRef(null),languages=useRef(null),trigger=useRef(null),hoveringTools=useRef(false),hoveringLanguages=useRef(false),header=useRef(null),compact=useRef(null);
 const [open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false),[expanded,setExpanded]=useState(false);
 const collapsed=scrolled&&!expanded&&!open;
 // Where the page stood when the bar last opened: the scroll handler measures from here.
 const expandedY=useRef(0);
 useEffect(()=>{if(expanded)expandedY.current=window.scrollY},[expanded]);
 const active=link=>link==='/'?here==='/':here===link||here.startsWith(link+'/');
 const close=()=>drawer.current?.close();
 const show=()=>{tools.current.open=false;drawer.current.showModal();drawer.current.querySelector('button').focus();setOpen(true)};
 useEffect(()=>{
  let frame=0;
  // Collapse only after a deliberate scroll. On phones the address bar showing or hiding, a fling settling, or the
  // viewport-sized pinned sections mid-page resizing all nudge scrollY by a few pixels right after a tap, which used
  // to shut the bar before the menu button could be reached.
  const update=()=>{frame=0;const y=window.scrollY;setScrolled(y>80);if(Math.abs(y-expandedY.current)>48&&!header.current?.querySelector(':focus-visible'))setExpanded(false)};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const outside=e=>{if(tools.current&&!tools.current.contains(e.target))tools.current.open=false;if(languages.current&&!languages.current.contains(e.target))languages.current.open=false;if(!header.current?.contains(e.target))setExpanded(false)};
  const escape=e=>{if(e.key==='Escape'&&tools.current?.open){tools.current.open=false;tools.current.querySelector('summary').focus()}else if(e.key==='Escape'&&!drawer.current?.open){setExpanded(false);if(window.scrollY>80)requestAnimationFrame(()=>compact.current?.focus())}};
  update();window.addEventListener('scroll',schedule,{passive:true});document.addEventListener('click',outside);document.addEventListener('keydown',escape);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);document.removeEventListener('click',outside);document.removeEventListener('keydown',escape)};
 },[]);
 useEffect(()=>{drawer.current?.close();if(tools.current)tools.current.open=false;if(languages.current)languages.current.open=false;setExpanded(false);setScrolled(false)},[path]);
 useEffect(()=>{if(!open)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[open]);
 // Every language is listed as a real link, so crawlers find each version of the page.
 const languageLinks=onClick=>Object.entries(LOCALES).map(([code,{htmlLang,label}])=><Link prefetch={false} key={code} href={switchLocalePath(path,code)} hrefLang={htmlLang} lang={htmlLang} aria-current={code===locale?'true':undefined} onClick={onClick}>{label}</Link>);
 const brand=<Link prefetch={false} className="logo hz-brand" href={href('/')} aria-label={t('Hauszy home')}>hauszy</Link>;
 return <>
  <header ref={header} data-project-page={/^\/projects\/[^/]+/.test(here)?'':undefined} className={'hz-header'+(scrolled?' is-scrolled':'')+(collapsed?' is-collapsed':'')+(scrolled&&!collapsed?' is-expanded':'')} onPointerEnter={e=>{if(e.pointerType==='mouse')setExpanded(true)}} onPointerLeave={e=>{if(e.pointerType==='mouse'&&!header.current.querySelector(':focus-visible')){setExpanded(false);tools.current.open=false}}} onFocusCapture={e=>{if(e.target!==compact.current)setExpanded(true)}} onBlurCapture={e=>{if(!header.current.contains(e.relatedTarget))setExpanded(false)}}>
   <button ref={compact} type="button" className="hz-compact-logo" aria-label={t('Expand navigation')} aria-expanded={!collapsed} aria-controls="hauszy-expanded-navigation" tabIndex={collapsed?0:-1} inert={!collapsed} onClick={()=>{setExpanded(true);requestAnimationFrame(()=>trigger.current?.focus())}}>hauszy</button>
   <div id="hauszy-expanded-navigation" className="hz-expanded-bar" inert={collapsed}>
   <button ref={trigger} type="button" className="hz-menu-button" aria-label={t('Open navigation menu')} aria-expanded={open} aria-controls="hauszy-navigation-panel" onClick={show}><span/><span/></button>
   <nav className="hz-primary" aria-label={t('Primary navigation')}>
    <Link prefetch={false} className="hz-nav-link" href={href('/')} aria-current={active('/')?'page':undefined}>{t('Home')}</Link>
    <Link prefetch={false} className="hz-nav-link" href={href('/projects')} aria-current={active('/projects')?'page':undefined}>{t('Penang projects')}</Link>
    {brand}
    <details className="hz-tools" ref={tools} onPointerEnter={e=>{if(e.pointerType==='mouse'){hoveringTools.current=true;tools.current.open=true}}} onPointerLeave={e=>{if(e.pointerType==='mouse'){hoveringTools.current=false;if(!tools.current.contains(document.activeElement))tools.current.open=false}}}>
     <summary onClick={e=>{if(hoveringTools.current&&e.detail>0)e.preventDefault()}} className="hz-nav-link" aria-current={here.startsWith('/tools/')||active('/developers')||active('/guides')?'true':undefined}>{t('Property tools')} <Icon name="chevronDown"/></summary>
     <div className="hz-tools-popover"><span className="hz-menu-label">{t('PLAN YOUR NEXT MOVE')}</span>{[...TOOLS,DEVELOPERS_LINK,GUIDE_LINK].map(([link,icon,label,description])=><Link prefetch={false} key={link} href={href(link)} aria-current={active(link)?'page':undefined} onClick={()=>tools.current.open=false}><Icon name={icon}/><span><strong>{t(label)}</strong><small>{t(description)}</small></span><Icon name="arrowUpRight"/></Link>)}</div>
    </details>
    <Link prefetch={false} className="hz-nav-link" href={href('/about')} aria-current={active('/about')?'page':undefined}>{t('About me')}</Link>
   </nav>
   <div className="hz-header-end">
    <details className="hz-lang-menu" ref={languages} onPointerEnter={e=>{if(e.pointerType==='mouse'){hoveringLanguages.current=true;languages.current.open=true}}} onPointerLeave={e=>{if(e.pointerType==='mouse'){hoveringLanguages.current=false;if(!languages.current.contains(document.activeElement))languages.current.open=false}}}><summary onClick={e=>{if(hoveringLanguages.current&&e.detail>0)e.preventDefault()}} className="hz-lang" aria-label={t('Language')+': '+LOCALES[locale].label}><Icon name="globe"/>{LOCALES[locale].short}</summary><div className="hz-lang-popover">{languageLinks(()=>languages.current.open=false)}</div></details>
    <Link prefetch={false} className="hz-header-cta" href={href('/projects')}><span className="hz-cta-label">{t('Find your space')}</span><span className="hz-cta-short">{t('Explore')}</span><Icon name="chevronRight"/></Link>
   </div>
   </div>
  </header>
  <dialog id="hauszy-navigation-panel" className="hz-drawer" ref={drawer} aria-label={t('Explore Hauszy')} onKeyDown={e=>{if(e.key!=='Tab')return;const items=[...drawer.current.querySelectorAll('a[href],button')].filter(el=>el.getClientRects().length),first=items[0],last=items[items.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===drawer.current)){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}} onClose={()=>{setOpen(false);trigger.current?.focus()}} onClick={e=>{if(e.target!==drawer.current)return;const rect=drawer.current.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close()}}>
   <div className="hz-drawer-top"><button type="button" className="hz-menu-button hz-close" aria-label={t('Close navigation menu')} onClick={close}><Icon name="x"/></button><Link prefetch={false} className="logo" href={href('/')} onClick={close} aria-label={t('Hauszy home')}>hauszy</Link></div>
   <nav className="hz-drawer-languages" aria-label={t('Language')}>{languageLinks(close)}</nav>
   <nav className="hz-drawer-pages" aria-label={t('All pages')}>{PAGES.map(([link,label])=><Link prefetch={false} key={link} href={href(link)} onClick={close} aria-current={active(link)?'page':undefined}>{t(label)}<span><Icon name="chevronRight"/></span></Link>)}</nav>
   <div className="hz-drawer-tools"><span className="hz-menu-label">{t('PROPERTY TOOLS')}</span><nav aria-label={t('Property tools and guides')}>{[...TOOLS,DEVELOPERS_LINK,GUIDE_LINK].map(([link,icon,label])=><Link prefetch={false} key={link} href={href(link)} onClick={close} aria-current={active(link)?'page':undefined}><Icon name={icon}/>{t(label)}<Icon name="arrowUpRight"/></Link>)}</nav></div>
   <div className="hz-drawer-bottom"><span className="hz-menu-label">{t('PENANG ISLAND & MAINLAND')}</span><p>{t('Your next move.')}<br/><em>{t('A little closer.')}</em></p><Link prefetch={false} href={href('/about')} onClick={close}>{t('Meet your property contact')} <Icon name="arrowUpRight"/></Link></div>
  </dialog>
 </>;
}
