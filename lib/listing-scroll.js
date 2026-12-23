export const LISTING_SCROLL_KEY='hauszy-listing-return';
export function listingReturnSnapshot(raw,projectCount){
 try{
  const value=JSON.parse(raw);
  if(!value||!Number.isFinite(value.y)||value.y<0||value.y>10000000)return null;
  const hasOffset=value.resultOffset!==undefined;
  const hasPage=value.resultPage!==undefined;
  if(hasOffset){
   if(value.resultOffset!==null&&(!Number.isSafeInteger(value.resultOffset)||value.resultOffset<0))return null;
  }else if(hasPage){
   if(!Number.isSafeInteger(value.resultPage)||value.resultPage<1)return null;
  }else if(value.visibleCount===undefined)return null;
  if(value.visibleCount!==undefined&&(!Number.isInteger(value.visibleCount)||value.visibleCount<1))return null;
  if(typeof value.location!=='string'||value.location.length>500||typeof value.type!=='string'||value.type.length>200)return null;
  if(!Number.isFinite(value.minimum)||value.minimum<0||!(value.maximum===null||Number.isFinite(value.maximum)&&value.maximum>=value.minimum))return null;
  return {...value,...(value.visibleCount!==undefined&&{visibleCount:Math.min(value.visibleCount,Math.max(9,projectCount))}),view:value.view==='list'?'list':'grid',savedOnly:value.savedOnly===true,kind:value.kind==='coming-soon'?value.kind:''};
 }catch{return null}
}
// Remembers which project the visitor opened from the listing, so that project's "All projects" link can step back in
// history (restoring the listing where they left it) instead of opening a fresh listing at the top.
export const LISTING_ORIGIN_KEY='hauszy-listing-origin';
const trimSlash=path=>path.replace(/\/+$/,'');
export function rememberListingOrigin(projectPath){try{sessionStorage.setItem(LISTING_ORIGIN_KEY,trimSlash(projectPath))}catch{}}
export function cameFromListing(path){try{return window.history.length>1&&sessionStorage.getItem(LISTING_ORIGIN_KEY)===trimSlash(path)}catch{return false}}
export function isListingReturn(target,path){return typeof target==='string'&&target.replace(/\/+$/,'')===path.replace(/\/+$/,'')}
