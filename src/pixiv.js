// Pixiv has no public API and blocks hotlinked images, so the app only links to it.
const JP = {
  'straight-on': '正面', from_below: '煽り', from_above: '俯瞰', from_side: '横向き', from_behind: '後ろ姿',
  standing: '立ち', sitting: '座り', squatting: 'しゃがみ', kneeling: '膝立ち', lying: '寝そべり',
  arms_behind_head: '頭の後ろで手を組む', arm_behind_head: '頭に手', arms_up: 'バンザイ', arm_up: '片手を上げる',
  outstretched_arms: '両手を広げる', crossed_arms: '腕組み', hands_on_hips: '腰に手', hand_on_hip: '腰に手',
  hand_on_own_chin: '頬杖', arms_at_sides: '', full_body: '全身', upper_body: '上半身', cowboy_shot: '膝上', portrait: '',
};
const ORDER = {posture: 0, arms: 1, angle: 2, frame: 3};

/** Japanese keywords for the active tags, most telling first, at most 3 (Pixiv tag search is an AND search). */
export function pixivKeywords(tags) {
  const kw = [...tags].sort((a, b) => (ORDER[a.kind] ?? 9) - (ORDER[b.kind] ?? 9)).map(t => JP[t.danbooru]).filter(Boolean);
  return [...new Set(kw)].slice(0, 3);
}
export function pixivSearchUrl(tags) {
  const kw = pixivKeywords(tags);
  return kw.length ? `https://www.pixiv.net/tags/${encodeURIComponent(kw.join(' '))}/artworks?s_mode=s_tag` : 'https://www.pixiv.net/';
}
