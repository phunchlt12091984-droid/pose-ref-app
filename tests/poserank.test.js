import test from 'node:test';
import assert from 'node:assert/strict';
import {LIB} from '../src/library.js';
import {similarity} from '../src/poserank.js';

const kp = n => LIB.find(x => x.name === n).kp;
const front = {view: 'front'}, back = {view: 'back'};
test('same pose scores higher than a different pose', () => {
  assert.ok(similarity(kp('ยืนเท้าสะเอว'), front, kp('ยืนเท้าสะเอว'), front) > similarity(kp('ยืนเท้าสะเอว'), front, kp('นั่งยองๆ'), front) + 30);
});
test('facing the other way costs 15', () => {
  const a = similarity(kp('ยืนตรง'), front, kp('ยืนตรง'), front), b = similarity(kp('ยืนตรง'), front, kp('ยืนตรง'), back);
  assert.equal(a - b, 15);
});
