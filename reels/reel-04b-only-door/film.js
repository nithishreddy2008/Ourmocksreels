// The Only Door (OurMocks reel 4, remake) · Isometric People Scene · 1080×1920, 30 fps
// One continuous ground: a family-function courtyard → a road → a campus wall with three gates → an exam hall.
import { iso, tri, C, TOPS, LEGS, W, H, mix, hex, css, clamp, lerp, seg, ss, eo, eio, onPlane, quad, fillPoly, rect, tracePath,
  facet, phraseLayout, floorType, phraseBox, phraseWorld, drawPerson, drawSeated, font } from './kit.js';

// ---------- palette (paper ground, ink, OurMocks blue = the rule, terracotta campus, marigold markings) ----------
const P = {
  ground: '#EFE6D5', court: '#F3E3C8', courtEdge: '#E2A23A', road: '#E6DDCC', roadLine: '#E2A23A',
  terra: '#B5523B', terraLt: '#E3B9A8', hallFloor: '#F2E8D6', desk: '#C9A27E', chair: '#8C7A68',
  cream: '#F7EFE0', marigold: '#E2A23A', stage: '#E9D8BC', grille: '#3A3E3B', paperS: '#FFFDF7',
  meera: '#7A2232', saree: '#6F8F86',
};
const ACC = C.accent, ACCT = tri(ACC, .25, .2);

