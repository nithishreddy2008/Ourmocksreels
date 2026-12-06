"""Mix for "The Door": ambience per world + synthesized foley on every event + voices + score ducked under dialogue → mix.wav
Usage: LIB=<library> python mix.py   (after events.mjs, voice.py and music/score.py)"""
import sys, os, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')), 'core/audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, norm, creak, compress
from scipy.ndimage import maximum_filter1d, uniform_filter1d
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; N = int(DUR * SR); EV = E['ev']
rng = np.random.default_rng(3)
def nz(d): return rng.standard_normal(int(round(d * SR)))
fx, vo, amb = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
def put(buf, x, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; buf[i:i + len(x), 0] += x * g * np.sqrt(1 - pan) ; buf[i:i + len(x), 1] += x * g * np.sqrt(1 + pan)
def sweep(f0, f1, d, curve=1.0):
    tt = t_(d); f = f0 * (f1 / f0) ** ((tt / d) ** curve); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def fade(x, a=.005, r=.03):
    x = x.copy(); A, R = min(len(x), int(a * SR)), min(len(x), int(r * SR)); x[:A] *= np.linspace(0, 1, A); x[len(x) - R:] *= np.linspace(1, 0, R); return x

# —— foley (synthesized, matched to the material) ——
def clink(): d = .35; return norm(sum(np.sin(2 * np.pi * f * t_(d)) * env_exp(d, .06 / k) for k, f in enumerate([2650, 4120, 6380], 1)) + bp(nz(d), 3000, 9000) * env_exp(d, .004))   # steel plate + spoon
def knock(): d = .18; return norm(lp(nz(d), 900) * env_exp(d, .02) + np.sin(2 * np.pi * 140 * t_(d)) * env_exp(d, .03))   # knuckle on plaster
def gulp(): d = .25; return norm(sweep(260, 90, d, .7) * np.sin(np.pi * t_(d) / d) + lp(nz(d), 500) * env_exp(d, .05) * .3)
def swish(): return norm(fade(bp(nz(.28), 600, 5000) * np.sin(np.pi * t_(.28) / .28) ** 2))
def crack():
    d = .5; x = np.zeros(int(d * SR))
    for k in range(7): c = bp(nz(.03), 1500, 7000) * env_exp(.03, .006); i = int((k * .06 + rng.random() * .02) * SR); x[i:i + len(c)] += c * (1 - k * .08)
    return norm(x)
def door_open():
    d = 1.4; tt = t_(d)
    boom = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-tt / .25) + 42) / SR) * env_exp(d, .35)
    sw = bp(nz(d), 300, 4000) * env_exp(d, .25) * .5
    shimmer = sum(np.sin(2 * np.pi * f * (1 + .5 * tt / d) * tt) for f in (880, 1320, 1760)) * (1 - env_exp(d, .3)) * env_exp(d, .5) * .12
    return norm(boom + sw + shimmer)
def hum(d):
    tt = t_(d); x = (np.sin(2 * np.pi * 98 * tt) + .4 * np.sin(2 * np.pi * 196 * tt + 1) + .25 * np.sin(2 * np.pi * 147 * tt)) * (1 + .15 * np.sin(2 * np.pi * .7 * tt))
    return fade(x, .2, .2) * .5
def flash(): return norm(fade(bp(nz(.35), 800, 9000) * (t_(.35) / .35) ** 2, .005, .04))
def popf(p=1.0): d = .09; return norm(sweep(500 * p, 1300 * p, d, .5) * env_exp(d, .03))
def typing(n, d):
    x = np.zeros(int((d + .1) * SR))
    for k in range(n): c = bp(nz(.02), 2500, 8000) * env_exp(.02, .003); i = int(k * d / max(1, n) * SR); x[i:i + len(c)] += c * (.7 + .3 * rng.random())
    return norm(x)
def scroll(): d = .5; return norm(bp(nz(d), 1200, 6000) * np.abs(np.sin(2 * np.pi * 9 * t_(d))) * np.sin(np.pi * t_(d) / d))
def drip(): d = .14; x = np.zeros(int(d * SR)); s = sweep(900, 2600, .05) * env_exp(.05, .02); x[:len(s)] += s; return norm(x)
def squeak(): d = .16; tt = t_(d); return norm(np.sin(2 * np.pi * (1800 + 700 * np.sin(2 * np.pi * 22 * tt)) * tt) * np.sin(np.pi * tt / d))
def door_close(): d = .6; return norm(np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t_(d) / .1) + 50) / SR) * env_exp(d, .12) + bp(nz(d), 400, 3000) * env_exp(d, .05) * .4)
def fwump(p=1.0): d = .7; tt = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(90 * p * np.exp(-tt / .08) + 55 * p) / SR) * env_exp(d, .18) + bp(nz(d), 300, 2500) * env_exp(d, .08) * .4 + np.sin(2 * np.pi * 660 * p * tt) * env_exp(d, .25) * .08)
def slam(): d = .6; tt = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-tt / .04)) / SR) * env_exp(d, .15) + lp(nz(d), 1200) * env_exp(d, .03) * .5)
def chair(): return norm(creak(1.0))

