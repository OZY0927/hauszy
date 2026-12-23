import {storageFailureMessage} from './supabase-errors.js';
import {RequestError} from './revalidation-security.js';
import {PREVIEW_WIDTHS,isPreviewName} from './media.js';
export const IMAGE_TYPES={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
export const MAX_IMAGE_BYTES=5*1024*1024;
export function validateUploadRequest(body){
 if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(key=>!['folder','contentType','size','previewOf','previewWidth'].includes(key)))throw new RequestError(400,'Invalid image upload request.');
 if(typeof body.folder!=='string'||!(/^(profile|(?:projects|developers)\/[A-Za-z0-9_-]{1,128}|guides\/[a-z0-9]+(?:-[a-z0-9]+)*)$/).test(body.folder)||body.folder.length>137)throw new RequestError(400,'Choose a valid project, guide or profile upload folder.');
 if(!Object.hasOwn(IMAGE_TYPES,body.contentType))throw new RequestError(400,'Use JPG, PNG or WebP images.');
 if(!Number.isInteger(body.size)||body.size<=0||body.size>MAX_IMAGE_BYTES)throw new RequestError(400,'Choose an image under 5 MB.');
 // previewOf: the photo's file name (no extension); its WebP preview is stored beside it as "<name>-preview.webp".
 // previewWidth: one of PREVIEW_WIDTHS, for the phone-sized copy "<name>-preview-<width>.webp".
 if(body.previewOf!==undefined&&(typeof body.previewOf!=='string'||!(/^[A-Za-z0-9_-]{1,128}$/).test(body.previewOf)||isPreviewName(body.previewOf)||body.contentType!=='image/webp'))throw new RequestError(400,'Invalid image preview request.');
 if(body.previewWidth!==undefined&&(body.previewOf===undefined||!PREVIEW_WIDTHS.includes(body.previewWidth)))throw new RequestError(400,'Invalid image preview request.');
 return body;
}
const previewName=({previewOf,previewWidth})=>previewOf+'-preview'+(previewWidth?'-'+previewWidth:'');
export async function authorizeImageUpload(body,{client,bucket,uuid=()=>crypto.randomUUID()}){
 validateUploadRequest(body);
 const path=`${body.folder}/${body.previewOf?previewName(body):uuid()}.${IMAGE_TYPES[body.contentType]}`;
 const storage=client.storage.from(bucket);
 const {data,error}=await storage.createSignedUploadUrl(path,{upsert:false});
 if(error||!data?.token)throw new RequestError(502,storageFailureMessage(error,bucket));
 const {data:publicData}=storage.getPublicUrl(path);
 return {bucket,path,token:data.token,publicUrl:publicData.publicUrl};
}