// ---------- timeline from the voice lengths ----------
export const VO_TEXT = [
  "CUET? That's just your backup, right?",
  'Stop calling CUET a backup.',
  "For B.Sc Maths at DU, it's the only door.",
  "And Maths isn't an add-on.",
  "It's a full paper of its own.",
  'So we built fifteen complete mock tests for Maths.',
  'On the real pattern.',
  'Every one checked by professors and PhD scholars.',
  'Comment MATHS for the free Maths PYQ guide.',
  'Backup? No. The only door.',
];
const VO_ID = ['a1', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9'];
export const VO = [0.15, 3.85, 6.2, 9.6, 11.4, 13.2, 16.25, 17.6, 21.3, 25.4];
export const VO_DUR = [3.57, 2.23, 3.23, 1.66, 1.65, 2.92, 1.17, 3.46, 3.86, 3.47];
export const DUR = 32.0;
const T = {
  STRIKE: 4.25, WALK0: 3.9, ARRIVE: 9.55, GATE_LIT: 8.15, GATE_OPEN: 8.9,
  CAM_HALL0: 9.85, CAM_HALL1: 11.0, LID0: 10.05, LIGHT0: 13.55, PROF0: 16.2, WIDE0: 21.0, WIDE1: 22.6,
  STEP0: 25.6, STEP1: 27.3, BRAND: 28.7,
};
export const TIMES = T;

// ---------- the world ----------
const WY = -8.6;                       // campus wall (its +y face)
const GX = [-3.4, 1.4, 6.2];           // gate centres: JEE · CUET · CUT-OFF
const GW = 2.2;                        // gate opening
const HALL = { x0: -4.4, x1: 4.4, y0: -23.5, y1: -13.4, h: 2.8 };
const COLS = [-3.4, -2.0, -0.6], ROWS = [-15.2, -17.0, -18.8, -20.6, -22.4];
const DESKS = []; ROWS.forEach((y, r) => COLS.forEach((x, c) => DESKS.push({ x, y, r, c, i: DESKS.length })));
const ORDER = DESKS.map(d => d.i);     // lit row by row from the front

// people
const REL = [];                        // seated relatives
{ const rowsX = [-2.6, -1.4, -0.2]; let n = 0;
  rowsX.forEach((x, ri) => { for (let k = 0; k < 7; k++) { const y = -0.2 + k * .8; if ((ri + k) % 5 === 3) continue; REL.push({ x, y, p: { top: TOPS[n % 4], legs: LEGS[n % 4], hairLong: n % 3 === 1, bun: n % 5 === 2, hair: n % 7 === 4 ? '#8B857C' : undefined } }); n++; } }); }
const MEERA = { h: 1.62, top: P.meera, legs: '#3E4450', hairLong: true, hairLen: .26 };
const AUNTY = { h: 1.58, top: '#B9824F', legs: '#59534A', skirt: P.saree, bun: true };
const PROFS = [0, 1, 2].map(i => ({ p: { h: 1.74, top: ['#8C8199', '#D3C29E', '#7F98AE'][i], legs: LEGS[i], hair: ['#8B857C', '#2A2624', '#A39C92'][i] }, x: COLS[i] + .72, y0: -13.9 - i * .5 }));

// ---------- floor type ----------
const PH = {
  hook: { x: 3.4, y: 5.2, t0: -9, t1: 99, scale: .6, dv: 1.55, indent: 0, lines: [[['CUET UG 2027 =', 'l']], [['BACKUP?', 'L']]] },
  door: { x: 4.6, y: -3.1, t0: 7.0, t1: 10.7, scale: .64, lines: [[['THE ONLY', 'L']], [['DOOR', 'LA']]] },
  maths: { x: 2.4, y: -14.5, t0: 10.35, t1: 13.15, scale: .85, dv: 1.0, indent: 0, lines: [[['MATHS', 'L']], [['A FULL PAPER', 'l']]] },
  mocks: { x: 2.4, y: -14.5, t0: 13.3, t1: 17.25, scale: .85, dv: 1.0, indent: 0, lines: [[['15', 'LA']], [['MOCK TESTS', 'l']]] },
  checked: { x: 2.4, y: -14.5, t0: 17.35, t1: 21.5, scale: .85, dv: 1.0, indent: 0, lines: [[['CHECKED', 'L']], [['EVERY TEST', 'l']]] },
  comment: { x: 1.0, y: -1.4, t0: 22.0, t1: 99, scale: 1, dv: 1.55, indent: 0, lines: [[['COMMENT', 'l']], [['MATHS', 'LA']]] },
  brand: { x: 4.5, y: -2.5, t0: 29.0, t1: 99, scale: .6, dv: 1.6, indent: 0, lines: [[['OurMocks', 'L']], [['ourmocks.com', 'l']]] },
};
const LAY = {}; for (const k in PH) LAY[k] = phraseLayout(PH[k]);

// ---------- people positions ----------
const MPATH = [[1.4, 1.35], [1.4, WY + .45]];
const WALK_V = (MPATH[0][1] - MPATH[1][1]) / (T.ARRIVE - T.WALK0);
function meeraAt(t) {
  if (t < T.WALK0) return { x: 1.4, y: 1.35, walking: false, phase: 0 };
  if (t < T.ARRIVE) { const d = (t - T.WALK0) * WALK_V; return { x: 1.4, y: 1.35 - d, walking: true, phase: d / .72 * Math.PI }; }
  if (t < T.STEP0) return { x: 1.4, y: WY + .45, walking: false, phase: 0 };
  const u = seg(t, T.STEP0, T.STEP1), d = 2.1 * u; return { x: 1.4, y: WY + .45 - d, walking: u > 0 && u < 1, phase: d / .72 * Math.PI };
}
const PV = 1.8, profY = (pr, t) => pr.y0 - Math.max(0, t - T.PROF0) * PV;

// ---------- camera ----------
const camOf = (tx, ty, k, sy = 860) => ({ x: tx, y: ty, z: (sy - H / 2) / k, k });
const KEY = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) });
const CK = {
  open: camOf(1.9, 1.3, 84, 880), push: camOf(1.9, 1.1, 88, 880),
  hall: camOf(0.4, -18.6, 64, 880), hallIn: camOf(0.3, -18.8, 68, 880),
  wide: camOf(2.6, -5.6, 80, 840), wideEnd: camOf(2.6, -5.8, 84, 840),
};
export function camAt(t) {
  if (t < T.WALK0) return KEY(CK.open, CK.push, ss(seg(t, 0, T.WALK0)));
  if (t < T.CAM_HALL0) { // follow Meera up the road, leading toward the gate
    const m = meeraAt(t), u = ss(seg(t, T.WALK0, T.WALK0 + 1.4));
    const f = camOf(2.2, m.y - 1.6, 80, 840); return KEY(CK.push, f, u);
  }
  if (t < T.WIDE0) {
    const m = meeraAt(T.CAM_HALL0), f = camOf(2.2, m.y - 1.6, 80, 840);
    if (t < T.CAM_HALL1) return KEY(f, CK.hall, eio(seg(t, T.CAM_HALL0, T.CAM_HALL1)));
    return KEY(CK.hall, CK.hallIn, ss(seg(t, T.CAM_HALL1, T.WIDE0)));
  }
  if (t < T.WIDE1) return KEY(CK.hallIn, CK.wide, eio(seg(t, T.WIDE0, T.WIDE1)));
  return KEY(CK.wide, CK.wideEnd, ss(seg(t, T.WIDE1, DUR)));
}

