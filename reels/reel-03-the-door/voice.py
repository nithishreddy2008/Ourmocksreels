"""Voice processing: voice/<id>.wav (edge-tts, 24 kHz) → voices/<id>.wav (48 kHz, per-character EQ + light compression)
plus voices/dur.json and voices/lips.json (mouth openness o and brightness b per 1/24 s). Usage: python voice.py"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'voice/lines.json')))
os.makedirs(os.path.join(HERE, 'voices'), exist_ok=True)

def peq(x, f, gain_db, q=1.0):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x)
def comp(x, thr=.3, ratio=3.0, att=.004, rel=.09):
    e = np.zeros_like(x); ga, gr = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); v = 0.
    ax = np.abs(x)
    for i in range(len(x)):
        c = ga if ax[i] > v else gr; v = c * v + (1 - c) * ax[i]; e[i] = v
    gain = np.where(e > thr, (thr + (e - thr) / ratio) / (e + 1e-9), 1.0)
    return x * gain

dur, lips = {}, {}
for l in L:
    y, sr = sf.read(os.path.join(HERE, 'voice', l['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = resample_poly(y, SR, sr)
    if l['id'].startswith('d'):   # Papa: warmer, a touch of grit
        y = y / (np.abs(y).max() + 1e-9); sat = np.tanh(y * 2.2) / np.tanh(2.2); y = .8 * y + .2 * sat
        y = peq(y, 170, 2.5, .8); y = peq(y, 3000, -1.0, 1.0)
    else:                          # Meera: a little presence
        y = peq(y, 3200, 2.0, .9); y = peq(y, 250, -1.5, .9)
    y = y / (np.abs(y).max() + 1e-9) * .9
    y = comp(y); y = y / (np.abs(y).max() + 1e-9) * .9
    sf.write(os.path.join(HERE, 'voices', l['id'] + '.wav'), y.astype(np.float32), SR)
    dur[l['id']] = round(len(y) / SR, 3)
    hop, win = SR // 24, 2048; o, b = [], []
    n = 1 + len(y) // hop; pad = np.pad(y, (win // 2, win)); w = np.hanning(win)
    fr = np.fft.rfftfreq(win, 1 / SR); rms = []; cen = []
    for i in range(n):
        seg = pad[i * hop:i * hop + win] * w; S = np.abs(np.fft.rfft(seg))
        rms.append(np.sqrt((seg ** 2).mean())); cen.append((S * fr).sum() / (S.sum() + 1e-9))
    rms = np.array(rms); p = np.percentile(rms, 95) + 1e-9
    o = [round(float(np.clip((r / p - .1) / .8, 0, 1)), 2) for r in rms]
    b = [round(float(np.clip((c - 1200) / 2600, 0, 1)), 2) for c in cen]
    lips[l['id']] = {'o': o, 'b': b}
    print(l['id'], dur[l['id']])
json.dump(dur, open(os.path.join(HERE, 'voices/dur.json'), 'w'), indent=0)
json.dump(lips, open(os.path.join(HERE, 'voices/lips.json'), 'w'))
