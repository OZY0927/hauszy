import test from 'node:test';
import assert from 'node:assert/strict';
import {placeStep} from '../lib/place-step.js';

test('placeStep returns null when the viewport height or box is unusable',()=>{
 for(const vh of [0,-1,NaN,Infinity,-Infinity,undefined,null])assert.equal(placeStep(-100,vh,5),null);
 for(const top of [NaN,Infinity,-Infinity,undefined])assert.equal(placeStep(top,800,5),null);
 assert.equal(placeStep(-100,800,0),null);
 assert.equal(placeStep(-100,Number.MIN_VALUE,5),null);
});

test('placeStep steps one place per half-screen and stays in range',()=>{
 assert.deepEqual(placeStep(0,800,5),{idx:0,step:0});
 assert.deepEqual(placeStep(500,800,5),{idx:0,step:0});
 assert.deepEqual(placeStep(-200,800,5),{idx:0,step:.5});
 assert.deepEqual(placeStep(-400,800,5),{idx:1,step:0});
 assert.deepEqual(placeStep(-1300,800,5),{idx:3,step:.25});
 assert.deepEqual(placeStep(-99999,800,5),{idx:4,step:1});
 for(let top=-5000;top<=1000;top+=37){
  const {idx,step}=placeStep(top,812,5);
  assert.ok(Number.isInteger(idx)&&idx>=0&&idx<=4);assert.ok(step>=0&&step<=1);
 }
});
