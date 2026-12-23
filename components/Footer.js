import FooterFrame from './FooterFrame';
import FooterContent from './FooterContent';
import {SOCIALS} from './SocialIcon';
import {getProfile} from '../lib/firestore-server';
import {safeUrl} from '../lib/project';
import {phoneDisplay,phoneE164} from '../lib/phone';
// Contact details and social links come from siteContent/about, edited in the admin "About me" section.
// The profile is read here on the server; FooterContent renders it in the reader's language.
export default async function Footer(){let p={};try{p=await getProfile()||{}}catch{}
  const social=SOCIALS.filter(([key])=>safeUrl(p.social?.[key])).map(([key,label])=>({key,label,href:p.social[key]})),phone=phoneDisplay(p.phone),whatsapp=phoneE164(p.whatsapp).slice(1),email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email||'')?p.email:'',ren=String(p.ren||'').trim();
  const contact=[phone&&{icon:'phone',label:phone,href:'tel:'+phoneE164(p.phone)},whatsapp&&{icon:'message',label:'Chat on WhatsApp',translate:true,href:'https://wa.me/'+whatsapp,external:true},email&&{icon:'mail',label:email,href:'mailto:'+email},p.serviceArea&&{icon:'mapPin',label:p.serviceArea}].filter(Boolean);
  const agent=(p.name||ren)?{name:p.name||'',credentials:[ren&&(/^ren/i.test(ren)?ren:'REN '+ren),p.agency].filter(Boolean).join(' · ')}:null;
  return <FooterFrame><FooterContent agent={agent} contact={contact} social={social} agency={String(p.agency||'').trim()} year={new Date().getFullYear()}/></FooterFrame>}
