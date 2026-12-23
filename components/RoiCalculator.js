'use client';
import {Fragment,useState} from 'react';
import {roiEstimate} from '../lib/roi';
import {useLocale} from '../lib/use-locale';
import Icon from './Icon';
const DEFAULTS={price:'',downPct:'10',upfront:'',rate:'4.1',years:'35',rent:'',vacancy:'1',maintenance:'',yearlyCosts:''};
const rm=v=>`${v<0?'−':''}RM${Math.round(Math.abs(v)).toLocaleString('en-MY')}`;
const pct=v=>`${v<0?'−':''}${Math.abs(v).toFixed(2)}%`;
// Translated sentences that wrap figures in markup: splits a translated string on its {name} placeholders.
const rich=(text,nodes)=>text.split(/\{(\w+)\}/).map((part,i)=>i%2?<Fragment key={i}>{nodes[part]}</Fragment>:part);
export default function RoiCalculator(){const {locale,t}=useLocale(),translated=locale!=='en';const [data,setData]=useState(DEFAULTS);const set=(k,v)=>setData(d=>({...d,[k]:v}));const n=k=>Number(data[k]||0);
const financed=n('downPct')<100;
const errors=[!(n('price')>0)&&'Enter the purchase price.',!(n('rent')>0)&&'Enter the expected monthly rent.',!(data.downPct!==''&&n('downPct')>=0&&n('downPct')<=100)&&'Down payment must be 0–100%.',financed&&!(data.rate!==''&&n('rate')>=0&&n('rate')<=20)&&'Enter an interest rate from 0 to 20%.',financed&&!(Number.isInteger(Number(data.years))&&n('years')>=1&&n('years')<=35)&&'Tenure must be 1–35 whole years.',!(n('vacancy')>=0&&n('vacancy')<12)&&'Vacancy must be 0–11 months a year.',['upfront','maintenance','yearlyCosts'].some(k=>n(k)<0)&&'Costs cannot be negative.'].filter(Boolean);
const r=errors.length?null:roiEstimate({price:n('price'),downPct:n('downPct'),upfront:n('upfront'),rate:n('rate'),years:n('years'),rent:n('rent'),maintenance:n('maintenance'),yearlyCosts:n('yearlyCosts'),vacancy:n('vacancy')});
function input(name,label,{suffix,placeholder,hint}={}){return <label className="lc-field"><span className="lc-label-text">{label}{hint&&<abbr title={hint} aria-label={hint}><Icon name="info"/></abbr>}</span><span className="lc-input"><input type="number" inputMode="decimal" min="0" step="any" value={data[name]} placeholder={placeholder} onChange={e=>set(name,e.target.value)}/>{suffix&&<em>{suffix}</em>}</span></label>}
const row=(label,value,cls='')=><div className={cls} key={label}><dt>{label}</dt><dd>{value}</dd></div>;
return <div className="lc">
<div className="lc-panel lc-inputs">
<h3 className="lc-kicker"><Icon name="home"/>{t('Property')}</h3>
{input('price',t('Purchase price'),{suffix:'RM',placeholder:t('e.g. 500000')})}
<div className="lc-pair">{input('downPct',t('Down payment'),{suffix:'%'})}{input('upfront',t('Other upfront costs'),{suffix:'RM',placeholder:t('Optional'),hint:t('Stamp duty, legal fees, renovation and furnishing')})}</div>
<h3 className="lc-kicker"><Icon name="banknote"/>{t('Loan')}</h3>
<div className="lc-pair">{input('rate',t('Interest rate'),{suffix:'%'})}{input('years',translated?t('Loan tenure'):'Tenure',{suffix:t('yrs')})}</div>
<h3 className="lc-kicker"><Icon name="wallet"/>{t('Rental')}</h3>
<div className="lc-pair">{input('rent',t('Monthly rent'),{suffix:'RM',placeholder:t('e.g. 2000')})}{input('vacancy',t('Vacancy'),{suffix:t('mths/yr'),hint:t('Months a year without a tenant. 1 month is a common assumption.')})}</div>
{input('maintenance',t('Maintenance & sinking fund'),{suffix:t('RM / month'),placeholder:t('Optional')})}
{input('yearlyCosts',t('Assessment, quit rent & insurance'),{suffix:t('RM / year'),placeholder:t('Optional')})}
<div className="lc-foot"><span/><button type="button" className="lc-reset" onClick={()=>setData(DEFAULTS)}><Icon name="refresh"/>{' '+t('Reset')}</button></div>
</div>
<div className="lc-out" aria-live="polite">{!r?<div className="lc-hero"><span className="lc-hero-label">{t('Return on cash invested')}</span><strong>—%</strong><ul className="lc-errors">{errors.map(e=><li key={e}>{t(e)}</li>)}</ul></div>:<>
<div className="lc-hero"><span className="lc-hero-label">{t('Return on cash invested')}</span><strong key={Math.round((r.roi??0)*100)} className="lc-pop">{r.roi==null?'—':pct(r.roi)}</strong><span className="lc-hero-sub">{r.roi==null?t('No cash invested, so ROI can’t be calculated'):t('Yearly cash flow ÷ {amount} you put in',{amount:rm(r.cashInvested)})}</span>
<dl className="lc-stats"><div><dt>{t('Gross yield')}</dt><dd>{pct(r.grossYield)}</dd></div><div><dt>{t('Net yield')}</dt><dd>{pct(r.netYield)}</dd></div><div><dt>{t('Monthly cash flow')}</dt><dd>{rm(r.cashFlow/12)}</dd></div></dl></div>
<div className="lc-panel"><h3 className="lc-kicker"><Icon name="pieChart"/>{t('Your year at a glance')}</h3><dl className="roi-rows">
{row(t('Rent ({months} months let)',{months:12-n('vacancy')}),rm(r.effectiveRent))}
{row(t('Running costs'),rm(-r.runningCosts))}
{row(t('Loan repayments'),rm(-r.loanYearly))}
{row(t('Yearly cash flow'),rm(r.cashFlow),'total '+(r.cashFlow<0?'neg':'pos'))}
{row(t('Cash invested (down payment + upfront costs)'),rm(r.cashInvested))}
</dl></div>
<div className="lc-panel"><h3 className="lc-kicker"><Icon name="lightbulb"/>{t('Insights')}</h3><ul className="lc-insights">
<li>{translated?rich(t(r.cashFlow>=0?'The rent covers all costs and the loan, leaving about {amount} a month.':'You’d top up about {amount} a month from your own pocket to cover the loan and costs.'),{amount:<strong>{rm(Math.abs(r.cashFlow)/12)}</strong>}):r.cashFlow>=0?<>The rent covers all costs and the loan, leaving about <strong>{rm(r.cashFlow/12)}</strong> a month.</>:<>You’d top up about <strong>{rm(-r.cashFlow/12)}</strong> a month from your own pocket to cover the loan and costs.</>}</li>
{r.instalment>0&&<li>{translated?rich(t('Break-even rent is about {amount} a month, allowing for vacancy.'),{amount:<strong>{rm(r.breakEvenRent)}</strong>}):<>Break-even rent is about <strong>{rm(r.breakEvenRent)}</strong> a month, allowing for vacancy.</>}</li>}
<li>{translated?rich(t('Net yield is {points} below gross yield after vacancy and running costs.'),{points:<strong>{t('{points} percentage points',{points:(r.grossYield-r.netYield).toFixed(2)})}</strong>}):<>Net yield is <strong>{(r.grossYield-r.netYield).toFixed(2)} percentage points</strong> below gross yield after vacancy and running costs.</>}</li>

</ul><p className="lc-fine">{t('Estimate only. Excludes rental income tax, agent fees, repairs and any change in property value. Results depend on actual rent, costs and loan terms. Rental income, occupancy and investment returns are not guaranteed.')}</p></div>
</>}</div>
</div>}
