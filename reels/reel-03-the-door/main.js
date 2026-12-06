// The Door — OurMocks reel 3 (Sci-Fi Sitcom Toon style). 1080×1920.
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, screenRect, reset, bands } from './toon.js';
import { papa, meera, microbe, PAL } from './chars.js';
import { DUR, q, VO, WHO, SHOTS, shotAt, T, CUES, TAGS } from './story.js';

init(document.getElementById('c'));
const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
const LINES = await J('voice/lines.json'), DURS = (await J('voices/dur.json')) || (await J('voice/dur.json')) || {}, LIPS = (await J('voices/lips.json')) || {};
const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
const vdur = id => DURS[id] ?? LINE[id].text.length * .07;
const LOGO = new Image(); LOGO.src = 'logo.svg'; await LOGO.decode().catch(() => { });

const BLUE = '#1F5FFF', CORE = '#dce6ff', NAVY = '#061A4D', LIME = '#B8FF34';
const HOME = { wall: '#d9c8a9', wallD: '#cbb894', trim: '#8a6a4b', table: '#8a6a4b', tableTop: '#a8845e', cream: '#f2e6cf', steel: '#c9ccd1', steelS: '#9ea3ab' };
const LAB = { wall: '#0e4d5c', wallD: '#0b3f4c', bench: '#1d2e33', benchTop: '#f2b33d', shelf: '#f2b33d', coral: '#f46a5e', glass: 'rgba(220,240,255,.5)' };
const PX = 290, MX = 800, TY = 1290, TABLE = 1240, DOORX = 545;

// —— lip sync (stepped at 12 fps) ——
function talk(who, t) {
  const tq = q(t);
  for (const [id, t0] of Object.entries(VO)) {
    if (WHO[id[0]] !== who) continue;
    if (tq >= t0 && tq < t0 + vdur(id)) {
      const k = Math.floor((tq - t0) * 24), lp = LIPS[id];
      const o = lp ? (lp.o[k] ?? 0) : .5 * (1 + Math.sin(tq * 20)) / 2, b = lp ? (lp.b[k] ?? .5) : .5;
      return { o, w: .8 + .45 * b - .2 * o, talking: true };
    }
  }
  return { o: 0, w: 1, talking: false };
}
const jit = (t, a) => (hash(Math.floor(t * 12) * 3.1) - .5) * 2 * a;
function cam(cx, cy, z, shake = 0, t = 0) {
  reset(); translate(W / 2, H / 2);
  if (shake) { const f = Math.floor(t * 24); translate((hash(f) - .5) * shake * 2, (hash(f + 77) - .5) * shake * 2); }
  scale(z); translate(-cx, -cy);
}

// —— the door: the only thing that glows. open 0..1, crack 0..1 before it opens ——
function door(x, yb, w, h, open, t, { crack = 0, label = null } = {}) {
  if (crack > 0 && open <= 0) {
    const n = Math.floor(crack * 6);
    for (let i = 0; i < n; i++) { const yy = yb - h * (i / 6); stroke([[x - w / 2 + (i % 2) * 20, yy], [x - w / 2 + 30 + (i % 2) * 20, yy - h / 6]], 5, { line: BLUE }); stroke([[x + w / 2 - (i % 2) * 20, yy], [x + w / 2 - 30 - (i % 2) * 20, yy - h / 6]], 5, { line: BLUE }); }
    stroke([[x - w / 2, yb], [x - w / 2, yb - h * crack], [x + w / 2, yb - h * crack], [x + w / 2, yb]], 6, { line: BLUE });
    return;
  }
  if (open <= 0) return;
  const s = open, ww = w * s, hh = h * s, y0 = yb - hh;
  fillOnly(rect(x - ww / 2 - 40, y0 - 40, ww + 80, hh + 40), 'rgba(31,95,255,.18)', { boil: .6 });
  fillOnly(rect(x - ww / 2 - 18, y0 - 18, ww + 36, hh + 18), 'rgba(31,95,255,.35)', { boil: .6 });
  shape(rect(x - ww / 2, y0, ww, hh), {
    fill: BLUE, lw: 8, shade: () => {
      fillOnly(rect(x - ww * .32, y0 + hh * .08, ww * .64, hh * .92), CORE, { boil: .8 });
      const k = t * .6;
      for (let i = 0; i < 5; i++) {   // flat rotating rays inside the doorway (on ones)
        const a = k + i / 5 * TAU, cx = x, cy = y0 + hh * .55;
        fillOnly([[cx, cy], [cx + Math.cos(a) * hh, cy + Math.sin(a) * hh], [cx + Math.cos(a + .22) * hh, cy + Math.sin(a + .22) * hh]], 'rgba(255,255,255,.45)', { boil: .4 });
      }
    }
  });
  for (let i = 0; i < 6; i++) {   // orbiting sparks
    const a = t * 2.2 + i * TAU / 6, sx = x + Math.cos(a) * (ww / 2 + 30), sy = y0 + hh / 2 + Math.sin(a) * (hh / 2 + 20), r = 10 + 4 * Math.sin(t * 7 + i);
    shape([[sx, sy - r], [sx + r * .3, sy - r * .3], [sx + r, sy], [sx + r * .3, sy + r * .3], [sx, sy + r], [sx - r * .3, sy + r * .3], [sx - r, sy], [sx - r * .3, sy - r * .3]], { fill: CORE, lw: 4 });
  }
  if (label) text(label, x, y0 - 54, { font: '400 54px VT323', fill: CORE, outlineW: 9, outlineCol: INK });
}
const popOpen = x => x <= 0 ? 0 : back(clamp(x / .32), 1.4);

