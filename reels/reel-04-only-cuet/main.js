// "Only CUET?" — OurMocks reel 4. 16-bit Pixel RPG style, 180×320 native ×6 = 1080×1920.
// Engine: px.js / font.js / ui.js from the Lemo-Opuscar pixel-rpg demo (MIT). Sprites, scene, timeline: this film.
import { W, H, SCALE, C, T, FB, LUT, makeOut, mosaic, bayer, clamp, lerp, hash } from './px.js';
import { text, textW, textOutlined, wrap } from './font.js';
import { win, hand } from './ui.js';

const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
const LINES = await J('voice/lines.json'), DURS = (await J('voice/dur.json')) || {};
const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));

// —— timeline (single source of truth) ——
export const DUR = 45.8;
const VO = { a1: 0.45, m1: 4.35, m3: 7.9, m4: 13.5, m5: 17.55, m6: 21.6, m7: 24.92, m8: 28.2, m9: 32.85, m10: 37.0 };
const WHO = { a: 'AUNTY', m: 'MEERA' };
const K = {
  swirl: [0, .55], hookHit: 2.9,
  menu1: [4.3, 7.25], fight: 6.6, select1: 7.0,
  aHop: 8.2, aHit: 8.9,
  menu2: [13.5, 14.5], skill1: 14.4, beam1: 14.6, crit1: 15.2, koA: 15.8,
  mHop: 17.8, mHit: 18.5,
  menu3: [21.6, 22.4], item: 22.3, fanfare: 22.4, beam2: 23.5, koM: 24.0,
  rHop: 25.1, rHit: 25.8,
  menu4: [28.2, 29.0], skill2: 28.9, stamp: 29.2, beam3: 30.0, koR: 30.6,
  victory: 31.5, level: 31.7, card: [34.6, 37.0],
  auntyBack: 36.75, yes: 38.6, runAway: 39.7, end: 42.1,
};
// top system messages [t0, t1, text]
const MSG = [
  [0.4, 4.2, 'SHARMA AUNTY used JUDGE!'],
  [8.0, 13.4, 'AUNTY used ENGLISH + GT!'],
  [14.45, 17.5, 'CRITICAL! 16 SUBJECTS!'],
  [17.6, 21.5, 'MAMAJI used WHERE?!'],
  [22.35, 24.95, 'GOT 15 MATHS MOCKS!'],
  [25.0, 28.1, 'ROHAN used WHO CHECKS?'],
  [28.95, 31.8, 'PROFESSORS CHECKED IT!'],
  [31.85, 36.7, 'VICTORY!'],
  [36.75, 39.6, 'SHARMA AUNTY is back!'],
  [39.65, 42.08, 'AUNTY ran away!'],
];
// HP keys [t, hp]
const HPK = [[0, 72], [K.hookHit, 52], [K.aHit, 34], [K.mHit, 22], [K.rHit, 13], [K.level, 100]];
const hpAt = t => { let v = HPK[0][1]; for (let i = 1; i < HPK.length; i++) { const [k, h] = HPK[i]; if (t >= k) v = lerp(HPK[i - 1][1], h, clamp((t - k) / .45, 0, 1)); } return Math.round(v); };
const vdur = id => DURS[id] ?? 2;

// —— sprites: drawn into a small buffer, then outlined in ink ——
const cache = new Map();
function spr(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  const b = new FB(w + 2, h + 2); b.clear(T); b.clip = [0, 0, w + 2, h + 2];
  const o = { px: (x, y, c) => b.px(x + 1, y + 1, c), rect: (x, y, ww, hh, c) => b.rect(x + 1, y + 1, ww, hh, c), disc: (x, y, r, c) => b.disc(x + 1, y + 1, r, c), hline: (a, z, y, c) => b.hline(a + 1, z + 1, y + 1, c), vline: (x, a, z, c) => b.vline(x + 1, a + 1, z + 1, c), line: (a, c1, z, c2, c) => b.line(a + 1, c1 + 1, z + 1, c2 + 1, c) };
  draw(o);
  const out = new Uint8Array(b.d);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (b.d[y * b.w + x] !== T) continue;
    const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const c = b.get(x + dx, y + dy); return c !== T && c !== C.ink; });
    if (n) out[y * b.w + x] = C.ink;
  }
  const s = { w: b.w, h: b.h, d: out }; cache.set(key, s); return s;
}
const trap = (o, x0, y0, y1, w0, w1, c) => { for (let y = y0; y <= y1; y++) { const w = Math.round(lerp(w0, w1, (y - y0) / Math.max(1, y1 - y0))); o.hline(x0 - (w >> 1), x0 + ((w - 1) >> 1), y, c); } };

