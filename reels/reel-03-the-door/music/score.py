"""Original synthesized score for "The Door", read from events.json cues (story.js CUES). 100 BPM.
Home = toy-piano lullaby in F (the suspiciously normal world). Lab = theremin-like lead over square arpeggio, bass and a
retro drum machine in D minor. Usage: python music/score.py → music/score.wav (48 kHz stereo)"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, lfilter
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; N = int(DUR * SR)
CUE = {e['name']: (e['t'], e['t'] + e['d']) for e in E['ev'] if e['type'] == 'cue'}
B = 60 / 100; rng = np.random.default_rng(11)
out = np.zeros((N, 2))
def mid(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def put(x, at, g=1.0, pan=0.0, until=None):
    i = int(at * SR)
    if i >= N: return
    x = x[:N - i]
    if until is not None:   # hard stop (no tail past `until`)
        j = int((until - at) * SR)
        if j <= 0: return
        x = x[:j].copy(); f = min(len(x), int(.012 * SR)); x[-f:] *= np.linspace(1, 0, f)
    out[i:i + len(x), 0] += x * g * np.sqrt(.5 * (1 - pan)) * 1.414
    out[i:i + len(x), 1] += x * g * np.sqrt(.5 * (1 + pan)) * 1.414

# —— instruments ——
def toy(m, d=.9, v=1.0):       # toy piano: inharmonic tines, fast decay, a small click
    f = mid(m); t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (dec)) for r, a, dec in [(1, 1, .5), (2.76, .35, .12), (5.4, .16, .05), (8.9, .06, .02)])
    x[:int(.003 * SR)] += rng.standard_normal(int(.003 * SR)) * .2
    return x * v
def bell(m, d=1.6, v=1.0):
    f = mid(m); t = tt(d)
    return v * sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / dec) for r, a, dec in [(1, 1, .9), (2.0, .4, .5), (3.01, .25, .3), (4.2, .12, .15)])
def theremin(notes, v=1.0):    # notes: [(t0, dur, midi)] → one continuous voice with portamento and delayed vibrato
    t_end = max(a + d for a, d, _ in notes); t = tt(t_end + .3); f = np.zeros_like(t); amp = np.zeros_like(t)
    for a, d, m in notes:
        i0, i1 = int(a * SR), int((a + d) * SR); f[i0:i1] = mid(m)
        k = np.arange(i1 - i0) / SR; e = np.minimum(1, k / .05) * np.minimum(1, (d - k) / .08)
        amp[i0:i1] = np.maximum(amp[i0:i1], e)
        vib = np.clip((k - .15) / .25, 0, 1) * .012
        f[i0:i1] *= 1 + vib * np.sin(2 * np.pi * 5.6 * k)
    for i in range(1, len(f)):   # hold pitch through rests
        if f[i] == 0: f[i] = f[i - 1]
    a = np.exp(-1 / (.07 * SR)); f = lfilter([1 - a], [1, -a], f)   # ~70 ms portamento
    ph = 2 * np.pi * np.cumsum(f) / SR
    return v * amp * (np.sin(ph) + .22 * np.sin(2 * ph) + .1 * np.sin(3 * ph))
def sq(m, d, v=1.0):
    t = tt(d); f = mid(m); x = np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t / .09)
    return lp(x, 3200) * v
def bass(m, d, v=1.0):
    t = tt(d); f = mid(m); x = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)
    return x * np.minimum(1, t / .01) * np.exp(-t / .35) * v
def kick(v=1.0): t = tt(.35); return v * np.sin(2 * np.pi * np.cumsum(55 + 110 * np.exp(-t / .03)) / SR) * np.exp(-t / .12)
def snare(v=1.0): t = tt(.22); return v * (bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t / .06) * .6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t / .05) * .5)
def hat(v=1.0): t = tt(.06); return v * bp(rng.standard_normal(len(t)), 6000, 11000) * np.exp(-t / .015) * .35
def pad(ms, d, v=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * mid(m) * (1 + det) * t) for m in ms for det in (-.003, .003))
    e = np.minimum(1, t / .8) * np.minimum(1, (d - t) / .8); return lp(x, 1800) * e * v / len(ms)
def reverb(x, wet=.25):
    y = np.zeros_like(x)
    for D, g_ in [(1557, .78), (1617, .77), (1491, .79), (1422, .8)]:
        a = np.zeros(D + 1); a[0] = 1; a[D] = -g_; y += lfilter([1], a, x)
    for D, g_ in [(225, .5), (556, .5)]:
        b = np.zeros(D + 1); b[0] = -g_; b[D] = 1; a = np.zeros(D + 1); a[0] = 1; a[D] = -g_; y = lfilter(b, a, y)
    return x + wet * y / 4

# —— lullaby (F major): 8th-note music box over the bar's bass note ——
LULL = [[72, 69, 65, 69], [74, 69, 65, 69], [74, 70, 65, 70], [72, 67, 64, 67]]
LBASS = [53, 50, 46, 48]
def lullaby(a, b, g=1.0):
    t = a; k = 0
    while t < b - .05:
        bar = (k // 8) % 4; note = LULL[bar][(k % 8) % 4] + (12 if (k % 8) >= 4 and k % 2 == 0 else 0)
        put(toy(note, .8, .55), t, g, .25 * np.sin(k), until=b)
        if k % 8 == 0: put(toy(LBASS[bar], 1.4, .7), t, g * .8, -.2, until=b)
        t += B / 2; k += 1
for name, gain in [('lullaby', .5), ('lullabyQuiet', .32)]:
    if name in CUE: lullaby(*CUE[name], gain)

# —— riser into the door ——
if 'riser' in CUE:
    a, b = CUE['riser']; d = b - a + .05; t = tt(d)
    x = bp(rng.standard_normal(len(t)), 400, 5000) * (t / d) ** 2 * .5 + np.sin(2 * np.pi * np.cumsum(200 * 8 ** (t / d)) / SR) * (t / d) * .4
    put(x, a, .8)

# —— lab theme (D minor), 4 bars of 4 beats from the cut ——
CH = [(50, [62, 65, 69]), (46, [62, 65, 70]), (43, [62, 67, 70]), (45, [61, 64, 69])]   # Dm Bb Gm A
LEAD = [(0, 1.5, 74), (1.5, .5, 72), (2, 1, 69), (3, 1, 70), (4, 1, 69), (5, .5, 65), (5.5, .5, 64), (6, 2, 62),
        (8, 1, 65), (9, 1, 69), (10, 2, 74), (12, 1, 73), (13, 1, 76), (14, 2, 74)]
def lab(a, b, drums=True, lead=True, g=1.0):
    nb = int((b - a) / B + .01)
    for i in range(nb):
        t0 = a + i * B; root, ch = CH[(i // 4) % 4]
        put(bass(root, B * .9, .55), t0, g, -.05, until=b); put(bass(root + 12, B * .4, .25), t0 + B / 2, g, .05, until=b)
        for s in range(4): put(sq(ch[s % 3] + 12, B / 4, .16), t0 + s * B / 4, g, .35 if s % 2 else -.35, until=b)
        if drums:
            if i % 2 == 0: put(kick(.8), t0, g, until=b)
            else: put(snare(.45), t0, g, until=b)
            put(hat(.5), t0, g, .2, until=b); put(hat(.35), t0 + B / 2, g, .2, until=b)
    if lead:
        notes = [(a + s * B, d * B, m) for s, d, m in LEAD if a + s * B < b - .1]
        put(reverb(theremin(notes, .32), .35), a, g, until=b + .4)
if 'lab' in CUE: lab(*CUE['lab'])
if 'labLight' in CUE: lab(*CUE['labLight'], drums=False, lead=False, g=.7)
if 'pad' in CUE:
    a, b = CUE['pad']; put(reverb(pad([50, 57, 62, 64, 69], b - a + .3, .5), .3), a, .9)
# rule-of-three stingers on m4/m5/m6, shorter each time
for e in E['ev']:
    if e['type'] == 'vo' and e['id'] in ('m4', 'm5', 'm6'):
        d = {'m4': 1.2, 'm5': .8, 'm6': .5}[e['id']]; m = {'m4': 81, 'm5': 84, 'm6': 86}[e['id']]
        put(bell(m, d, .4), e['t'] + .55, 1, .3)
# three door chimes rising, then the end sting
for e in E['ev']:
    if e['type'] == 'fwump': put(bell(int(62 + 12 * np.log2(e.get('p', 1))) + 12, 1.4, .45), e['t'] + .04, 1, (e['p'] - 1.18) * 2)
if 'sting' in CUE:
    a, b = CUE['sting']
    for m, p in [(53, -.3), (57, .3), (60, -.1), (64, .1), (69, 0)]: put(bell(m + 12, b - a, .3), a, .9, p)
    put(bass(41, 2.0, .5), a, .9)
    th = theremin([(.15, 1.4, 69), (1.55, 2.3, 77)], .3); put(reverb(th, .4), a, .9)

# master: gentle low-cut, keep 20–120 Hz in check, normalize
out = hp(out.T, 35).T; out = out / (np.abs(out).max() + 1e-9) * .8
os.makedirs(os.path.join(HERE, 'music'), exist_ok=True)
sf.write(os.path.join(HERE, 'music/score.wav'), out.astype(np.float32), SR)
print('score.wav', round(N / SR, 2), 's; cues:', ', '.join(CUE))
