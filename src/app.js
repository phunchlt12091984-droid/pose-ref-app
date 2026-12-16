import {getDetector, detectAll} from './pose.js';
import {poseTags} from './posetags.js';
import {toTags} from './tags.js';
import {buildQueries} from './query.js';
import {searchDanbooru, SourceError} from './sources/danbooru.js';
import {rankPosts, applyCategories} from './results.js';
import {emptyStore, recordFeedback, tagWeight} from './learn.js';
import {scorePosts} from './poserank.js';
import {pixivSearchUrl, pixivKeywords} from './pixiv.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const COL = ['#FF9A76', '#7FB2FF', '#9BE0A6', '#F2DDA2', '#E2B9F2', '#A9DDE0'];
const BONES = [['ls', 'rs'], ['lh', 'rh'], ['ls', 'lh'], ['rs', 'rh'], ['ls', 'le'], ['le', 'lw'], ['rs', 're'], ['re', 'rw'], ['lh', 'lk'], ['lk', 'la'], ['rh', 'rk'], ['rk', 'ra']];
const sleep = ms => new Promise(r => setTimeout(r, ms));

const S = {img: null, people: [], sel: 0, tags: [], show18: true, ai: 'include', pixiv: false, run: 0, posts: [], cur: null, busyRun: 0, err: null, done: false};

// ---------- learning store (this browser only)
let L = emptyStore();
try { const v = JSON.parse(localStorage.getItem('poseRef.learn')); if (v && v.stats) L = {...emptyStore(), ...v}; } catch {}
function saveL() { try { localStorage.setItem('poseRef.learn', JSON.stringify(L)); } catch {} }
const postureKey = () => (S.tags.find(t => t.kind === 'posture') || {}).danbooru || 'any';
const weight = t => tagWeight(L, postureKey(), t);

function status(text, err = false) { const s = $('st'); s.textContent = text; s.className = 'st' + (err ? ' err' : ''); }

