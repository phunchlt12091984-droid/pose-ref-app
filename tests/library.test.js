import test from 'node:test';
import assert from 'node:assert/strict';
import {LIB, nearestPose} from '../src/library.js';
import {camera} from '../src/pose.js';

test('every library pose finds itself', () => {
  const misses = LIB.filter(x => nearestPose(x.kp).name !== x.name && nearestPose(x.kp).danbooru !== x.st[0]);
  assert.deepEqual(misses.map(x => x.name), []);
});
test('nearestPose returns danbooru tag', () => {
  const x = LIB.find(e => e.name === 'นั่งเก้าอี้');
  assert.equal(nearestPose(x.kp).danbooru, 'sitting');
});
test('camera framing without 3D landmarks', () => {
  assert.equal(camera(null, null, {la: [0, 0]}).frame, 'full');
  assert.equal(camera(null, null, {lk: [0, 0]}).frame, 'cowboy');
  assert.equal(camera(null, null, {lh: [0, 0]}).frame, 'upper');
  assert.equal(camera(null, null, {}).frame, 'portrait');
});
