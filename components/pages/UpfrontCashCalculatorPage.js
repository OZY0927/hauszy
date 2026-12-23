import {Fragment} from 'react';
import {pageMetadata,toolStructuredData} from '../../lib/seo';
import {money} from '../../lib/project';
import {purchaseBudget} from '../../lib/purchase-budget';
import {localize,localizedHref,translator} from '../../lib/i18n';
import UpfrontCashCalculator from '../UpfrontCashCalculator';
import JsonLd from '../JsonLd';
import Link from 'next/link';
import {getPublishedGuide} from '../../lib/firestore-server';
import {guidePath} from '../../lib/guides';

// Shared by app/(en)/tools/upfront-cash-calculator/page.js (English) and each language's copy (app/zh/..., app/ko/...).
const COPY={
 en:["Malaysia Property Upfront Cash Calculator","Estimate the down payment, legal fees, stamp duty and upfront cash for a Malaysian property purchase. Confirm final costs with your solicitor."],
};
export function upfrontCashMetadata(locale='en'){return pageMetadata(...localize(COPY.en,locale),'/tools/upfront-cash-calculator/',[],{locale})}

const example=purchaseBudget({price:500000,margin:90,buyer:'local',payment:'loan',firstHome:'no'});
const exampleFees=example.rows.filter(row=>row.payable!==null);
const rich=(text,nodes)=>text.split(/\{(\w+)\}/).map((part,i)=>i%2?<Fragment key={i}>{nodes[part]}</Fragment>:part);
const SOURCES=[['transfer','Transfer duty amendment','https://lom.agc.gov.my/ilims/upload/portal/akta/outputp/3267964/PUA448_2025.pdf'],['loan','Loan duty amendment','https://lom.agc.gov.my/ilims/upload/portal/akta/outputp/3268816/P.U.%20%28A%29%20449_2025.pdf'],['hasil','HASiL statutory declaration','https://stamps.hasil.gov.my/stamps/files/announcement/1770693376.pdf'],['budget','Budget 2027 proposal','https://www.mof.gov.my/portal/en/news/speech/speech-the-fifth-madani-budget-2027'],['sro','Solicitors’ Remuneration Order 2023','https://www.malaysianbar.org.my/cms/upload_files/document/Solicitors%20Remuneration%20Order%202023.pdf']];
function TranslatedAssumptions({t}){
 return <>
  <h2>{t('Calculation assumptions and sources')}</h2>
  <p>{t('For a residential developer purchase under the Housing Development Act in Peninsular Malaysia. Sale and purchase agreement (SPA) and loan legal estimates use the Solicitors’ Remuneration Order 2023 and assume 8% SST. Enter transfer legal fees only if your solicitor quotes them separately. Cash purchases exclude loan fees.')}</p>
  <p>{t('Standard transfer duty for local buyers and permanent residents uses progressive bands. The estimate for foreign buyers without permanent residency uses 8% for residential property. Duty uses the higher of the purchase price and market value. If market value is higher, enter your solicitor’s confirmed duty amount. Legal fees above RM7.5 million require a quote. The loan duty estimate assumes a standard 0.5% secured housing loan.')}</p>
  <p>{t('The first-home option models the exemption for qualifying sale and purchase agreements signed from 1 January 2026 through 31 December 2027 under P.U. (A) 448/2025 and 449/2025. Before applying it, confirm citizenship, ownership history, qualifying property type, the RM500,000 threshold and the agreement date. The calculator uses the entered price, so confirm the market value and eligibility with your solicitor.')}</p>
  <p>{t('The separately announced Budget 2027 proposal for homes above RM500,000 is outside this estimate. Foreign buyers should confirm any state thresholds, consent and levies. Enter confirmed developer coverage and solicitor quotes inclusive of applicable tax.')}</p>
  <p>{rich(t('First-home sources checked 20 November 2026. {transfer} · {loan} · {hasil} · {budget} · {sro}.'),Object.fromEntries(SOURCES.map(([key,label,href])=>[key,<a href={href}>{t(label)}</a>])))}</p>
 </>;
}

