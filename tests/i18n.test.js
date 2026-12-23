import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,relative} from 'node:path';
import {LOCALES,TRANSLATED_LOCALES,basePath,formatDate,isInLocale,languageAlternates,localeFromPath,localizedHref,switchLocalePath,textLang,tidy,translate} from '../lib/i18n.js';

// Every check below runs for each language in LOCALES, so a new language is covered as soon as it is registered.
const dictionaries=Object.fromEntries(await Promise.all(TRANSLATED_LOCALES.map(async l=>[l,await import(`../lib/messages/${l}/index.js`)])));
const root=fileURLToPath(new URL('../',import.meta.url));

test('every language is fully described in the registry',()=>{
 for(const [code,info] of Object.entries(LOCALES)){
  for(const key of ['prefix','htmlLang','hreflang','ogLocale','dateLocale','label','short','space','stop','comma','script','latinGap','tracking'])assert.ok(key in info,`${code}.${key}`);
  assert.equal(info.prefix,code==='en'?'':'/'+code,code);
  assert.ok(info.script instanceof RegExp,code);
 }
});

test('locale comes from the path prefix only',()=>{
 for(const p of ['/','/projects/','/about','/zhong','/korea','/japan','/projects/zh-residence/','/projects/ko-villa/'])assert.equal(localeFromPath(p),'en');
 for(const l of TRANSLATED_LOCALES)for(const p of [`/${l}`,`/${l}/`,`/${l}/about/`,`/${l}/projects?x=1`])assert.equal(localeFromPath(p),l);
 assert.equal(basePath('/zh/'),'/');assert.equal(basePath('/ko/about/'),'/about');assert.equal(basePath('/about/'),'/about');
});

test('links keep their shape and gain the language prefix; English links are untouched',()=>{
 for(const l of TRANSLATED_LOCALES){
  assert.equal(localizedHref('/',l),`/${l}/`);
  assert.equal(localizedHref('/#hh-places',l),`/${l}/#hh-places`);
  assert.equal(localizedHref('/projects',l),`/${l}/projects`);
  assert.equal(localizedHref('/projects/',l),`/${l}/projects/`);
  assert.equal(localizedHref('/tools/loan-calculator?price=1#x',l),`/${l}/tools/loan-calculator?price=1#x`);
  assert.equal(localizedHref(`/${l}/projects/`,l),`/${l}/projects/`);
  for(const href of ['/admin','/api/enquiries','/media/a.webp'])assert.equal(localizedHref(href,l),href);
  assert.equal(localizedHref(`/${l}/`,'en'),'/');
  assert.equal(localizedHref(`/${l}/about/`,'en'),'/about/');
  for(const href of ['https://wa.me/60','mailto:a@b.c','#top','//cdn.example/x',undefined])assert.equal(localizedHref(href,l),href);
 }
 assert.equal(localizedHref('/zh/about/','ko'),'/ko/about/');
 for(const href of ['/','/projects/','/projects','/tools/x?y=1#z'])assert.equal(localizedHref(href,'en'),href);
});

test('language switch keeps the same page',()=>{
 assert.equal(switchLocalePath('/','zh'),'/zh/');
 assert.equal(switchLocalePath('/zh/','en'),'/');
 assert.equal(switchLocalePath('/projects/alton-skyvillas/','ko'),'/ko/projects/alton-skyvillas/');
 assert.equal(switchLocalePath('/zh/tools/roi-calculator/','ko'),'/ko/tools/roi-calculator/');
 assert.equal(switchLocalePath('/ko/tools/roi-calculator/','en'),'/tools/roi-calculator/');
 // Simplified and Traditional Chinese prefixes don't swallow each other.
 assert.equal(localeFromPath('/zh-hant/about/'),'zh-hant');assert.equal(localeFromPath('/zh/about/'),'zh');
 assert.equal(switchLocalePath('/zh-hant/projects/','zh'),'/zh/projects/');assert.equal(switchLocalePath('/zh/projects/','zh-hant'),'/zh-hant/projects/');
});

test('placeholders fill in every language and dates follow the reader',()=>{
 assert.equal(translate('en','Page {page}',{page:2}),'Page 2');
 assert.equal(translate('zh','Questions about {name}',{name:'Alton'}),'关于 Alton 的常见问题');
 assert.ok(translate('ko','Questions about {name}',{name:'Alton'}).includes('Alton'));
 assert.equal(formatDate('2026-11-20','en'),'20 Nov 2026');
 assert.equal(formatDate('2026-11-20','zh'),'2026年11月20日');
 assert.equal(formatDate('2026-11-20','ko'),'2026년 11월 20일');
 assert.equal(formatDate('2026-11-20','ja'),'2026年11月20日');
 assert.equal(formatDate('2026-11-20','zh-hant'),'2026年11月20日');
 // Thai dates use the Gregorian year (not the Buddhist era 2569) so they match years in project data.
 assert.match(formatDate('2026-11-20','th'),/^20 พ\.ย\. 2026$/);
 assert.equal(formatDate('2026-11-20','ms'),'20 Nov 2026');
 assert.equal(formatDate('2026-11-20','ta'),'20 நவ., 2026');
});

