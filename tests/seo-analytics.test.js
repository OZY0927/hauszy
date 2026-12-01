import test from 'node:test';
import assert from 'node:assert/strict';
import {aboutStructuredData,getSiteUrl,homeStructuredData,pageMetadata,projectStructuredData,serializeJsonLd,toolStructuredData} from '../lib/seo.js';
import {analyticsPage} from '../lib/analytics.js';
import {publicationHold,isPublicProject} from '../lib/publication.js';
import {buildProject} from '../lib/project-editor.js';
import {applyFieldVisibility,projectSections} from '../lib/project-visibility.js';
import {normaliseProject} from '../lib/project.js';
import {projectEditorial,projectEditorialFields} from '../lib/project-editorial.js';
test('canonical metadata uses the configured origin and project paths, structured data matches visible facts',()=>{
 const previous=process.env.NEXT_PUBLIC_SITE_URL;process.env.NEXT_PUBLIC_SITE_URL='https://hauszy.example';
 try{assert.equal(getSiteUrl(),'https://hauszy.example');assert.equal(pageMetadata('Test','Description','/about/').alternates.canonical,'https://hauszy.example/about/');const data=projectStructuredData({id:'id',name:'Project',location:'Penang',latitude:5,longitude:100});assert.equal(data['@graph'][0].mainEntity.geo.latitude,5);assert.equal(data['@graph'][1].itemListElement[2].item,'https://hauszy.example/projects/id/');assert.ok(!serializeJsonLd({name:'</script><script>alert(1)</script>'}).includes('<'));process.env.NEXT_PUBLIC_SITE_URL='https://hauszy.example/path';assert.throws(getSiteUrl,/origin/);}finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previous;}
});
test('analytics allowlists public paths and excludes admin, arbitrary paths and query strings',()=>{
 assert.equal(analyticsPage('/admin/','https://hauszy.example'),null);assert.equal(analyticsPage('/api/revalidate/','https://hauszy.example'),null);assert.equal(analyticsPage('/someone@example.com/','https://hauszy.example'),null);assert.equal(analyticsPage('/projects/id/','https://hauszy.example').page_title,'Project details');assert.equal(analyticsPage('/tools/loan-calculator/?income=2000','https://hauszy.example'),null);assert.equal(analyticsPage('/tools/loan-calculator/','https://hauszy.example').page_referrer,'');
});
test('Hauszy uses its verified origin on Vercel production when the site URL is missing',()=>{
 const previousUrl=process.env.NEXT_PUBLIC_SITE_URL,previousVercelEnv=process.env.VERCEL_ENV;
 try{
  delete process.env.NEXT_PUBLIC_SITE_URL;
  process.env.VERCEL_ENV='production';
  assert.equal(getSiteUrl(),'https://www.hauszy.com');
  assert.equal(pageMetadata('Projects','Penang listings','/projects/').alternates.canonical,'https://www.hauszy.com/projects/');
  process.env.VERCEL_ENV='preview';
  assert.equal(getSiteUrl(),null);
 }finally{
  if(previousUrl===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previousUrl;
  if(previousVercelEnv===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=previousVercelEnv;
 }
});
test('home, profile and tool markup share the site identity and only use supplied profile facts',()=>{
 const previous=process.env.NEXT_PUBLIC_SITE_URL;
 process.env.NEXT_PUBLIC_SITE_URL='https://hauszy.example';
 try{
  const site=homeStructuredData('Hauszy Penang','Browse Penang property projects.')['@graph'][0];
  assert.equal(site['@id'],'https://hauszy.example/#website');
  assert.equal(aboutStructuredData({name:''}),null);
  const about=aboutStructuredData({name:'Public agent',portrait:'/media/portrait.webp',agency:'Public agency',ren:'REN 12345'});
  assert.equal(about.isPartOf['@id'],site['@id']);
  assert.equal(about.mainEntity.image,'https://hauszy.example/media/portrait.webp');
  assert.equal(about.mainEntity.identifier.value,'REN 12345');
  assert.equal(aboutStructuredData({name:'Public agent'}).mainEntity.worksFor,undefined);
  const specialist=aboutStructuredData({name:'Public agent',bio:'Helps Penang buyers compare projects.'}).mainEntity;
  assert.equal(specialist.jobTitle,'Penang Property Specialist');
  assert.equal(specialist.description,'Helps Penang buyers compare projects.');
  assert.deepEqual(specialist.areaServed.map(p=>p.name),['Penang Island, Malaysia','Seberang Perai, Penang, Malaysia']);
  assert.ok(specialist.areaServed.every(p=>p['@type']==='Place'));
  assert.ok(specialist.knowsAbout.includes('Penang property')&&specialist.knowsAbout.includes('Developer-direct projects'));
  assert.equal(aboutStructuredData({name:'Public agent',jobTitle:'Negotiator'}).mainEntity.jobTitle,'Negotiator');
  assert.equal(specialist.description===undefined,false);
  assert.equal(aboutStructuredData({name:'Public agent'}).mainEntity.description,undefined);
  assert.equal(specialist.sameAs,undefined);
  assert.deepEqual(aboutStructuredData({name:'Public agent',sameAs:['https://example.com/profile']}).mainEntity.sameAs,['https://example.com/profile']);
  assert.ok(!serializeJsonLd(aboutStructuredData({name:'Agent </script>',bio:'Needs <escaping>'})).includes('<'));
  const tool=toolStructuredData(pageMetadata('Loan estimator','Estimate repayments.','/tools/loan-calculator/'));
  assert.equal(tool.isPartOf['@id'],site['@id']);
  assert.equal(tool.breadcrumb.itemListElement[1].item,'https://hauszy.example/tools/loan-calculator/');
 }finally{
  if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previous;
 }
});
test('explicit archive instructions prevent publishing and public rendering without blocking ordinary qualifications',()=>{
 const blocked={name:'Project',location:'Penang',status:'Published',sinkingFund:'Developerapprovalrequired;retainarchived.'};assert.ok(publicationHold(blocked));assert.equal(isPublicProject(blocked),false);assert.throws(()=>buildProject(blocked,[],[],'id'),/archived/);assert.equal(isPublicProject({status:'Published',sinkingFund:'Returns are not guaranteed.'}),true);assert.equal(isPublicProject({status:'Archived'}),false);
});

test('generated summaries honour hidden listing fields and unit sections',()=>{
 const project=normaliseProject({
  name:'Example Homes',location:'Bandar Cassia, Batu Kawan',type:'Apartment',developer:'Example Developer',price:600000,
  units:[{name:'Type A',size:1050}],fieldVisibility:{developer:false,price:false},sectionVisibility:{units:false},
 },'visible');
 const visible=applyFieldVisibility(project);
 assert.equal(projectEditorial(visible,projectSections(visible)).summary,'Example Homes is an apartment in Bandar Cassia, Batu Kawan.');
});

test('project summaries accept explicit edits and drop retired source links',()=>{
 const id='1f0f04ab-2fe3-4c22-8916-bb7cf813c039';
 assert.match(projectEditorialFields({id}).publicSummary,/dual-key/);
 assert.equal(projectEditorialFields({id,publicSummary:''}).publicSummary,'');
 const form={name:'Example Homes',location:'Batu Kawan',status:'Archived'};
 const value=buildProject({...form,publicSummary:'  Public summary.  ',officialSourceUrl:'https://example.com/brochure',progressSourceUrl:'https://example.com/update',sourcesCheckedOn:'2026-11-20'},[],[],id);
 assert.equal(value.publicSummary,'Public summary.');
 for(const key of ['officialSourceUrl','progressSourceUrl','sourcesCheckedOn'])assert.equal(Object.hasOwn(value,key),false,key);
});
test('home markup describes Penang and points to the projects and guides',()=>{
 const previous=process.env.NEXT_PUBLIC_SITE_URL;
 process.env.NEXT_PUBLIC_SITE_URL='https://hauszy.example';
 try{
  const graph=homeStructuredData('Hauszy Penang','Browse Penang property projects.')['@graph'];
  const place=graph.find(node=>node['@type']==='AdministrativeArea'),page=graph.find(node=>node['@type']==='WebPage');
  assert.equal(place.name,'Penang');assert.equal(page.about['@id'],place['@id']);
  assert.equal(graph.some(node=>node['@type']==='FAQPage'),false);
  assert.deepEqual(page.significantLink,['https://hauszy.example/projects/','https://hauszy.example/guides/']);
 }finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previous}
});
test('the site declares one brand entity that the website, profile and tools point to',()=>{
 const previous=process.env.NEXT_PUBLIC_SITE_URL;
 process.env.NEXT_PUBLIC_SITE_URL='https://hauszy.example';
 try{
  const graph=homeStructuredData('Hauszy','Penang projects.','en',{name:'Agent',social:{facebook:'https://facebook.com/agent',instagram:'javascript:alert(1)'}})['@graph'];
  const org=graph.find(node=>node['@type']==='RealEstateAgent'),site=graph.find(node=>node['@type']==='WebSite');
  assert.equal(org['@id'],'https://hauszy.example/#organization');
  assert.equal(site.publisher['@id'],org['@id']);
  assert.deepEqual(org.sameAs,['https://facebook.com/agent']);
  assert.equal(org.employee['@id'],'https://hauszy.example/about/#profile');
  assert.equal(homeStructuredData('Hauszy','Penang projects.')['@graph'].find(node=>node['@type']==='RealEstateAgent').employee,undefined);
  const about=aboutStructuredData({name:'Agent',social:{linkedin:'https://linkedin.com/in/agent'}},'ja');
  assert.equal(about.mainEntity['@id'],'https://hauszy.example/about/#profile');
  assert.deepEqual(about.mainEntity.sameAs,['https://linkedin.com/in/agent']);
  assert.equal(about.mainEntity.affiliation['@id'],org['@id']);
  const tool=toolStructuredData(pageMetadata('Loan estimator','Estimate repayments.','/tools/loan-calculator/'));
  assert.equal(tool.mainEntity['@type'],'WebApplication');
 }finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previous}
});
test('project markup is a listing with a price range, photos and a typed place',()=>{
 const previous=process.env.NEXT_PUBLIC_SITE_URL;
 process.env.NEXT_PUBLIC_SITE_URL='https://hauszy.example';
 try{
  const [page]=projectStructuredData({id:'id',name:'Suites',type:'Serviced Apartment',location:'Gelugor',price:820100,priceMax:956400,images:['/media/p/a.webp']})['@graph'];
  assert.equal(page['@type'],'RealEstateListing');
  assert.deepEqual(page.offers,{'@type':'AggregateOffer',priceCurrency:'MYR',lowPrice:820100,highPrice:956400,url:'https://hauszy.example/projects/id/'});
  assert.equal(page.mainEntity['@type'],'ApartmentComplex');
  assert.equal(page.mainEntity.address.addressLocality,'Gelugor');
  assert.deepEqual(page.mainEntity.image,['https://hauszy.example/media/p/a.webp']);
  const hidden=projectStructuredData({id:'id',name:'Terrace',type:'Terrace',images:['/media/p/a.webp'],sectionVisibility:{photos:false}})['@graph'][0];
  assert.equal(hidden.offers,undefined);assert.equal(hidden.mainEntity.image,undefined);assert.equal(hidden.mainEntity['@type'],'Residence');
 }finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previous}
});
