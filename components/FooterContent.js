'use client';
import Link from 'next/link';
import SiteSounds from './SiteSounds';
import Icon from './Icon';
import SocialIcon from './SocialIcon';
import {localizedHref} from '../lib/i18n';
import {useLocale} from '../lib/use-locale';

const TOOLS=[['/guides/','list','Penang Property Guides'],['/tools/loan-calculator','calculator','Loan Calculator'],['/tools/upfront-cash-calculator','wallet','Upfront Cash Calculator'],['/tools/loan-eligibility','shieldCheck','Loan Eligibility (DSR)'],['/tools/roi-calculator','trendingUp','ROI Calculator']];
const EXPLORE=[['/','home','Home'],['/projects','building','Penang projects'],['/about','badgeCheck','About me'],['/privacy/',null,'Privacy notice'],['/terms/',null,'Website terms']];
const DISCLAIMER='Hauszy is an independent property marketing website operated by a real estate negotiator under {agency}, authorised to market the featured developers’ properties. This is not an official developer website. Project details, images, prices and availability are provided for general information and may change. Please contact us to confirm the latest information.';

export default function FooterContent({agent,contact,social,agency,year}){
 const {locale,t}=useLocale(),href=h=>localizedHref(h,locale);
 return <><div className="footer-main">
    <nav className="footer-col" aria-label={t('Explore')}><h2>{t('Explore')}</h2><ul>{EXPLORE.map(([link,icon,label])=><li key={link}><Link prefetch={false} href={href(link)}>{icon&&<Icon name={icon}/>}{t(label)}</Link></li>)}</ul></nav>
    <nav className="footer-col" aria-label={t('Tools')}><h2>{t('Tools')}</h2><ul>{TOOLS.map(([link,icon,label])=><li key={link}><Link prefetch={false} href={href(link)}><Icon name={icon}/>{t(label)}</Link></li>)}</ul></nav>
    <div className="footer-col"><h2>{t('Get in touch')}</h2>{agent&&<p className="footer-agent"><strong>{agent.name||t('Your property partner')}</strong><span>{agent.credentials}</span></p>}
      {contact.length?<ul>{contact.map(c=>{const label=c.translate?t(c.label):c.label;return <li key={c.icon}>{c.href?<a href={c.href} {...(c.external?{target:'_blank',rel:'noopener noreferrer'}:{})}><Icon name={c.icon}/>{label}</a>:<span><Icon name={c.icon}/>{label}</span>}</li>})}</ul>:<p>{t('Contact details coming soon.')}</p>}{social.length>0&&<ul className="footer-social" aria-label={t('Social media')}>{social.map(({key,label,href:url})=><li key={key}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${t(label)} ${t('(opens in a new tab)')}`} title={t(label)}><SocialIcon name={key}/></a></li>)}</ul>}</div>
  </div><div className="footer-signature"><Link prefetch={false} href={href('/')} className="footer-wordmark" aria-label={t('Hauszy home')}>{'hauszy'.split('').map((letter,i)=><span key={i} aria-hidden="true" style={{'--letter-order':i}}>{letter}</span>)}</Link></div><div className="footer-bottom"><span>© {year} Hauszy. {t('All rights reserved.')}</span><SiteSounds/><p className="footer-disclaimer">{t(DISCLAIMER).replace('{agency}',agency||t('a real estate agency'))}</p></div></>;
}
