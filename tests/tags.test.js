import test from 'node:test';
import assert from 'node:assert/strict';
import {toTags} from '../src/tags.js';

const sit = [{key: 'sitting', th: 'นั่ง', danbooru: 'sitting', kind: 'posture'}];

test('three-quarter, low angle, full body, sitting', () => {
  const t = toTags({view: 'three', pitch: 'below', frame: 'full'}, sit);
  assert.deepEqual(t.map(x => x.danbooru), ['from_below', 'full_body', 'sitting']);
  assert.deepEqual(t.map(x => x.th), ['มุมต่ำ', 'เต็มตัว', 'นั่ง']);
  assert.deepEqual(t.map(x => x.kind), ['angle', 'frame', 'posture']);
});
test('front at eye level is straight-on', () => {
  assert.deepEqual(toTags({view: 'front', pitch: 'eye', frame: 'full'}).map(x => x.danbooru), ['straight-on', 'full_body']);
  assert.ok(!toTags({view: 'front', pitch: 'below', frame: 'full'}).some(x => x.danbooru === 'straight-on'));
});
test('angle and frame tags', () => {
  const d = a => toTags({view: 'three', pitch: 'eye', frame: 'full', ...a}).map(x => x.danbooru);
  assert.ok(d({view: 'back'}).includes('from_behind'));
  assert.ok(d({view: 'side'}).includes('from_side'));
  assert.ok(d({pitch: 'above'}).includes('from_above'));
  assert.ok(d({frame: 'cowboy'}).includes('cowboy_shot'));
});
