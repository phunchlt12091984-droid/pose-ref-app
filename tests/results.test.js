import test from 'node:test';
import assert from 'node:assert/strict';
import {rankPosts, applyCategories} from '../src/results.js';

const post = (id, tags, extra = {}) => ({id, md5: id, tags, rating: 'g', isAI: false, ...extra});

test('rank by number of active tags, stable, dedupe by md5', () => {
  const a = post('a', ['sitting']), b = post('b', ['sitting', 'from_below']), c = post('c', ['sitting']), b2 = post('b', ['sitting', 'from_below']);
  assert.deepEqual(rankPosts([a, b, c, b2], ['sitting', 'from_below']).map(p => p.id), ['b', 'a', 'c']);
});
test('pose similarity outranks one extra tag; unread pose counts as 50', () => {
  const a = post('a', ['sitting', 'from_below'], {poseScore: 20}), b = post('b', ['sitting'], {poseScore: 90}), c = post('c', ['sitting']);
  assert.deepEqual(rankPosts([a, b, c], ['sitting', 'from_below']).map(p => p.id), ['b', 'c', 'a']);
});
test('learned weights and rejected posts', () => {
  const a = post('a', ['x']), b = post('b', ['y']), c = post('c', ['y']);
  assert.deepEqual(rankPosts([a, b, c], ['x', 'y'], {weight: t => (t === 'y' ? 2 : 0.5), verdict: {c: false}}).map(p => p.id), ['b', 'a']);
});
test('categories', () => {
  const ps = [post('g', []), post('q', [], {rating: 'q'}), post('e', [], {rating: 'e'}), post('ai', [], {isAI: true})];
  const on = applyCategories(ps, {show18: true, ai: 'include'});
  assert.deepEqual(on.map(p => [p.id, p.blur]), [['g', false], ['q', true], ['e', true], ['ai', false]]);
  assert.deepEqual(applyCategories(ps, {show18: false, ai: 'include'}).map(p => p.id), ['g', 'ai']);
  assert.deepEqual(applyCategories(ps, {show18: true, ai: 'exclude'}).map(p => p.id), ['g', 'q', 'e']);
  assert.deepEqual(applyCategories(ps, {show18: true, ai: 'only'}).map(p => p.id), ['ai']);
});
