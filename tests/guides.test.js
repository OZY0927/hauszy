import test from 'node:test';
import assert from 'node:assert/strict';
import {GUIDE_IMPORT_FIELDS,guideContent,guideHref,guideProjectIds,guideRecords,parseGuideJson,publishedGuides,relatedGuideProjects,suggestGuideSlug} from '../lib/guides.js';

// A complete, publishable article used as the fixture for the tests below.
const GUIDE={
 slug:'first-home-buyer-penang',title:'What should first-time home buyers in Penang know before booking?',category:'Buyer Guide',
 summary:'Set a monthly budget and estimate your upfront cash before paying any booking fee.',
 body:'## What should I set aside besides the deposit?\n\nAsk for an itemised estimate of legal fees and stamp duty.',
 author:'Hauszy',seoTitle:'',seoDescription:'',coverUrl:'/penang/skyline.jpg',coverAlt:'Penang skyline and the bridge at sunrise',
 projectIds:[],tools:['/tools/upfront-cash-calculator/','/tools/loan-calculator/'],
 sources:[{label:'PIDM guide to debt service ratio',url:'https://www.pidm.gov.my/',checkedOn:'2026-11-20'}],
 publishedAt:'2026-11-20T04:00:00.000Z',
};
import {validateUploadRequest} from '../lib/storage-upload.js';

test('draft edits stay private while published and withdrawn guides update the public collection',()=>{
 const original=GUIDE,slug=original.slug;
 const current={...original,isPublished:true,revision:0};
 const form={...original,title:'A revised guide'};
 const now='2026-11-21T03:00:00.000Z';
 const {draft,publication}=guideRecords({slug,form,current,action:'draft',now});
 assert.equal(publication,null);
 assert.equal(draft.isPublished,true);
 assert.equal(draft.hasDraftChanges,true);
 assert.equal(draft.revision,1);
 assert.equal(publishedGuides([{...original,status:'Published'}]).find(item=>item.slug===slug).title,original.title);
 const published=guideRecords({slug,form,current:draft,action:'publish',now});
 assert.equal(published.publication.publishedAt,original.publishedAt);
 assert.equal(published.publication.title,form.title);
 assert.equal(published.publication.revision,undefined);
 assert.equal(published.draft.hasDraftChanges,false);
 const withdrawn=guideRecords({slug,current:published.draft,action:'withdraw',now});
 assert.deepEqual(withdrawn.publication,{status:'Withdrawn'});
 assert.equal(withdrawn.draft.body,form.body);
 assert.equal(publishedGuides([{slug,...withdrawn.publication}]).some(item=>item.slug===slug),false);
});

test('article links and cover uploads accept Hauszy paths and safe URLs',()=>{
 assert.equal(suggestGuideSlug('  First home – Penang? '),'first-home-penang');
 assert.equal(guideHref('/tools/upfront-cash-calculator/'),'/tools/upfront-cash-calculator/');
 assert.equal(guideHref('https://example.com/guide'), 'https://example.com/guide');
 for(const url of ['javascript:alert(1)','//example.com','/\\example.com','data:text/html,hello'])assert.equal(guideHref(url),'');
 const guide=GUIDE;
 assert.throws(()=>guideContent({...guide,coverAlt:''},true),/Describe the cover/);
 assert.throws(()=>guideContent({...guide,sources:[{label:'One',url:'https://example.com',checkedOn:'2026-02-29'}]},true),/valid source check date/);
 assert.equal(validateUploadRequest({folder:'guides/first-home-penang',contentType:'image/webp',size:128}).folder,'guides/first-home-penang');
 assert.throws(()=>validateUploadRequest({folder:'guides/../profile',contentType:'image/webp',size:128}),/valid project, guide or profile/);
});

test('related projects preserve order, migrate older records and hide unavailable projects',()=>{
 const legacy={...GUIDE,projectIds:undefined,projectId:'legacy-1'};
 assert.deepEqual(guideProjectIds(legacy),['legacy-1']);
 assert.deepEqual(guideContent(legacy,true).projectIds,['legacy-1']);
 assert.deepEqual(guideProjectIds({...legacy,projectIds:[]}),[]);
 const form={...legacy,projectIds:['b','a','b','unavailable']};
 const {draft,publication}=guideRecords({slug:legacy.slug,form,action:'publish',now:legacy.publishedAt});
 assert.deepEqual(draft.projectIds,['b','a','unavailable']);
 assert.deepEqual(publication.projectIds,draft.projectIds);
 assert.equal(publication.projectId,undefined);
 const published=[{id:'a',name:'A'},{id:'b',name:'B'},{id:'c',name:'C'}];
 assert.deepEqual(relatedGuideProjects(publication,published).map(project=>project.name),['B','A']);
 assert.throws(()=>guideContent({...form,projectIds:['a','../hidden']},true),/Choose related projects/);
});

test('a complete article parses from JSON and is ready to publish',()=>{
 const {form,unknown}=parseGuideJson(JSON.stringify(GUIDE));
 assert.deepEqual(unknown,['publishedAt']);
 assert.equal(form.slug,GUIDE.slug);
 assert.doesNotThrow(()=>guideContent(form,true));
});

test('JSON import clears omitted fields, suggests a URL and rejects bad input',()=>{
 const {form,unknown}=parseGuideJson(JSON.stringify({title:'Is a dual-key unit right for me?',body:'## Why\n\nBecause.',extra:1}));
 assert.equal(form.slug,'is-a-dual-key-unit-right-for-me');
 assert.equal(form.summary,'');assert.equal(form.author,'Hauszy');assert.deepEqual(form.sources,[]);
 assert.deepEqual(unknown,['extra']);
 assert.ok(GUIDE_IMPORT_FIELDS.every(key=>key in form));
 assert.equal(parseGuideJson(JSON.stringify([{title:'One'}])).form.title,'One');
 assert.throws(()=>parseGuideJson('{title:'),/not valid JSON/);
 assert.throws(()=>parseGuideJson('[{},{}]'),/one article/);
 assert.throws(()=>parseGuideJson('{"body":"x"}'),/Enter a title/);
 assert.throws(()=>parseGuideJson('{"title":"T","slug":"Bad Slug"}'),/slug must/);
 assert.throws(()=>parseGuideJson('{"title":"T","tools":["/elsewhere/"]}'),/tools must/);
 assert.throws(()=>parseGuideJson('{"title":"T","category":"News"}'),/category/);
 assert.throws(()=>parseGuideJson(JSON.stringify({title:'T',coverUrl:'javascript:alert(1)'})),/cover/);
});
test('question headings become FAQ entries with plain-text answers',async()=>{
 const {guideFaqs}=await import('../lib/guides.js');
 const body='Intro text.\n\n## What is Penang?\n\nA **state** in [Malaysia](https://example.com).\n\n- Two halves\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n## Where to start\n\nNot a question.\n\n# Can foreigners buy?\n\nYes, above a minimum price.';
 assert.deepEqual(guideFaqs(body),[
  {question:'What is Penang?',answer:'A state in Malaysia. Two halves'},
  {question:'Can foreigners buy?',answer:'Yes, above a minimum price.'},
 ]);
 assert.deepEqual(guideFaqs(''),[]);
});
