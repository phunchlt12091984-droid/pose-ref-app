// Tag chips -> Danbooru query strings (anonymous limit: 2 tags; rating: is free).
const W = {angle: 3, posture: 2.5, arms: 2, pose: 2, frame: 1};

export function buildQueries(tags, {ai = 'include', show18 = true, pixiv = false, weight = () => 1} = {}) {
  const tw = x => (W[x.kind] || 0) * weight(x.danbooru);
  const t = [...tags].sort((a, b) => tw(b) - tw(a)).map(x => x.danbooru);
  let qs;
  if (ai === 'only') qs = t.map(x => 'ai-generated ' + x);
  else {
    const pairs = [];
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) pairs.push([t[i], t[j]]);
    const w = x => tw(tags.find(y => y.danbooru === x));
    pairs.sort((p, q) => (w(q[0]) + w(q[1])) - (w(p[0]) + w(p[1])));
    // keep each pair in the original chip order for readability
    const order = x => tags.findIndex(y => y.danbooru === x);
    qs = [...pairs.map(p => p.sort((a, b) => order(a) - order(b)).join(' ')), ...t];
  }
  // rating: and pixiv: are metatags that don't count toward the 2-tag limit
  return qs.map(q => q + (show18 ? '' : ' rating:g,s') + (pixiv ? ' pixiv:any' : ''));
}
