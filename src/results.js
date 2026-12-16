/** @typedef {{id:string, source:string, thumb:string, large:string, postUrl:string, artist:string,
 *   rating:'g'|'s'|'q'|'e', isAI:boolean, tags:string[], md5:string}} Post */

export function rankPosts(posts, active) {
  const seen = new Set(), out = [];
  posts.forEach((p, i) => { if (!seen.has(p.md5)) { seen.add(p.md5); out.push({p, i, n: active.filter(t => p.tags.includes(t)).length}); } });
  return out.sort((a, b) => b.n - a.n || a.i - b.i).map(x => x.p);
}

export function applyCategories(posts, {show18 = true, ai = 'include'} = {}) {
  return posts
    .map(p => ({...p, blur: p.rating === 'q' || p.rating === 'e'}))
    .filter(p => (show18 || !p.blur) && (ai === 'include' || (ai === 'only' ? p.isAI : !p.isAI)));
}
