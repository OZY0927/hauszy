import {supabaseOrigin,DEFAULT_IMAGE_BUCKET} from '../../../lib/supabase-config';
import {mediaSource} from '../../../lib/media';
const TYPES=['image/jpeg','image/png','image/webp'];
// Serves uploaded images from this site's domain so pages never link to the storage project directly.
// Uploads get a fresh random name, so a file never changes and can be cached for a year.
export async function GET(request,{params}){
 const {path}=await params,source=mediaSource(path,supabaseOrigin(),process.env.SUPABASE_STORAGE_BUCKET?.trim()||DEFAULT_IMAGE_BUCKET);
 const missing=()=>new Response('Not found',{status:404,headers:{'Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
 if(!source)return missing();
 let upstream,cache='public, max-age=31536000, immutable';try{upstream=await fetch(source,{signal:AbortSignal.timeout(15000)})}catch{return new Response('Image temporarily unavailable',{status:502,headers:{'Cache-Control':'no-store'}})}
 // Older photos have no "<name>-preview.webp", or no phone-sized "<name>-preview-480.webp" (see lib/media). Answer
 // with the next larger image instead of a 404, so pages don't log a broken image and fetch twice. Cached for a day
 // only, so a preview generated later takes over; meanwhile the cached stand-in is served at once while it refreshes.
 const PREVIEW=/-preview(-\d+)?\.webp$/;
 // Supabase Storage answers a missing object with 400 or 404, depending on its version.
 if((upstream.status===404||upstream.status===400)&&PREVIEW.test(source)){
  const standIns=[...(PREVIEW.exec(source)[1]?[source.replace(PREVIEW,'-preview.webp')]:[]),...['webp','jpg','jpeg','png'].map(ext=>source.replace(PREVIEW,'.'+ext))];
  for(const candidate of standIns){
   let full;try{full=await fetch(candidate,{signal:AbortSignal.timeout(15000)})}catch{continue}
   if(full.ok){upstream.body?.cancel();upstream=full;cache='public, max-age=86400, stale-while-revalidate=604800';break}
   full.body?.cancel();
  }
 }
 const type=upstream.headers.get('content-type')?.split(';')[0].trim();
 if(!upstream.ok||!TYPES.includes(type)){upstream.body?.cancel();return upstream.status===404||upstream.status===400?missing():new Response('Image temporarily unavailable',{status:502,headers:{'Cache-Control':'no-store'}})}
 return new Response(upstream.body,{headers:{'Content-Type':type,...(upstream.headers.get('content-length')?{'Content-Length':upstream.headers.get('content-length')}:{}),'Cache-Control':cache,'Content-Disposition':'inline','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}});
}
