"""Original chiptune score for "Only CUET?" from events.json cues. Pulse waves (12.5/25/50 % duty), 4-bit triangle bass,
LFSR noise drums, SNES-style echo. Battle in E minor at 150 BPM; victory fanfare in G major; save chime.
Usage: python music/score.py → music/score.wav (48 kHz stereo)"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 48000
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; N = int(DUR * SR)
CUES = [(e['t'], e['t'] + e['d'], e['name']) for e in E['ev'] if e['type'] == 'cue']
B = 60 / 150
out = np.zeros((N, 2))
def mid(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def put(x, at, g=1.0, pan=0.0, until=None):
    i = int(at * SR)
    if i >= N: return
    if until is not None:
        j = int((until - at) * SR)
        if j <= 0: return
        x = x[:j].copy(); f = min(len(x), int(.01 * SR)); x[-f:] *= np.linspace(1, 0, f)
    x = x[:N - i]
    out[i:i + len(x), 0] += x * g * (1 - max(0, pan)); out[i:i + len(x), 1] += x * g * (1 + min(0, pan))
def pulse(m, d, duty=.25, v=1.0, dec=.25):
    t = tt(d); ph = (t * mid(m)) % 1; x = np.where(ph < duty, 1.0, -1.0)
    env = np.minimum(1, t / .004) * np.exp(-t / dec) * .7 + .3 * np.minimum(1, t / .004) * (t < d - .02)
    return lp(x * env, 6000) * v
def tri(m, d, v=1.0):
    t = tt(d); ph = (t * mid(m)) % 1; x = 4 * np.abs(ph - .5) - 1; x = np.round(x * 7.5) / 7.5   # 4-bit steps
    return x * (t < d - .01) * v
_lfsr = None
def noise_tbl():
    global _lfsr
    if _lfsr is None:
        r, s = 1, []
        for _ in range(32767): b = (r ^ (r >> 1)) & 1; r = (r >> 1) | (b << 14); s.append(1.0 if r & 1 else -1.0)
        _lfsr = np.array(s)
    return _lfsr
def nz(d, rate=24000, dec=.05, v=1.0):
    n = int(d * SR); idx = (np.arange(n) * rate / SR).astype(int) % 32767
    return noise_tbl()[idx] * np.exp(-tt(d)[:n] / dec) * v
def kick(): t = tt(.18); return np.sign(np.sin(2 * np.pi * np.cumsum(60 + 160 * np.exp(-t / .02)) / SR)) * np.exp(-t / .06) * .8
def snare(): return nz(.16, 16000, .05, .6)
def hat(): return nz(.04, 44000, .012, .3)
def echo(x, taps=((.18, .35), (.29, .22), (.37, .15))):
    y = x.copy()
    for d, g in taps:
        k = int(d * SR); z = np.zeros_like(x); z[k:] = x[:-k] * g; y += lp(z, 3500)
    return y

# battle theme: E minor, 4 bars x 4 beats, 8th-note lead over a driving triangle bass
LEAD = [76, 74, 71, 74, 76, 79, 78, 76,  74, 71, 69, 71, 74, 76, 74, 71,  72, 74, 76, 79, 81, 79, 76, 74,  75, 78, 81, 78, 75, 71, 75, 78]
BASS = [40, 40, 52, 40, 40, 40, 52, 40,  38, 38, 50, 38, 38, 38, 50, 38,  36, 36, 48, 36, 36, 36, 48, 36,  35, 35, 47, 35, 35, 35, 47, 35]
ARP = [[64, 67, 71], [62, 66, 69], [60, 64, 67], [59, 63, 66]]
def battle(a, b, light=False):
    k = 0; t = a
    while t < b - .01:
        e = k % 32; bar = e // 8
        put(tri(BASS[e], B / 2 * .9, .55), t, 1, 0, until=b)
        if not light: put(echo(pulse(LEAD[e], B / 2 * .95, .25, .22, .18)), t, 1, -.2, until=b + .3)
        a3 = ARP[bar][k % 3]; put(pulse(a3 + 12, B / 4 * .9, .125, .09, .06), t, 1, .35, until=b); put(pulse(ARP[bar][(k + 1) % 3] + 12, B / 4 * .9, .125, .08, .06), t + B / 4, 1, .35, until=b)
        if k % 4 == 0: put(kick(), t, 1, 0, until=b)
        if k % 4 == 2: put(snare(), t, 1, 0, until=b)
        if not light or k % 2 == 0: put(hat(), t, 1, .1, until=b)
        t += B / 2; k += 1
def victory(a, b):   # fanfare (G major) then a gentle loop
    fan = [(0, 67, .3), (.15, 71, .3), (.3, 74, .3), (.45, 79, .9), (1.2, 77, .25), (1.45, 79, .25), (1.7, 81, 1.2)]
    for dt, m, d in fan: put(echo(pulse(m, d, .5, .25, .4)), a + dt, 1, -.1); put(tri(m - 24, d, .45), a + dt, 1)
    t = a + 3.0; k = 0
    while t < b - .01:
        put(pulse([67, 71, 74, 71][k % 4] + 12, B / 2 * .9, .125, .08, .1), t, 1, .3, until=b); put(tri([43, 43, 47, 50][(k // 4) % 4], B / 2 * .9, .35), t, 1, until=b); t += B / 2; k += 1
def save(a, b):     # save chime: rising arpeggio, then a held chord with echo
    for i, m in enumerate([72, 76, 79, 84, 88]): put(echo(pulse(m, .5, .25, .18, .3)), a + .5 + i * .09, 1, (i - 2) * .15)
    for m in (60, 64, 67, 72): put(echo(pulse(m, b - a - 1.2, .5, .06, 1.5)), a + 1.0, 1)
    put(tri(48, b - a - 1.2, .4), a + 1.0, 1)

for a, b, name in CUES:
    if name == 'battle': battle(a, b)
    elif name == 'battleLight': battle(a, b, light=True)
    elif name == 'victory': victory(a, b)
    elif name == 'save': save(a, b)
out = out / (np.abs(out).max() + 1e-9) * .8
os.makedirs(os.path.join(HERE, 'music'), exist_ok=True)
sf.write(os.path.join(HERE, 'music/score.wav'), out.astype(np.float32), SR)
print('score.wav', DUR, 's; cues:', [c[2] for c in CUES])
