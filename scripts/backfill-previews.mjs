// Creates the small preview copies that older uploaded photos lack ("<name>-preview.webp" at 1200px and
// "<name>-preview-<width>.webp" for phones; see lib/media.js). Without them, project cards download the full or
// 1200px photo even on a phone, which is what makes listings slow to show.
//
// Dry run (lists what is missing, changes nothing):
//   node --env-file=.env.local scripts/backfill-previews.mjs
// Create and upload the missing copies:
//   node --env-file=.env.local scripts/backfill-previews.mjs --write
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (and SUPABASE_STORAGE_BUCKET if not the default).
import sharp from 'sharp';
import {createClient} from '@supabase/supabase-js';
import {PREVIEW_SIZE,PREVIEW_WIDTHS,isPreviewName} from '../lib/media.js';
import {DEFAULT_IMAGE_BUCKET} from '../lib/supabase-config.js';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),secret=process.env.SUPABASE_SECRET_KEY?.trim(),bucket=process.env.SUPABASE_STORAGE_BUCKET?.trim()||DEFAULT_IMAGE_BUCKET,write=process.argv.includes('--write');
if(!url||!secret){console.error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (for example with --env-file=.env.local).');process.exit(1)}
const storage=createClient(url,secret,{auth:{persistSession:false}}).storage.from(bucket);
// Every file path in the bucket; folders are entries without an id.
async function list(prefix=''){
 const files=[];
 for(let offset=0;;offset+=1000){
  const {data,error}=await storage.list(prefix,{limit:1000,offset});
  if(error)throw error;
  for(const entry of data){const path=prefix?`${prefix}/${entry.name}`:entry.name;if(entry.id)files.push(path);else files.push(...await list(path))}
  if(data.length<1000)return files;
 }
}
const files=await list(),present=new Set(files),PHOTO=/^(.*\/)?([A-Za-z0-9_-]{1,128})\.(jpe?g|png|webp)$/i;
const copies=[[undefined,PREVIEW_SIZE],...PREVIEW_WIDTHS.map(w=>[w,w])];
let made=0,photos=0;
for(const path of files){
 const match=PHOTO.exec(path);if(!match||isPreviewName(match[2]))continue;
 const [,folder='',name]=match,missing=copies.filter(([w])=>!present.has(`${folder}${name}-preview${w?'-'+w:''}.webp`));
 if(!missing.length)continue;
 photos++;console.log(`${path}: missing ${missing.map(([w])=>w||PREVIEW_SIZE).join(', ')}`);
 if(!write)continue;
 const {data,error}=await storage.download(path);if(error){console.error('  could not download:',error.message);continue}
 const source=Buffer.from(await data.arrayBuffer());
 for(const [w,size] of missing){
  // Same as the admin upload (lib/firebase-client.js): longest edge at most `size`, WebP quality 70.
  const body=await sharp(source).rotate().resize({width:size,height:size,fit:'inside',withoutEnlargement:true}).webp({quality:70}).toBuffer();
  const {error:upload}=await storage.upload(`${folder}${name}-preview${w?'-'+w:''}.webp`,body,{contentType:'image/webp',cacheControl:'31536000',upsert:false});
  if(upload)console.error('  upload failed:',upload.message);else made++;
 }
}
console.log(write?`Created ${made} preview copies for ${photos} photos.`:`${photos} photos are missing previews. Run again with --write to create them.`);
