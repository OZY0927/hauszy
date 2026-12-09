// Visits that arrive from a Google Ads click (Google adds one of these parameters to the landing URL).
// Ad visitors land on the page Google's ad review saw (see mobile-entry.js) and get a quiet first impression:
// no background music or video sound until they turn it on, and no price pop-up over the page they came for.
const AD_CLICK=/[?&](?:gclid|gbraid|wbraid|dclid|gad_source|gad_campaignid)=/i;
const KEY='hauszy:ad-visit';
export const isAdClickSearch=search=>AD_CLICK.test(String(search||''));
// Remembered for the browser tab, so moving to another page of the site stays quiet.
export function isAdVisit(){
 const search=globalThis.location?.search;
 try{if(isAdClickSearch(search)){sessionStorage.setItem(KEY,'1');return true}return sessionStorage.getItem(KEY)==='1'}catch{return isAdClickSearch(search)}
}