test('language helpers: script detection, lang attributes and spacing',()=>{
 assert.equal(isInLocale('槟城公寓','zh'),true);assert.equal(isInLocale('Penang condo','zh'),false);
 assert.equal(isInLocale('페낭 콘도','ko'),true);assert.equal(isInLocale('槟城','ko'),false);
 assert.equal(isInLocale('ペナンのコンドミニアム','ja'),true);assert.equal(isInLocale('ペナンのコンドミニアム','zh'),false);assert.equal(isInLocale('槟城公寓','ja'),false);
 assert.equal(textLang('ペナンのコンドミニアム'),'ja');assert.equal(textLang('Penang condo'),'en-MY');assert.equal(textLang('槟城公寓'),LOCALES.zh.htmlLang);assert.equal(textLang('페낭 콘도'),LOCALES.ko.htmlLang);
 assert.equal(tidy('位于Bukit Mertajam的2028年','zh'),'位于 Bukit Mertajam 的 2028 年');
 assert.equal(tidy('Bukit Mertajam에  위치','ko'),'Bukit Mertajam에 위치');
 assert.equal(isInLocale('คอนโดในปีนัง','th'),true);assert.equal(isInLocale('Penang condo','th'),false);assert.equal(textLang('คอนโดในปีนัง'),'th');
 // Malay shares the Latin alphabet with English, so it is recognised by its common words: English admin text on a
 // Malay page is still marked as English, and Malay admin text isn't.
 assert.equal(isInLocale('Kondominium pegangan bebas yang terletak di Bayan Lepas','ms'),true);
 for(const english of ['Penang condo','A freehold condominium in Bukit Mertajam by Iconic Maison, near Jalan Sungai Ara and Taman Seri.'])assert.equal(isInLocale(english,'ms'),false,english);
 assert.equal(textLang('Kondominium yang terletak di Bayan Lepas'),'ms-MY');assert.equal(textLang('A condo in Bayan Lepas'),'en-MY');
});

// Keys a language deliberately leaves blank because its word order folds them into the phrase before
// (e.g. 'Ask about' → '预约看房' / '방문 예약 문의' / '内覧のご相談').
// Keys that are only place names: Korean and Japanese keep neighbourhoods in Latin letters, so these can match English.
const PLACE_NAMES_ONLY=new Set(['Penang Hill','TANJUNG BUNGAH · BATU FERRINGHI','AIR ITAM · PENANG HILL','BUTTERWORTH · BUKIT MERTAJAM · BATU KAWAN']);
// Thai has no full stop, so the decorative stop after the compare heading is blank too.
const INTENTIONALLY_BLANK={zh:new Set(['a viewing.']),'zh-hant':new Set(['a viewing.']),ko:new Set(['a viewing.']),ja:new Set(['a viewing.']),th:new Set(['a viewing.','.'])};
// Keys a Latin-script language writes exactly as English: Malay uses the same place names, brand names, loanwords
// (status, studio) and abbreviations (km, NO.).
const SAME_IN_LANGUAGE={ms:new Set(['George Town','Seberang Perai',' / Pexels; ','Xiaohongshu (RED)','Status','Studio','Malaysia · GMT+8','{value} km','NO. 404'])};

for(const [locale,{default:messages,AREAS}] of Object.entries(dictionaries)){
 test(`${locale}: the same English key is never translated two different ways in two areas`,()=>{
  const seen={};
  for(const [area,entries] of Object.entries(AREAS))for(const [key,value] of Object.entries(entries)){
   if(key in seen)assert.equal(value,seen[key].value,`"${key}" differs between ${seen[key].area} and ${area}`);
   seen[key]={area,value};
  }
 });

 test(`${locale}: every value keeps the placeholders of its English key`,()=>{
  const names=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort().join();
  for(const [key,value] of Object.entries(messages))assert.equal(names(value),names(key),key);
 });

 test(`${locale}: every value is translated and never blank`,()=>{
  assert.equal(translate(locale,'Not in the dictionary'),'Not in the dictionary');
  for(const [key,value] of Object.entries(messages)){
   assert.equal(typeof value,'string',key);
   if(INTENTIONALLY_BLANK[locale]?.has(key)){assert.equal(value,'',key);continue}
   assert.ok(value.trim(),`blank: "${key}"`);
   // Keys made only of placeholders and punctuation ('{label}: {value}'), or only of neighbourhood names that a language
   // keeps in Latin letters (lib/place-names.js), may stay as they are.
   if(/[A-Za-z]/.test(key.replace(/\{\w+\}/g,''))&&!PLACE_NAMES_ONLY.has(key)&&!SAME_IN_LANGUAGE[locale]?.has(key))assert.notEqual(value,key,`untranslated: "${key}"`);
  }
 });

 test(`${locale}: has exactly the same keys as every other language`,()=>{
  const reference=dictionaries[TRANSLATED_LOCALES[0]].default;
  assert.deepEqual(Object.keys(messages).filter(k=>!(k in reference)),[],'extra keys');
  assert.deepEqual(Object.keys(reference).filter(k=>!(k in messages)),[],'missing keys');
 });
}