function aunty(expr = 'judge', frame = 0) {
  return spr('aunty' + expr + frame, 22, 34, o => {
    trap(o, 11, 15, 33, 11, 19, C.rose); trap(o, 14, 17, 33, 3, 7, C.plum);              // saree + shade
    o.line(5, 16, 16, 31, C.amber); o.line(6, 16, 17, 31, C.amber);                      // pallu border
    o.rect(3, 17, 3, 9, C.skinS); o.rect(16, 17, 3, 9, C.skinS); o.px(4, 24, C.gold); o.px(17, 24, C.gold); o.px(4, 23, C.gold); o.px(17, 23, C.gold);
    o.rect(9, 13, 4, 2, C.skinS);
    o.disc(11, 3, 3, C.night); o.disc(11, 9, 5, C.skinS); o.rect(6, 4, 11, 3, C.night);   // bun, face, hair
    o.px(11, 7, C.red);                                                                    // bindi
    o.px(9, 9, C.ink); o.px(13, 9, C.ink);
    if (expr === 'judge') { o.hline(8, 9, 7, C.ink); o.hline(12, 14, 6, C.ink); o.hline(10, 12, 12, C.umber); }
    else if (expr === 'shock') { o.hline(8, 9, 6, C.ink); o.hline(13, 14, 6, C.ink); o.rect(10, 11, 2, 2, C.umber); }
    else { o.hline(8, 9, 7, C.ink); o.hline(13, 14, 7, C.ink); o.px(16, 6, C.cyan); o.px(16, 7, C.cyan); o.hline(10, 12, 12, C.umber); }
  });
}
function mamaji(expr = 'smug', frame = 0) {
  return spr('mamaji' + expr + frame, 26, 34, o => {
    o.rect(7, 28, 5, 6, C.silver); o.rect(14, 28, 5, 6, C.silver);                        // pyjama legs
    trap(o, 13, 14, 30, 14, 20, C.white); o.disc(13, 23, 8, C.white); o.rect(15, 16, 6, 14, C.silver); // kurta + belly
    o.rect(3, 16, 3, 9, C.white); o.rect(20, 16, 3, 7, C.white);
    o.rect(17, 21, 9, 2, C.silver); o.disc(21, 19, 3, C.amber); o.px(20, 18, C.orange); o.px(22, 17, C.white); // plate of biryani
    o.disc(13, 8, 6, C.skinS); o.px(11, 3, C.skin); o.px(12, 3, C.skin);                 // bald head with a shine
    o.rect(7, 6, 2, 3, C.dslate); o.rect(18, 6, 2, 3, C.dslate);
    o.px(11, 8, C.ink); o.px(15, 8, C.ink); o.hline(10, 16, 11, C.ink); o.hline(11, 15, 12, C.ink);  // eyes + moustache
    if (expr === 'shock') { o.rect(12, 13, 3, 2, C.umber); o.hline(10, 11, 6, C.ink); o.hline(15, 16, 6, C.ink); }
    else { o.hline(10, 11, 7, C.ink); o.hline(15, 16, 6, C.ink); }
  });
}
function rohan(expr = 'smug', frame = 0) {
  return spr('rohan' + expr + frame, 20, 32, o => {
    o.rect(6, 24, 4, 8, C.navy); o.rect(11, 24, 4, 8, C.navy);
    trap(o, 10, 13, 25, 11, 13, C.teal); o.rect(12, 14, 4, 11, C.dgreen);
    o.rect(3, 14, 3, 8, C.skinS); o.rect(15, 14, 3, 6, C.skinS);
    o.rect(15, 18, 4, 6, C.ink); o.px(16, 19, C.mbL); o.px(17, 20, C.mbL);              // phone
    o.disc(10, 7, 5, C.skinS); o.rect(5, 1, 11, 4, C.red); o.rect(1, 3, 5, 2, C.red);   // cap worn backwards
    o.px(8, 7, C.ink); o.px(12, 7, C.ink);
    if (expr === 'shock') o.rect(9, 10, 2, 2, C.umber); else { o.hline(9, 12, 10, C.umber); o.px(12, 9, C.umber); }
  });
}
function meera(pose = 'idle', frame = 0) {
  return spr('meera' + pose + frame, 24, 36, o => {
    o.rect(7, 28, 4, 7, C.navy); o.rect(13, 28, 4, 7, C.navy); o.rect(6, 34, 5, 2, C.white); o.rect(13, 34, 5, 2, C.white);
    trap(o, 12, 14, 29, 13, 15, C.crimson); o.rect(14, 15, 5, 14, C.umber);             // hoodie (back view)
    o.rect(8, 13, 8, 4, C.umber);                                                         // hood
    if (pose === 'cast') { o.rect(18, 6, 3, 10, C.crimson); o.disc(19, 4, 2, C.skinS); o.rect(3, 15, 3, 9, C.crimson); }
    else { o.rect(3, 15, 3, 10, C.crimson); o.rect(18, 15, 3, 10, C.crimson); o.rect(3, 25, 3, 2, C.skinS); o.rect(18, 25, 3, 2, C.skinS); }
    o.disc(12, 8, 6, C.night); o.px(6, 9, C.skinS); o.px(6, 10, C.skinS); o.px(6, 8, C.skinS);  // head from behind, a sliver of cheek
    o.px(17, 9, C.gold);                                                                  // ear stud
    const sw = frame % 2;                                                                 // high ponytail: three big spikes (silhouette mark)
    o.line(12, 2, 14 + sw, -1 + 1, C.night); o.rect(11, 0, 4, 3, C.night);
    o.line(13, 0, 18 + sw, 0, C.night); o.line(13, 1, 19 + sw, 2, C.night); o.line(12, 0, 16 + sw, 0, C.night);
    o.px(12, 2, C.red);                                                                   // hair tie
  });
}
function blit2(fb, s, x, y, map) { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { let c = s.d[j * s.w + i]; if (c === T) continue; if (map) c = map[c]; fb.rect(x + i * 2, y + j * 2, 2, 2, c); } }
const whiteMap = (() => { const m = new Array(256).fill(C.white); m[C.ink] = C.white; return m; })();

