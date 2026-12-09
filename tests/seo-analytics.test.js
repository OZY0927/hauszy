import test from 'node:test';
import assert from 'node:assert/strict';
import {aboutStructuredData,getSiteUrl,homeStructuredData,pageMetadata,projectStructuredData,serializeJsonLd,toolStructuredData} from '../lib/seo.js';
import {analyticsPage} from '../lib/analytics.js';
import {publicationHold,isPublicProject} from '../lib/publication.js';
import {buildProject} from '../lib/project-editor.js';
import {applyFieldVisibility,projectSections} from '../lib/project-visibility.js';
import {normaliseProject} from '../lib/project.js';
import {projectEditorial,projectEditorialFields} from '../lib/project-editorial.js';
import {projectDeveloper} from '../lib/developers.js';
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
  assert.ok(specialist.knowsAbout.includes('Penang property')&&specialist.knowsAbout.includes('Developer projects'));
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
  assert.deepEqual(page.offers,{'@type':'AggregateOffer',priceCurrency:'MYR',lowPrice:820100,highPrice:956400,seller:{'@id':'https://hauszy.example/#organization'},url:'https://hauszy.example/projects/id/'});
  assert.equal(page.mainEntity['@type'],'ApartmentComplex');
  assert.equal(page.mainEntity.address.addressLocality,'Gelugor');
  assert.deepEqual(page.mainEntity.image,['https://hauszy.example/media/p/a.webp']);
  const hidden=projectStructuredData({id:'id',name:'Terrace',type:'Terrace',images:['/media/p/a.webp'],sectionVisibility:{photos:false}})['@graph'][0];
  const from=projectStructuredData({id:'f',name:'From',type:'Condominium',price:500000,developer:'Dev Sdn Bhd',tenure:'Freehold',totalUnits:148,units:[{name:'A',size:950,bedrooms:'3',bathrooms:'2',price:500000},{name:'B',size:'1050',bedrooms:'3+1'}]})['@graph'][0];
  assert.equal(from.offers.highPrice,undefined);assert.equal(from.offers.lowPrice,500000);assert.equal(from.offers.offerCount,1);
  assert.deepEqual(from.mainEntity.accommodationFloorPlan[0],{'@type':'FloorPlan',name:'A',floorSize:{'@type':'QuantitativeValue',value:950,unitCode:'FTK',unitText:'sq ft'},numberOfBedrooms:3,numberOfBathroomsTotal:2});
  assert.equal(from.mainEntity.accommodationFloorPlan[1].numberOfBedrooms,3);assert.equal(from.mainEntity.numberOfAccommodationUnits,148);
  assert.deepEqual(from.mainEntity.additionalProperty.map(p=>p.name+'='+p.value),['Developer=Dev Sdn Bhd','Tenure=Freehold','Property type=Condominium']);
  assert.equal(hidden.offers,undefined);assert.equal(hidden.mainEntity.image,undefined);assert.equal(hidden.mainEntity['@type'],'Residence');
  // Developers: one organisation per company, linked from the listing, with the profile's logo and awards.
  const profiles=[{name:'Eco World',logo:'/media/d/eco.webp',intro:'Builds townships.',awards:[{year:'2023',title:'Best Developer',organiser:'The Edge'},{title:'Green Award'}]}];
  const jv={id:'j',name:'JV',type:'Condominium',developer:'Eco World & Other Co'};
  const graph=projectStructuredData(jv,null,[],'en',projectDeveloper(jv.developer,profiles,[]))['@graph'];
  const orgs=graph.filter(n=>n['@type']==='Organization');
  assert.deepEqual(orgs.map(o=>o.name),['Eco World','Other Co']);
  assert.deepEqual(graph[0].mentions,orgs.map(o=>({'@id':o['@id']})));
  assert.equal(orgs[0]['@id'],'https://hauszy.example/#developer-eco-world');
  assert.equal(orgs[0].logo,'https://hauszy.example/media/d/eco.webp');assert.equal(orgs[0].description,'Builds townships.');
  assert.deepEqual(orgs[0].award,['Best Developer (The Edge, 2023)','Green Award']);
  assert.equal(orgs[1].award,undefined);
  assert.equal(projectStructuredData(jv,null,[],'zh',projectDeveloper(jv.developer,profiles,[]))['@graph'].find(n=>n.name==='Eco World').description,undefined);
  assert.deepEqual(projectStructuredData({...jv,developer:''},null,[],'en',null)['@graph'].filter(n=>n['@type']==='Organization'),[]);
  assert.deepEqual(from.mentions,[{'@id':'https://hauszy.example/#developer-dev-sdn-bhd'}]);
 }finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previous}
});

test('the agency node carries the contact number, a WhatsApp contact point and a valid email',()=>{
 const previous=process.env.NEXT_PUBLIC_SITE_URL;process.env.NEXT_PUBLIC_SITE_URL='https://hauszy.example';
 try{
  const org=homeStructuredData('Home','Desc','en',{name:'Agent',email:'sales@hauszy.example',whatsapp:'+60 129846080'})['@graph'][1];
  assert.equal(org.email,'sales@hauszy.example');assert.equal(org.telephone,'+60129846080');
  assert.equal(org.contactPoint.url,'https://wa.me/60129846080');assert.equal(org.contactPoint.contactType,'sales');
  assert.ok(org.knowsLanguage.includes('ms-MY'));
  const bare=homeStructuredData('Home','Desc','en',{email:'not an email'})['@graph'][1];
  assert.equal(bare.email,undefined);assert.equal(bare.telephone,undefined);assert.equal(bare.contactPoint,undefined);
 }finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL;else process.env.NEXT_PUBLIC_SITE_URL=previous}
});

test('Google Ads endpoints are allowed only when an Ads ID is configured, and never on admin pages',async()=>{
 const {securityHeaders}=await import('../lib/security-headers.js');
 const csp=(nonce)=>securityHeaders(true,nonce).find(h=>h.key==='Content-Security-Policy').value;
 const previous=process.env.NEXT_PUBLIC_GOOGLE_ADS_ID,url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 process.env.NEXT_PUBLIC_SUPABASE_URL=url||'https://example.supabase.co';
 try{
  delete process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;assert.ok(!csp(null).includes('googleadservices'));
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID='AW-1234567890';
  assert.ok(csp(null).includes('https://www.googleadservices.com'));assert.ok(csp(null).includes('frame-src https://hauszy.firebaseapp.com https://www.youtube-nocookie.com https://player.vimeo.com https://td.doubleclick.net'));
  assert.ok(!csp('abc').includes('googleadservices'));
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID='AW-1 https://evil.example';assert.ok(!csp(null).includes('evil'));
 }finally{if(previous===undefined)delete process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;else process.env.NEXT_PUBLIC_GOOGLE_ADS_ID=previous;if(url===undefined)delete process.env.NEXT_PUBLIC_SUPABASE_URL}
});

test('WhatsApp chat links are recognised for lead counting',async()=>{
 const {isWhatsAppHref}=await import('../lib/analytics.js');
 for(const href of ['https://api.whatsapp.com/send?phone=60129846080&text=hi','https://wa.me/60129846080'])assert.ok(isWhatsAppHref(href),href);
 for(const href of ['https://www.hauszy.com/projects/','https://evil.example/?u=https://wa.me/1','http://wa.me/1',null])assert.equal(isWhatsAppHref(href),false,String(href));
});
