// Scaffold a new language for the public site: node scripts/add-locale.mjs <code> [--routes-only]
//
// 1. Copies the route wrappers in app/zh/ to app/<code>/ (they differ only by the locale code).
// 2. Unless --routes-only, creates lib/messages/<code>/ with one file per area, every key present and its value set to
//    the English text. The site shows English for anything not yet translated, and tests/i18n.test.js fails until each
//    value has been translated, so an unfinished language can't ship by accident.
// Then follow the remaining steps it prints (registry entry in lib/i18n.js, style guide). See lib/messages/README.md.
import {cpSync,existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {dirname,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const [code,...flags]=process.argv.slice(2);
if(!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/.test(code||'')||code==='en'){
 console.error('Usage: node scripts/add-locale.mjs <code> [--routes-only]   e.g. ms, ja, ta');
 process.exit(1);
}
const routesOnly=flags.includes('--routes-only');
const Code=code.replace(/(^|-)([a-z])/g,(m,d,c)=>c.toUpperCase());

// Route wrappers: copy app/zh, swapping the locale code ('zh' / "zh") and component names (ZhHome → MsHome).
const template=join(root,'app','zh'),target=join(root,'app',code);
const files=readdirSync(template,{recursive:true,withFileTypes:true}).filter(e=>e.isFile());
let written=0;
for(const entry of files){
 const from=join(entry.parentPath??entry.path,entry.name),to=join(target,relative(template,from));
 const source=readFileSync(from,'utf8');
 const out=source.replace(/(['"])zh\1/g,`$1${code}$1`).replace(/\bZh(?=[A-Z])/g,Code);
 if(/[　-鿿가-힣]/.test(out))throw Error(`${relative(root,from)} contains language-specific text; move it into the dictionary first.`);
 if(existsSync(to)&&readFileSync(to,'utf8')===out)continue;
 mkdirSync(dirname(to),{recursive:true});writeFileSync(to,out);written++;
}
console.log(`app/${code}/: ${written} of ${files.length} route files written.`);

if(!routesOnly){
 const dict=join(root,'lib','messages',code);
 if(existsSync(dict)){console.log(`lib/messages/${code}/ already exists; left unchanged.`)}
 else{
  mkdirSync(dict,{recursive:true});
  const {AREAS}=await import('../lib/messages/zh/index.js');
  const quote=s=>`'${s.replace(/\\/g,'\\\\').replace(/'/g,"\\'")}'`;
  for(const [area,messages] of Object.entries(AREAS)){
   const body=Object.keys(messages).map(key=>` ${quote(key)}:${quote(key)},`).join('\n');
   writeFileSync(join(dict,area+'.js'),`// ${code} UI strings, keyed by the exact English text (see lib/messages/README.md).\n// Untranslated: every value below is still the English key. Replace each one.\nexport default {\n${body}\n};\n`);
  }
  cpSync(join(root,'lib','messages','zh','index.js'),join(dict,'index.js'));
  console.log(`lib/messages/${code}/: ${Object.keys(AREAS).length} area files with English placeholders.`);
 }
}
console.log(`
Next steps:
 1. lib/i18n.js: import ${code} from './messages/${code}/index.js', add it to MESSAGES, and add a LOCALES entry
    (prefix '/${code}', htmlLang, hreflang, ogLocale, dateLocale, label, short, space, stop, comma, script, latinGap).
 2. Write lib/messages/${code}/README.md (voice, glossary, place names) and translate every value in lib/messages/${code}/.
 3. Optional: add '${code}' names to lib/place-names.js for places with an established name in that language.
 4. npm test   (fails until routes, dictionary and registry all line up).`);
