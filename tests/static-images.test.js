import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {STATIC_IMAGE_WIDTHS,staticCopy,staticSrcSet} from '../lib/static-images.js';

test('every smaller static image copy exists in public (run scripts/build-image-sizes.mjs)',()=>{
 for(const [src,widths] of Object.entries(STATIC_IMAGE_WIDTHS)){
  assert.ok(existsSync('public'+src),src);
  for(const w of widths)assert.ok(existsSync('public'+src.replace(/\.(webp|jpe?g|png)$/,`-${w}.webp`)),`${src} at ${w}px`);
 }
});

test('static srcsets list the copies, then the original at full width',()=>{
 assert.equal(staticSrcSet('/penang/skyline.jpg'),'/penang/skyline-768.webp 768w, /penang/skyline-1280.webp 1280w, /penang/skyline-1920.webp 1920w, /penang/skyline.jpg 2200w');
 assert.equal(staticSrcSet('/media/x/y.jpg'),undefined);
 assert.equal(staticCopy('/images/penang-flag-only-3d.webp',360),'/images/penang-flag-only-3d-400.webp');
 assert.equal(staticCopy('/images/penang-flag-only-3d.webp',2000),'/images/penang-flag-only-3d.webp');
});