// —— worlds ——
function homeWorld(t, { doorOpen = 0, crack = 0, three = [0, 0, 0] } = {}) {
  bands([HOME.wall, HOME.wall, HOME.wallD], -400, TABLE);
  fillOnly(rect(-400, TABLE - 40, 1900, 40), HOME.trim, { boil: 0 });
  // tubelight
  shape(rr(300, 120, 480, 34, 16), { fill: '#fffdf2', lw: 6 }); shape(rr(280, 112, 26, 50, 6), { fill: HOME.steel, lw: 5 }); shape(rr(774, 112, 26, 50, 6), { fill: HOME.steel, lw: 5 });
  // wall clock: second hand steps every beat
  shape(ell(140, 420, 72, 72), { fill: HOME.cream, lw: 7 }); const a = -Math.PI / 2 + Math.floor(t / .6) * TAU / 60;
  stroke([[140, 420], [140 + Math.cos(a) * 58, 420 + Math.sin(a) * 58]], 4); stroke([[140, 420], [140, 372]], 7); stroke([[140, 420], [176, 420]], 7);
  // calendar
  shape(rect(880, 330, 130, 170), { fill: '#fff', lw: 6, shade: () => fillOnly(rect(880, 330, 130, 44), HOME.trim, { boil: .2 }) });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) dot(904 + c * 28, 400 + r * 30, 5, '#b9a98c');
  // the three extra doors (callback)
  const lbl = ['NEST', 'CUET UG', 'COMEDK'];
  [230, 540, 850].forEach((x, i) => { if (three[i] > 0) door(x, 640, 190, 300, popOpen(three[i]), t + i, { label: three[i] > .3 ? lbl[i] : null }); });
  door(DOORX, TABLE - 40, 300, 760, doorOpen, t, { crack });
  if (doorOpen > 0) screenRect(BLUE, .08 * clamp(doorOpen));
}
function table(t, { cooker = true } = {}) {
  fillOnly(rect(-400, TABLE, 1900, 60), HOME.tableTop, { boil: 0 });
  for (const x of [PX, MX]) shape(ell(x, TABLE + 26, 120, 22), { fill: HOME.steel, lw: 6, shade: () => fillOnly(ell(x + 10, TABLE + 30, 80, 12), '#e9e4d6', { boil: .3 }) });
  if (cooker) { shape(rr(500, TABLE - 120, 100, 120, 20), { fill: HOME.steel, lw: 6, shade: () => fillOnly(rect(560, TABLE - 130, 60, 140), HOME.steelS, { boil: .3 }) }); shape(rr(530, TABLE - 150, 40, 34, 8), { fill: INK, lw: 4 }); }
}
function tableFront() { shape(rect(-400, TY, 1900, 1200), { fill: HOME.table, lw: 7, shade: () => fillOnly(rect(-400, TY, 1900, 30), '#6f5239', { boil: .2 }) }); }
function labWorld(t, { seven = -1 } = {}) {
  bands([LAB.wall, LAB.wall, LAB.wallD], -400, TABLE);
  // shelves with flasks
  for (const [y, x0] of []) {
    fillOnly(rect(x0, y, 250, 18), LAB.shelf, { boil: .3 }); stroke([[x0, y], [x0 + 250, y]], 6);
    for (let i = 0; i < 3; i++) { const fx = x0 + 40 + i * 80; shape(spline([[fx - 26, y], [fx - 14, y - 50], [fx - 10, y - 90], [fx + 10, y - 90], [fx + 14, y - 50], [fx + 26, y]]), { fill: LAB.glass, lw: 5, shade: () => fillOnly(rect(fx - 30, y - 34, 60, 40), i % 2 ? LAB.coral : LAB.shelf, { boil: .3 }) }); }
  }
  // seven arches (one per IISER), popping one by one
  for (let i = 0; i < 7; i++) {
    const u = seven < 0 ? 0 : clamp((t - seven - i * .09) / .25);
    if (u <= 0) continue;
    const s = back(u, 1.6), x = 158 + i * 127, y = 450;
    push(); translate(x, y); scale(s);
    shape(spline([[-52, 70], [-52, -10], [-36, -52], [0, -66], [36, -52], [52, -10], [52, 70]]), { fill: '#f6d27f', lw: 6, shade: () => fillOnly(rect(-24, 0, 48, 80), LAB.wallD, { boil: .3 }) });
    text(String(i + 1), 0, -26, { font: '400 40px VT323', fill: INK });
    pop();
  }
  // microscope
  shape(rr(860, TABLE - 60, 140, 60, 10), { fill: LAB.bench, lw: 6 }); stroke([[930, TABLE - 60], [900, TABLE - 230]], 22, { line: INK }); stroke([[930, TABLE - 60], [900, TABLE - 230]], 10, { line: '#d8dde3' });
}
function bench() {
  fillOnly(rect(-400, TABLE, 1900, 60), LAB.benchTop, { boil: 0 });
}
function benchFront() { shape(rect(-400, TY, 1900, 1200), { fill: LAB.bench, lw: 7, shade: () => fillOnly(rect(-400, TY, 1900, 30), '#2f4a52', { boil: .2 }) }); }

