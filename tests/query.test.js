import test from 'node:test';
import assert from 'node:assert/strict';
import {buildQueries} from '../src/query.js';

const T = [{danbooru: 'from_below', kind: 'angle'}, {danbooru: 'full_body', kind: 'frame'}, {danbooru: 'sitting', kind: 'pose'}];

test('pairs by importance, then single-tag fallbacks', () => {
  assert.deepEqual(buildQueries(T), ['from_below sitting', 'from_below full_body', 'full_body sitting', 'from_below', 'sitting', 'full_body']);
});
test('one tag', () => {
  assert.deepEqual(buildQueries([{danbooru: 'sitting', kind: 'pose'}]), ['sitting']);
});
test('angle + posture first, then arms, frame last', () => {
  const t = [{danbooru: 'straight-on', kind: 'angle'}, {danbooru: 'full_body', kind: 'frame'}, {danbooru: 'standing', kind: 'posture'}, {danbooru: 'arm_behind_head', kind: 'arms'}];
  assert.deepEqual(buildQueries(t).slice(0, 3), ['straight-on standing', 'straight-on arm_behind_head', 'standing arm_behind_head']);
});
test('no tags', () => assert.deepEqual(buildQueries([]), []));
test('AI only pairs each tag with ai-generated', () => {
  assert.deepEqual(buildQueries(T, {ai: 'only'}), ['ai-generated from_below', 'ai-generated sitting', 'ai-generated full_body']);
});
test('18+ off adds the free rating metatag', () => {
  assert.deepEqual(buildQueries(T.slice(2), {show18: false}), ['sitting rating:g,s']);
});

test('learned weights reorder queries', () => {
  const t = [{danbooru: 'straight-on', kind: 'angle'}, {danbooru: 'standing', kind: 'posture'}, {danbooru: 'arm_behind_head', kind: 'arms'}];
  assert.equal(buildQueries(t, {weight: x => (x === 'straight-on' ? 0.5 : 1)})[0], 'standing arm_behind_head');
});
