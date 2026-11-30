import {Fragment} from 'react';
import {pageMetadata,toolStructuredData} from '../../lib/seo';
import {monthlyPayment} from '../../lib/loan-math';
import {money} from '../../lib/project';
import {translator} from '../../lib/i18n';
import LoanCalculator from '../LoanCalculator';
import JsonLd from '../JsonLd';

// Shared by app/tools/loan-calculator/page.js (English) and app/zh/tools/loan-calculator/page.js (Simplified Chinese).
const COPY={
 en:["Malaysia Housing Loan Calculator","Estimate monthly housing-loan repayments, interest and repayment schedules using your selected rate and tenure. Planning estimates only."],
 zh:['马来西亚房贷计算器｜槟城买房每月供款估算','免费马来西亚房屋贷款计算器：输入房价、首付、利率和贷款年限，即可估算在槟城买房的每月供款、总利息和逐年还款明细。结果仅供规划参考。'],
};
export function loanCalculatorMetadata(locale='en'){return pageMetadata(...COPY[locale],'/tools/loan-calculator/',[],{locale})}
const number=v=>typeof v==='string'&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0;
const rich=(text,nodes)=>text.split(/\{(\w+)\}/).map((part,i)=>i%2?<Fragment key={i}>{nodes[part]}</Fragment>:part);
export default async function LoanCalculatorPage({searchParams,locale='en'}){
 const t=translator(locale),zh=locale!=='en',metadata=loanCalculatorMetadata(locale);
 const params=await searchParams,initial={};
 if(typeof params.project==='string')initial.project=params.project;
 for(const [param,key] of [['price','price'],['dp','downPct'],['da','downAmount'],['rate','rate'],['years','years']])if(number(params[param]))initial[key]=params[param];
 return <><JsonLd data={toolStructuredData(metadata,locale)}/><main className="calculator-shell">
  <div className="tools-intro"><div className="eyebrow">{t('PLAN YOUR NEXT CHAPTER')}</div>{zh?<h1>{t('A clearer view of')}<br/><em>{t('your next move.')}</em></h1>:<h1>A clearer view of<br/>your <em>next move.</em></h1>}<p>{t('Work out your monthly instalment and what the loan really costs over time.')}</p></div>
  <div className="tools-workbench">
   <LoanCalculator key={JSON.stringify(initial)} initial={initial}/>
   <details className="calculator-sources">
    <summary>{t('Monthly repayment example')}</summary>
    <div className="tools-source-copy">
     <h2>{t('What is the monthly instalment on a RM450,000 home loan?')}</h2>
     {zh?<p>{rich(t('A RM450,000 loan at an illustrative annual interest rate of 4% over 30 years comes to {amount} in principal and interest. The example assumes equal instalments and a constant rate. It excludes insurance and other purchase costs.'),{amount:<strong>{t('{amount} a month',{amount:money(monthlyPayment(450000,4,30))})}</strong>})}</p>:<p>A RM450,000 loan at an illustrative annual interest rate of 4% over 30 years comes to <strong>{money(monthlyPayment(450000,4,30))} a month</strong> in principal and interest. The example assumes equal instalments and a constant rate. It excludes insurance and other purchase costs.</p>}
    </div>
   </details>
  </div>
 </main></>
}
