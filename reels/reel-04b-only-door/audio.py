# Narration + score + foley for "The Only Door". Run from the library root (build.sh does):
#   .venv/bin/python <project>/audio.py <project>      → <project>/mix.wav (about −16 LUFS; mux.sh brings it to −14)
# Soft upright piano and vibraphone, a vibraphone note per painted letter, pizzicato on the walks, a glockenspiel
# note per lit desk, a held cello root under everything. Music ducks ~16 dB under the voice.
import sys, os, json, subprocess, re
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit, lp, hp, bp, noise, brown, t_, env_exp, click, clack, thump, whoosh

P = sys.argv[1]
EV = json.load(open(os.path.join(P, 'events.json')))['ev']
TL = next(e for e in EV if e['type'] == 'timeline'); T = TL['T']; DUR = TL['DUR']; N = int(round(DUR * SR))
S.seed(7)
ev = lambda kind: [e for e in EV if e['type'] == kind]

# ---------------- narration ----------------
vo = np.zeros(N, np.float32); VLEN = {}
for e in ev('vo'):
    x, sr = sf.read(os.path.join(P, 'voices', e['id'] + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: x = resample_poly(x, SR, sr).astype(np.float32)
    VLEN[e['id']] = len(x) / SR
    a = int(e['t'] * SR); b = min(N, a + len(x)); vo[a:b] += x[:b - a]
vo /= np.abs(vo).max() + 1e-9
act = np.zeros(N, np.float32)
for e in ev('vo'): act[int(max(0, e['t'] - .12) * SR):int(min(DUR, e['t'] + VLEN[e['id']] + .05) * SR)] = 1
k = int(.45 * SR); duck = np.convolve(act, np.ones(k) / k, 'same').clip(0, 1)
music_gain = 10 ** (-16 * duck / 20)

# ---------------- score (C major, 100 bpm feel) ----------------
sc = []
def n(t, inst, p, d, v, pan=0, g=1): sc.append((t, inst, p, d, v, pan, g))
def chord(t, ps, d, v, inst='piano', pan=.1, strum=.035):
    for i, p in enumerate(ps): n(t + i * strum, inst, p, d, v, pan)
CH = {'Am': (['A1', 'E2'], ['C4', 'E4', 'A4']), 'F': (['F1', 'C2'], ['A3', 'C4', 'F4', 'G4']), 'C': (['C2', 'G2'], ['E4', 'G4', 'C5']),
      'G': (['G1', 'D2'], ['B3', 'D4', 'G4']), 'Dm': (['D2', 'A2'], ['F4', 'A4', 'D5']), 'Csus': (['C2', 'G2'], ['D4', 'G4', 'C5']), 'Em': (['E2', 'B2'], ['G4', 'B4', 'E5'])}
def bar(t, nm, d, v=.32):
    b, u = CH[nm]; chord(t, b, d, v + .05, pan=-.1, strum=0); chord(t + .02, u, d, v)
B = .6
# 1 courtyard: a question in the air
bar(0, 'Am', 1.9, .3); bar(1.9, 'F', 1.95, .28)
# strike: two pizzicato stabs
for e in ev('strike'): n(e['t'], 'violins_pizz', 'E4', .3, .5, .2); n(e['t'] + .15, 'violins_pizz', 'C4', .3, .45, .2); n(e['t'], 'contrabass_pizz', 'A1', .5, .5)
# 2 the walk: pizzicato line over C – G – Am – F
bar(3.85, 'C', 1.4, .28); bar(5.25, 'G', 1.4, .28); bar(6.65, 'Am', 1.5, .28)
t = T['WALK0']; i = 0; walk = ['C5', 'G4', 'E4', 'G4', 'D5', 'B4', 'G4', 'B4', 'C5', 'A4', 'E4', 'A4']
while t < T['ARRIVE']:
    n(t, 'violins_pizz', walk[i % 12], .25, .3 if i % 2 else .36, -.25)
    if i % 2 == 0: n(t, 'contrabass_pizz', ['C2', 'G1', 'A1', 'F1'][(i // 4) % 4], .5, .4, -.05)
    t += B / 2; i += 1
for e in ev('gate_lit'): n(e['t'], 'glockenspiel', 'G5', 1.4, .3, .3); n(e['t'] + .12, 'glockenspiel', 'C6', 1.6, .3, .3); bar(e['t'], 'F', 1.0, .3)
for e in ev('gate_open'):
    for j, p in enumerate(['C4', 'E4', 'G4', 'C5', 'E5', 'G5']): n(e['t'] + j * .06, 'harp', p, 1.6, .3, .2)
    bar(e['t'] + .3, 'C', 1.2, .32)
# 3 the hall
for e in ev('lid_open'):
    for j, p in enumerate(['G3', 'C4', 'D4', 'G4', 'C5', 'D5', 'G5']): n(e['t'] + .1 + j * .05, 'harp', p, 1.4, .28, .25)
bar(10.0, 'F', 1.4, .28); bar(11.4, 'Dm', 1.8, .28)
bar(13.2, 'C', 1.5, .3); bar(14.7, 'G', 1.5, .3)
for e in ev('desk'): n(e['t'], 'glockenspiel', ['C6', 'D6', 'E6', 'G6', 'A6'][e['k'] % 5], .7, .12 + .006 * e['k'], .3)
bar(16.2, 'Am', 1.4, .28); bar(17.6, 'F', 1.7, .28); bar(19.3, 'G', 1.8, .28)
t = T['PROF0']; i = 0
while t < T['WIDE0']:
    n(t, 'violins_pizz', ['A4', 'E5', 'C5', 'E5', 'F4', 'C5', 'A4', 'C5'][i % 8], .22, .2, -.3)
    sc.append((t, 'shaker', 'down' if i % 2 == 0 else 'up', None, .12 if i % 2 else .17, .35, 1)); t += B / 2; i += 1
for e in ev('tick'): n(e['t'], 'vibraphone', ['E5', 'G5', 'C6'][e['c']], .6, .14, .2)
# 4 back to the gate: the ask, then the answer
bar(21.1, 'C', 2.1, .3); bar(23.2, 'G', 2.1, .3)
bar(25.3, 'Am', 1.4, .3); bar(26.7, 'F', 1.6, .3); bar(28.3, 'Csus', .8, .3)
bar(29.0, 'C', DUR - 29.0 + .5, .34); n(29.0, 'cellos', 'C2', DUR - 29.0, .2)
for e in ev('char'):
    if e['p'] == 'brand': n(e['t'], 'vibraphone', ['C5', 'E5', 'G5', 'C6', 'E6'][e['i'] % 5], 1.4, .3, .2); continue
    n(e['t'], 'vibraphone', ['G4', 'C5', 'E5', 'D5', 'G5', 'E5'][e['i'] % 6], .9, .24 if e['big'] else .15, .2)
    if e['acc']: n(e['t'], 'glockenspiel', 'C6', 1.0, .14, .25)
# a soft held cello root under every section so no change of place drops out
for a, b, r in [(0, 3.9, 'A1'), (3.8, 9.9, 'C2'), (9.8, 13.3, 'F1'), (13.2, 16.3, 'C2'), (16.2, 21.2, 'A1'), (21.0, 25.4, 'C2'), (25.3, 29.1, 'A1')]:
    n(max(0, a - .15), 'cellos', r, b - a + .6, .15, 0)
mus = S.render(sc, dur=DUR + 3)
mus = S.room(mus, size=.45, mix=.2)
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))

# ---------------- foley ----------------
fx = np.zeros((N, 2), np.float32)
def put(x, t, g=1., pan=0.): add(fx, np.asarray(x, np.float32), t, g, pan)
def nz(x): m = np.abs(x).max(); return x / m if m > 0 else x
def bed(t0, t1, x, g, fade=.5):
    a, b = int(t0 * SR), min(N, int(t1 * SR)); L = b - a
    if L <= 0: return
    y = x[:L]; e = np.minimum(1, np.minimum(np.arange(L) / (fade * SR), (L - np.arange(L)) / (fade * SR)))
    fx[a:b, 0] += (y * e * g).astype(np.float32); fx[a:b, 1] += (np.roll(y, 911)[:L] * e * g).astype(np.float32)
murmur = nz(bp(noise(DUR + 1), 250, 1400)) * (1 + .35 * np.sin(2 * np.pi * .7 * t_(DUR + 1))) * (1 + .2 * np.sin(2 * np.pi * 1.9 * t_(DUR + 1)))
air = nz(lp(brown(DUR + 1), 500)) + .15 * nz(bp(noise(DUR + 1), 400, 2400))
hallair = nz(lp(brown(DUR + 1), 900)) * .7 + .1 * nz(bp(noise(DUR + 1), 300, 2000))
bed(0, 6.0, murmur, .03); bed(0, DUR, air, .03); bed(10.0, 21.4, hallair, .03)
for e in ev('strike'): s = nz(bp(noise(.4), 1500, 6000)) * np.sin(np.pi * t_(.4) / .4); put(s, e['t'], .03, .2)
def steps(t0, t1, dt, g, pan):
    t = t0
    while t < t1: put(thump(.12, 170), t, g, pan); t += dt
steps(T['WALK0'] + .1, T['ARRIVE'], .42, .025, -.1); steps(T['STEP0'] + .1, T['STEP1'], .42, .025, -.1); steps(T['PROF0'] + .1, T['WIDE0'], .4, .015, .2)
for e in ev('gate_lit'): put(click(1.1, .8), e['t'], .04, .2)
def creak(d=1.1):
    tt = t_(d); f = 180 + 60 * np.sin(2 * np.pi * 1.3 * tt); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3
    return nz(bp(s + .3 * noise(d), 300, 2400)) * np.sin(np.pi * tt / d) ** 2
for e in ev('gate_open'): put(creak(), e['t'], .025, .2); put(clack(.8, 1), e['t'] + 1.1, .04, .2)
for e in ev('lid_open'): s = nz(bp(noise(.8), 700, 5000)) * np.sin(np.pi * t_(.8) / .8); put(s, e['t'], .04, -.2)
for e in ev('lid_rest'): put(whoosh(.7, .6), e['t'] - .2, .03, -.3)
for e in ev('desk'): put(nz(bp(noise(.12), 2500, 7000)) * env_exp(.12, .03), e['t'], .02, -.2 + .03 * (e['k'] % 5))
for e in ev('tick'): s = nz(bp(noise(.18), 2500, 8000)) * np.sin(np.pi * t_(.18) / .18); put(s, e['t'], .02, .1)
for e in ev('pull'): put(whoosh(1.0, .8), e['t'], .04, 0)

# ---------------- mix + loudness ----------------
m = act[:N] > 0
vr = 20 * np.log10(np.sqrt(np.mean((vo[m] * .9) ** 2)) + 1e-9); mr0 = 20 * np.log10(np.sqrt(np.mean((mus[m] * music_gain[m, None]) ** 2)) + 1e-9)
MG = 10 ** ((vr - 16.5 - mr0) / 20)
music = mus * music_gain[:, None] * MG + fx * (1 - .45 * duck[:, None])
mix = np.stack([vo, vo], 1) * .9 + music
fade = int(.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
def measure(x):
    tmp = os.path.join(P, '.measure.wav'); sf.write(tmp, x.astype(np.float32), SR)
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', tmp, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    os.remove(tmp)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', out)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', out)[-1])
raw = mix.copy(); ceil = -2.4
for _ in range(6):
    I, tp = measure(raw); mix = limit(raw * 10 ** ((-16 - I) / 20), 10 ** (ceil / 20)); I, tp = measure(mix)
    if tp <= -1.6: break
    ceil -= .5
mix = mix[:N].astype(np.float32)
sf.write(os.path.join(P, 'mix.wav'), mix, SR)
mr = 20 * np.log10(np.sqrt(np.mean((mus[m] * music_gain[m, None] * MG) ** 2)) + 1e-9)
print(f'mix.wav {len(mix) / SR:.2f}s  integrated {I:.1f} LUFS  true peak {tp:.1f} dBFS  music under voice {vr - mr:.1f} dB')
print('\n'.join(S.credits(sorted({e[1] for e in sc}))))
