// Read the pose in each anime thumbnail and score how close it is to the searched person.
import {detectAll} from './pose.js';
import {feats, mirror, dist, score} from './library.js';

/** Pose similarity 0-100 between two keypoint sets (mirror allowed), minus 15 when the body faces a different way. */
export function similarity(qkp, qang, kp, ang) {
  const f = feats(kp);
  let s = score(Math.min(dist(feats(qkp), f), dist(feats(mirror(qkp)), f)));
  if (qang && ang && qang.view !== ang.view && (qang.view === 'back') !== (ang.view === 'back')) s -= 15;
  return Math.max(0, s);
}

function loadCors(url) {
  return new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = url; });
}

/** Score posts one by one (keeps the page responsive). isCurrent() stops work for an old search; onScored() re-renders. */
export async function scorePosts(posts, query, isCurrent, onScored) {
  for (const p of posts) {
    if (!isCurrent()) return;
    if (p.poseScore !== undefined || p.blur) continue;
    try {
      const img = await loadCors(p.thumb);
      const found = await detectAll(img);
      if (!isCurrent()) return;
      // the biggest figure in the picture is usually the main character
      const best = found.sort((a, b) => size(b.kp) - size(a.kp))[0];
      p.poseScore = best ? similarity(query.kp, query.ang, best.kp, best.ang) : undefined;
      p.poseRead = !!best;
    } catch { p.poseRead = false; }
    p.poseTried = true;
    onScored();
    await new Promise(r => setTimeout(r, 0));
  }
}
const size = k => { const ys = Object.values(k).map(v => v[1]); return Math.max(...ys) - Math.min(...ys); };
