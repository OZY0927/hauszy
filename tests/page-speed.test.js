import test from 'node:test';
import assert from 'node:assert/strict';
import {PREVIEW_WIDTHS,photoName,previewSrcSet,previewUrl} from '../lib/media.js';
import {authorizeImageUpload,validateUploadRequest} from '../lib/storage-upload.js';
import {mobileEntryDestination} from '../lib/mobile-entry.js';
import {SNIPPET_LENGTH,searchSnippet} from '../lib/seo.js';

const photo='/media/hauszy-project/projects/p1/abc-123.jpg';
test('phones get phone-sized previews of /media/ photos from srcset',()=>{
 assert.deepEqual(PREVIEW_WIDTHS,[480,768]);
 assert.equal(previewUrl(photo,480),'/media/hauszy-project/projects/p1/abc-123-preview-480.webp');
 assert.equal(previewSrcSet(photo),'/media/hauszy-project/projects/p1/abc-123-preview-480.webp 480w, /media/hauszy-project/projects/p1/abc-123-preview-768.webp 768w, /media/hauszy-project/projects/p1/abc-123-preview.webp 1200w');
 // Direct storage URLs have no stand-in for a missing small preview, and previews are never previewed again.
 for(const src of ['https://project.supabase.co/storage/v1/object/public/hauszy-project/profile/id.png','/media/hauszy-project/projects/p1/abc-preview-480.webp','/project-placeholder.svg',undefined])assert.equal(previewSrcSet(src),undefined);
 assert.equal(photoName('/media/b/projects/p/abc-preview-768.webp'),null);
});
test('phone-sized previews are signed beside their photo and only at the listed widths',async()=>{
 const valid={folder:'projects/project-id',contentType:'image/webp',size:1234},calls=[];
 const client={storage:{from:()=>({createSignedUploadUrl:async(path,options)=>{calls.push({path,options});return {data:{token:'t'}}},getPublicUrl:path=>({data:{publicUrl:'https://x/'+path}})})}};
 await authorizeImageUpload({...valid,previewOf:'abc-123',previewWidth:480},{bucket:'b',client});
 assert.deepEqual(calls,[{path:'projects/project-id/abc-123-preview-480.webp',options:{upsert:false}}]);
 for(const body of [{...valid,previewWidth:480},{...valid,previewOf:'abc',previewWidth:500},{...valid,previewOf:'abc',previewWidth:'480'},{...valid,previewOf:'abc-preview-480'}])assert.throws(()=>validateUploadRequest(body),error=>error.status===400);
});

const PHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const DESKTOP='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36';
const visit=(pathname,headers={},extra={})=>mobileEntryDestination({method:'GET',pathname,search:'',headers:new Headers({host:'www.hauszy.com','user-agent':PHONE,'sec-fetch-mode':'navigate','sec-fetch-dest':'document',...headers}),...extra});
test('phones arriving from outside start on the listing in their language',()=>{
 assert.equal(visit('/'),'/projects/');
 assert.equal(visit('/zh/'),'/zh/projects/');assert.equal(visit('/zh-hant'),'/zh-hant/projects/');
 assert.equal(visit('/',{},{search:'?utm_source=ig'}),'/projects/?utm_source=ig');
 assert.equal(visit('/',{'user-agent':DESKTOP,'sec-ch-ua-mobile':'?1'}),'/projects/');
 assert.equal(visit('/',{referer:'https://www.google.com/'}),'/projects/');
});
test('computers, crawlers and moves inside the site keep the home page',()=>{
 assert.equal(visit('/',{'user-agent':DESKTOP}),null);
 assert.equal(visit('/',{'user-agent':'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'}),null);
 assert.equal(visit('/',{referer:'https://www.hauszy.com/guides/'}),null);
 // A client-side navigation is a fetch; a browser that does not say what it is loading is left alone.
 assert.equal(visit('/',{'sec-fetch-dest':'empty','sec-fetch-mode':'cors'}),null);
 assert.equal(mobileEntryDestination({method:'GET',pathname:'/',headers:new Headers({'user-agent':PHONE})}),null);
 assert.equal(visit('/',{},{method:'HEAD'}),null);
 assert.equal(visit('/projects/'),null);assert.equal(visit('/about/'),null);
});
test('Google Ads clicks keep the home page the ad review saw',()=>{
 for(const search of ['?gclid=abc','?utm_source=google&gclid=abc','?gbraid=x','?wbraid=x','?gad_source=1','?GCLID=abc'])assert.equal(visit('/',{referer:'https://www.google.com/'},{search}),null,search);
 assert.equal(visit('/zh/',{},{search:'?gad_campaignid=123'}),null);
 assert.equal(visit('/',{},{search:'?utm_source=ig&gclidx=1'}),'/projects/?utm_source=ig&gclidx=1');
});

