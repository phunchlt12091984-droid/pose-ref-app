import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {searchDanbooru, normalize, SourceError} from '../src/sources/danbooru.js';

const raw = JSON.parse(readFileSync(new URL('./fixtures/danbooru-posts.json', import.meta.url)));
const ok = body => async () => ({ok: true, status: 200, json: async () => body});

test('normalizes a real post', () => {
  const p = normalize(raw[0]);
  assert.equal(p.id, 'danbooru:' + raw[0].id);
  assert.match(p.thumb, /cdn\.donmai\.us\/360x360\//);
  assert.match(p.large, /cdn\.donmai\.us\/720x720\//);
  assert.equal(p.postUrl, 'https://danbooru.donmai.us/posts/' + raw[0].id);
  assert.equal(p.rating, raw[0].rating);
  assert.equal(p.md5, raw[0].md5);
  assert.equal(p.artist, raw[0].tag_string_artist || 'ไม่ทราบชื่อ');
  assert.ok(p.tags.includes('from_below'));
});
test('drops posts with no preview and flags AI', async () => {
  const body = [{...raw[0], preview_file_url: undefined}, {...raw[1], tag_string: raw[1].tag_string + ' ai-generated'}];
  const out = await searchDanbooru('from_below sitting', 1, ok(body));
  assert.equal(out.length, 1);
  assert.equal(out[0].isAI, true);
});
test('builds the request url', async () => {
  let url;
  await searchDanbooru('from_below sitting', 2, async u => { url = u; return {ok: true, status: 200, json: async () => []}; });
  assert.equal(url, 'https://danbooru.donmai.us/posts.json?tags=from_below%20sitting&limit=40&page=2');
});
test('429 becomes SourceError', async () => {
  await assert.rejects(searchDanbooru('x', 1, async () => ({ok: false, status: 429})),
    e => e instanceof SourceError && e.status === 429);
});
