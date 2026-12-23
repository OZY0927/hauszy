// Writes smaller WebP copies of the large static photos and 3D artwork beside each original as "<name>-<width>.webp",
// so pages can offer them through srcset (see lib/static-images.js). Re-run after replacing or adding one of these images;
// --force rewrites copies that already exist.
import sharp from 'sharp';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {STATIC_IMAGE_WIDTHS,staticFullWidth} from '../lib/static-images.js';
const publicFile=src=>fileURLToPath(new URL('../public'+src,import.meta.url));
for(const [src,widths] of Object.entries(STATIC_IMAGE_WIDTHS)){
 const file=publicFile(src),{width}=await sharp(file).metadata();
 if(width!==staticFullWidth(src))throw Error(`${src} is ${width}px wide; update its width in lib/static-images.js.`);
 for(const w of widths){
  const out=publicFile(src.replace(/\.(webp|jpe?g|png)$/,`-${w}.webp`));
  if(existsSync(out)&&!process.argv.includes('--force'))continue;
  await sharp(file).resize({width:w}).webp({quality:src.startsWith('/images/')?80:72,effort:6}).toFile(out);
  console.log('wrote',out);
 }
}