test('search descriptions stop at a full sentence within the limit',()=>{
 const short='Buying in Penang takes about three months.';
 assert.equal(searchSnippet(short),short);
 const long='First-time buyers in Penang can get stamp duty relief on homes up to RM500,000. Most also qualify for a 90% loan. This guide covers who qualifies, when to buy and how the process works from booking to keys.';
 const cut=searchSnippet(long);
 assert.ok(cut.length<=SNIPPET_LENGTH);assert.equal(cut,'First-time buyers in Penang can get stamp duty relief on homes up to RM500,000. Most also qualify for a 90% loan.');
 const run=searchSnippet('word '.repeat(60));
 assert.ok(run.length<=SNIPPET_LENGTH);assert.ok(run.endsWith('word…'));
});

test('an ad visit is remembered for the tab so later pages stay quiet',async()=>{
 const {isAdVisit,isAdClickSearch}=await import('../lib/ad-visit.js');
 const store=new Map();globalThis.sessionStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
 try{
  globalThis.location={search:''};assert.equal(isAdVisit(),false);
  globalThis.location={search:'?gclid=abc'};assert.equal(isAdVisit(),true);
  globalThis.location={search:''};assert.equal(isAdVisit(),true);
  assert.equal(isAdClickSearch('?utm_source=ig'),false);assert.equal(isAdClickSearch('?x=1&gad_source=1'),true);
 }finally{delete globalThis.sessionStorage;delete globalThis.location}
});

import {readFileSync} from 'node:fs';
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('Manrope is self-hosted, preloaded and has a size-matched fallback',()=>{
 const css=source('app/globals.css');
 assert.doesNotMatch(css,/fonts\.googleapis\.com/);
 for(const file of ['manrope-latin','manrope-latin-ext']){
  assert.match(css,new RegExp(`url\\(/fonts/${file}\\.woff2\\)`));
  assert.equal(readFileSync(new URL(`../public/fonts/${file}.woff2`,import.meta.url)).subarray(0,4).toString('latin1'),'wOF2');
 }
 assert.match(css,/@font-face\{font-family:"Manrope Fallback";src:local\("Arial"\)/);
 // Every font list that names Manrope falls back to the matched face first.
 const lists=[...css.matchAll(/['"]?Manrope['"]?\s*,\s*([^;}]*)/g)].filter(m=>!m[0].startsWith('"Manrope Fallback'));
 assert.ok(lists.length>20);
 for(const [list,rest] of lists)assert.match(rest,/^"Manrope Fallback"/,list);
 assert.match(source('components/SiteDocument.js'),/<link rel="preload" as="font" type="font\/woff2" href="\/fonts\/manrope-latin\.woff2" crossOrigin=""\/>/);
});
test('the first page is not faded in from transparent',()=>{
 const css=source('app/globals.css');
 assert.doesNotMatch(css,/(^|[}\s])main\{animation:/);
 assert.match(css,/html\.page-navigated main:not\(\[data-first-page\]\)\{animation:fade-in/);
 assert.match(source('components/Motion.js'),/setAttribute\('data-first-page',''\);document\.documentElement\.classList\.add\('page-navigated'\)/);
 assert.match(source('app/developers.css'),/@media\(max-width:850px\)\{\.dv-display,\.dv-profile-logo\{animation:none\}\}/);
});
