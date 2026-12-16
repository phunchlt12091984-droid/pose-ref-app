// Read body posture and arm position straight from 2D keypoints (image coords, y down).
// Every distance is measured in torso lengths (T = shoulder-centre to hip-centre),
// so the rules work at any photo size.
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Distance from point p to the segment a-b. */
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return d(p, [a[0] + t * dx, a[1] + t * dy]);
}

const TH = {
  standing: 'ยืน', sitting: 'นั่ง', squatting: 'นั่งยอง', kneeling: 'คุกเข่า', lying: 'นอน',
  arms_behind_head: 'มือไว้หลังศีรษะ', arm_behind_head: 'มือข้างหนึ่งไว้หลังศีรษะ', arms_up: 'ชูสองแขน', arm_up: 'ชูแขนข้างเดียว',
  outstretched_arms: 'กางแขน', crossed_arms: 'กอดอก', hands_on_hips: 'เท้าสะเอวสองข้าง', hand_on_hip: 'เท้าสะเอว',
  hand_on_own_chin: 'เท้าคาง', arms_at_sides: 'แขนแนบลำตัว',
};
const tag = (danbooru, kind) => ({key: danbooru, th: TH[danbooru], danbooru, kind});

function posture(k, T, sh, hp) {
  const tilt = Math.abs(Math.atan2(sh[0] - hp[0], hp[1] - sh[1])) * 180 / Math.PI;
  if (tilt > 55) return 'lying';
  const legs = [['lh', 'lk', 'la'], ['rh', 'rk', 'ra']].filter(([h, n, a]) => k[h] && k[n] && k[a])
    .map(([h, n, a]) => ({thigh: (k[n][1] - k[h][1]) / T, shin: (k[a][1] - k[n][1]) / T, drop: (k[a][1] - k[h][1]) / T}));
  if (!legs.length) return null;
  const avg = f => legs.reduce((s, l) => s + l[f], 0) / legs.length;
  const thigh = avg('thigh'), shin = avg('shin'), drop = avg('drop');
  if (thigh > 0.55 && shin > 0.55) return 'standing';
  if (legs.some(l => l.shin < 0.3 && l.thigh > 0.45)) return 'kneeling';
  if (thigh < 0.4) return drop < 0.6 ? 'squatting' : 'sitting';
  return null;
}

function arms(k, T, sh, hp) {
  const out = [], n = k.nose;
  const side = s => ({s: k[s + 's'], e: k[s + 'e'], w: k[s + 'w'], h: k[s + 'h']});
  const L = side('l'), R = side('r');
  const ok = a => a.s && a.w;
  const bent = a => a.e && segDist(a.e, a.s, a.w) / T > 0.15;
  const head = n ? [n[0], n[1] - 0.25 * T] : null;
  const nearHead = a => ok(a) && head && d(a.w, head) / T < 0.38;
  const aboveHead = a => ok(a) && n && a.w[1] < n[1] - 0.3 * T && !nearHead(a);
  const onHip = a => ok(a) && a.h && d(a.w, a.h) / T < 0.35 && Math.abs(a.w[1] - a.h[1]) / T < 0.25 && bent(a);
  const chin = a => ok(a) && n && d(a.w, [n[0], n[1] + 0.3 * T]) / T < 0.3;
  const wide = a => ok(a) && Math.abs(a.w[0] - sh[0]) / T > 1 && Math.abs(a.w[1] - a.s[1]) / T < 0.5;
  const folded = a => ok(a) && Math.abs(a.w[0] - sh[0]) / T < 0.3 && a.w[1] > sh[1] + 0.35 * T && a.w[1] < hp[1] && bent(a);
  const down = a => ok(a) && a.w[1] > a.s[1] + 0.6 * T && Math.abs(a.w[0] - a.s[0]) / T < 0.6 && !bent(a);
  const both = f => f(L) && f(R), one = f => f(L) || f(R);

  if (both(nearHead)) out.push('arms_behind_head');
  else if (both(aboveHead)) out.push('arms_up');
  else if (both(wide)) out.push('outstretched_arms');
  else if (both(folded)) out.push('crossed_arms');
  else if (both(onHip)) out.push('hands_on_hips');
  else {
    if (one(chin)) out.push('hand_on_own_chin');
    if (one(nearHead)) out.push('arm_behind_head');
    else if (one(aboveHead)) out.push('arm_up');
    if (one(onHip)) out.push('hand_on_hip');
    if (!out.length && both(down)) out.push('arms_at_sides');
  }
  return out.slice(0, 2);
}

/** @returns {{key, th, danbooru, kind:'posture'|'arms'}[]} */
export function poseTags(k) {
  if (!k || !k.ls || !k.rs || !k.lh || !k.rh) return [];
  const sh = mid(k.ls, k.rs), hp = mid(k.lh, k.rh), T = d(sh, hp) || 1;
  const p = posture(k, T, sh, hp);
  const a = p === 'lying' ? [] : arms(k, T, sh, hp); // arm rules assume an upright body
  return [...(p ? [tag(p, 'posture')] : []), ...a.map(x => tag(x, 'arms'))];
}