test('English translations stay English',()=>{
 assert.equal(translate('en','Home'),'Home');
 assert.equal(translate('zh','Home'),'首页');
 assert.equal(translate('zh','a viewing.'),'');
});

test('hreflang alternates cover every language plus x-default',()=>{
 const abs=p=>'https://example.com'+p;
 assert.deepEqual(languageAlternates('/',abs),{'en-MY':'https://example.com/','zh-Hans-MY':'https://example.com/zh/','zh-Hant':'https://example.com/zh-hant/','ja':'https://example.com/ja/','ko':'https://example.com/ko/','th':'https://example.com/th/','ms-MY':'https://example.com/ms/','ta-MY':'https://example.com/ta/','x-default':'https://example.com/'});
});

// Route folders: each language's folder is the app/zh template with its own code (scripts/add-locale.mjs writes them),
// and every public English page has a copy in it.
const filesIn=dir=>readdirSync(dir,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>relative(dir,join(e.parentPath??e.path,e.name)).replace(/\\/g,'/')).sort();
test('every language has the same route files, generated from the template',()=>{
 const template=join(root,'app','zh'),files=filesIn(template);
 for(const locale of TRANSLATED_LOCALES){
  const dir=join(root,'app',locale);
  assert.ok(existsSync(dir),`app/${locale}/ is missing: run node scripts/add-locale.mjs ${locale} --routes-only`);
  assert.deepEqual(filesIn(dir),files,`app/${locale}/ differs from app/zh/: run node scripts/add-locale.mjs ${locale} --routes-only`);
  const Code=locale.replace(/(^|-)([a-z])/g,(m,d,c)=>c.toUpperCase());
  for(const file of files){
   const expected=readFileSync(join(template,file),'utf8').replace(/(['"])zh\1/g,`$1${locale}$1`).replace(/\bZh(?=[A-Z])/g,Code);
   assert.equal(readFileSync(join(dir,file),'utf8'),expected,`app/${locale}/${file} is out of date: run node scripts/add-locale.mjs ${locale} --routes-only`);
  }
 }
});
test('every public English page has a translated copy',()=>{
 const english=filesIn(join(root,'app','(en)')).filter(f=>/(^|\/)page\.js$/.test(f)&&!f.startsWith('admin/'));
 const translated=new Set(filesIn(join(root,'app','zh','(main)')));
 assert.deepEqual(english.filter(f=>!translated.has(f)),[],'Add these pages to app/zh/(main)/, then run node scripts/add-locale.mjs <code> --routes-only for each language');
});

// Every literal t('…') / t("…") in public code must be in every dictionary (admin screens stay English-only).
const publicSources=dir=>readdirSync(join(root,dir),{recursive:true,withFileTypes:true})
 .filter(e=>e.isFile()&&/\.(js|tsx?)$/.test(e.name)).map(e=>join(e.parentPath??e.path,e.name))
 .filter(f=>!/[\\/](admin|api)[\\/]|[\\/](Admin\w*|ProjectEditor|GuideStudio|CategoryEditor|ProfileEditor|ProjectAnalytics|PhotoPicker|useAdminIdleTimeout)\.js$|[\\/]messages[\\/]|[\\/]i18n\.js$/.test(f));
test('literal t(\'...\') strings in public code exist in every dictionary',()=>{
 const missing=[];
 for(const file of ['app','components','lib'].flatMap(publicSources)){
  const src=readFileSync(file,'utf8');
  for(const [,,text] of src.matchAll(/\bt\((['"])((?:(?!\1)[^\\]|\\.)+)\1\s*[,)]/g)){
   const key=text.replace(/\\(['"\\])/g,'$1');
   for(const [locale,{default:messages}] of Object.entries(dictionaries))if(!(key in messages))missing.push(`${locale} ${file.replace(/^.*hauszy-main[\\/]/,'')}: "${key}"`);
  }
 }
 assert.deepEqual(missing,[],'Missing translations:\n'+missing.join('\n'));
});