FX = {
  'clink': lambda e: (clink(), .22, .3), 'gulp': lambda e: (gulp(), .4, -.2), 'swish': lambda e: (swish(), .35, 0),
  'chair': lambda e: (chair(), .12, .3), 'knock': lambda e: (knock(), .7, -.05), 'crack': lambda e: (crack(), .45, 0),
  'doorOpen': lambda e: (door_open(), .8, 0), 'flash': lambda e: (flash(), .5, 0), 'pop': lambda e: (popf(e.get('p', 1)), .25, -.6 + (e.get('p', 1) - 1) * 3),
  'type': lambda e: (typing(e['n'], e['d']), .18, 0), 'scroll': lambda e: (scroll(), .3, .3), 'drip': lambda e: (drip(), .4, 0),
  'squeak': lambda e: (squeak(), .45, .05), 'doorClose': lambda e: (door_close(), .5, 0), 'fwump': lambda e: (fwump(e.get('p', 1)), .55, (e.get('p', 1) - 1.18) * 2),
  'slam': lambda e: (slam(), .5, 0),
}
for e in EV:
    if e['type'] in FX:
        x, g_, pan = FX[e['type']](e); v = e.get('v', 1) if e['type'] in ('clink', 'chair', 'slam') else 1
        put(fx, x, e['t'], g_ * v, float(np.clip(pan, -.9, .9)))
    elif e['type'] == 'doorHum': put(fx, hum(e['d']), e['t'], .05)

# —— ambience: home = room tone + tubelight hum + wall clock on the beat; lab = centrifuge hum + soft bubbles ——
def room(d): w = np.cumsum(nz(d)); w -= np.linspace(w[0], w[-1], len(w)); return norm(lp(hp(w, 25), 400)) * .5
for e in EV:
    if e['type'] != 'amb': continue
    a, d = e['t'], e['d']
    if e['w'] == 'home':
        bed = room(d) * .05 + hum(d) * .025
        put(amb, fade(bed, .05, .05), a, 1)
        k = np.ceil(a / .6) * .6
        while k < a + d - .05:
            tick = bp(nz(.03), 2500, 7000) * env_exp(.03, .004); put(amb, tick, k, .06, -.5); k += .6
    elif e['w'] == 'lab':
        tt = t_(d); bed = (np.sin(2 * np.pi * 120 * tt) * .3 + np.sin(2 * np.pi * 240 * tt) * .12) * .05 + room(d) * .04
        put(amb, fade(bed, .05, .05), a, 1)
        for b in np.arange(a + .3, a + d - .2, .7):
            bub = sweep(300 + 300 * rng.random(), 900, .06) * env_exp(.06, .02); put(amb, bub, b + rng.random() * .3, .04, .4)

# —— voices: early reflections so they sit in the room ——
LINES = {l['id']: l for l in json.load(open(os.path.join(HERE, 'voice/lines.json')))}
for e in EV:
    if e['type'] != 'vo': continue
    y, _ = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav'))
    er = y.copy()
    for dl, gg in [(.011, .18), (.019, .12), (.031, .08)]: er[int(dl * SR):] += y[:len(y) - int(dl * SR)] * gg
    pan = -.12 if e['id'][0] == 'd' else .12
    put(vo, er, e['t'], .9, pan)

# —— music, ducked ~7 dB under dialogue ——
mus, _ = sf.read(os.path.join(HERE, 'music/score.wav')); mus = mus[:N]
if len(mus) < N: mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
env = maximum_filter1d(np.abs(vo).max(1), int(.05 * SR)); env = uniform_filter1d((env > .02).astype(float), int(.25 * SR))
duck = 1 - (1 - 10 ** (-7 / 20)) * np.clip(env * 1.3, 0, 1)
mus = mus * duck[:, None]

# levels: voice ~10 dB above music (RMS over speech)
def rms(x): return np.sqrt((x ** 2).mean() + 1e-12)
spk = np.abs(vo).max(1) > .02
mus_g = .5 * (rms(vo[spk]) / (rms(mus[spk]) + 1e-9)) * 10 ** (-10 / 20) / .5
mix = vo + mus * mus_g + fx * .9 + amb
# dead air: nothing but room tone (music and fx already silent there)
mix = np.stack([compress(mix[:, 0], .5, 2.0), compress(mix[:, 1], .5, 2.0)], 1)
mix = mix / (np.abs(mix).max() + 1e-9) * .89
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', DUR, 's; music gain', round(float(mus_g), 3))
