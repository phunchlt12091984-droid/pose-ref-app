// Camera angle + nearest pose -> search tag chips.
const PITCH = {above: ['มุมสูง', 'from_above'], below: ['มุมต่ำ', 'from_below']};
const VIEW = {side: ['ด้านข้าง', 'from_side'], back: ['ด้านหลัง', 'from_behind']};
const FRAME = {full: ['เต็มตัว', 'full_body'], cowboy: ['ถึงต้นขา', 'cowboy_shot'], upper: ['ครึ่งตัว', 'upper_body'], portrait: ['ใบหน้า', 'portrait']};

/** @returns {{key:string, th:string, danbooru:string, kind:'angle'|'frame'|'pose'}[]} */
export function toTags(ang, pose) {
  const out = [];
  const push = (pair, kind) => { if (pair && pair[1]) out.push({key: pair[1], th: pair[0], danbooru: pair[1], kind}); };
  push(PITCH[ang.pitch], 'angle');
  push(VIEW[ang.view], 'angle');
  push(FRAME[ang.frame], 'frame');
  if (pose && pose.danbooru && !out.some(t => t.danbooru === pose.danbooru)) push([pose.name, pose.danbooru], 'pose');
  return out;
}