// —— background: a function hall ——
function hall(fb, t, sh) {
  fb.gradV(0, 0, W, 132, [C.umber, C.crimson, C.crimson, C.dbrown]);
  for (let k = 0; k < 4; k++) {   // marigold garlands (catenaries)
    const x0 = k * 48 - 6;
    for (let i = 0; i <= 48; i += 2) { const x = x0 + i, y = 44 + Math.round(Math.sin(i / 48 * Math.PI) * 9) + sh[1]; fb.disc(x + sh[0], y, 1.4, (i / 2) % 2 ? C.orange : C.amber); }
  }
  for (let i = 0; i < 18; i++) {  // string lights
    const x = 6 + i * 10 + sh[0], y = 38 + (i % 2) + sh[1], on = (Math.floor(t * 3) + i) % 3 !== 0;
    fb.px(x, y, on ? C.yellow : C.dbrown); if (on) { fb.px(x, y + 1, C.amber); }
  }
  // buffet table with a biryani handi (back left)
  fb.rect(2 + sh[0], 100 + sh[1], 40, 6, C.sand); fb.rect(2 + sh[0], 106 + sh[1], 40, 20, C.rust); fb.disc(14 + sh[0], 97 + sh[1], 5, C.slate); fb.rect(9 + sh[0], 93 + sh[1], 10, 3, C.amber);
  // floor: dithered tiles
  for (let y = 126; y < H; y++) for (let x = 0; x < W; x++) {
    const tx = ((x + sh[0]) >> 3) + ((y >> 3)), tile = tx % 2;
    fb.px(x, y, bayer(x, y) < (y - 126) / 160 ? (tile ? C.brown : C.dbrown) : (tile ? C.tan : C.brown));
  }
}

