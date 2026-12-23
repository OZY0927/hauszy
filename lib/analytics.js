export const CONSENT_KEY='hauszy-analytics-consent-v1';
export function analyticsPage(pathname,origin){
 const path=pathname.endsWith('/')?pathname:pathname+'/';
 const pages={'/':'Home','/projects/':'Projects','/guides/':'Penang Property Guides','/about/':'About Me','/privacy/':'Privacy','/terms/':'Terms','/tools/loan-calculator/':'Loan Calculator','/tools/upfront-cash-calculator/':'Upfront Cash Calculator','/tools/loan-eligibility/':'DSR Calculator','/tools/roi-calculator/':'ROI Calculator'};
 const title=pages[path]||(/^\/guides\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(path)?'Buyer Guide':null)||(/^\/projects\/browse\/[1-9]\d*\/$/.test(path)?'Projects':null)||(/^\/projects\/[a-zA-Z0-9_-]+\/$/.test(path)?'Project details':null);
 return title?{page_location:new URL(path,origin).href,page_title:title,page_referrer:''}:null;
}
// Google Ads measurement (conversion counting only, no remarketing). Off unless NEXT_PUBLIC_GOOGLE_ADS_ID ("AW-123…")
// is set in the hosting environment; the privacy notice and cookie banner switch their wording on the same setting.
export const GOOGLE_ADS_ID=/^AW-\d{6,15}$/.test(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID||'')?process.env.NEXT_PUBLIC_GOOGLE_ADS_ID:null;
// Conversion actions created in Google Ads (Goals → Conversions), each "AW-…/label". Optional: without a label the event is
// still sent to Google Analytics as generate_lead, which can be imported into Google Ads instead.
const label=value=>/^[A-Za-z0-9_-]{4,64}$/.test(value||'')?value:null;
export const GOOGLE_ADS_LABELS={
 enquiry_form:label(process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL),
 viewing_form:label(process.env.NEXT_PUBLIC_GOOGLE_ADS_VIEWING_LABEL)||label(process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL),
 whatsapp:label(process.env.NEXT_PUBLIC_GOOGLE_ADS_WHATSAPP_LABEL),
};
// Separate record of the advertising-measurement choice, so visitors who accepted analytics before ads measurement
// existed are asked again rather than opted in.
export const ADS_CONSENT_KEY='hauszy-ads-consent-v1';
// A link that opens a WhatsApp chat (the WhatsApp now buttons, the footer and the About page).
export const isWhatsAppHref=href=>/^https:\/\/(?:api\.whatsapp\.com\/send|wa\.me\/)/.test(String(href||''));
export const deniedConsent={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
