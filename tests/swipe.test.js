import test from 'node:test';
import assert from 'node:assert/strict';
import {swipeDirection} from '../lib/use-swipe.js';
test('sideways swipes page left and right, short or mostly vertical drags do not',()=>{assert.equal(swipeDirection(-80,10),1);assert.equal(swipeDirection(90,-20),-1);assert.equal(swipeDirection(-30,0),0);assert.equal(swipeDirection(-60,70),0);assert.equal(swipeDirection(0,-200),0)});
