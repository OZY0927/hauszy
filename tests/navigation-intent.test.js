import test from 'node:test';
import assert from 'node:assert/strict';
import {pageChange,projectPagePath} from '../lib/navigation-intent.js';

const here='https://www.hauszy.com/developers/';
test('links to another page of the site count as a page change',()=>{
 assert.deepEqual(pageChange('/map/',here),{href:'/map/',path:'/map'});
 assert.deepEqual(pageChange('https://www.hauszy.com/zh/guides/?a=1#top',here),{href:'/zh/guides/?a=1#top',path:'/zh/guides'});
 assert.deepEqual(pageChange('/',here),{href:'/',path:'/'});
});
test('same page, other sites, files and API calls are not page changes',()=>{
 for(const href of ['/developers/','/developers#awards','/developers/?sort=a','https://example.com/map/','mailto:a@b.c','tel:123','/llms.txt','/media/b/p.webp','/api/enquiry','javascript:void 0'])assert.equal(pageChange(href,here),null,href);
});
test('project pages in any language are left to the project overlay',()=>{
 for(const path of ['/projects','/projects/','/projects/the-light','/zh/projects/the-light','/zh-hant/projects'])assert.equal(projectPagePath(path),true,path);
 for(const path of ['/','/developers','/projects/a/b','/zh/map'])assert.equal(projectPagePath(path),false,path);
});
