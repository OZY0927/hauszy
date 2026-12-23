import test from 'node:test';
import assert from 'node:assert/strict';
import {mysteryInitial} from '../lib/listing-display.js';
import {mysteryTour} from '../lib/mystery-tour.js';
import {sculpturePlanes} from '../lib/mystery-sculpture.js';
import {applyFieldVisibility} from '../lib/project-visibility.js';
import {normaliseProject} from '../lib/project.js';

test('the alias supplies the first meaningful Latin initial or digit',()=>{
 for(const [name,letter] of [
  ['The M Residences','M'],[' the   seafront','S'],['Émeraude','E'],['The 8 Residences','8'],
  ['Theodore','T'],['– Pacific','P'],['花园','X'],['','X'],
 ])assert.equal(mysteryInitial(name),letter);
});

test('every supported character has its own solid and separated geometry',()=>{
 const shapes=new Set();
 for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'){
  const [solid]=sculpturePlanes(letter,0,0);
  assert.ok(solid.face[0].length>=3);
  shapes.add(JSON.stringify(solid.face));
  for(const count of [1,3,4,5,8,16]){
   const layers=sculpturePlanes(letter,count,1);
   assert.equal(layers.length,count);
   for(const [i,layer] of layers.entries()){
    assert.ok(layer.matrix.every(Number.isFinite));
    if(i>0)assert.ok(layer.matrix[5]>layers[i-1].matrix[5]);
   }
  }
 }
 assert.equal(shapes.size,36);
});

test('the tour uses only visible public layouts and safe display fields',()=>{
 const source={
  name:'The W Residences',developer:'SECRET',images:['https://example.com/SECRET.jpg'],latitude:5,longitude:100,
  units:[{name:'Type A',size:1000,bedrooms:'2',floorPlanUrl:'https://x.com/SECRET'}, {price:900000}, {carParks:3}, {},{name:'Type B'}],
  fieldVisibility:{unitPrice:false,unitSize:false},sectionVisibility:{details:false,enquiry:false},
 };
 const project=applyFieldVisibility(normaliseProject(source,'id'));
 const data=mysteryTour(project);
 assert.equal(data.hero.initial,'W');
 assert.equal(data.heading,'Two layouts');
 assert.equal(data.enquiry,false);
 assert.deepEqual(data.facts,[]);
 assert.deepEqual(data.layouts.map(u=>u.name),['Type A','Type B']);
 assert.doesNotMatch(JSON.stringify(data),/SECRET|floorPlan|latitude|900000|1,000|carParks/);
 const hidden=mysteryTour({...project,sectionVisibility:{units:false}});
 assert.deepEqual(hidden.layouts,[]);
 assert.deepEqual(hidden.hero.specs,[]);
});

test('a future listing follows layout changes without editing the renderer',()=>{
 for(const count of [0,1,6,14]){
  const data=mysteryTour({name:'The S Residences',units:Array.from({length:count},(_,i)=>({name:'Plan '+i}))});
  assert.equal(data.layouts.length,count);
  assert.equal(sculpturePlanes(data.hero.initial,data.layouts.length,.5).length,Math.max(1,count));
  if(count===1)assert.equal(data.heading,'One layout');
  if(count===6)assert.equal(data.heading,'Six layouts');
 }
});

test('translations keep the public initial, layer count and visibility settings',()=>{
 const project={name:'The Q Residences',location:'Tanjung Tokong',type:'Condominium',tag:'Freehold',vp:'Q4 2029',
  units:[{name:'A',size:850},{name:'B',size:990},{floorPlanUrl:'private'}]};
 const zh=mysteryTour(project,'zh');
 assert.equal(zh.hero.initial,'Q');
 assert.equal(zh.heading,'2 种户型');
 assert.equal(zh.hero.kind,'永久地契公寓');
 assert.equal(zh.layouts.length,2);
 assert.equal(zh.facts.at(-1)[1],'2029 年第四季');
 const hidden=mysteryTour({...project,sectionVisibility:{details:false,units:false,enquiry:false}},'zh');
 assert.deepEqual(hidden.facts,[]);
 assert.deepEqual(hidden.layouts,[]);
 assert.equal(hidden.enquiry,false);
 assert.doesNotMatch(JSON.stringify(hidden),/2029|850|990|private/);
});