// ---------- photo + people
function drawPhoto() {
  const c = $('photo'), img = S.img, m = 900, s = Math.min(1, m / Math.max(img.naturalWidth, img.naturalHeight));
  c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
  S.people.forEach(({kp: k}, i) => {
    const on = i === S.sel, lw = Math.max(3, c.width / 160) * (on ? 1.4 : .8);
    g.globalAlpha = on ? 1 : .55; g.strokeStyle = COL[i % 6]; g.lineWidth = lw; g.lineCap = 'round';
    for (const [a, b] of BONES) if (k[a] && k[b]) { g.beginPath(); g.moveTo(k[a][0] * s, k[a][1] * s); g.lineTo(k[b][0] * s, k[b][1] * s); g.stroke(); }
    if (S.people.length > 1 && k.nose) {
      const r = Math.max(12, c.width / 45), x = k.nose[0] * s, y = k.nose[1] * s - r * 2.2;
      g.globalAlpha = 1; g.fillStyle = COL[i % 6]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = '#14151A'; g.font = `700 ${r * 1.2}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x, y);
    }
    g.globalAlpha = 1;
  });
  c.hidden = S.people.length < 2;
}

function renderPeople() {
  const box = $('people');
  box.hidden = S.people.length < 2;
  box.innerHTML = S.people.length < 2 ? '' : '<span class="lbl">ค้นจาก:</span>' + S.people.map((_, i) =>
    `<button class="chip" data-p="${i}" aria-pressed="${i === S.sel}"><i style="background:${COL[i % 6]}"></i>คนที่ ${i + 1}</button>`).join('');
}

function selectPerson(i) {
  S.sel = i; const p = S.people[i];
  S.tags = toTags(p.ang, poseTags(p.kp)).map(t => ({...t, on: true}));
  drawPhoto(); renderPeople(); renderChips(); search();
}

function renderChips() {
  const kw = pixivKeywords(active()); const px = $('pxs');
  px.hidden = !kw.length; px.href = pixivSearchUrl(active()); px.title = kw.join(' ');
  $('chips').innerHTML = S.tags.map((t, i) =>
    `<button class="chip" data-t="${i}" aria-pressed="${t.on}">${esc(t.th)} <span class="mut">(${esc(t.danbooru)})</span></button>`).join('');
}

// ---------- search
function active() { return S.tags.filter(t => t.on); }

async function search() {
  const id = ++S.run;
  S.posts = []; S.done = false; S.err = null;
  const qs = buildQueries(active(), {ai: S.ai, show18: S.show18, pixiv: S.pixiv, weight});
  S.cur = {qs, i: 0, page: 1, full: new Set()};
  renderGrid();
  if (!qs.length) { status('เปิดแท็กอย่างน้อย 1 อัน เพื่อค้นหา'); return; }
  await loadMore(id, 40);
}

/** Fetch queries in order (1 request/second) until `want` new posts arrived or everything is used up. */
async function loadMore(id, want = 40) {
  if (S.busyRun === id || S.done) return;
  S.busyRun = id; S.err = null; renderMore();
  const start = S.posts.length;
  try {
    while (id === S.run && S.posts.length - start < want) {
      const c = S.cur;
      if (c.full.size >= c.qs.length) { S.done = true; break; }
      if (c.i >= c.qs.length) { c.i = 0; c.page++; }
      const q = c.qs[c.i];
      if (c.full.has(q)) { c.i++; continue; }
      status(`กำลังค้น “${q}” หน้า ${c.page}…`);
      const got = await searchDanbooru(q, c.page);
      if (id !== S.run) return;
      if (got.length < 40) c.full.add(q);
      S.posts.push(...got); c.i++;
      renderGrid(); kickScore(id);
      await sleep(1000);
    }
    if (id === S.run) status(S.posts.length ? `พบ ${shown().length} ภาพ เรียงจากที่ตรงแท็กมากที่สุด` : 'ไม่พบภาพ ลองปิดบางแท็กดู');
  } catch (e) {
    if (id !== S.run) return;
    S.err = e instanceof SourceError && e.status === 429 ? 'Danbooru ขอให้ค้นช้าลง รอสักครู่แล้วกดลองอีกครั้ง' : 'เชื่อมต่อ Danbooru ไม่ได้ ตรวจอินเทอร์เน็ตแล้วกดลองอีกครั้ง';
    status(S.err, true);
    console.error('Danbooru search failed', e);
  } finally {
    if (S.busyRun === id) { S.busyRun = 0; if (id === S.run) renderMore(); }
  }
}

function shown() { return applyCategories(rankPosts(S.posts, active().map(t => t.danbooru), {weight, verdict: L.verdict}), {show18: S.show18, ai: S.ai, pixivOnly: S.pixiv}); }

// ---------- read the pose in each result and re-sort by similarity (background)
let scoring = 0;
async function kickScore(id) {
  if (scoring === id) return;
  scoring = id;
  const p = S.people[S.sel]; let n = 0;
  while (id === S.run) {
    const todo = S.posts.filter(x => !x.poseTried && !(x.rating === 'q' || x.rating === 'e'));
    if (!todo.length) break;
    await scorePosts(todo.slice(0, 10), p, () => id === S.run, () => { if (++n % 10 === 0) renderGrid(); });
  }
  if (scoring === id) { scoring = 0; if (id === S.run) renderGrid(); }
}

function renderGrid() {
  const list = shown();
  if (!list.length) { $('grid').innerHTML = S.busyRun === S.run || !S.img ? '' : '<p class="empty">ยังไม่มีภาพในหมวดนี้</p>'; return; }
  $('grid').innerHTML = list.map(p => {
    const badge = p.blur ? '<span class="badge x">18+</span>' : p.isAI ? '<span class="badge">AI</span>' : '';
    const meta = `<span class="meta"><span>${esc(p.artist)}</span>${p.isAI && p.blur ? '<span>AI</span>' : ''}</span>`;
    const sim = p.poseRead ? `<span title="ท่าเหมือนรูปของคุณ">ท่า ${p.poseScore}%</span>` : '';
    if (p.blur) return `<a class="tile" href="${esc(p.postUrl)}" target="_blank" rel="noopener" aria-label="ภาพ 18+ เปิดที่เว็บต้นทาง"><span class="pic blur"><img src="${esc(p.thumb)}" alt="" loading="lazy">${badge}<span class="note">แตะเพื่อดูที่เว็บต้นทาง</span></span>${meta}</a>`;
    const v = L.verdict[p.id];
    return `<div class="tile" data-id="${esc(p.id)}"><button class="open" aria-label="ขยายภาพโดย ${esc(p.artist)}"><span class="pic"><img src="${esc(p.thumb)}" alt="" loading="lazy">${badge}</span></button>` +
      `<span class="meta"><span>${esc(p.artist)}</span>${sim}</span>` +
      `<span class="fb"><button data-fb="1" aria-pressed="${v === true}">ตรง</button><button data-fb="0" aria-pressed="false">ไม่ตรง</button></span></div>`;
  }).join('');
}

function renderMore() {
  const m = $('more');
  if (S.err) {
    const q = S.cur && S.cur.qs[0];
    m.innerHTML = '<div class="row" style="justify-content:center"><button class="btn pri" id="retry">ลองอีกครั้ง</button>' +
      (q ? `<a class="btn" href="https://danbooru.donmai.us/posts?tags=${encodeURIComponent(q)}" target="_blank" rel="noopener">เปิดผลค้นหาใน Danbooru</a>` : '') + '</div>';
  }
  else if (S.busyRun === S.run) m.innerHTML = '<span class="mut">กำลังโหลด…</span>';
  else if (S.done || !S.cur) m.innerHTML = S.posts.length ? '<span class="mut">หมดแล้ว</span>' : '';
  else m.innerHTML = '<span class="mut" id="sentinel">เลื่อนลงเพื่อโหลดเพิ่ม</span>';
  const s = $('sentinel'); if (s) io.observe(s);
}
const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && S.cur) loadMore(S.run); }, {rootMargin: '600px'});

// ---------- viewer
function openView(p) {
  $('vimg').src = p.large; $('vimg').alt = 'ภาพโดย ' + p.artist;
  $('vmeta').textContent = p.artist + (p.isAI ? ' · ภาพ AI' : '');
  $('vlink').href = p.postUrl; $('vpix').hidden = !p.pixivUrl; if (p.pixivUrl) $('vpix').href = p.pixivUrl; $('view').classList.add('on'); $('vclose').focus();
}
function closeView() { $('view').classList.remove('on'); $('vimg').removeAttribute('src'); }

// ---------- upload
function loadImg(file) {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('decode')); i.src = URL.createObjectURL(file); });
}
async function useFile(file) {
  if (!file) return;
  const heic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
  if (!heic && !file.type.startsWith('image/')) { status('ไฟล์นี้ไม่ใช่รูปภาพ', true); return; }
  let img;
  try { img = await loadImg(file); } catch { status('เปิดรูปนี้ไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG', true); return; }
  S.run++; S.img = img; S.people = []; S.tags = []; S.posts = []; S.cur = null;
  $('th').innerHTML = `<img src="${img.src}" alt="">`; $('th').hidden = false; $('barg').textContent = 'เปลี่ยนรูป';
  renderPeople(); renderChips(); renderGrid(); renderMore(); $('photo').hidden = true;
  status('กำลังจับท่าทางในรูป…');
  try {
    const ps = await detectAll(img);
    if (!ps.length) { $('bart').textContent = 'รูปของคุณ · ไม่พบคน'; status('ไม่พบคนในรูป ลองรูปที่เห็นตัวคนชัดขึ้น', true); return; }
    S.people = ps; $('bart').textContent = `รูปของคุณ · ${ps.length} คน`;
    selectPerson(0);
  } catch (e) {
    const m = String(e && e.message || e);
    status(/WebGL|webgl|activeTexture/.test(m) ? 'เบราว์เซอร์นี้ปิด WebGL อยู่ จึงจับท่าไม่ได้ ลองเปิดใน Chrome, Edge หรือ Safari รุ่นใหม่' : 'จับท่าไม่สำเร็จ: ' + m, true);
  }
}

// ---------- broken thumbnails: try the small preview, then say so
$('grid').addEventListener('error', e => {
  const im = e.target; if (im.tagName !== 'IMG') return;
  const p = S.posts.find(x => x.thumb === im.getAttribute('src'));
  if (p && p.small && p.small !== p.thumb && !im.dataset.retried) { im.dataset.retried = '1'; im.src = p.small; return; }
  im.hidden = true;
  im.insertAdjacentHTML('afterend', '<span class="fail">โหลดภาพไม่ได้ แตะเพื่อดูที่เว็บต้นทาง</span>');
  const t = im.closest('div.tile'); if (t) t.dataset.fail = '1';
}, true);

// ---------- events
$('file').addEventListener('change', e => { useFile(e.target.files[0]); e.target.value = ''; });
addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('drag'); });
addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('drag'); });
addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('drag'); useFile(e.dataTransfer.files[0]); });
$('people').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && +b.dataset.p !== S.sel) selectPerson(+b.dataset.p); });
$('chips').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = S.tags[+b.dataset.t]; t.on = !t.on; renderChips(); search(); });
$('n18').addEventListener('click', () => { S.show18 = !S.show18; $('n18').setAttribute('aria-pressed', S.show18); if (S.tags.length) search(); });
$('pxo').addEventListener('click', () => { S.pixiv = !S.pixiv; $('pxo').setAttribute('aria-pressed', S.pixiv); if (S.tags.length) search(); });
$('ai').addEventListener('click', e => {
  const b = e.target.closest('[data-v]'); if (!b || b.dataset.v === S.ai) return;
  S.ai = b.dataset.v; for (const x of $('ai').children) x.setAttribute('aria-pressed', x === b);
  if (S.tags.length) search();
});
$('grid').addEventListener('click', e => {
  const tile = e.target.closest('div.tile'); const p = tile && S.posts.find(x => x.id === tile.dataset.id); if (!p) return;
  const fb = e.target.closest('[data-fb]');
  if (fb) {
    L = recordFeedback(L, {posture: postureKey(), tags: active().map(t => t.danbooru).filter(t => p.tags.includes(t)), good: fb.dataset.fb === '1', post: p});
    saveL(); renderGrid();
    status(fb.dataset.fb === '1' ? 'จำไว้แล้ว ภาพแบบนี้จะขึ้นก่อนในครั้งหน้า' : 'ซ่อนภาพนี้แล้ว และจะลดแท็กที่ทำให้ได้ภาพนี้');
    return;
  }
  if (!e.target.closest('.open')) return;
  if (tile.dataset.fail) window.open(p.postUrl, '_blank', 'noopener'); else openView(p);
});
$('more').addEventListener('click', e => { if (e.target.id === 'retry') loadMore(S.run); });
$('vclose').addEventListener('click', closeView);
$('view').addEventListener('click', e => { if (e.target.id === 'view') closeView(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeView(); });

getDetector(t => status(t)).then(() => { if (!S.img) status('พร้อมแล้ว อัพโหลดรูปท่าทางได้เลย'); })
  .catch(e => status('โหลดตัวจับท่าไม่สำเร็จ: ' + (e && e.message || e), true));
window.__poseRef = {S, selectPerson}; // for manual testing in the console