// ---------- drawing helpers ----------
const floorRect = (g, x0, x1, y0, y1, col, a = 1, z = 0) => fillPoly(g, quad(rect(x0, x1, y0, y1), z), col, a);
const lineW = (g, pts, col, w, z = 0, a = 1) => { g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w * iso.cam.k; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => { const s = iso.P(p[0], p[1], z); i ? g.lineTo(...s) : g.moveTo(...s); }); g.stroke(); g.restore(); };
const fp = (x, y, z, h) => -(z + h / 2);   // sort a solid by its footprint

function ground(g, t) {
  g.fillStyle = P.ground; g.fillRect(0, 0, W, H);
  // faint slab grid
  g.save(); g.globalAlpha = .35; g.strokeStyle = '#E2D8C4'; g.lineWidth = 1;
  for (let x = -14; x <= 14; x += 2) { const a = iso.P(x, 9, 0), b = iso.P(x, -26, 0); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  for (let y = -26; y <= 9; y += 2) { const a = iso.P(-14, y, 0), b = iso.P(14, y, 0); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  g.restore();
  // courtyard dhurrie with a marigold border
  floorRect(g, -5.6, 3.0, -1.0, 5.6, P.court);
  g.save(); g.strokeStyle = P.courtEdge; g.lineWidth = .07 * iso.cam.k; g.beginPath(); quad(rect(-5.45, 2.85, -.85, 5.45), .002).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); g.restore();
  // road to the gate
  floorRect(g, .2, 2.6, WY, -1.0, P.road);
  lineW(g, [[.28, -1.0], [.28, WY]], P.roadLine, .05, .002); lineW(g, [[2.52, -1.0], [2.52, WY]], P.roadLine, .05, .002);
  // campus ground inside the wall
  floorRect(g, -9, 9.5, -22, WY - .4, '#ECE3D2');
  // stand-here stretch in front of the CUET gate (the rule)
  const lit = ss(seg(t, T.GATE_LIT, T.GATE_LIT + .5));
  if (lit > 0) { const m = meeraAt(t), y1 = lerp(-1.0, m.y, 0); floorRect(g, .35, 2.45, WY + .05, lerp(WY + .05, -1.0, ss(seg(t, T.GATE_LIT, T.GATE_LIT + .9))), ACC, .16 * lit * (1 - ss(seg(t, 11, 12))), .003); }
}

// courtyard: a low stage, chairs in rows, seated relatives, Aunty and Meera standing
function courtyard(g, t) {
  iso.box(-5.3, -2.6, 0, 1.3, 5.2, .45, tri(P.stage), { bias: fp(0, 0, 0, .45) });
  iso.box(-5.55, -2.4, 0, .18, 4.8, 2.4, tri(P.marigold, .2, .22), { bias: fp(0, 0, 0, 2.4) });
  for (let k = 0; k < 6; k++) iso.sphere(-5.42, -2.1 + k * .85, 2.4, .16, tri('#F0C24E'), { hi: false });
  REL.forEach((r, i) => {
    iso.box(r.x - .22, r.y - .22, 0, .44, .44, .45, tri(P.cream), { bias: fp(0, 0, 0, .45) });
    iso.bill(r.x + .02, r.y, 0, gg => drawSeated(gg, r.p), { r: 2 });
    iso.box(r.x + .2, r.y - .22, .0, .08, .44, .86, tri(P.cream, .15, .18), { bias: -.43 });
    globalThis.__POS?.push({ i: 100 + i, k: 's', x: r.x, y: r.y, a: 1 });
  });
  // Aunty, a step behind Meera on her left, asking
  iso.bill(1.55, 2.55, 0, gg => drawPerson(gg, AUNTY, {}), { r: 2 });
  globalThis.__POS?.push({ i: 1, k: 's', x: 1.55, y: 2.55, a: 1 });
}
function meera(g, t) {
  const m = meeraAt(t);
  iso.bill(m.x, m.y, 0, gg => drawPerson(gg, MEERA, { walking: m.walking, phase: m.phase }), { r: 2 });
  globalThis.__POS?.push({ i: 0, k: 'w', x: m.x, y: m.y, a: 1 });
}

// campus wall with three gates; only CUET lights and opens
const SIGNS = [['JEE MAIN', '2027'], ['CUET UG', '2027'], ['12th', 'CUT-OFF']];
const TREES = [[-1.9, -11.0, 1.0], [-6.8, -11.6, 1.15], [5.9, -11.0, .95], [8.2, -12.6, 1.1], [-8.4, -13.8, .9]];
function trees() { for (const [x, y, s] of TREES) { iso.box(x - .09, y - .09, 0, .18, .18, 1.3 * s, tri('#7A5A44'), { bias: fp(0, 0, 0, 1.3 * s) }); iso.sphere(x, y, 1.3 * s + .75 * s, .85 * s, tri('#8AA27A', .2, .22), { hi: false, bias: -(1.3 * s + .75 * s) + .1 }); } }
function wall(g, t) {
  const wh = 1.05, th = .4, y0 = WY - th;
  const edges = [-9]; GX.forEach(x => edges.push(x - GW / 2 - .3, x + GW / 2 + .3)); edges.push(9.5);
  for (let i = 0; i < edges.length; i += 2) iso.box(edges[i], y0, 0, edges[i + 1] - edges[i], th, wh, tri(P.terraLt, .2, .2), { bias: fp(0, 0, 0, wh) });
  const lit = ss(seg(t, T.GATE_LIT, T.GATE_LIT + .5)), open = eio(seg(t, T.GATE_OPEN, T.GATE_OPEN + 1.1));
  GX.forEach((gx, i) => {
    const xl = gx - GW / 2 - .3, xr = gx + GW / 2;
    iso.box(xl, y0 - .05, 0, .3, th + .1, 3.0, tri(P.terra), { bias: fp(0, 0, 0, 3.0) });
    iso.box(xr, y0 - .05, 0, .3, th + .1, 3.0, tri(P.terra), { bias: fp(0, 0, 0, 3.0) });
    const isC = i === 1, c = isC ? hex(mix(P.terra, ACC, lit)) : P.terra;
    iso.box(xl, y0 - .05, 2.45, GW + .6, th + .1, .62, tri(c), { bias: fp(0, 0, 2.45, .62) + 1.2, decal: () => onPlane(g, xl, WY + .05, 2.45 + .62, 'xz', g2 => {
      g2.font = font(700, .27, 'Newsreader'); g2.textAlign = 'center'; g2.textBaseline = 'middle';
      g2.fillStyle = isC ? hex(mix('#FFF7EA', '#FFFFFF', lit)) : '#FFF3E6'; g2.fillText(SIGNS[i][0], (GW + .6) / 2, .2); g2.fillText(SIGNS[i][1], (GW + .6) / 2, .46);
    }) });
    // gate leaves: two grille leaves hinged on the pillars; the CUET pair swings in (away from the camera)
    const a = isC ? open * 1.35 : 0;
    for (const side of [-1, 1]) {
      const hx = side < 0 ? gx - GW / 2 : gx + GW / 2, L = GW / 2 - .02;
      const dx = Math.cos(side < 0 ? -a : Math.PI + a) * L, dy = Math.sin(side < 0 ? -a : Math.PI + a) * L;
      const ex = hx + dx, ey = WY - th / 2 + dy, mx = (hx + ex) / 2, my = (WY - th / 2 + ey) / 2;
      iso.add(mx + my + 1.1, () => {
        const yh = WY - th / 2, col = isC ? hex(mix(P.grille, ACC, lit * .85)) : P.grille;
        for (let b = 0; b <= 6; b++) { const f = b / 6, bx = lerp(hx, ex, f), by = lerp(yh, ey, f); const p0 = iso.P(bx, by, .05), p1 = iso.P(bx, by, 2.2); g.save(); g.strokeStyle = col; g.lineWidth = .045 * iso.cam.k; g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke(); g.restore(); }
        for (const z of [.15, 1.1, 2.15]) { const p0 = iso.P(hx, yh, z), p1 = iso.P(ex, ey, z); g.save(); g.strokeStyle = col; g.lineWidth = .06 * iso.cam.k; g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke(); g.restore(); }
      });
    }
  });
}

// exam hall: walls (near walls drop to a parapet as the lid comes off), 15 desks, papers, professors
function hall(g, t) {
  const { x0, x1, y0, y1, h } = HALL, lid = eio(seg(t, T.LID0, T.LID0 + 1.25)), glide = eio(seg(t, T.LID0 + 1.0, T.LID0 + 1.9));
  const nearH = lerp(h, .8, ss(seg(t, T.LID0 + .25, T.LID0 + 1.1)));
  const WT = tri(P.terraLt, .2, .2);
  iso.add(-1e3 + 1, () => floorRect(g, x0, x1, y0, y1, P.hallFloor, 1, .004));
  // far walls (full height, windows)
  iso.box(x0 - .25, y0 - .25, 0, .25, y1 - y0 + .25, h, WT, { bias: fp(0, 0, 0, h) - 30, decal: () => { onPlane(g, x0, -22.0, 2.2, 'yz', g2 => { g2.fillStyle = '#CFE0E8'; g2.fillRect(0, 0, 1.0, 1.1); }); } });
  iso.box(x0 - .25, y0 - .25, 0, x1 - x0 + .5, .25, h, WT, { bias: fp(0, 0, 0, h) - 30, decal: () => { for (let k = 0; k < 3; k++) onPlane(g, x0 + .8 + k * 2.8, y0, 2.2, 'xz', g2 => { g2.fillStyle = '#CFE0E8'; g2.fillRect(0, 0, 1.4, 1.1); }); } });
  // board on the far wall
  iso.add(x0 + (y0 + y1) / 2 - 20, () => onPlane(g, x0 + .01, -14.6, 2.4, 'yz', g2 => { g2.fillStyle = '#2F3B36'; g2.fillRect(0, 0, 6.2, 1.3); g2.font = font(600, .38, 'Newsreader'); g2.fillStyle = '#EDE6D6'; g2.textBaseline = 'middle'; g2.fillText('CUET UG 2027 · MATHEMATICS', .3, .66); }));
  // desks, papers, ticks
  for (const d of DESKS) {
    const k = ORDER.indexOf(d.i), tl = T.LIGHT0 + k * .14, on = ss(seg(t, tl, tl + .25));
    iso.box(d.x - .45, d.y - .3, 0, .9, .6, .74, tri(P.desk), { bias: fp(0, 0, 0, .74) });
    iso.box(d.x + .5, d.y - .2, 0, .4, .4, .44, tri(P.chair), { bias: fp(0, 0, 0, .44) });
    if (on > 0) iso.add(d.x + d.y + .8, () => {
      const pts = quad(rect(d.x - .32, d.x + .22, d.y - .2, d.y + .2), .745);
      fillPoly(g, pts, P.paperS, on); g.save(); g.globalAlpha = on; g.strokeStyle = ACC; g.lineWidth = .035 * iso.cam.k; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); g.restore();
      for (let l = 0; l < 4; l++) lineW(g, [[d.x - .24 + l * .1, d.y + .12], [d.x - .24 + l * .1, d.y - .12]], '#B9B2A4', .015, .748, on);
      const pr = PROFS[d.c], tk = ss(seg(profY(pr, t), d.y + .5, d.y + .1)) * (t > T.PROF0 ? 1 : 0);
      if (tk > 0) { g.save(); g.strokeStyle = ACC; g.lineWidth = .06 * iso.cam.k; g.lineCap = 'round'; g.lineJoin = 'round'; tracePath(g, [iso.P(d.x - .02, d.y + .1, .75), iso.P(d.x + .1, d.y + .02, .75), iso.P(d.x - .16, d.y - .14, .75)], tk); g.restore(); }
    });
  }
  // professors walk the aisles once the papers are down
  PROFS.forEach((pr, i) => { const y = profY(pr, t), w = t > T.PROF0 && y > -23; iso.bill(pr.x, Math.max(y, -23), 0, gg => drawPerson(gg, pr.p, { walking: w, phase: (y - pr.y0) / .72 * Math.PI }), { r: 2 }); globalThis.__POS?.push({ i: 10 + i, k: w ? 'w' : 's', x: pr.x, y: Math.max(y, -23), a: 1 }); });
  // near walls (+x and +y faces): full height with the roof on, a parapet once it is off
  iso.box(x1, y0 - .25, 0, .25, y1 - y0 + .5, nearH, WT, { bias: fp(0, 0, 0, nearH) + 2 });
  iso.box(x0 - .25, y1, 0, x1 - x0 + .5, .25, nearH, WT, { bias: fp(0, 0, 0, nearH) + 2, decal: () => { if (nearH > 2.2) onPlane(g, -.9, y1 + .25, 2.1, 'xz', g2 => { g2.fillStyle = '#7A3A2B'; g2.fillRect(0, 0, 1.6, 2.1); }); } });
  // the lid: hinged on its far (−y) edge, turns paper side up, then glides away
  if (glide < 1) {
    const ang = lid * Math.PI * .92, gy = -glide * 14, a = 1 - glide;
    const hz = h + .02, P3 = (x, yy) => { const r = yy - y0; return [x, y0 + Math.cos(ang) * r + gy, hz + Math.sin(ang) * r]; };
    const pts = [P3(x0 - .35, y0 - .1), P3(x1 + .35, y0 - .1), P3(x1 + .35, y1 + .35), P3(x0 - .35, y1 + .35)];
    iso.add(lid > .02 ? x0 + y0 + 60 : 999, () => { g.save(); g.globalAlpha = a; const up = ang > Math.PI / 2; facet(g, pts, up ? tri('#F6EEDF') : tri('#E2A68C', .25, .2), { both: true, out: up ? [0, 1, -1] : [0, 0, 1] }); g.restore(); });
  }
}