// —— UI ——
function topMsg(fb, t) {
  const m = MSG.find(([a, b]) => t >= a && t < b); if (!m) return;
  const [a, , s] = m, n = Math.floor((t - a) * 45);
  win(fb, 6, 42, 132, 17); text(fb, s.slice(0, n), 6 + Math.round((132 - textW(s)) / 2), 47, C.white, C.night);
}
const CMDS = ['FIGHT', 'SKILL', 'ITEM', 'RUN'];
function command(fb, t) {
  const menus = [[K.menu1, [[4.3, 3], [6.6, 0]], K.select1], [K.menu2, [[13.5, 0], [13.75, 1]], K.skill1], [K.menu3, [[21.6, 0], [21.8, 1], [21.95, 2]], K.item], [K.menu4, [[28.2, 0], [28.4, 1]], K.skill2]];
  for (const [[a, b], path, sel] of menus) {
    if (t < a || t >= b) continue;
    win(fb, 6, 144, 56, 44);
    let row = path[0][1]; for (const [k, r] of path) if (t >= k) row = r;
    CMDS.forEach((c, i) => text(fb, c, 24, 150 + i * 9, i === row && t >= sel ? C.yellow : C.white, C.night));
    const hesitate = a === K.menu1[0] && t > 5.3 && t < 6.6;   // the cursor stops on RUN while she hesitates
    hand(fb, 10, 150 + row * 9, t, !hesitate);
    // sub-window with the chosen skill / item
    const sub = a === K.menu2[0] ? 'DOMAIN SUBJECTS' : a === K.menu3[0] ? '15 MATHS MOCKS' : a === K.menu4[0] ? 'PROF REVIEW' : null;
    if (sub && t > a + .3) { win(fb, 40, 160, 100, 17); text(fb, sub, 52, 165, C.mbL, C.night); }
  }
}
function hpWin(fb, t) {
  if (t >= K.end) return;
  const hp = hpAt(t), col = hp > 50 ? C.lime : hp > 25 ? C.amber : C.red;
  const x = 54, y = 189; fb.rect(x, y, 50, 11, C.ink); fb.rect(x + 1, y + 1, 48, 9, C.navy);
  text(fb, 'HP', x + 3, y + 2, C.white); fb.rect(x + 16, y + 3, 31, 5, C.ink); fb.rect(x + 17, y + 4, Math.round(29 * hp / 100), 3, col);
}
// dialog = subtitles: speaker tab + typed text, held until the next line starts
const SUBS = (() => {
  const ids = Object.keys(VO); return ids.map((id, i) => ({ id, t0: VO[id], t1: (i + 1 < ids.length ? VO[ids[i + 1]] : K.end) - .05, who: WHO[id[0]], text: LINE[id].text }));
})();
function dialog(fb, t) {
  const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  win(fb, 4, 200, 138, 40);
  const tag = s.who, tw = textW(tag) + 8; fb.rect(4, 189, tw, 11, C.ink); fb.rect(5, 190, tw - 2, 9, C.navy); text(fb, tag, 8, 191, s.who === 'AUNTY' ? C.pink : C.mbL);
  const rate = Math.max(30, s.text.length / Math.max(.8, vdur(s.id) * .85)), n = Math.floor((t - s.t0) * rate);
  const lines = wrap(s.text, 124); let used = 0;
  lines.slice(0, 3).forEach((ln, i) => { text(fb, ln.slice(0, Math.max(0, n - used)), 11, 205 + i * 10, C.white, C.night); used += ln.length + 1; });
  if (n >= s.text.length && Math.floor(t * 3) % 2 === 0) text(fb, '▼', 130, 230, C.white);
}
function bigCard(fb, lines, t0, t, y = 128) {
  const u = clamp((t - t0) / .2, 0, 1), dy = Math.round((1 - u) * 8);
  lines.forEach((s, i) => {
    const w = textW(s, 2), x = Math.round((142 - w) / 2);
    textOutlined(fb, s, x, y + i * 20 + dy, (r) => r < 3 ? C.yellow : r < 5 ? C.amber : C.orange, C.ink, 2);
  });
}

