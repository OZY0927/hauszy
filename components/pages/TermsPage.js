import Link from 'next/link';
import {localize,localizedHref,translator} from '../../lib/i18n';
import {rich} from '../../lib/rich';
import {pageMetadata} from '../../lib/seo';
import {TRANSLATION_NOTICE} from './PrivacyPage';

// Shared by app/(en)/terms/page.js (English) and each language's copy (app/zh/..., app/ko/...). Every heading and
// paragraph is a whole dictionary entry (links are {placeholders}). The English version prevails.
const COPY={
 en:['Website Terms & Property Disclosures','Important information about property listings, pricing, enquiries and calculator estimates on Hauszy.'],
};
const SECTIONS=[
 ['Property information','Hauszy provides property information and a way to contact the person listed on our {aboutPage}. Each project identifies its developer separately where supplied. A listing does not imply that Hauszy is the developer, an official developer website, a bank or a government agency.'],
 ['Prices and availability','Starting prices are based on the layout prices supplied for a project. They are indicative, subject to unit availability and may change. Confirm the specific unit, current price, applicable taxes, legal fees, stamp duty, ongoing charges and any offer conditions before making a decision. A listed price is not a binding offer or a reservation. Completion dates and specifications are subject to confirmation with the developer and the applicable documents.'],
 ['Launch prices','Where a project shows “Launched from”, that figure is the lowest price when the project was launched. It is shown for reference only and may no longer be available. The “From” price is the lowest layout price currently listed.'],
 ['Photos and project details','The homepage interior photo is illustrative. For project photos, plans and specifications, ask the contact to confirm whether they depict an actual unit, a show unit or an artist’s impression. Verify information against the developer’s current sales documents and the sale and purchase agreement.'],
 ['Calculators','Loan repayments, DSR capacity, purchase costs and rental returns are estimates based on entered assumptions. They do not constitute financial, investment, legal or tax advice, a credit offer, or loan approval. Interest rates, lender assessments, legal charges and tax treatment can differ. Rental income, occupancy, capital growth and investment returns are not guaranteed. Confirm figures with the relevant bank, solicitor or adviser.'],
 ['Enquiries','Enquiries and viewing requests open WhatsApp. A viewing request is subject to the recipient’s confirmation. The website does not collect booking payments or reserve units. Verify the recipient’s identity and relevant credentials before sharing documents or making payments.'],
 ['Corrections and privacy','If you spot outdated or inaccurate information, contact us using the details on {about}. Our {privacy} explains how enquiries, browser storage and optional analytics work.'],
];

export function termsMetadata(locale='en'){const [title,description]=localize(COPY.en,locale);return pageMetadata(title,description,'/terms/',[],{locale})}
export default function TermsPage({locale='en'}){
 const t=translator(locale),link=(path,label)=><Link href={localizedHref(path,locale)}>{t(label)}</Link>;
 const links={aboutPage:link('/about/','About Me page'),about:link('/about/','About Me'),privacy:link('/privacy/','privacy notice')};
 return <main className="policy-page"><div className="eyebrow">{t('BEFORE YOUR NEXT MOVE')}</div><h1>{t('Website terms & disclosures')}</h1><p>{t('Updated 9 December 2026')}</p>
  {locale!=='en'&&<p>{t(TRANSLATION_NOTICE)}</p>}
  {SECTIONS.map(([heading,text])=>[<h2 key={heading}>{t(heading)}</h2>,<p key={text}>{rich(t(text),links)}</p>])}
 </main>;
}