// ---------- subtitles (English, one cue per line, lower safe area, clear of the right rail) ----------
const CUES = VO_TEXT.map((s, i) => ({ s, t0: VO[i] - .05, t1: Math.min(VO[i] + VO_DUR[i] + .2, (VO[i + 1] ?? 99) - .06) }));
const SUBX = 470, SUBMAX = 700, SUBY = 1420, SUBF = 40;
function wrap(g, s) { const w = s.split(' '), out = []; let cur = ''; for (const x of w) { const n = cur ? cur + ' ' + x : x; if (g.measureText(n).width > SUBMAX && cur) { out.push(cur); cur = x; } else cur = n; } out.push(cur); return out; }
function subBox(g, s) { g.save(); g.font = font(500, SUBF, 'Newsreader'); const L = wrap(g, s), w = Math.max(...L.map(l => g.measureText(l).width)); g.restore(); const hh = L.length * SUBF * 1.25 + 26; return { L, x0: SUBX - w / 2 - 22, x1: SUBX + w / 2 + 22, y0: SUBY - hh, y1: SUBY }; }
function subtitles(g, t) {
  for (const c of CUES) { if (t < c.t0 || t >= c.t1) continue;
    const b = subBox(g, c.s); g.save(); g.fillStyle = 'rgba(250,245,236,.9)'; g.beginPath(); g.roundRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 8); g.fill();
    g.font = font(500, SUBF, 'Newsreader'); g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    b.L.forEach((l, i) => g.fillText(l, SUBX, b.y0 + 13 + SUBF * 1.02 + i * SUBF * 1.25)); g.restore(); }
}

