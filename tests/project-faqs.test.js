import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanFaqs,publicFaqs,FAQ_LIMIT} from '../lib/project-faqs.js';
import {buildProject} from '../lib/project-editor.js';
import {parseProjectJson} from '../lib/project-import.js';
import {projectSections} from '../lib/project-visibility.js';

test('saved FAQs are trimmed, blank rows dropped and empty topics omitted',()=>{
 assert.deepEqual(cleanFaqs([{question:' When is VP? ',answer:' Q4 2027 ',topic:' Handover '},{question:'',answer:'',topic:''},{question:'Freehold?',answer:'Yes.',topic:'  '}]),[
  {question:'When is VP?',answer:'Q4 2027',topic:'Handover'},
  {question:'Freehold?',answer:'Yes.'},
 ]);
 assert.deepEqual(cleanFaqs(undefined),[]);
});

test('half-filled, oversized, malformed and too many FAQs are rejected',()=>{
 assert.throws(()=>cleanFaqs([{question:'Only a question'}]),/both a question and an answer/);
 assert.throws(()=>cleanFaqs([{answer:'Only an answer'}]),/both a question and an answer/);
 assert.throws(()=>cleanFaqs([{question:'Q',answer:'a'.repeat(1501)}]),/answer under 1500/);
 assert.throws(()=>cleanFaqs([{question:'Q',answer:'A',topic:'t'.repeat(25)}]),/topic under 24/);
 assert.throws(()=>cleanFaqs([{question:42,answer:'A'}]),/text/);
 assert.throws(()=>cleanFaqs([null]),/question and an answer/);
 assert.throws(()=>cleanFaqs('Q'),/list/);
 assert.throws(()=>cleanFaqs(Array(FAQ_LIMIT+1).fill({question:'Q',answer:'A'})),/up to 12/);
});

test('buildProject saves FAQs only when the form carries them',()=>{
 assert.deepEqual(buildProject({name:'A',location:'Penang',faqs:[{question:'Q',answer:'A'}]},[],[],'a').faqs,[{question:'Q',answer:'A'}]);
 assert.equal(Object.hasOwn(buildProject({name:'A',location:'Penang'},[],[],'a'),'faqs'),false);
});

test('JSON import reads FAQs, clears them when omitted and rejects wrong shapes',()=>{
 const parse=data=>parseProjectJson(JSON.stringify({name:'A',location:'Penang',...data}));
 assert.deepEqual(parse({faqs:[{question:'Q',answer:'A',topic:'Price'}]}).form.faqs,[{question:'Q',answer:'A',topic:'Price'}]);
 assert.deepEqual(parse({}).form.faqs,[]);
 assert.throws(()=>parse({faqs:{question:'Q'}}),/faqs must be an array/);
 assert.throws(()=>parse({faqs:[{question:'Q'}]}),/both a question and an answer/);
});

test('the public page skips malformed FAQs and respects the FAQ section switch',()=>{
 assert.deepEqual(publicFaqs([{question:'Q',answer:'A'},{question:'No answer'},null,'text',{question:' ',answer:'A'}]),[{question:'Q',answer:'A',topic:null}]);
 assert.deepEqual(publicFaqs('nope'),[]);
 const project={faqs:[{question:'Q',answer:'A',topic:'Price'}]};
 assert.equal(projectSections(project).faqs.length,1);
 assert.deepEqual(projectSections({...project,sectionVisibility:{faq:false}}).faqs,[]);
});

test('FAQ anchors are readable, unique and stable',async()=>{
 const {faqAnchors}=await import('../lib/seo.js');
 assert.deepEqual(faqAnchors([{question:'When is VP?'},{question:'When is VP?'},{question:'Café & Pool?'},{question:'???'}]),['faq-when-is-vp','faq-when-is-vp-2','faq-cafe-pool','faq-4']);
});

test('project structured data adds a linked FAQPage only when FAQs are shown',async()=>{
 const {projectStructuredData}=await import('../lib/seo.js');
 const previous=process.env.NEXT_PUBLIC_SITE_URL;process.env.NEXT_PUBLIC_SITE_URL='https://hauszy.example';
 try{
  const project={id:'id',name:'Seiras',location:'Penang'};
  const data=projectStructuredData(project,'Description',[{question:'Is it freehold?',answer:'Yes.'}]);
  const [page,,faq]=data['@graph'];
  assert.equal(faq['@type'],'FAQPage');
  assert.equal(page.hasPart['@id'],faq['@id']);
  assert.equal(faq.about['@id'],page.mainEntity['@id']);
  assert.deepEqual(faq.mainEntity[0],{'@type':'Question','@id':'https://hauszy.example/projects/id/#faq-is-it-freehold',url:'https://hauszy.example/projects/id/#faq-is-it-freehold',name:'Is it freehold?',acceptedAnswer:{'@type':'Answer',text:'Yes.',url:'https://hauszy.example/projects/id/#faq-is-it-freehold'}});
  const without=projectStructuredData(project,'Description');
  assert.equal(without['@graph'].length,2);assert.equal(without['@graph'][0].hasPart,undefined);
 }finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previous}
});
