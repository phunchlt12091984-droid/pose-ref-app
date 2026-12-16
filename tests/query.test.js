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
test('no tags', () => assert.deepEqual(buildQueries([]), []));
test('AI only pairs each tag with ai-generated', () => {
  assert.deepEqual(buildQueries(T, {ai: 'only'}), ['ai-generated from_below', 'ai-generated sitting', 'ai-generated full_body']);
});
test('18+ off adds the free rating metatag', () => {
  assert.deepEqual(buildQueries(T.slice(2), {show18: false}), ['sitting rating:g,s']);
});