// —— effects ——
function beam(fb, t, t0, from, to) {
  const u = (t - t0) / .55; if (u < 0 || u > 1) return;
  const [x0, y0] = from, [x1, y1] = to, k = Math.min(1, u * 2), x = lerp(x0, x1, k), y = lerp(y0, y1, k);
  for (let d = -2; d <= 2; d++) fb.line(x0 + d, y0, x + d, y, Math.abs(d) === 2 ? C.mbL : C.mb);
  for (let r = 3; r < 3 + u * 14; r++) for (let a = 0; a < 24; a++) { const ang = a / 24 * Math.PI * 2; const px = Math.round(x1 + Math.cos(ang) * r), py = Math.round(y1 + Math.sin(ang) * r); if (bayer(px, py) < .45 * (1 - u)) fb.px(px, py, C.mbL); }
}
function rings(fb, t, t0, cx, cy) {
  const u = (t - t0) / .5; if (u < 0 || u > 1) return;
  const r = 4 + u * 16;
  for (let a = 0; a < 64; a++) { const ang = a / 64 * Math.PI * 2; fb.px(Math.round(cx + Math.cos(ang) * r), Math.round(cy + Math.sin(ang) * r * .5), a % 2 ? C.mb : C.mbL); }
}
function dmg(fb, t, t0, x, y, s, col = C.white) {
  const u = (t - t0) / .9; if (u < 0 || u > 1) return;
  text(fb, s, x - (textW(s) >> 1), Math.round(y - u * 10), col, C.ink);
}
const SCROLL = { w: 7, h: 9 };
function scrolls(fb, t) {
  if (t < K.fanfare || t > K.koM + .9) return;
  for (let i = 0; i < 15; i++) {
    if (t < K.fanfare + i * .06) continue;
    const c = i % 5, r = (i / 5) | 0, x = 38 + c * 14, y = 140 + r * 13;
    fb.rect(x, y + 1, 7, 7, C.core); fb.rect(x - 1, y, 9, 2, C.mb); fb.rect(x - 1, y + 8, 9, 2, C.mb); fb.hline(x + 1, x + 5, y + 4, C.mbD); fb.hline(x + 1, x + 4, y + 6, C.mbD);
  }
}
function stamp(fb, t) {
  if (t < K.stamp || t > K.koR + .8) return;
  const u = clamp((t - K.stamp) / .15, 0, 1), y = Math.round(lerp(64, 88, u));
  const s = 'VALIDATED', w = textW(s) + 12, x = 100 - (w >> 1);
  fb.rect(x - 2, y - 2, w + 4, 15, C.mbD); fb.rect(x, y, w, 11, C.mb); text(fb, s, x + 6, y + 2, C.white, C.mbD);
}
function levelUp(fb, t) {
  if (t < K.level || t >= K.card[0]) return;
  win(fb, 24, 140, 100, 30);
  const rows = ['LV UP!', 'CONFIDENCE +20'];
  rows.forEach((r, i) => { if (t > K.level + .1 + i * .15) text(fb, r, 32, 146 + i * 11, i === 0 ? C.yellow : C.white, C.night); });
}

// —— end card: the save screen ——
function endCard(fb, t) {
  const k = t - K.end;
  fb.gradV(0, 0, W, H, [C.brand, C.brand, C.mbD]);
  for (let i = 0; i < 40; i++) { const x = hash(i, 3) * W | 0, y = hash(i, 7) * H | 0; if ((Math.floor(t * 4) + i) % 5) fb.px(x, y, C.mbL); }
  if (k > .15) { textOutlined(fb, 'Our', 22, 70, C.white, C.ink, 3); textOutlined(fb, 'Mocks', 22 + textW('Our', 3) + 4, 70, C.mbL, C.ink, 3); }
  if (k > .9) {
    win(fb, 10, 112, 130, 40);
    text(fb, 'SAVE FILE 1', 20, 118, C.yellow, C.night);
    text(fb, 'MEERA  LV 2', 20, 130, C.white, C.night); text(fb, 'CUET UG 2027', 20, 140, C.mbL, C.night);
  }
  if (k > .3) { textOutlined(fb, 'COMMENT', (142 - textW('COMMENT', 2)) >> 1, 168, C.tick, C.ink, 2); textOutlined(fb, 'MATHS', (142 - textW('MATHS', 2)) >> 1, 188, C.tick, C.ink, 2); }
  if (k > .3) { text(fb, 'for the CUET Maths guide', (142 - textW('for the CUET Maths guide')) >> 1, 214, C.white, C.ink); text(fb, 'ourmocks.com', (142 - textW('ourmocks.com')) >> 1, 228, C.white, C.ink); }
}

