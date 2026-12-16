// Learns from the user's "ตรง / ไม่ตรง" taps which tags give good results for each kind of pose.
// Pure functions over a plain object; app.js keeps it in localStorage.
export const emptyStore = () => ({stats: {}, verdict: {}, liked: []});

/** posture: the posture tag of the searched person (or 'any'); tags: the active tags this post carries. */
export function recordFeedback(store, {posture, tags, good, post}) {
  const s = structuredClone(store);
  const bucket = s.stats[posture] || (s.stats[posture] = {});
  const prev = s.verdict[post.id];
  const bump = (verdict, n) => { for (const t of tags) { const c = bucket[t] || (bucket[t] = {g: 0, b: 0}); c[verdict ? 'g' : 'b'] = Math.max(0, c[verdict ? 'g' : 'b'] + n); } };
  if (prev !== undefined) bump(prev, -1);
  bump(good, 1);
  s.verdict[post.id] = good;
  s.liked = s.liked.filter(x => x.id !== post.id);
  if (good) s.liked.unshift({id: post.id, thumb: post.thumb, postUrl: post.postUrl, artist: post.artist, tags: post.tags, posture});
  s.liked = s.liked.slice(0, 500);
  return s;
}

export function tagWeight(store, posture, tag) {
  const c = store.stats[posture] && store.stats[posture][tag];
  if (!c) return 1;
  return Math.min(2, Math.max(0.5, (c.g + 1) / (c.b + 1)));
}
