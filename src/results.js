/** @typedef {{id:string, source:string, thumb:string, large:string, postUrl:string, artist:string,
 *   rating:'g'|'s'|'q'|'e', isAI:boolean, tags:string[], md5:string}} Post */

/**
 * Score = 10 per active tag the post carries (times that tag's learned weight)
 * + 0.6 x pose similarity (0-100; 50 when the anime image's pose could not be read).
 * Posts the user marked "ไม่ตรง" are dropped.
 */
export function rankPosts(posts, active, {weight = () => 1, verdict = {}} = {}) {
  const seen = new Set(), out = [];
  posts.forEach((p, i) => {
    if (seen.has(p.md5) || verdict[p.id] === false) return;
    seen.add(p.md5);
    const tagScore = active.filter(t => p.tags.includes(t)).reduce((s, t) => s + 10 * weight(t), 0);
    out.push({p, i, s: tagScore + 0.6 * (p.poseScore ?? 50)});
  });
  return out.sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.p);
}

export function applyCategories(posts, {show18 = true, ai = 'include', pixivOnly = false} = {}) {
  return posts
    .map(p => ({...p, blur: p.rating === 'q' || p.rating === 'e'}))
    .filter(p => (show18 || !p.blur) && (!pixivOnly || p.pixivUrl) && (ai === 'include' || (ai === 'only' ? p.isAI : !p.isAI)));
}