// —— frame ——
const fb = new FB(W, H), out = makeOut(document.getElementById('c'));
const step = (t, f = 8) => Math.floor(t * f);
function render(t) {
  fb.clip = [0, 0, W, H];
  if (t >= K.end) { endCard(fb, t); out.present(fb, LUT.full); out.show(); return; }
  // screen shake on Meera's hits
  let sh = [0, 0];
  for (const h of [K.hookHit, K.aHit, K.mHit, K.rHit]) { const u = t - h; if (u >= 0 && u < .33) { const a = [3, 2, 1][Math.min(2, Math.floor(u / .11))]; sh = [(step(t, 24) % 2 ? a : -a), 0]; } }
  hall(fb, t, sh);
  // enemies: [sprite fn, x, hop time, KO time, expr]
  const back = t >= K.auntyBack && t < K.runAway + .9;
  const enemies = [
    [aunty, 26, [0.6, K.aHop], K.koA, t > K.beam1 ? 'shock' : 'judge'],
    [mamaji, 66, [K.mHop], K.koM, t > K.beam2 ? 'shock' : 'smug'],
    [rohan, 104, [K.rHop], K.koR, t > K.stamp ? 'shock' : 'smug'],
  ];
  for (const [fn, x, hops, ko, expr] of enemies) {
    let visible = t < ko + .8, flash = false;
    if (t >= ko && t < ko + .8) visible = step(t, 12) % 2 === 0;
    if (fn === aunty && back) visible = true;
    if (!visible) continue;
    let dy = Math.round(Math.sin(t * 2 + x) * .6), dx = 0;
    for (const hp of hops) { const u = t - hp; if (u >= 0 && u < .5) { dy -= Math.round(Math.sin(u / .5 * Math.PI) * 6); dx += Math.round(Math.sin(u / .5 * Math.PI) * 3); } }
    for (const bt of [K.beam1 + .3, K.beam2 + .3, K.beam3 + .3]) if (t >= bt && t < bt + .09) flash = true;
    let e = expr, ex = x;
    if (fn === aunty && back) { e = t > K.yes ? 'sweat' : 'judge'; if (t > K.runAway) ex = x - Math.round((t - K.runAway) * 90); dy = t > K.auntyBack && t < K.auntyBack + .3 ? -Math.round(Math.sin((t - K.auntyBack) / .3 * Math.PI) * 6) : dy; }
    const s = fn(e, step(t, 4) % 2);
    blit2(fb, s, ex - s.w + dx * 2 + sh[0], 132 - s.h * 2 + dy * 2 + sh[1], flash ? whiteMap : null);
  }
  // Meera
  const casting = [[K.beam1 - .4, K.crit1 + .3], [K.beam2 - .4, K.koM], [K.beam3 - .8, K.koR], [K.level, K.level + 1.2]].some(([a, b]) => t >= a && t < b);
  let mx = 114, my = 196;
  for (const h of [K.hookHit, K.aHit, K.mHit, K.rHit]) { const u = t - h; if (u >= 0 && u < .3) mx += 3; }
  const ms = meera(casting ? 'cast' : 'idle', step(t, 4) % 2);
  const breath = Math.floor(t * 2) % 2;
  const mflash = [K.hookHit, K.aHit, K.mHit, K.rHit].some(h => t >= h && t < h + .09);
  blit2(fb, ms, mx - ms.w + sh[0], my - ms.h * 2 - breath + sh[1], mflash ? whiteMap : null);
  // effects
  rings(fb, t, K.beam1 - .4, mx - 2, my - 6); rings(fb, t, K.beam2 - .4, mx - 2, my - 6); rings(fb, t, K.beam3 - .5, mx - 2, my - 6); rings(fb, t, K.level, mx - 2, my - 6); rings(fb, t, K.level + .4, mx - 2, my - 6);
  beam(fb, t, K.beam1, [mx - 8, my - 64], [26, 100]); beam(fb, t, K.beam2, [mx - 8, my - 64], [66, 100]); beam(fb, t, K.beam3, [mx - 8, my - 64], [104, 100]);
  for (const h of [[K.hookHit, '-20'], [K.aHit, '-18'], [K.mHit, '-12'], [K.rHit, '-9']]) dmg(fb, t, h[0], mx - 30, my - 66, h[1]);
  dmg(fb, t, K.crit1, 30, 70, 'CRITICAL', C.yellow); dmg(fb, t, K.beam2 + .4, 66, 70, 'CRITICAL', C.yellow); dmg(fb, t, K.beam3 + .4, 104, 70, 'CRITICAL', C.yellow);
  scrolls(fb, t); stamp(fb, t);
  // UI
  command(fb, t); levelUp(fb, t); hpWin(fb, t); dialog(fb, t); topMsg(fb, t);
  if (t >= .4 && t < 4.3) bigCard(fb, ['ONLY CUET?'], .4, t, 132);
  if (t >= K.card[0] && t < K.card[1]) bigCard(fb, ['COMMENT', 'MATHS'], K.card[0], t, 128);
  // encounter swirl at the start: white flash + mosaic resolving
  out.present(fb, LUT.full);
  if (t < K.swirl[1]) { const u = t / K.swirl[1]; out.post(px => mosaic(px, Math.max(1, Math.round(10 * (1 - u))))); }
  out.show();
  if (t < .12) { const g = document.getElementById('c').getContext('2d'); g.fillStyle = `rgba(255,255,255,${1 - t / .12})`; g.fillRect(0, 0, W * SCALE, H * SCALE); }
}

