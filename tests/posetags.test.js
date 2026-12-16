import test from 'node:test';
import assert from 'node:assert/strict';
import {LIB} from '../src/library.js';
import {poseTags} from '../src/posetags.js';

const tagsOf = name => poseTags(LIB.find(x => x.name === name).kp).map(t => t.danbooru);
const cases = {
  'ยืนตรง': ['standing', 'arms_at_sides'],
  'ยืนเท้าสะเอว': ['standing', 'hands_on_hips'],
  'ยืนกอดอก': ['standing', 'crossed_arms'],
  'กางแขน': ['standing', 'outstretched_arms'],
  'ชูสองแขน': ['standing', 'arms_up'],
  'มือประสานหลังศีรษะ': ['standing', 'arms_behind_head'],
  'ยืนคิด เท้าคาง': ['standing', 'hand_on_own_chin'],
  'นั่งเก้าอี้': ['sitting'],
  'คุกเข่าข้างเดียว': ['kneeling', 'arms_at_sides'],
  'นอนหงาย': ['lying'],
};
for (const [name, want] of Object.entries(cases)) {
  test(name, () => assert.deepEqual(tagsOf(name), want));
}

test('one arm behind head, other hand on hip, standing (user photo case)', () => {
  // image coords in px, y down; torso 100px
  const k = {nose: [200, 100], ls: [170, 140], rs: [230, 140], lh: [180, 240], rh: [220, 240],
    le: [140, 90], lw: [185, 70], re: [270, 200], rw: [228, 238], lk: [175, 330], la: [172, 420], rk: [240, 330], ra: [260, 420]};
  assert.deepEqual(poseTags(k).map(t => t.danbooru), ['standing', 'arm_behind_head', 'hand_on_hip']);
});
test('no hips -> no tags', () => assert.deepEqual(poseTags({ls: [0, 0], rs: [1, 0]}), []));