// —— default poses ——
function P(t, o = {}) {
  const m = talk('PAPA', t), tq = q(t);
  return { x: PX, y: TY, s: 1, face: 1, lid: .1, look: [.5, 0], brow: { k: .6, lift: 6 }, mouth: { o: m.o * 1.1, w: m.w, sm: -.3 }, sq: 1 + .008 * Math.sin(tq * 2.3), tilt: m.talking ? (m.o - .3) * .06 : 0, ...o };
}
function M(t, o = {}) {
  const m = talk('MEERA', t), tq = q(t);
  const chew = !m.talking && o.chew ? .12 + .1 * Math.abs(Math.sin(tq * 9)) : 0;
  return { x: MX, y: TY, s: 1, face: -1, lid: .52, look: [.4, 0], brow: { k: 0, lift: 0 }, mouth: { o: Math.max(m.o * .9, chew), w: m.w * .9, sm: -.1 }, sq: 1 + .006 * Math.sin(tq * 2.9), pony: Math.sin(tq * 3) * .04, ...o };
}

// —— shots ——
const SH = {
  pCU(t, tq) {
    const sh = t > T.jee && t < T.jee + .35 ? 14 : 0;
    cam(PX + 10, 860, 1.9, sh, t); homeWorld(t); table(t);
    papa(P(t, { lid: 0, pupil: 4, jitter: jit(t, 3), brow: { k: .9, lift: 12 }, sweat: tq, holdR: 'rice', armR: { h: [120, -300], bend: -40 } }));
    tableFront();
  },
  mCU(t, tq) {
    cam(MX - 10, 860, 1.9); homeWorld(t); table(t);
    meera(M(t, { chew: true, look: [.5, .05], lid: .56 }));
    tableFront();
  },
  pCU2(t, tq) {
    const u = eo(seg(t, T.whip, T.whip + .2));
    cam(lerp(MX, PX + 10, u), 860, 1.9); homeWorld(t); table(t);
    papa(P(t, { lid: 0, pupil: 3.5, jitter: jit(t, 2), brow: { k: .3, lift: 24 }, holdR: 'rice', armR: { h: [130, -230], bend: -30 }, s: 1 + .03 * ss(seg(t, 7.46, 8.71)) }));
    meera(M(t, { chew: true }));
    tableFront();
    if (u < 1) { reset(); for (let i = 0; i < 9; i++) { const y = 200 + i * 190; stroke([[-50, y], [W + 50, y + 10]], 10 + 6 * hash(i), { line: 'rgba(255,255,255,.35)', boil: 0 }); } }
  },
  two(t, tq) {
    cam(540, 940, 1.22 + .04 * ss(seg(t, 9.7, 13.55))); homeWorld(t, { crack: seg(t, T.crack - .05, T.open) }); table(t);
    const kn = Math.max(...T.knock.map(k => Math.exp(-Math.max(0, t - k) * 18) * (t >= k ? 1 : 0)));
    const raise = ss(seg(t, 12.65, 13.1)) * (1 - ss(seg(t, 13.75, 14.25)));
    papa(P(t, { look: [.6, 0], brow: { k: .5, lift: 10 }, holdR: 'rice', armR: { h: [130, -150], bend: -30 } }));
    meera(M(t, { look: raise > .5 ? [-.5, -.2] : [.5, 0], armR: { h: [lerp(110, 245 - kn * 18, raise), lerp(-18, -470, raise)], bend: -30, fist: raise > .5 } }));
    tableFront();
  },
  doorWide(t, tq) {
    const o = popOpen(t - T.open);
    cam(540, 900, .92); homeWorld(t, { doorOpen: o }); table(t);
    papa(P(t, { lid: 0, pupil: 3.5, look: [.7, -.4], brow: { k: .2, lift: 26 }, mouth: { o: .7 * ss(seg(t, 13.75, 14.05)), w: .8, sm: -.4 }, holdR: 'rice', armR: { h: [130, -150], bend: -30 } }));
    meera(M(t, { look: [-.3, -.3], armR: { h: [245, -470], bend: -30, fist: true } }));
    tableFront();
  },
  pCU3(t, tq) {
    cam(PX + 40, 860, 1.75); homeWorld(t, { doorOpen: 1 }); table(t);
    papa(P(t, { look: [.8, -.2], brow: { k: -.5, lift: 8 }, holdR: 'rice', armR: { h: [190, -260], bend: -40 }, jitter: jit(t, 1.5) }));
    tableFront();
  },
  mCU2(t, tq) {
    cam(MX - 40, 860, 1.75); homeWorld(t, { doorOpen: 1 }); table(t);
    meera(M(t, { look: [.6, 0], lid: .64, mouth: { ...M(t).mouth, sm: .25 }, chew: true }));
    tableFront();
  },
  rush(t, tq) {
    const u = ei(seg(t, T.rush[0], T.rush[1]));
    cam(lerp(540, DOORX, u), lerp(960, 860, u), lerp(1, 7, u)); homeWorld(t, { doorOpen: 1 }); table(t);
    papa(P(t, { lid: 0, look: [.7, -.3], brow: { k: .3, lift: 20 } })); meera(M(t, { look: [-.4, -.2] }));
    tableFront();
  },
  labTwo(t, tq) {
    cam(540, 940, 1.22); labWorld(t, { seven: T.doors7 }); bench();
    const pip = t > T.pipette, drip = seg(t, T.drip - .25, T.drip);
    const startle = t > T.squeak ? Math.exp(-(t - T.squeak) * 3) : 0;
    papa(P(t, { coat: true, look: t < 23.1 ? [.3, -.8] : t < T.pipette ? [.7, 0] : [.5, .6], lid: t < 23.1 ? 0 : .1, brow: { k: .4, lift: 14 + startle * 20 }, jitter: jit(t, startle * 6), mouth: t < 23.1 && !talk('PAPA', t).talking ? { o: .5, w: .7, sm: 0 } : undefined, holdR: pip ? 'pipette' : null, armR: pip ? { h: [lerp(150, 230, ss(seg(t, T.pipette, T.pipette + .4))), -120 + drip * 20], bend: -30 } : { h: [140, -20], bend: -18 } }));
    const pointUp = ss(seg(t, 20.5, 20.9)) * (1 - ss(seg(t, 22.5, 22.9)));
    const scrollUp = ss(seg(t, T.scroll - .25, T.scroll)) * (1 - ss(seg(t, 25, 25.47)));
    meera(M(t, { coat: true, look: pointUp > .5 ? [.3, -.8] : [.5, 0], lid: .45, armL: { h: [lerp(-110, -40, pointUp), lerp(-18, -560, pointUp)], bend: 20 }, armR: { h: [lerp(110, 150, scrollUp), lerp(-18, -260, scrollUp)], bend: -20 }, holdR: scrollUp > .3 ? 'scroll' : null, mouth: { ...M(t).mouth, sm: .15 } }));
    microbe(560, TABLE + 18, t, { look: t > T.drip ? [-.6, -.6] : [0, 0], squash: t > T.squeak ? Math.exp(-(t - T.squeak) * 6) : 0, s: .9 });
    benchFront();
  },
  pLab(t, tq) {
    cam(PX + 30, 860, lerp(1.55, 1.72, seg(t, 28.1, 31.95))); labWorld(t, { seven: 0 }); bench();
    papa(P(t, { coat: true, lid: .25, look: [.6, -.5], brow: { k: .55, lift: 6 }, pupil: 6.5 }));
    benchFront();
  },
  mCam(t, tq) {
    const turn = ss(seg(t, 31.95, 32.3));
    cam(MX - 20, 870, 1.85); labWorld(t, { seven: 0 }); bench();
    meera(M(t, { coat: true, look: [lerp(.5, 0, turn), 0], lid: .38, mouth: { ...M(t).mouth, sm: .35 }, armR: { h: [lerp(110, 200, ss(seg(t, 33.0, 33.4))), lerp(-18, -360, ss(seg(t, 33.0, 33.4)))], bend: -30 } }));
    benchFront();
  },
  homeTwo(t, tq) {
    const push_ = ss(seg(t, 39.64, 41.46)), pull = ss(seg(t, 42.61, 43.56));
    const z = lerp(lerp(1.22, 1.3, push_), .96, pull), cy = lerp(940, 900, pull);
    const close = 1 - ss(seg(t, 37.2, 37.71));
    const three = T.doors3.map(d => clamp(t - d));
    cam(540, cy, z); homeWorld(t, { doorOpen: close > 0 ? popOpen(.32) * close : 0, three }); table(t);
    const up = pull > .3;
    papa(P(t, { look: up ? [.4, -.9] : [.6, 0], lid: up ? 0 : .15, brow: { k: up ? .2 : .55, lift: up ? 22 : 6 }, mouth: up && !talk('PAPA', t).talking ? { o: .6, w: .7, sm: 0 } : undefined }));
    const reach = ss(seg(t, 42.3, 42.82));
    meera(M(t, { look: t > 40.35 && t < 41.35 ? [.6, 0] : up ? [.2, -.8] : [.5, 0], lid: t > 40.35 && t < 41.35 ? .66 : .5, armL: { h: [lerp(-110, -200, reach), lerp(-18, -560, reach)], bend: 20 } }));
    tableFront();
  },
  end(t, tq) { endCard(t); },
};

