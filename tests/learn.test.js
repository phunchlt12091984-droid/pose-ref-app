import test from 'node:test';
import assert from 'node:assert/strict';
import {recordFeedback, tagWeight, emptyStore} from '../src/learn.js';

test('unknown tags weigh 1', () => assert.equal(tagWeight(emptyStore(), 'standing', 'straight-on'), 1));
test('good feedback raises, bad lowers, per posture, clamped', () => {
  let s = emptyStore();
  for (let i = 0; i < 3; i++) s = recordFeedback(s, {posture: 'standing', tags: ['straight-on', 'arm_behind_head'], good: true, post: {id: 'p' + i}});
  s = recordFeedback(s, {posture: 'standing', tags: ['full_body'], good: false, post: {id: 'x'}});
  assert.equal(tagWeight(s, 'standing', 'straight-on'), 2);          // (3+1)/(0+1)=4 -> clamp 2
  assert.equal(tagWeight(s, 'standing', 'full_body'), 0.5);          // (0+1)/(1+1)
  assert.equal(tagWeight(s, 'sitting', 'straight-on'), 1);            // other posture untouched
});
test('remembers the verdict per post', () => {
  const s = recordFeedback(emptyStore(), {posture: 'any', tags: [], good: false, post: {id: 'danbooru:1'}});
  assert.equal(s.verdict['danbooru:1'], false);
});
test('changing a verdict undoes the old counts', () => {
  let s = recordFeedback(emptyStore(), {posture: 'standing', tags: ['a'], good: true, post: {id: 'p'}});
  s = recordFeedback(s, {posture: 'standing', tags: ['a'], good: false, post: {id: 'p'}});
  assert.deepEqual(s.stats.standing.a, {g: 0, b: 1});
});