// ---------- render ----------
let STRIKE_PTS = null;
export function render(g, t, Q) {
  iso.g = g; iso.cam = camAt(t);
  ground(g, t);
  // floor type that lies on open ground
  const show = k => { if (!Q.has('notype')) floorType(g, t, PH[k], LAY[k]); };
  show('hook'); show('door'); show('comment'); show('brand');
  // strike through BACKUP? (the accent marks the rule)
  const st = eo(seg(t, T.STRIKE, T.STRIKE + .45));
  if (st > 0) { const L = LAY.hook.filter(c => c.li === 1), P0 = PH.hook, v = P0.x + L[0].v - L[0].size * .38;
    const ya = P0.y - L[0].u + .15, yb = P0.y - L[L.length - 1].u - L[L.length - 1].cw - .15;
    g.save(); g.strokeStyle = ACC; g.lineWidth = .11 * iso.cam.k; g.lineCap = 'round'; tracePath(g, [iso.P(v, ya, .01), iso.P(v, yb, .01)], st); g.restore(); }
  courtyard(g, t); meera(g, t); wall(g, t); trees(); hall(g, t);
  // hall floor type: queued just above the hall floor, so walls, desks, people and the lid sort over it
  if (!Q.has('notype')) iso.add(-1e3 + 2, () => { floorType(g, t, PH.maths, LAY.maths); floorType(g, t, PH.mocks, LAY.mocks); floorType(g, t, PH.checked, LAY.checked); });
  iso.flush();
  if (!Q.has('nosub')) subtitles(g, t);
}

