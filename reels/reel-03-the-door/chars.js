// chars.js — the cast of "The Door": Papa, Meera, and a petri-dish microbe. Original designs.
// Upper-body rigs: origin at the table line under the character's chest, y up is negative. face = 1 turned toward +x, -1 mirrored.
// Face parts (eye, mouth, hand) follow the engine's parametric approach.
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot } from './toon.js';

export const PAL = {
  skinP: '#c98b5e', skinPs: '#a86e46', hairP: '#3a3340', shirt: '#e0a93b', shirtS: '#b9852a',
  skinM: '#b87a52', skinMs: '#96603d', hairM: '#241a22', hood: '#8e2c48', hoodS: '#6c1f36', string: '#f2e6cf',
  coat: '#f4f1ea', coatS: '#d3ccbd', white: '#ffffff', mouthIn: '#4a1a2a', tongue: '#e8637a',
  frame: '#2a2230', lens: '#d8ecff', rice: '#fbf8ef', riceS: '#e3dccb', gold: '#f2b33d',
  microbe: '#f46a5e', microbeS: '#c94a40', glass: 'rgba(220,240,255,.45)',
};

// —— face parts ——
export function eye(cx, cy, rx, ry, { lid = 0, look = [0, 0], pupil = 5, skin = PAL.skinP, closed = false, lw = 6, jitter = 0 } = {}) {
  if (closed) { stroke(arc(cx, cy + ry * .15, rx * .8, ry * .45, Math.PI * .1, Math.PI * .9, 14), lw); return; }
  shape(ell(cx, cy, rx, ry, 36), {
    fill: PAL.white, lw, shade: () => {
      dot(cx + look[0] * rx * .55 + jitter, cy + look[1] * ry * .5, pupil);
      if (lid > 0) {
        const yl = cy - ry + lid * 2 * ry;
        fillOnly([[cx - rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, yl], [cx - rx * 1.3, yl + ry * .08]], skin, { boil: .5 });
        stroke([[cx - rx * 1.2, yl + ry * .08], [cx + rx * 1.2, yl]], lw);
      }
    }
  });
}
// brow: k > 0 worried (inner end up), k < 0 cross (inner end down); lift raises both
export function brow(cx, cy, w, side, { k = 0, lift = 0, lw = 9, col = INK } = {}) {
  const inner = [cx - side * w * .5, cy - lift - k * 16], outer = [cx + side * w * .5, cy - lift + k * 6];
  stroke(quad(inner, [cx, cy - lift - 10], outer, 8), lw, { line: col });
}
export function mouth(cx, cy, mw, { o = 0, w = 1, sm = 0, lw = 6 } = {}) {
  const hw = mw * w / 2, k = mw * .22, lc = [cx - hw, cy - sm * k], rc = [cx + hw, cy - sm * k];
  if (o < .07) { stroke(quad(lc, [cx, cy + sm * k * 1.2], rc, 12), lw); return; }
  const h = o * mw * .62;
  const up = quad(lc, [cx, cy - h * .25 + sm * k * .4], rc, 12), dn = quad(rc, [cx, cy + h + sm * k * .6], lc, 14);
  shape([...up, ...dn], {
    fill: PAL.mouthIn, lw, shade: () => {
      if (o > .22) fillOnly(rect(cx - hw * 1.2, cy - h, hw * 2.4, h * .32 + 6), PAL.white, { boil: .3 });
      fillOnly(ell(cx + hw * .15, cy + h * .95, hw * .6, h * .45, 20), PAL.tongue, { boil: .3 });
    }
  });
}
export function hand(x, y, ang, r, col, { fist = false, lw = 6 } = {}) {
  push(); translate(x, y); rotate(ang);
  const pts = fist ? spline([[-r * .6, -r * .8], [r * .7, -r * .9], [r * 1.1, -r * .1], [r * .8, r * .8], [-r * .5, r * .9], [-r * .9, 0]])
    : spline([[-r * .5, -r * .85], [r * .5, -r * 1.05], [r * 1.35, -r * .75], [r * 1.05, -r * .3], [r * 1.5, -r * .1], [r * 1.1, r * .3], [r * 1.35, r * .7], [r * .6, r * .95], [-r * .6, r * .8], [-r * .95, 0]]);
  shape(pts, { fill: col, lw });
  stroke([[r * .2, -r * .15], [r * .75, -r * .45]], lw * .6);
  pop();
}
export const sweat = (x, y, s = 1) => shape(spline([[x, y - 18 * s], [x + 10 * s, y + 4 * s], [x, y + 13 * s], [x - 10 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });

// —— props ——
export function riceBall(x, y, r = 30) {
  shape(spline([[x - r, y], [x - r * .7, y - r * .9], [x + r * .2, y - r * 1.05], [x + r, y - r * .3], [x + r * .8, y + r * .7], [x - r * .3, y + r * .9]]), {
    fill: PAL.rice, lw: 5, shade: () => fillOnly(ell(x + r * .5, y + r * .3, r * .5, r * .5), PAL.riceS, { boil: .3 })
  });
  for (let i = 0; i < 4; i++) stroke([[x - 12 + i * 8, y - 8 + (i % 2) * 10], [x - 6 + i * 8, y - 10 + (i % 2) * 10]], 3);
}
export function pipette(x, y, a = 0) {
  push(); translate(x, y); rotate(a);
  shape(rr(-9, -10, 18, 120, 8), { fill: PAL.glass, lw: 5 });
  shape(ell(0, -30, 22, 30), { fill: PAL.microbe, lw: 6 });
  pop();
}
export function scrollProp(x, y, s = 1) {
  push(); translate(x, y); scale(s);
  shape(rect(-80, -55, 160, 110), { fill: '#fff6dc', lw: 6, shade: () => fillOnly(rect(-80, 30, 160, 30), '#efe2bd', { boil: .3 }) });
  shape(ell(-80, 0, 16, 62), { fill: PAL.gold, lw: 6 }); shape(ell(80, 0, 16, 62), { fill: PAL.gold, lw: 6 });
  for (let i = 0; i < 3; i++) stroke([[-52, -24 + i * 22], [52 - i * 18, -24 + i * 22]], 4);
  shape(ell(30, 32, 16, 16), { fill: PAL.microbe, lw: 4 });
  pop();
}

// —— Papa ——
// P: {x, y, s, face, lid, look, jitter, brow:{k,lift}, mouth:{o,w,sm}, armR:{h:[x,y], bend}, armL, hold:'rice'|'pipette', fistL, sweat, coat, tilt, sq, closed}
export function papa(P) {
  const f = P.face ?? 1, coat = P.coat;
  push(); translate(P.x, P.y); scale((P.s ?? 1) * f, (P.s ?? 1) * (P.sq ?? 1));
  const body = coat ? PAL.coat : PAL.shirt, bodyS = coat ? PAL.coatS : PAL.shirtS;
  // arms behind the torso first (back arm = L)
  const arm = (side, A, holdKind) => {
    const sh = [side * 150, -262], h = A.h;
    shape(noodle(sh, h, A.bend ?? side * 20, 64, 46), { fill: body, lw: 7, shade: () => fillOnly(rect(side > 0 ? 0 : -400, -300, 400, 400), 'rgba(0,0,0,0)') });
    if (holdKind === 'rice') { hand(h[0], h[1], -1.2, 26, PAL.skinP); riceBall(h[0] + 6, h[1] - 38, 30); }
    else if (holdKind === 'pipette') { pipette(h[0], h[1] - 70, .15); hand(h[0], h[1], -1.3, 26, PAL.skinP, { fist: true }); }
    else hand(h[0], h[1], side > 0 ? -.2 : Math.PI + .2, 26, PAL.skinP, { fist: !!(side < 0 ? P.fistL : P.fistR) });
  };
  arm(-1, P.armL || { h: [-140, -20], bend: 18 }, P.holdL);
  // torso
  shape(spline([[-175, 30], [-168, -200], [-140, -285], [0, -305], [140, -285], [168, -200], [175, 30]]), {
    fill: body, lw: 7, shade: () => fillOnly(rect(60, -320, 200, 380), bodyS, { boil: .3 })
  });
  if (coat) { stroke([[-40, -295], [-6, -150], [-30, 30]], 6); stroke([[40, -295], [6, -150], [30, 30]], 6); shape(rr(70, -200, 60, 50, 6), { fill: PAL.coatS, lw: 5 }); }
  else { shape([[-46, -300], [0, -250], [46, -300], [30, -318], [-30, -318]], { fill: PAL.shirtS, lw: 6 }); for (let i = 0; i < 3; i++) dot(0, -220 + i * 70, 6); }
  // neck + head
  push(); translate(0, -330); rotate(P.tilt || 0);
  shape(rr(-44, -20, 88, 60, 20), { fill: PAL.skinP, lw: 7 });
  // ears
  shape(ell(-128, -95, 22, 30), { fill: PAL.skinP, lw: 6 }); shape(ell(128, -95, 22, 30), { fill: PAL.skinP, lw: 6 });
  shape(spline([[-125, -40], [-130, -150], [-80, -225], [0, -242], [80, -225], [130, -150], [125, -40], [70, 8], [0, 18], [-70, 8]]), {
    fill: PAL.skinP, lw: 7, shade: () => fillOnly(ell(90, -60, 60, 120), PAL.skinPs, { boil: .3 })
  });
  // side hair tufts (bald top)
  shape(spline([[-132, -150], [-110, -186], [-96, -150], [-104, -110], [-128, -104]]), { fill: PAL.hairP, lw: 6 });
  shape(spline([[132, -150], [110, -186], [96, -150], [104, -110], [128, -104]]), { fill: PAL.hairP, lw: 6 });
  // glasses pushed up on the forehead
  for (const gx of [-40, 40]) shape(ell(gx, -196, 30, 22), { fill: PAL.lens, lw: 6 });
  stroke([[-10, -196], [10, -196]], 6);
  const fx = 10;   // features shift slightly to the facing side (3/4 view)
  const B = P.brow || { k: .6, lift: 6 };
  brow(fx - 46, -150, 58, -1, { k: B.k, lift: B.lift, lw: 10 }); brow(fx + 46, -150, 58, 1, { k: B.k, lift: B.lift, lw: 10 });
  const ek = { lid: P.lid ?? .1, look: P.look || [0, 0], skin: PAL.skinP, jitter: P.jitter || 0, closed: P.closed, pupil: P.pupil ?? 5.5 };
  eye(fx - 38, -110, 36, 42, ek); eye(fx + 38, -110, 36, 42, ek);
  shape(ell(fx + 8, -62, 26, 22), { fill: PAL.skinP, lw: 6, shade: () => fillOnly(ell(fx + 22, -56, 14, 14), PAL.skinPs, { boil: .3 }) });   // nose
  const M = P.mouth || { o: 0, w: 1, sm: 0 };
  mouth(fx + 4, -10, 58, M);
  // moustache (drawn over the top lip)
  shape(spline([[fx - 62, -22], [fx - 40, -46], [fx + 4, -38], [fx + 48, -46], [fx + 70, -22], [fx + 40, -30], [fx + 4, -26], [fx - 34, -30]]), { fill: PAL.hairP, lw: 6 });
  if (P.sweat) { sweat(fx + 110, -150 + (P.sweat * 30 % 30), 1); sweat(fx - 112, -120, .8); }
  pop();
  // front arm (R)
  arm(1, P.armR || { h: [140, -20], bend: -18 }, P.holdR);
  pop();
}

// —— Meera ——
// M: {x, y, s, face, lid, look, brow, mouth, armR, armL, holdR:'scroll', knock (0..1), coat, tilt, sq, pony (sway)}
export function meera(M) {
  const f = M.face ?? 1, coat = M.coat;
  push(); translate(M.x, M.y); scale((M.s ?? 1) * f, (M.s ?? 1) * (M.sq ?? 1));
  const body = coat ? PAL.coat : PAL.hood, bodyS = coat ? PAL.coatS : PAL.hoodS;
  const arm = (side, A, holdKind) => {
    const sh = [side * 118, -272], h = A.h;
    shape(noodle(sh, h, A.bend ?? side * 18, 58, 42), { fill: body, lw: 7 });
    if (holdKind === 'scroll') scrollProp(h[0], h[1] - 70, .9);
    hand(h[0], h[1], A.ang ?? (side > 0 ? -.3 : Math.PI + .3), 23, PAL.skinM, { fist: !!A.fist });
  };
  arm(-1, M.armL || { h: [-110, -18], bend: 16 }, M.holdL);
  // ponytail behind the head
  push(); translate(0, -560); rotate(-.5 + (M.pony || 0));
  shape(spline([[-30, 0], [-60, -90], [-30, -190], [20, -210], [10, -120], [30, 0]]), { fill: PAL.hairM, lw: 7 });
  pop();
  // hood (behind the neck)
  if (!coat) shape(spline([[-130, -270], [-110, -330], [0, -350], [110, -330], [130, -270], [0, -290]]), { fill: PAL.hoodS, lw: 7 });
  // torso
  shape(spline([[-150, 30], [-142, -200], [-118, -290], [0, -310], [118, -290], [142, -200], [150, 30]]), {
    fill: body, lw: 7, shade: () => fillOnly(rect(50, -330, 200, 380), bodyS, { boil: .3 })
  });
  if (coat) { stroke([[-34, -300], [-6, -160], [-26, 30]], 6); stroke([[34, -300], [6, -160], [26, 30]], 6); }
  else { stroke([[-26, -290], [-30, -190]], 5, { line: PAL.string }); stroke([[26, -290], [30, -190]], 5, { line: PAL.string }); shape(rr(-90, -120, 180, 90, 20), { fill: bodyS, lw: 6 }); }
  push(); translate(0, -330); rotate(M.tilt || 0);
  shape(rr(-36, -20, 72, 60, 18), { fill: PAL.skinM, lw: 7 });
  shape(spline([[-104, -60], [-110, -160], [-70, -240], [0, -258], [70, -240], [110, -160], [104, -60], [60, 6], [0, 16], [-60, 6]]), {
    fill: PAL.skinM, lw: 7, shade: () => fillOnly(ell(78, -70, 50, 110), PAL.skinMs, { boil: .3 })
  });
  // hair cap with a side parting
  shape(spline([[-112, -120], [-110, -210], [-50, -262], [30, -266], [100, -226], [114, -130], [92, -172], [40, -214], [-30, -200], [-90, -160]]), { fill: PAL.hairM, lw: 7 });
  dot(-108, -78, 7, PAL.gold); dot(108, -78, 7, PAL.gold);   // ear studs
  const fx = 10, B = M.brow || { k: 0, lift: 0 };
  brow(fx - 40, -158, 46, -1, { k: B.k, lift: B.lift, lw: 8 }); brow(fx + 40, -158, 46, 1, { k: B.k, lift: B.lift, lw: 8 });
  const ek = { lid: M.lid ?? .5, look: M.look || [0, 0], skin: PAL.skinM, closed: M.closed, pupil: 5 };
  eye(fx - 34, -116, 31, 37, ek); eye(fx + 34, -116, 31, 37, ek);
  stroke(quad([fx + 6, -96], [fx + 18, -64], [fx + 2, -58], 8), 6);   // nose
  const Mo = M.mouth || { o: 0, w: .8, sm: -.1 };
  mouth(fx + 2, -24, 46, Mo);
  pop();
  arm(1, M.armR || { h: [110, -18], bend: -16 }, M.holdR);
  pop();
}

// —— the microbe (lab world): a coin-sized blob in a petri dish, one eye, four cilia ——
export function microbe(x, y, t, { look = [0, 0], blink = false, squash = 0, s = 1 } = {}) {
  push(); translate(x, y); scale(s);
  shape(ell(0, 10, 120, 34), { fill: PAL.glass, lw: 6 });   // dish
  const sq = 1 - squash * .25, w = 1 + squash * .2, k = Math.floor(t * 12);
  for (let i = 0; i < 4; i++) { const a = -2.6 + i * .55, wav = Math.sin(k * 1.3 + i) * 10; stroke(quad([Math.cos(a) * 40 * w, -20 + Math.sin(a) * 30 * sq], [Math.cos(a) * 62 + wav, -32 + Math.sin(a) * 50], [Math.cos(a) * 76 * w, -26 + Math.sin(a) * 64 * sq], 8), 5); }
  shape(spline([[-52 * w, 4], [-46 * w, -40 * sq], [0, -58 * sq], [46 * w, -40 * sq], [52 * w, 4], [0, 14]]), {
    fill: PAL.microbe, lw: 6, shade: () => fillOnly(ell(30, -10, 30, 40), PAL.microbeS, { boil: .3 })
  });
  eye(0, -24 * sq, 20, blink ? 2 : 22, { look, skin: PAL.microbe, pupil: 5, lw: 5 });
  pop();
}