export default async function UpfrontCashCalculatorPage({locale='en'}){
 const t=translator(locale),translated=locale!=='en',metadata=upfrontCashMetadata(locale);
 const guide=await getPublishedGuide('first-home-buyer-penang').catch(()=>null);
 return <><JsonLd data={toolStructuredData(metadata,locale)}/><main className="calculator-shell upfront-shell">
  <div className="tools-intro">
   <h1 className="eyebrow">{t('Malaysia Property Upfront Cash Calculator')}</h1>
   <div className="tools-slogan page-slogan">{translated?<>{t('Your new home.')}<br/><em>{t('Your upfront costs.')}</em></>:<>Your new home.<br/>Your <em>upfront costs.</em></>}</div>
   <p>{t('Choose your buyer and payment type, then adjust the fees your developer covers.')}</p>
  </div>
  <div className="tools-workbench">
   <UpfrontCashCalculator/>
   <details className="calculator-sources">
    <summary>{t('Calculation notes')}</summary>
    <div className="tools-source-copy">
     <section aria-labelledby="upfront-example-title">
      <h2 id="upfront-example-title">{t('How much cash do you need for a RM500,000 condo?')}</h2>
      {translated?<p>{rich(t('With 90% financing, a local buyer would budget {total} for the down payment and estimated fees below, plus any charges that require a quote. This example assumes a residential developer purchase under the Housing Development Act in Peninsular Malaysia, with no duty relief or developer contributions.'),{total:<strong>{money(example.total)}</strong>})}</p>:<p>With 90% financing, a local buyer would budget <strong>{money(example.total)}</strong> for the down payment and estimated fees below, plus any charges that require a quote. This example assumes a residential developer purchase under the Housing Development Act in Peninsular Malaysia, with no duty relief or developer contributions.</p>}
      <table className="upfront-example-table">
       <thead><tr><th scope="col">{t('Upfront cost')}</th><th scope="col">{t('Estimated amount')}</th></tr></thead>
       <tbody>
        <tr><th scope="row">{t('Down payment')}</th><td>{money(example.contribution)}</td></tr>
        {exampleFees.map(row=><tr key={row.id}><th scope="row">{t(row.label)}</th><td>{money(row.payable)}</td></tr>)}
       </tbody>
       <tfoot><tr><th scope="row">{t('Subtotal before quoted charges')}</th><td>{money(example.total)}</td></tr></tfoot>
      </table>
      <p>{t('Ask your solicitor about disbursements, separate agreement stamping, any applicable consent charges and any transfer legal work billed separately.')}</p>
      {guide&&<p className="project-guide-link"><Link href={localizedHref(guidePath(guide.slug),locale)}>{t('Read the Penang first-home buyer guide')}</Link></p>}
     </section>
     {translated?<TranslatedAssumptions t={t}/>:<>
     <h2>Calculation assumptions and sources</h2>
     <p>For a residential developer purchase under the Housing Development Act in Peninsular Malaysia. Sale and purchase agreement (SPA) and loan legal estimates use the Solicitors’ Remuneration Order 2023 and assume 8% SST. Enter transfer legal fees only if your solicitor quotes them separately. Cash purchases exclude loan fees.</p>
     <p>Standard transfer duty for local buyers and permanent residents uses progressive bands. The estimate for foreign buyers without permanent residency uses 8% for residential property. Duty uses the higher of the purchase price and market value. If market value is higher, enter your solicitor’s confirmed duty amount. Legal fees above RM7.5 million require a quote. The loan duty estimate assumes a standard 0.5% secured housing loan.</p>
     <p>The first-home option models the exemption for qualifying sale and purchase agreements signed from 1 January 2026 through 31 December 2027 under P.U. (A) 448/2025 and 449/2025. Before applying it, confirm citizenship, ownership history, qualifying property type, the RM500,000 threshold and the agreement date. The calculator uses the entered price, so confirm the market value and eligibility with your solicitor.</p>
     <p>The separately announced Budget 2027 proposal for homes above RM500,000 is outside this estimate. Foreign buyers should confirm any state thresholds, consent and levies. Enter confirmed developer coverage and solicitor quotes inclusive of applicable tax.</p>
     <p>First-home sources checked 20 November 2026. <a href="https://lom.agc.gov.my/ilims/upload/portal/akta/outputp/3267964/PUA448_2025.pdf">Transfer duty amendment</a> · <a href="https://lom.agc.gov.my/ilims/upload/portal/akta/outputp/3268816/P.U.%20%28A%29%20449_2025.pdf">Loan duty amendment</a> · <a href="https://stamps.hasil.gov.my/stamps/files/announcement/1770693376.pdf">HASiL statutory declaration</a> · <a href="https://www.mof.gov.my/portal/en/news/speech/speech-the-fifth-madani-budget-2027">Budget 2027 proposal</a> · <a href="https://www.malaysianbar.org.my/cms/upload_files/document/Solicitors%20Remuneration%20Order%202023.pdf">Solicitors’ Remuneration Order 2023</a>.</p>
     </>}
    </div>
   </details>
  </div>
 </main></>
}