// —— texts (readcheck) and sound events ——
window.TEXTS = t => {
  const o = [], s = SUBS.find(s => t >= s.t0 && t < s.t1);
  if (s && t < K.end) o.push({ id: s.id, text: s.text, x0: 24, y0: 1200, x1: 852, y1: 1440 });
  const m = MSG.find(([a, b]) => t >= a && t < b); if (m) o.push({ id: 'msg' + MSG.indexOf(m), text: m[2], x0: 36, y0: 252, x1: 828, y1: 354 });
  if (t >= .4 && t < 4.3) o.push({ id: 'hook', text: 'ONLY CUET?', x0: 60, y0: 780, x1: 800, y1: 900 });
  if (t >= K.level && t < K.card[0]) o.push({ id: 'level', text: 'LV UP! CONFIDENCE +20', x0: 180, y0: 840, x1: 672, y1: 1020 });
  if (t >= K.card[0] && t < K.card[1]) o.push({ id: 'card', text: 'COMMENT MATHS', x0: 60, y0: 768, x1: 800, y1: 1000 });
  if (t >= K.end) { o.push({ id: 'endCta', text: 'COMMENT MATHS ourmocks.com', x0: 60, y0: 1000, x1: 840, y1: 1400 }); o.push({ id: 'endSave', text: 'SAVE FILE 1 MEERA LV 2 CUET UG 2027 for the CUET Maths guide', x0: 60, y0: 400, x1: 840, y1: 1300, pass: true }); }
  return o;
};
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id });
  add('swirl', 0); add('cue', .5, { name: 'battle', d: 3.8 }); add('cue', 7.0, { name: 'battle', d: 24.4 }); add('cue', 32.35, { name: 'victory', d: K.auntyBack - 32.35 }); add('cue', K.auntyBack, { name: 'battleLight', d: K.end - K.auntyBack - .1 }); add('cue', K.end, { name: 'save', d: DUR - K.end });
  for (const [a, , s] of MSG) add('msg', a, { n: s.length });
  for (const [[a], path, sel] of [[K.menu1, [[4.3, 3], [6.6, 0]], K.select1], [K.menu2, [[13.5, 0], [13.75, 1]], K.skill1], [K.menu3, [[21.6, 0], [21.8, 1], [21.95, 2]], K.item], [K.menu4, [[28.2, 0], [28.4, 1]], K.skill2]]) {
    add('win', a); for (const [k] of path.slice(1)) add('cursor', k); add('select', sel);
  }
  for (const h of [0.6, K.aHop, K.mHop, K.rHop]) add('hop', h);
  for (const h of [K.hookHit, K.aHit, K.mHit, K.rHit]) add('hit', h);
  for (const b of [K.beam1, K.beam2, K.beam3]) { add('charge', b - .4); add('blast', b); }
  for (const c of [K.crit1, K.beam2 + .4, K.beam3 + .4]) add('crit', c);
  for (const k of [K.koA, K.koM, K.koR]) add('ko', k);
  add('fanfare', K.fanfare); for (let i = 0; i < 15; i++) add('scroll', K.fanfare + i * .06, { p: 1 + i * .04 });
  add('stamp', K.stamp); add('levelup', K.level); add('hpfill', K.level);
  add('hop', K.auntyBack); add('run', K.runAway); add('save', K.end + .5); add('save', K.end + .9);
  return ev.sort((a, b) => a.t - b.t);
}
window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS;
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '10'));
window.READY = true;
