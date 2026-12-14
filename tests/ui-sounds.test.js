import test from 'node:test';
import assert from 'node:assert/strict';
import {PAPER_SOUNDS,SOUND_NAMES,SOUND_REQUEST,interactionSound,changeSound,mapHoverTarget,navigationHoverTarget,playUISound,requestUISound} from '../lib/ui-sounds.js';

function element(selectors,attributes={},within=[]){
 return {matches:query=>query.split(',').some(s=>selectors.includes(s)),closest:query=>query.split(',').some(s=>within.includes(s)),getAttribute:name=>attributes[name],parentElement:{open:false}};
}
test('sound cues distinguish opening, closing, saving and active view controls',()=>{
 assert.equal(interactionSound(element(['.catalog-floating-trigger'],{'aria-expanded':'false'})),'drawerOpen');
 assert.equal(interactionSound(element(['.catalog-floating-trigger'],{'aria-expanded':'true'})),'drawerClose');
 assert.equal(interactionSound(element(['.catalog-list-save'],{'aria-pressed':'true'})),'unsave');
 assert.equal(interactionSound(element(['.catalog-list-save'],{'aria-pressed':'false'})),'save');
 assert.equal(interactionSound(element(['.catalog-view-toggle button'],{'aria-pressed':'true'})),null);
 assert.equal(interactionSound(element(['.catalog-view-toggle button'],{'aria-pressed':'false'})),'switch');
 assert.equal(interactionSound(element(['.site-sound-toggle'])),null);
 assert.equal(interactionSound(element([],{},['.background-music'])),null);
});
test('committed changes only sound in browsing filters and calculators',()=>{
 assert.equal(changeSound(element(['select'],{},['.project-catalog'])),'select');
 assert.equal(changeSound(element(['input[type="range"]'],{},['.catalog-filter-form'])),'tick');
 assert.equal(changeSound(element(['input[type="number"]'],{},['.lc'])),'key');
 assert.equal(changeSound(element(['input[type="text"]'])),null);
});
test('all synthesized cues remain quiet, short and disconnect their audio nodes',()=>{
 for(const name of SOUND_NAMES){
  const peaks=[],stops=[],nodes=[];
  const parameter=()=>({setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(value){peaks.push(value)}});
  const node=()=>{const n={frequency:parameter(),gain:parameter(),Q:parameter(),connect(){},disconnect(){this.disconnected=true},start(){},stop(at){stops.push(at)}};nodes.push(n);return n};
  const context={currentTime:0,sampleRate:8000,destination:{},createOscillator:node,createGain:node,createBiquadFilter:node,createBufferSource:node,
   createBuffer(channels,length){const data=new Float32Array(length);return {getChannelData:()=>data}}};
  playUISound(context,name);
  assert.ok(peaks.length,name);
  assert.ok(peaks.every(value=>value<=.06),name);
  assert.ok(stops.every(at=>at<.3),name);
  nodes.filter(n=>n.onended).forEach(n=>n.onended());
  assert.ok(nodes.every(n=>n.disconnected),name);
 }
});

test('different parts of the site each get their own cue',()=>{
 const cues=[
  interactionSound(element(['.gallery-tile'])),
  interactionSound(element(['.gallery-controls button'])),
  interactionSound(element(['.floorplan-open'])),
  interactionSound(element(['.hz-menu-button'])),
  interactionSound(element(['.catalog-compare-button'])),
  interactionSound(element(['.catalog-active-chips button'])),
  interactionSound(element(['[role=tab]'],{'aria-selected':'false'})),
  interactionSound(element(['.property-tile-link'])),
  interactionSound(element(['.hz-nav a'])),
  interactionSound(element(['.save'],{'aria-pressed':'false'})),
 ];
 assert.deepEqual(cues,['shutter','slide','unroll','menuOpen','compare','pop','tab','tap','navigate','save']);
 assert.equal(new Set(cues).size,cues.length);
 assert.equal(interactionSound(element(['.hz-menu-button.hz-close','.hz-close'])),'menuClose');
});

