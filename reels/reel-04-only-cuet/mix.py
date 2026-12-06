"""Mix for "Only CUET?": bit-crushed game foley on every event + voices + chiptune score ducked under dialogue → mix.wav
Usage: python mix.py (after events.mjs, voice.py and music/score.py)"""
import os, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; N = int(DUR * SR); EV = E['ev']
rng = np.random.default_rng(4)
fx, vo = np.zeros((N, 2)), np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def norm(x): m = np.abs(x).max(); return x / m if m > 0 else x
def crush(x, bits=5, hold=3):   # bit + sample-rate reduction: the 16-bit console grit
    x = np.repeat(x[::hold], hold)[:len(x)]; q = 2 ** (bits - 1); return np.round(x * q) / q
def sq(f0, f1, d, duty=.5):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = np.cumsum(f) / SR % 1; return np.where(ph < duty, 1., -1.)
def put(x, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; fx[i:i + len(x), 0] += x * g * (1 - max(0, pan)); fx[i:i + len(x), 1] += x * g * (1 + min(0, pan))
def env(d, a=.003, r=.05): t = tt(d); return np.minimum(1, t / a) * np.exp(-t / r)

blip = lambda f=1800: crush(sq(f, f, .035, .25) * env(.035, .001, .02))
def swirl(): d = .6; return crush(sq(200, 1600, d, .5) * np.sin(np.pi * tt(d) / d) * .6 + rng.standard_normal(int(d * SR)) * np.exp(-tt(d) / .2) * .3)
def msg(n): d = min(1.2, n / 45); x = np.zeros(int((d + .05) * SR)); [x.__setitem__(slice(int(k / 45 * SR), int(k / 45 * SR) + len(blip(1500))), blip(1400 + 200 * (k % 3))) for k in range(0, int(d * 45), 2)]; return x
def win(): return crush(sq(600, 1200, .08, .5) * env(.08, .002, .05))
def select(): return crush(np.concatenate([sq(1200, 1200, .04, .5), sq(1800, 1800, .06, .5)]) * .8)
def hop(): return crush(sq(300, 700, .12, .25) * env(.12, .002, .08))
def hit(): d = .3; return crush(rng.standard_normal(int(d * SR)) * env(d, .001, .06) + sq(180, 60, d, .5) * env(d, .001, .1) * .6)
def charge(): d = .4; return crush(sq(300, 1500, d, .125) * np.minimum(1, tt(d) / d) * .5)
def blast(): d = .5; return crush(rng.standard_normal(int(d * SR)) * env(d, .002, .15) * .7 + sq(900, 120, d, .5) * env(d, .002, .2) * .5)
def crit(): return crush(np.concatenate([sq(f, f, .05, .5) for f in (1320, 1760, 2640)]) * .6)
def ko(): d = .8; t = tt(d); return crush(sq(800, 100, d, .5) * ((t * 12).astype(int) % 2) * np.exp(-t / .5))
def scroll(p=1.0): return crush(sq(1000 * p, 1500 * p, .05, .25) * env(.05, .001, .03))
def stamp(): d = .35; return crush(sq(90, 50, d, .5) * env(d, .001, .1) + bp(rng.standard_normal(int(d * SR)), 300, 2000) * env(d, .001, .04))
def levelup(): return crush(np.concatenate([sq(f, f, .07, .25) * env(.07, .002, .1) for f in (523, 659, 784, 1047, 1319)]))
def hpfill(): d = .5; return crush(sq(400, 1200, d, .125) * .4)
def run(): x = np.zeros(int(.6 * SR)); [x.__setitem__(slice(int(k * .08 * SR), int(k * .08 * SR) + int(.03 * SR)), crush(sq(500, 500, .03, .5)) * .5) for k in range(7)]; return x
def save(): return crush(sq(1600, 1600, .05, .5) * env(.05, .001, .04))
FX = {'swirl': (swirl, .5), 'win': (win, .3), 'cursor': (blip, .35), 'select': (select, .4), 'hop': (hop, .35), 'hit': (hit, .6),
      'charge': (charge, .3), 'blast': (blast, .55), 'crit': (crit, .35), 'ko': (ko, .4), 'stamp': (stamp, .6), 'levelup': (levelup, .3),
      'hpfill': (hpfill, .25), 'run': (run, .35), 'save': (save, .3)}
for e in EV:
    if e['type'] in FX: f, g = FX[e['type']]; put(norm(f()), e['t'], g)
    elif e['type'] == 'msg': put(norm(msg(e['n'])), e['t'], .12, -.2)
    elif e['type'] == 'scroll': put(norm(scroll(e['p'])), e['t'], .22, (e['p'] - 1.28) * 2)
# voices with a small room
for e in EV:
    if e['type'] != 'vo': continue
    y, _ = sf.read(os.path.join(HERE, 'voices', e['id'] + '.wav')); er = y.copy()
    for dl, gg in [(.012, .15), (.023, .1)]: er[int(dl * SR):] += y[:len(y) - int(dl * SR)] * gg
    i = int(e['t'] * SR); er = er[:N - i]; pan = -.15 if e['id'][0] == 'a' else .1
    vo[i:i + len(er), 0] += er * (1 - max(0, pan)); vo[i:i + len(er), 1] += er * (1 + min(0, pan))
mus, _ = sf.read(os.path.join(HERE, 'music/score.wav')); mus = mus[:N]
if len(mus) < N: mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
spk = maximum_filter1d(np.abs(vo).max(1), int(.05 * SR)); dk = uniform_filter1d((spk > .02).astype(float), int(.25 * SR))
mus *= (1 - (1 - 10 ** (-7.5 / 20)) * np.clip(dk * 1.3, 0, 1))[:, None]
rms = lambda x: np.sqrt((x ** 2).mean() + 1e-12); on = np.abs(vo).max(1) > .02
mg = (rms(vo[on]) / (rms(mus[on]) + 1e-9)) * 10 ** (-10 / 20)
fx *= (1 - (1 - 10 ** (-9 / 20)) * np.clip(dk * 1.3, 0, 1))[:, None]   # foley steps back under the voice too
mix = vo + mus * mg + fx * .8
mix = mix / (np.abs(mix).max() + 1e-9) * .89
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', DUR, 's; music gain', round(float(mg), 3))
