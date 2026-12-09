import test from 'node:test';
import assert from 'node:assert/strict';
import {featuredProjectIds,pickFeaturedProjects,sampleProjects,HOT_PROJECT_LIMIT} from '../lib/featured-projects.js';

test('admin picks keep their order and skip unpublished or unknown IDs',()=>{
 const projects=[{id:'a'},{id:'b'},{id:'c'}];
 assert.deepEqual(pickFeaturedProjects(projects,['c','private','a','c']),{projects:[{id:'c'},{id:'a'}],handpicked:true});
});

test('without usable picks the home page shows a random published sample',()=>{
 const projects=Array.from({length:12},(_,i)=>({id:String(i)}));
 for(const ids of [undefined,[],['gone'],'a',[1,null]]){
  const result=pickFeaturedProjects(projects,ids,HOT_PROJECT_LIMIT,()=>.25);
  assert.equal(result.handpicked,false);assert.equal(result.projects.length,HOT_PROJECT_LIMIT);
  assert.equal(new Set(result.projects).size,HOT_PROJECT_LIMIT);
 }
 assert.deepEqual(pickFeaturedProjects([],['a']),{projects:[],handpicked:false});
});

test('stored picks are deduplicated, string-only and capped',()=>{
 const ids=Array.from({length:15},(_,i)=>'p'+i);
 assert.deepEqual(featuredProjectIds(['a','a','',3,'b']),['a','b']);
 assert.equal(featuredProjectIds(ids).length,HOT_PROJECT_LIMIT);
 assert.deepEqual(featuredProjectIds(null),[]);
});

test('sample never exceeds the available projects',()=>{
 assert.equal(sampleProjects([{id:'a'},{id:'b'}]).length,2);
});