// —— screen-space overlays ——
function wipe(t) {   // the door light fills the frame around a world change
  for (const [tc, hw] of [[T.wipeIn, .16], [T.wipeOut, .16]]) {
    const a = 1 - Math.abs(t - tc) / hw; if (a <= 0) continue;
    reset(); screenRect(BLUE, clamp(a * 1.4)); screenRect(CORE, clamp(a * 1.8 - .6));
  }
}
function hook(t) {   // frame-1 hook (≥ 4 s)
  if (t > 4.3) return;
  const s = back(seg(q(t), 0, .25), 2.2), out = 1 - seg(t, 4.1, 4.3);
  reset(); translate(W / 2, 330); scale(s * out, s);
  text('JEE OR NOTHING?', 0, 0, { font: '400 92px "Titan One"', fill: '#fff3d6', outlineW: 18, outlineCol: INK });
}
function tags(t) {
  const sh = shotAt(t)[2]; if (sh !== 'labTwo' && sh !== 'pLab') return;
  TAGS.forEach(([a, b, s], i) => {
    if (t < a || t >= b) return;
    const n = Math.min(s.length, Math.floor((t - a) * 24)), str = s.slice(0, n) + (Math.floor(t * 4) % 2 ? '_' : ' ');
    reset(); g.font = '400 64px VT323'; const w = g.measureText(s + '_').width + 40, y = 480 + i * 86, x0 = (W - w) / 2;
    shape(rr(x0, y - 38, w, 76, 10), { fill: LAB.wallD, lw: 5 });
    text(str, x0 + 20, y + 2, { font: '400 64px VT323', fill: LAB.shelf, align: 'left' });
  });
}
function tagIAT(t) {
  if (t < T.tagIAT || t >= 36.9) return;
  const s = 'COMMENT: IAT', n = Math.min(s.length, Math.floor((t - T.tagIAT) * 20));
  reset(); g.font = '400 92px VT323'; const w = g.measureText(s + '_').width + 60;
  shape(rr((W - w) / 2, 300, w, 120, 14), { fill: LAB.wallD, lw: 6 });
  text(s.slice(0, n) + (Math.floor(t * 4) % 2 ? '_' : ' '), (W - w) / 2 + 30, 364, { font: '400 92px VT323', fill: LAB.shelf, align: 'left' });
}
// subtitles: from the dialogue, clipped before silent beats
const SUBS = (() => {
  const ids = Object.keys(VO).sort((a, b) => VO[a] - VO[b]), out = [];
  ids.forEach((id, i) => {
    const t0 = VO[id], next = i + 1 < ids.length ? VO[ids[i + 1]] : DUR;
    let t1 = next - .05;   // hold until the next line, but leave silences and wipes on a clean screen
    for (const cut of [T.deadAir[0], T.end, T.wipeIn - .02, T.wipeOut - .1]) if (cut > t0 + .5) t1 = Math.min(t1, cut);
    out.push({ id, t0, t1, who: WHO[id[0]], text: LINE[id].text });
  });
  return out;
})();
const WHO_COL = { PAPA: '#c9871f', MEERA: '#8e2c48' };
function wrapSub(str, max = 860) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 56px "Baloo 2"';
  if (g.measureText(str).width < max) return [str];
  const mid = str.length / 2; let best = -1;
  for (let i = 0; i < str.length; i++) if (str[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return [str.slice(0, best), str.slice(best + 1)];
}
function subs(t) {
  const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  const lines = wrapSub(s.text), pop_ = back(seg(t, s.t0, s.t0 + .12), 2);
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 30px "Baloo 2"'; const nw = g.measureText(s.who).width + 36;
  const y0 = 1530 - (lines.length - 1) * 36;
  reset(); push(); translate(W / 2, y0 - 70); scale(pop_); translate(-nw / 2, 0);
  shape(rr(0, -24, nw, 48, 14), { fill: WHO_COL[s.who], lw: 5 });
  text(s.who, nw / 2, 2, { font: '800 30px "Baloo 2"', fill: '#fff' });
  pop();
  lines.forEach((l, k) => text(l, W / 2, y0 + k * 72, { font: '800 56px "Baloo 2"', fill: '#fff', outlineW: 12 }));
}
function endCard(t) {
  const k = t - T.end;
  reset(); screenRect(NAVY);
  door(W / 2, 720, 200, 330, popOpen(k) * .9, t);      // the door, small, behind the logo
  screenRect(NAVY, .55);
  const a = ss(seg(k, .2, .5));
  if (LOGO.complete && LOGO.naturalWidth) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a;
    // logo on a white pill so its navy wordmark reads on the navy card
    const lw = 760, lh = lw * 64 / 310; reset(); shape(rr((W - lw) / 2 - 40, 800 - lh / 2 - 26, lw + 80, lh + 52, 40), { fill: '#fff', lw: 6, alpha: a });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(LOGO, (W - lw) / 2, 800 - lh / 2, lw, lh); g.globalAlpha = 1;
  }
  const b = ss(seg(k, .6, .9)), c = ss(seg(k, 1.0, 1.3));
  reset(); g.globalAlpha = b;
  text('Comment IAT', W / 2, 1080, { font: '400 120px "Titan One"', fill: LIME, outlineW: 16, outlineCol: INK });
  text('for the free IAT PYQ guide', W / 2, 1195, { font: '800 58px "Baloo 2"', fill: '#fff' });
  g.globalAlpha = c;
  text('Beyond JEE & NEET', W / 2, 1340, { font: '800 50px "Baloo 2"', fill: '#aeb8d6' });
  text('ourmocks.com', W / 2, 1420, { font: '800 64px "Baloo 2"', fill: '#fff' });
  g.globalAlpha = 1;
}

