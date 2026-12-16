// Danbooru JSON API. Checked 2026-12-16: posts.json sends `Access-Control-Allow-Origin: *`;
// anonymous search allows 2 tags (rating: metatags are free, negated tags count);
// `ai-generated` is a meta tag with ~20k posts; cdn.donmai.us thumbnails can be hotlinked.
export class SourceError extends Error {
  constructor(status) { super('Danbooru ' + status); this.status = status; }
}

/** @returns {import('../results.js').Post|null} */
export function normalize(p) {
  if (!p || !p.preview_file_url) return null;
  const tags = (p.tag_string || '').split(' ').filter(Boolean);
  const v = t => ((p.media_asset && p.media_asset.variants) || []).find(x => x.type === t)?.url;
  return {
    id: 'danbooru:' + p.id, source: 'danbooru', thumb: v('360x360') || p.preview_file_url,
    small: p.preview_file_url,
    large: v('720x720') || p.large_file_url || p.preview_file_url,
    postUrl: 'https://danbooru.donmai.us/posts/' + p.id,
    pixivUrl: p.pixiv_id ? 'https://www.pixiv.net/artworks/' + p.pixiv_id : null,
    artist: p.tag_string_artist || 'ไม่ทราบชื่อ', rating: p.rating,
    isAI: tags.includes('ai-generated'), tags, md5: p.md5 || String(p.id),
  };
}

export async function searchDanbooru(query, page = 1, fetchFn = fetch) {
  const url = `https://danbooru.donmai.us/posts.json?tags=${encodeURIComponent(query)}&limit=40&page=${page}`;
  let res;
  try { res = await fetchFn(url); } catch { throw new SourceError(0); }
  if (!res.ok) throw new SourceError(res.status);
  const body = await res.json();
  return (Array.isArray(body) ? body : []).map(normalize).filter(Boolean);
}
