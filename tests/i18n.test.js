import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {basePath,formatDate,languageAlternates,localeFromPath,localizedHref,switchLocalePath,translate} from '../lib/i18n.js';
import zh,{AREAS} from '../lib/messages/zh/index.js';

test('locale comes from the path prefix only',()=>{
 for(const p of ['/','/projects/','/about','/zhong','/projects/zh-residence/'])assert.equal(localeFromPath(p),'en');
 for(const p of ['/zh','/zh/','/zh/about/','/zh/projects?x=1'])assert.equal(localeFromPath(p),'zh');
 assert.equal(basePath('/zh/'),'/');assert.equal(basePath('/zh/about/'),'/about');assert.equal(basePath('/about/'),'/about');
});

test('links keep their shape and gain the language prefix; English links are untouched',()=>{
 assert.equal(localizedHref('/','zh'),'/zh/');
 assert.equal(localizedHref('/#hh-places','zh'),'/zh/#hh-places');
 assert.equal(localizedHref('/projects','zh'),'/zh/projects');
 assert.equal(localizedHref('/projects/','zh'),'/zh/projects/');
 assert.equal(localizedHref('/tools/loan-calculator?price=1#x','zh'),'/zh/tools/loan-calculator?price=1#x');
 assert.equal(localizedHref('/zh/projects/','zh'),'/zh/projects/');
 for(const href of ['/admin','/api/enquiries','/media/a.webp'])assert.equal(localizedHref(href,'zh'),href);
 assert.equal(localizedHref('/zh/','en'),'/');
 assert.equal(localizedHref('/zh/about/','en'),'/about/');
 for(const href of ['/','/projects/','/projects','/tools/x?y=1#z'])assert.equal(localizedHref(href,'en'),href);
 for(const href of ['https://wa.me/60','mailto:a@b.c','#top','//cdn.example/x',undefined])assert.equal(localizedHref(href,'zh'),href);
});

test('language switch keeps the same page',()=>{
 assert.equal(switchLocalePath('/','zh'),'/zh/');
 assert.equal(switchLocalePath('/zh/','en'),'/');
 assert.equal(switchLocalePath('/projects/alton-skyvillas/','zh'),'/zh/projects/alton-skyvillas/');
 assert.equal(switchLocalePath('/zh/tools/roi-calculator/','en'),'/tools/roi-calculator/');
});

test('placeholders fill in both languages and dates follow the reader',()=>{
 assert.equal(translate('en','Page {page}',{page:2}),'Page 2');
 assert.equal(translate('zh','Questions about {name}',{name:'Alton'}),'关于 Alton 的常见问题');
 assert.equal(formatDate('2026-11-20','en'),'20 Nov 2026');
 assert.equal(formatDate('2026-11-20','zh'),'2026年11月20日');
});

test('the same English key is never translated two different ways in two areas',()=>{
 const seen={};
 for(const [area,messages] of Object.entries(AREAS))for(const [key,value] of Object.entries(messages)){
  if(key in seen)assert.equal(value,seen[key].value,`"${key}" differs between ${seen[key].area} and ${area}`);
  seen[key]={area,value};
 }
});

test('Chinese keeps every placeholder of its English key',()=>{
 for(const [key,value] of Object.entries(zh)){
  const names=s=>[...s.matchAll(/{(w+)}/g)].map(m=>m[1]).sort().join();
  assert.equal(names(value),names(key),key);
 }
});

// Keys deliberately left blank because Chinese folds them into the phrase before (e.g. 'Ask about' → '预约看房').
const intentionallyBlank=new Set(['a viewing.']);
test('translations fall back to English and never return blanks',()=>{
 assert.equal(translate('en','Home'),'Home');
 assert.equal(translate('zh','Home'),'首页');
 assert.equal(translate('zh','Not in the dictionary'),'Not in the dictionary');
 assert.equal(translate('zh','a viewing.'),'');
 for(const [key,value] of Object.entries(zh)){
  if(intentionallyBlank.has(key)){assert.equal(value,'',key);continue}
  assert.ok(typeof value==='string'&&value.trim(),key);assert.notEqual(value,key);
 }
});

test('hreflang alternates cover every language plus x-default',()=>{
 const abs=p=>'https://example.com'+p;
 assert.deepEqual(languageAlternates('/',abs,['en','zh']),{'en-MY':'https://example.com/','zh-MY':'https://example.com/zh/','x-default':'https://example.com/'});
});

// Every literal t('…') / t("…") in public code must have a Chinese entry (admin screens stay English-only).
const publicSources=dir=>readdirSync(fileURLToPath(new URL('../'+dir,import.meta.url)),{recursive:true,withFileTypes:true})
 .filter(e=>e.isFile()&&/\.(js|tsx?)$/.test(e.name)).map(e=>join(e.parentPath??e.path,e.name))
 .filter(f=>!/[\\/](admin|api)[\\/]|[\\/](Admin\w*|ProjectEditor|GuideStudio|CategoryEditor|ProfileEditor|ProjectAnalytics|PhotoPicker|useAdminIdleTimeout)\.js$|[\\/]messages[\\/]|[\\/]i18n\.js$/.test(f));
test('literal t(\'...\') strings in public code exist in the Chinese dictionary',()=>{
 const missing=[];
 for(const file of ['app','components','lib'].flatMap(publicSources)){
  const src=readFileSync(file,'utf8');
  for(const [,,text] of src.matchAll(/\bt\((['"])((?:(?!\1)[^\\]|\\.)+)\1\s*[,)]/g)){
   const key=text.replace(/\\(['"\\])/g,'$1');
   if(!(key in zh))missing.push(`${file.replace(/^.*hauszy-main[\\/]/,'')}: "${key}"`);
  }
 }
 assert.deepEqual(missing,[],'Missing Chinese translations:\n'+missing.join('\n'));
});
