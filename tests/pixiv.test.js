import test from 'node:test';
import assert from 'node:assert/strict';
import {pixivKeywords, pixivSearchUrl} from '../src/pixiv.js';
import {normalize} from '../src/sources/danbooru.js';
import {buildQueries} from '../src/query.js';
import {applyCategories} from '../src/results.js';

const T = [{danbooru: 'straight-on', kind: 'angle'}, {danbooru: 'full_body', kind: 'frame'}, {danbooru: 'standing', kind: 'posture'}, {danbooru: 'arm_behind_head', kind: 'arms'}];
test('keywords: posture, arms, angle', () => assert.deepEqual(pixivKeywords(T), ['立ち', '頭に手', '正面']));
test('search url', () => assert.equal(pixivSearchUrl(T.slice(2, 3)), 'https://www.pixiv.net/tags/%E7%AB%8B%E3%81%A1/artworks?s_mode=s_tag'));
test('post keeps its pixiv link', () => {
  assert.equal(normalize({id: 1, preview_file_url: 'x', pixiv_id: 123, tag_string: ''}).pixivUrl, 'https://www.pixiv.net/artworks/123');
  assert.equal(normalize({id: 1, preview_file_url: 'x', tag_string: ''}).pixivUrl, null);
});
test('pixiv only: free metatag in queries and filter', () => {
  assert.deepEqual(buildQueries(T.slice(2, 3), {pixiv: true}), ['standing pixiv:any']);
  const ps = [{id: 'a', pixivUrl: 'u', rating: 'g'}, {id: 'b', pixivUrl: null, rating: 'g'}];
  assert.deepEqual(applyCategories(ps, {pixivOnly: true}).map(p => p.id), ['a']);
});
