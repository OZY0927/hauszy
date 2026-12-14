'use client';
import {initializeApp,getApps,getApp} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
import {uploadSupabasePhoto} from './supabase-upload-client';
import {isAdminToken} from './admin-access';
import {firebaseConfig} from './firebase-config';
import {supabaseOrigin} from './supabase-config';
import {PREVIEW_SIZE,PREVIEW_WIDTHS,photoName,previewUrl} from './media';
let services;
export function getFirebase(){if(!services){const app=getApps().length?getApp():initializeApp(firebaseConfig);services={auth:getAuth(app),db:getFirestore(app)}}return services}
export async function uploadPhoto(photo,folder){const user=getFirebase().auth.currentUser;if(!user||!isAdminToken(await user.getIdTokenResult()))throw Error('Administrator access required.');if(!photo.file){await backfillPreview(photo.url,user);return photo.url}if(!['image/jpeg','image/png','image/webp'].includes(photo.file.type)||photo.file.size>5*1024*1024||photo.file.size===0)throw Error('Choose JPG, PNG or WebP photos under 5 MB.');const image=await shrinkPhoto(photo.file),url=await uploadSupabasePhoto(image,folder,user);await uploadPreview(image,url,user);return url;}
// Re-encodes a photo as WebP at most size px on the long edge; null when the browser cannot.
async function resizePhoto(file,size,quality){if(typeof createImageBitmap!=='function')return null;try{const bitmap=await createImageBitmap(file),scale=Math.min(1,size/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));return blob?.type==='image/webp'?blob:null}catch{return null}}
// Resizes large photos to 2400px on the long edge and re-encodes as WebP, keeping the original if that is smaller.
async function shrinkPhoto(file){const blob=await resizePhoto(file,2400,.85);return blob&&blob.size<file.size?blob:file}
// The storage folder of an uploaded photo's public URL, so its preview lands beside it.
function storageFolder(url){try{const prefix=`${supabaseOrigin()}/storage/v1/object/public/`;return typeof url==='string'&&url.startsWith(prefix)?url.slice(prefix.length).split('/').slice(1,-1).join('/'):null}catch{return null}}
// Uploads the small previews pages show before a photo is opened: 1200px, plus the PREVIEW_WIDTHS copies phones pick
// from srcset. Pages fall back to a larger image, so a failure never blocks the save. `widths` lists the copies to make
// (undefined is the 1200px one).
const ALL_PREVIEWS=[undefined,...PREVIEW_WIDTHS];
async function uploadPreview(image,url,user,widths=ALL_PREVIEWS){const name=photoName(url),folder=storageFolder(url);if(!name||!folder)return;await Promise.all(widths.map(async width=>{try{const preview=await resizePhoto(image,width||PREVIEW_SIZE,.7);if(preview)await uploadSupabasePhoto(preview,folder,user,{previewOf:name,previewWidth:width})}catch{}}))}
// Photos uploaded before (some of) their previews existed get the missing ones the next time their project or profile is saved.
async function backfillPreview(url,user){if(!photoName(url)||!storageFolder(url))return;try{const present=await Promise.all(ALL_PREVIEWS.map(width=>fetch(previewUrl(url,width),{method:'HEAD',cache:'no-store'}).then(r=>r.ok,()=>true))),missing=ALL_PREVIEWS.filter((_,i)=>!present[i]);if(!missing.length)return;const response=await fetch(url);if(response.ok)await uploadPreview(await response.blob(),url,user,missing)}catch{}}
// Every stored photo URL in a record (a project, a profile), at any depth, that can have previews.
export function storagePhotos(record){const found=new Set(),walk=value=>{if(typeof value==='string'){if(photoName(value)&&storageFolder(value))found.add(value)}else if(Array.isArray(value))value.forEach(walk);else if(value&&typeof value==='object')Object.values(value).forEach(walk)};walk(record);return [...found]}
// One-off catch-up for photos uploaded before the phone-sized previews existed: creates whatever previews each photo is
// missing, a few photos at a time. onProgress(done,total) after each photo. Returns how many photos were checked.
export async function backfillPreviews(urls,onProgress){const user=getFirebase().auth.currentUser;if(!user||!isAdminToken(await user.getIdTokenResult()))throw Error('Administrator access required.');const queue=[...new Set(urls)],total=queue.length;let done=0;const worker=async()=>{while(queue.length){await backfillPreview(queue.shift(),user);onProgress?.(++done,total)}};await Promise.all([worker(),worker(),worker()]);return done}
// Clears the cached public pages after an admin save. Failure only delays the update until the cache expires.
export async function refreshSite(tags){try{const token=await getFirebase().auth.currentUser?.getIdToken();if(token){const response=await fetch('/api/revalidate/',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({tags})});return response.ok}}catch{}return false}
