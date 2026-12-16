import test from 'node:test';
import assert from 'node:assert/strict';
import {toTags} from '../src/tags.js';

test('three-quarter, low angle, full body, sitting', () => {
  const t = toTags({view: 'three', pitch: 'below', frame: 'full'}, {name: 'นั่งเก้าอี้', danbooru: 'sitting'});
  assert.deepEqual(t.map(x => x.danbooru), ['from_below', 'full_body', 'sitting']);
  assert.deepEqual(t.map(x => x.th), ['มุมต่ำ', 'เต็มตัว', 'นั่งเก้าอี้']);
  assert.deepEqual(t.map(x => x.kind), ['angle', 'frame', 'pose']);
});
test('angle and frame tags', () => {
  const d = a => toTags({view: 'front', pitch: 'eye', frame: 'full', ...a}, null).map(x => x.danbooru);
  assert.ok(d({view: 'back'}).includes('from_behind'));
  assert.ok(d({view: 'side'}).includes('from_side'));
  assert.ok(d({pitch: 'above'}).includes('from_above'));
  assert.ok(d({frame: 'cowboy'}).includes('cowboy_shot'));
  assert.deepEqual(d({}), ['full_body']);
});