test('navigation hover sounds once on entry, ignoring child crossings and inert controls',()=>{
 const child={},item={matches:()=>false,closest:()=>null,contains:target=>target===child};
 const target={closest:()=>item};
 assert.equal(navigationHoverTarget(target,null),item);
 assert.equal(navigationHoverTarget(target,child),null);
 item.closest=()=>({});
 assert.equal(navigationHoverTarget(target,null),null);
 assert.equal(navigationHoverTarget({closest:()=>null},null),null);
});

test('FAQ index cards play a paper page-flip that is quiet, short and cleans up',()=>{
 const card=open=>({...element(['[data-sound="page"]','summary']),parentElement:{open}});
 assert.equal(interactionSound(card(false)),'pageOpen');
 assert.equal(interactionSound(card(true)),'pageClose');
 assert.equal(interactionSound({...element(['summary']),parentElement:{open:false}}),'open');
 for(const name of PAPER_SOUNDS){
  const peaks=[],stops=[],nodes=[],buffers=[];
  const parameter=()=>({setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(value){peaks.push(value)}});
  const node=()=>{const n={frequency:parameter(),gain:parameter(),Q:parameter(),connect(){},disconnect(){this.disconnected=true},start(){},stop(at){stops.push(at)}};nodes.push(n);return n};
  const context={currentTime:0,sampleRate:8000,destination:{},createGain:node,createBiquadFilter:node,createBufferSource:node,
   createBuffer(channels,length){const data=new Float32Array(length);buffers.push(data);return {getChannelData:()=>data}}};
  playUISound(context,name);playUISound(context,name);
  assert.equal(buffers.length,1,'noise is generated once per context');
  assert.ok(buffers[0].every(value=>Math.abs(value)<=1));
  assert.ok(peaks.length&&peaks.every(value=>value<=.06));
  assert.ok(stops.every(at=>at<.3));
  nodes.filter(n=>n.onended).forEach(n=>n.onended());
  assert.ok(nodes.every(n=>n.disconnected));
 }
});

test('the awards TV has a channel-change cue for its knobs and its automatic changes',()=>{
 assert.ok(SOUND_NAMES.includes('channel'));
 assert.equal(interactionSound(element(['.crt-knob'])),'channel');
 assert.equal(interactionSound(element(['.crt-power'])),'switch');
 const sent=[],previous=globalThis.document;
 globalThis.document={dispatchEvent:event=>sent.push([event.type,event.detail])};
 try{requestUISound('channel')}finally{globalThis.document=previous}
 assert.deepEqual(sent,[[SOUND_REQUEST,{name:'channel'}]]);
});

test('project map cues: stations ping, areas and pins blip, zoom sweeps, panel and legend open and close',()=>{
 assert.equal(interactionSound(element(['.pmap-station-hit'])),'mapStation');
 assert.equal(interactionSound(element(['.pmap-area'])),'mapSelect');
 assert.equal(interactionSound(element(['.pmap-districts button'])),'mapSelect');
 assert.equal(interactionSound(element(['.pmap-pin-marker'])),'mapPin');
 assert.equal(interactionSound(element(['.pmap-cluster-marker'])),'mapZoomIn');
 assert.equal(interactionSound(element(['.leaflet-control-zoom-in'])),'mapZoomIn');
 assert.equal(interactionSound(element(['.leaflet-control-zoom-out'])),'mapZoomOut');
 assert.equal(interactionSound(element(['.pmap-fold'],{'aria-expanded':'true'})),'hudClose');
 assert.equal(interactionSound(element(['.pmap-fold'],{'aria-expanded':'false'})),'hudOpen');
 assert.equal(interactionSound(element(['.pmap-close'])),'hudClose');
 assert.equal(interactionSound(element(['.pmap-legend summary'])),'hudOpen');
 for(const name of ['mapHover','mapStation','mapSelect','mapPin','mapZoomIn','mapZoomOut','hudOpen','hudClose'])assert.ok(SOUND_NAMES.includes(name));
 assert.ok(mapHoverTarget({closest:q=>q.includes('.pmap-station-hit')?{contains:()=>false}:null},null));
 assert.equal(mapHoverTarget({closest:()=>null},null),null);
});
