import Link from 'next/link';
import Icon from './Icon';
import {PENANG_AREAS,PENANG_FACTS,PENANG_FAQS,PENANG_GUIDE_REVIEWED_ON,PENANG_LEAD,PENANG_LINKS} from '../lib/penang-guide';
import {faqAnchors} from '../lib/seo';

const reviewed=new Date(PENANG_GUIDE_REVIEWED_ON+'T00:00:00Z').toLocaleDateString('en-MY',{month:'long',year:'numeric',timeZone:'UTC'});

// Plain, crawlable primer on Penang and its property market. Kept static (no scroll effects)
// so the text is readable by search engines and answer engines without running scripts.
export default function PenangPropertyGuide(){
 const anchors=faqAnchors(PENANG_FAQS);
 return <section id="penang-property-guide" className="hh-guide" aria-labelledby="hh-guide-title">
  <div className="hh-guide-inner">
   <div className="hh-guide-head">
    <span className="hh-guide-eyebrow">Penang property, explained</span>
    <h2 id="hh-guide-title">Buying property in Penang: <em>what to know first.</em></h2>
    <p className="hh-guide-lead">{PENANG_LEAD}</p>
   </div>

   <dl className="hh-guide-facts" aria-label="Penang at a glance">
    {PENANG_FACTS.map(([term,detail])=><div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}
   </dl>

   <div className="hh-guide-block">
    <h3 id="penang-areas">Where to buy in Penang</h3>
    <p>Penang’s main residential areas, by district and side of the channel.</p>
    <div className="hh-guide-table" role="region" aria-labelledby="penang-areas" tabIndex={0}>
     <table>
      <thead><tr><th scope="col">Area</th><th scope="col">District</th><th scope="col">Side</th><th scope="col">What buyers weigh up</th></tr></thead>
      <tbody>{PENANG_AREAS.map(([area,district,side,note])=><tr key={area}><th scope="row">{area}</th><td data-label="District">{district}</td><td data-label="Side">{side}</td><td data-label="What buyers weigh up">{note}</td></tr>)}</tbody>
     </table>
    </div>
   </div>

   <div className="hh-guide-block">
    <h3 id="penang-property-faq">Penang property questions</h3>
    <div className="hh-guide-faqs">
     {PENANG_FAQS.map((faq,i)=><details key={anchors[i]} id={anchors[i]} className="hh-guide-faq" open={i===0}>
      <summary><span>{faq.question}</span><Icon name="chevronDown"/></summary>
      <p>{faq.answer}</p>
     </details>)}
    </div>
   </div>

   <nav className="hh-guide-links" aria-label="Next steps">
    {PENANG_LINKS.map(([href,label])=><Link key={href} href={href}>{label}<Icon name="arrowUpRight"/></Link>)}
   </nav>
   <p className="hh-guide-note">General information, last reviewed <time dateTime={PENANG_GUIDE_REVIEWED_ON}>{reviewed}</time>. Rules, fees and lending limits change; confirm current terms with your lawyer, bank or the developer before you commit.</p>
  </div>
 </section>;
}