function render(t) {
  frame(t);
  screenRect('#000');
  const [, , name] = shotAt(t), tq = q(t);
  SH[name](t, tq);
  wipe(t); hook(t); tags(t); tagIAT(t); subs(t);
}

// —— text inventory for readcheck ——
window.TEXTS = t => {
  const out = [];
  const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (s) out.push({ id: s.id, text: s.text, x0: 100, y0: 1460, x1: 980, y1: 1620 });
  if (t <= 4.3) out.push({ id: 'hook', text: 'JEE OR NOTHING?', x0: 100, y0: 280, x1: 980, y1: 380 });
  if (['labTwo', 'pLab'].includes(shotAt(t)[2])) TAGS.forEach(([a, b, x], i) => { if (t >= a && t < b) out.push({ id: 'tag' + i, text: x, x0: 270, y0: 442 + i * 86, x1: 810, y1: 518 + i * 86 }); });
  if (t >= T.tagIAT && t < 36.9) out.push({ id: 'iat', text: 'COMMENT: IAT', x0: 200, y0: 300, x1: 880, y1: 420 });
  if (t >= T.end) out.push({ id: 'end', text: 'Comment IAT for the free IAT PYQ guide. Beyond JEE & NEET. ourmocks.com', x0: 0, y0: 1000, x1: 1080, y1: 1450 });
  return out;
};