// ---------- readcheck ----------
export function texts(t) {
  iso.cam = camAt(t); const out = [];
  for (const k in PH) { const P0 = PH[k], L = LAY[k]; if (t < L[0].tc || t >= P0.t1) continue;
    for (const li of [...new Set(L.map(c => c.li))]) out.push({ id: `${k}.${li}`, text: L.filter(c => c.li === li).map(c => c.ch).join(''), ...phraseBox(P0, L, li) }); }
  return out;
}
export const CUE_LIST = CUES;
export const subtitleBoxes = g => CUES.map(c => subBox(g, c.s));

// ---------- sound cues ----------
export function events() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  E(0, 'timeline', { T, VO, VO_DUR, DUR });
  E(T.STRIKE, 'strike'); E(T.WALK0, 'walk_start'); E(T.ARRIVE, 'walk_stop');
  E(T.GATE_LIT, 'gate_lit'); E(T.GATE_OPEN, 'gate_open');
  E(T.LID0, 'lid_open'); E(T.LID0 + 1.25, 'lid_rest');
  ORDER.forEach((d, k) => E(T.LIGHT0 + k * .14, 'desk', { k }));
  E(T.PROF0, 'walk_start');
  DESKS.forEach(d => { const pr = PROFS[d.c]; const ts = T.PROF0 + (pr.y0 - (d.y + .3)) / PV; if (ts < DUR) E(ts, 'tick', { c: d.c }); });
  E(T.WIDE0, 'pull'); E(T.STEP0, 'walk_start'); E(T.STEP1, 'walk_stop'); E(T.BRAND, 'brand');
  for (const k of Object.keys(PH)) LAY[k].forEach((c, i) => { if (c.tc > 0) E(c.tc, 'char', { p: k, i, big: c.size >= 1.0, acc: c.col === C.accent }); });
  VO.forEach((v, i) => E(v, 'vo', { id: VO_ID[i], dur: VO_DUR[i] }));
  return ev.sort((a, b) => a.t - b.t);
}