// —— sound events (for mix.py / score.py) ——
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  for (const [id, t0] of Object.entries(VO)) add('vo', t0, { id });
  for (const [a, b, name] of CUES) add('cue', a, { name, d: +(b - a).toFixed(3) });
  let cur = null;
  for (const [a, b, , w] of SHOTS) { if (cur && cur.w === w && Math.abs(cur.b - a) < .01) cur.b = b; else { if (cur) add('amb', cur.a, { w: cur.w, d: +(cur.b - cur.a).toFixed(3) }); cur = { a, b, w }; } }
  add('amb', cur.a, { w: cur.w, d: +(cur.b - cur.a).toFixed(3) });
  [4.77, 5.38, 6.16, 17.44].forEach(x => add('clink', x, { v: .5 }));
  add('gulp', 4.05); add('swish', T.whip); add('chair', 9.85, { v: .5 });
  T.knock.forEach(x => add('knock', x));
  add('crack', T.crack); add('doorOpen', T.open); add('doorHum', T.open + .1, { d: T.rush[0] - T.open - .1 });
  add('riser', T.rush[0], { d: T.rush[1] - T.rush[0] }); add('flash', T.wipeIn - .1);
  for (let i = 0; i < 7; i++) add('pop', T.doors7 + i * .09, { v: .55, p: 1 + i * .06 });
  TAGS.forEach(([a, , s]) => add('type', a, { n: s.length, d: s.length / 24 }));
  add('scroll', T.scroll - .2); add('drip', T.drip); add('squeak', T.squeak);
  add('type', T.tagIAT, { n: 12, d: 12 / 20 });
  add('flash', T.wipeOut - .1); add('doorClose', 37.25);
  T.doors3.forEach((x, i) => add('fwump', x, { p: 1 + i * .18 }));
  add('slam', T.end, { v: .7 });
  return ev.sort((a, b) => a.t - b.t);
}

window.render = render; window.DUR = DUR; window.EV = events(); window.SUBS = SUBS;
for (const f of ['800 56px "Baloo 2"', '400 60px "Titan One"', '400 40px VT323']) await document.fonts.load(f);
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '10'));
window.READY = true;
