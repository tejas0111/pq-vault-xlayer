#!/usr/bin/env python3
"""PQ Vault launch film audio builder.
- Builds docs/demo-voiceover.mp3 (scene VO segments placed on the 85.0s timeline).
- Synthesizes a restrained original music bed + UI/whoosh/impact SFX (numpy only, no samples).
- Writes /tmp/pqfilm/vo_full.wav and /tmp/pqfilm/music.wav for ffmpeg mixing.
"""
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
VIDEO_DIR = os.path.dirname(HERE)
OUT_TMP = os.environ.get("PQFILM_TMP", "/tmp/pqfilm")
os.makedirs(OUT_TMP, exist_ok=True)

SR = 48000
with open(os.path.join(HERE, "timeline.json")) as f:
    TL = json.load(f)
TOTAL = float(TL["total"])
N = int(round(SR * TOTAL))
SC = {s["id"]: s for s in TL["scenes"]}

# ------------------------------------------------------------------ helpers
def write_wav(path, L, R):
    x = np.stack([L, R], axis=1)
    x = np.clip(x, -1.0, 1.0)
    pcm = (x * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())

def load_wav_mono_stereo(path):
    with wave.open(path, "rb") as w:
        ch = w.getnchannels(); sr = w.getframerate(); n = w.getnframes()
        raw = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
    if ch == 2:
        raw = raw.reshape(-1, 2)
        return sr, raw[:, 0].copy(), raw[:, 1].copy()
    return sr, raw.copy(), raw.copy()

# ------------------------------------------------------------------ 1. voiceover track
vo_L = np.zeros(N); vo_R = np.zeros(N)
for sid in ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]:
    src = os.path.join(VIDEO_DIR, "audio", sid + ".mp3")
    tmp = os.path.join(OUT_TMP, f"_{sid}_48k.wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-ar", str(SR), "-ac", "2", tmp], check=True)
    sr, a, b = load_wav_mono_stereo(tmp)
    assert sr == SR
    t0 = SC[sid]["start"] + SC[sid]["vo"]
    i0 = int(round(t0 * SR))
    n = min(len(a), N - i0)
    vo_L[i0:i0 + n] += a[:n]
    vo_R[i0:i0 + n] += b[:n]
    print(f"VO {sid}: start {t0:6.2f}s  dur {len(a)/SR:5.2f}s  end {t0+len(a)/SR:6.2f}s")
write_wav(os.path.join(OUT_TMP, "vo_full.wav"), vo_L, vo_R)

# ------------------------------------------------------------------ 2. music bed
rng = np.random.default_rng(42)
mL = np.zeros(N); mR = np.zeros(N)

def add_sig(sig, t0, gain=1.0, pan=0.0):
    i0 = int(round(t0 * SR))
    if i0 >= N or len(sig) == 0:
        return
    n = min(len(sig), N - i0)
    th = (pan + 1.0) * np.pi / 4.0
    mL[i0:i0 + n] += sig[:n] * gain * np.cos(th)
    mR[i0:i0 + n] += sig[:n] * gain * np.sin(th)

def env_ar(n, att, rel):
    """sin^2 attack/release envelope, att/rel in seconds."""
    e = np.ones(n)
    a = min(int(att * SR), n // 2); r = min(int(rel * SR), n // 2)
    if a > 0:
        e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if r > 0:
        e[-r:] = np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return e

def pad(t0, t1, freqs, gain, xf=1.8, att=None, rel=None):
    a = xf if att is None else att
    r = xf if rel is None else rel
    s0 = max(0.0, t0 - a * 0.5); s1 = min(TOTAL, t1 + r * 0.5)
    n = int((s1 - s0) * SR)
    t = np.arange(n) / SR
    env = env_ar(n, a, r)
    for k, f in enumerate(freqs):
        sig = np.zeros(n)
        for det in (-0.0013, 0.0013):
            ff = f * (1.0 + det)
            ph = rng.uniform(0, 2 * np.pi)
            sig += np.sin(2 * np.pi * ff * t + ph) + 0.26 * np.sin(2 * np.pi * 2 * ff * t + ph * 1.7) + 0.07 * np.sin(2 * np.pi * 3 * ff * t + ph * 0.6)
        sig *= 0.5 * (1.0 + 0.16 * np.sin(2 * np.pi * (0.06 + 0.013 * k) * t + k))
        pan = [-0.28, 0.22, -0.1, 0.3, 0.12, -0.2][k % 6]
        add_sig(sig * env, s0, gain / np.sqrt(len(freqs)), pan)

# chord map (start, end, freqs, gain)
D2, A2, F3, D3, A3, F2, Bb1, C2, G2, C3, E3, F3_, G1, Bb2, E4, FS3, D4, A4, D5, G3 = (
    73.42, 110.00, 174.61, 146.83, 220.00, 174.61, 58.27, 65.41, 98.00, 130.81, 164.81, 174.61, 49.00, 116.54, 329.63, 185.00, 293.66, 440.00, 587.33, 196.00)
chords = [
    (0.0, 5.8,   [D2, A2, F3],                 0.085),   # S1 dark
    (5.8, 11.3,  [D2, A2, F3, D3],             0.080),   # S2
    (11.3, 19.9, [Bb1, F2 * 2, D3, F3, A3],    0.085),   # S3 lift
    (19.9, 35.3, [Bb1, F2 * 2, D3, F3, A3],    0.082),   # S4
    (35.3, 48.9, [C2, G2, C3, E3, G3],         0.090),   # S5 confident C
    (48.9, 58.0, [F2, C3, F3, A3, E4 * 0.5],   0.088),   # S6 warm F
    (58.0, 72.8, [G1, D2, G2, Bb2 * 2, D3 + 2],0.086),   # S7 tense Gm
    (72.8, 78.2, [D2, A2, F3, D3],             0.085),   # S8 fine print Dm
    (78.2, TOTAL, [D2, A2, D3, FS3, A3, E4, D4], 0.095), # S8 resolve D add9
]
for (t0, t1, fr, g) in chords:
    pad(t0, t1, fr, g, xf=2.0, att=1.2 if t0 == 0 else 2.2, rel=3.2 if t1 == TOTAL else 2.2)

# airy bed: band-limited noise, slow swell
def band_noise(dur, lo, hi, seed, slope=1.6):
    n = int(dur * SR); r = np.random.default_rng(seed).normal(0, 1, n)
    X = np.fft.rfft(r); f = np.fft.rfftfreq(n, 1.0 / SR)
    H = 1.0 / (1.0 + (lo / np.maximum(f, 1.0)) ** slope) / (1.0 + (f / hi) ** slope)
    y = np.fft.irfft(X * H, n)
    return y / (np.max(np.abs(y)) + 1e-9)

air = band_noise(TOTAL, 350, 1400, 7, 1.5)
t_air = np.arange(len(air)) / SR
air_env = np.clip(np.minimum(t_air / 4.0, (TOTAL - t_air) / 4.0), 0, 1) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.045 * t_air))
airL = air * air_env * 0.016; airR = np.roll(air, SR // 3) * air_env * 0.016
mL[:len(airL)] += airL; mR[:len(airR)] += airR

# sub pulse (soft heartbeat) from S3 to end of S7
def beat_pulse(f0=62.0, f1=44.0, dur=0.42):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.13) * np.clip(t / 0.004, 0, 1)

BEAT = 0.625
pulse_gain = {"s3": 0.06, "s4": 0.085, "s5": 0.09, "s6": 0.07, "s7": 0.085}
for sid, g in pulse_gain.items():
    sc = SC[sid]; t = sc["start"] + 0.625
    k = 0
    while t < sc["start"] + sc["dur"] - 0.4:
        add_sig(beat_pulse(), t, g if k % 2 == 0 else g * 0.55, 0.0)
        t += BEAT; k += 1

# ------------------------------------------------------------------ 3. SFX
def tick(f=1500.0, dur=0.05, noise_amt=0.25, seed=1):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.008)
    r = np.random.default_rng(seed).normal(0, 1, n)
    s += noise_amt * r * np.exp(-t / 0.004)
    return s * np.clip(t / 0.0015, 0, 1)

def thud(f0=78.0, f1=36.0, dur=1.0, drop=0.11):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / drop)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.25 * np.sin(2 * ph + 0.4)
    return s * np.exp(-t / (dur * 0.32)) * np.clip(t / 0.003, 0, 1)

def chime(freqs, decay=0.9, dur=None, detune=0.0025):
    dur = dur or decay * 4.0
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for i, f in enumerate(freqs):
        for d in (1 - detune, 1 + detune):
            s += np.sin(2 * np.pi * f * d * t + i) + 0.18 * np.sin(2 * np.pi * 2 * f * d * t + i)
        s *= 1.0
    return s / (2 * len(freqs)) * np.exp(-t / decay) * np.clip(t / 0.003, 0, 1)

def whoosh(dur, lo, hi, seed=3, rise=True):
    n = int(dur * SR); t = np.arange(n) / SR
    r1 = band_noise(dur, lo, hi, seed, 1.8)
    r2 = band_noise(dur, lo * 1.8, hi * 1.8, seed + 1, 1.8)
    mix = np.linspace(0, 1, n) if rise else np.linspace(1, 0, n)
    s = r1 * (1 - mix) + r2 * mix
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 2.2
    return s * env

def riser(dur, f0=180.0, f1=520.0, noise_lo=500, noise_hi=2500, seed=9):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) * 0.35
    nz = band_noise(dur, noise_lo, noise_hi, seed, 1.4)
    env = (t / dur) ** 2.0
    env[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
    return (tone + nz * 0.8) * env

def stamp(heavy=False):
    base = thud(105.0 if heavy else 135.0, 46.0 if heavy else 58.0, 0.42, drop=0.06)
    nz = band_noise(0.09, 180, 1500, 21, 1.6) * np.exp(-np.arange(int(0.09 * SR)) / SR / 0.014)
    out = np.zeros(max(len(base), len(nz)))
    out[:len(base)] += base
    out[:len(nz)] += nz * 0.35
    return out

# ---- precise cues (global seconds) ----
def at(scene, local):
    return SC[scene]["start"] + local

# S1
add_sig(whoosh(0.6, 500, 2600, 11, rise=False), at("s1", 0.86), 0.085, 0.35)
add_sig(tick(1900, 0.06, 0.4, 12), at("s1", 1.5), 0.09, 0.3)
add_sig(riser(0.66, 90, 240, 200, 900, 13), at("s1", 1.56), 0.10, 0.0)
add_sig(thud(84, 36, 1.25, drop=0.16), at("s1", 2.22), 0.62, 0.0)
add_sig(chime([73.42, 77.78], decay=1.1, dur=2.4), at("s1", 2.22), 0.07, 0.0)

# S2
for i, lt in enumerate([0.5, 1.34, 2.08]):
    add_sig(tick(1250 + i * 120, 0.06, 0.3, 30 + i), at("s2", lt), 0.075, -0.3 + 0.3 * i)
add_sig(whoosh(0.5, 700, 1900, 33), at("s2", 2.55), 0.06, 0.2)
add_sig(thud(76, 46, 0.6, drop=0.1), at("s2", 4.42), 0.20, 0.0)
add_sig(chime([440, 466.16], decay=0.7, dur=1.8), at("s2", 4.42), 0.045, 0.1)

# S3
add_sig(riser(0.6, 160, 640, 400, 2600, 40), at("s3", 0.02), 0.11, 0.0)
add_sig(chime([587.33, 880.0, 1174.66], decay=1.0, dur=2.6), at("s3", 0.66), 0.085, 0.0)
add_sig(whoosh(0.7, 260, 1300, 41), at("s3", 0.82), 0.085, -0.15)
add_sig(chime([880.0, 1174.66], decay=0.7, dur=2.0), at("s3", 6.15), 0.055, 0.25)

# S4
add_sig(whoosh(0.45, 300, 1100, 50), at("s4", 0.46), 0.055, -0.4)
add_sig(tick(1100, 0.05, 0.25, 51), at("s4", 0.92), 0.07, -0.4)
add_sig(whoosh(0.95, 500, 1700, 52), at("s4", 0.96), 0.048, -0.2)
add_sig(thud(72, 45, 0.45, drop=0.08), at("s4", 2.15), 0.13, 0.0)
add_sig(whoosh(0.45, 300, 1100, 53), at("s4", 2.82), 0.055, 0.4)
add_sig(tick(1000, 0.06, 0.25, 54), at("s4", 3.28), 0.075, 0.4)
add_sig(whoosh(1.55, 420, 1500, 55), at("s4", 4.45), 0.05, 0.25)
add_sig(tick(1500, 0.05, 0.3, 56), at("s4", 4.9), 0.05, 0.3)
add_sig(thud(72, 45, 0.45, drop=0.08), at("s4", 7.15), 0.15, 0.0)
add_sig(whoosh(0.62, 700, 2300, 57), at("s4", 8.14), 0.045, 0.2)
# precompile scan hum
n_h = int(2.1 * SR); t_h = np.arange(n_h) / SR
hum = (np.sin(2 * np.pi * 110 * t_h) + 0.5 * np.sin(2 * np.pi * 165 * t_h)) * (0.65 + 0.35 * np.sin(2 * np.pi * 12 * t_h)) * env_ar(n_h, 0.25, 0.35)
add_sig(hum, at("s4", 8.35), 0.032, 0.0)
add_sig(whoosh(0.42, 900, 2400, 58), at("s4", 10.5), 0.05, 0.25)
add_sig(chime([783.99, 1046.5, 1318.5], decay=0.75, dur=2.2), at("s4", 10.62), 0.075, 0.15)
add_sig(stamp(), at("s4", 12.07), 0.22, 0.0)
add_sig(stamp(), at("s4", 13.35), 0.22, 0.0)
add_sig(thud(88, 34, 1.15, drop=0.14), at("s4", 14.18), 0.55, 0.0)
add_sig(whoosh(0.3, 150, 700, 59, rise=False), at("s4", 14.18), 0.14, 0.0)

# S5
add_sig(whoosh(0.62, 280, 1200, 60), at("s5", 0.5), 0.06, 0.35)
for i in range(9):
    add_sig(tick(1350 + 40 * (i % 3), 0.045, 0.2, 61 + i), at("s5", 0.86 + i * 0.105), 0.045, 0.3)
add_sig(chime([659.25, 987.77, 1318.5], decay=0.95, dur=2.6), at("s5", 3.25), 0.085, -0.2)
for lt in [4.26, 5.08, 5.92, 6.67, 7.41, 8.21]:
    add_sig(tick(1650, 0.045, 0.2, 70), at("s5", lt), 0.06, 0.3)
add_sig(riser(0.7, 120, 360, 400, 2200, 71), at("s5", 8.78), 0.085, 0.0)
add_sig(chime([293.66, 440.0, 587.33, 739.99, 880.0], decay=1.8, dur=4.2), at("s5", 9.48), 0.085, 0.0)

# S6
add_sig(whoosh(0.68, 350, 1500, 80), at("s6", 0.62), 0.075, -0.35)
add_sig(chime([698.46, 1046.5], decay=0.85, dur=2.4), at("s6", 1.32), 0.08, -0.2)
add_sig(whoosh(0.55, 300, 1100, 81), at("s6", 3.82), 0.055, 0.35)
for i in range(7):
    add_sig(tick(1500 + 60 * i, 0.035, 0.15, 82 + i), at("s6", 4.37 + i * 0.07), 0.032, 0.35)
add_sig(chime([1046.5, 1318.5], decay=0.6, dur=1.8), at("s6", 5.02), 0.065, 0.3)
add_sig(whoosh(0.45, 350, 1200, 83), at("s6", 5.38), 0.045, 0.4)
add_sig(whoosh(0.45, 300, 1000, 84), at("s6", 6.88), 0.045, 0.4)
add_sig(thud(64, 40, 0.6, drop=0.1), at("s6", 6.98), 0.15, 0.3)
add_sig(chime([349.23, 440.0], decay=1.0, dur=2.4), at("s6", 6.98), 0.05, 0.3)

# S7
add_sig(whoosh(0.5, 300, 1100, 90), at("s7", 1.34), 0.055, -0.2)
add_sig(riser(2.0, 80, 190, 300, 1400, 91), at("s7", 2.05), 0.035, 0.3)
add_sig(stamp(), at("s7", 4.70), 0.30, 0.25)
add_sig(whoosh(0.5, 300, 1100, 92), at("s7", 4.98), 0.055, 0.2)
add_sig(riser(2.5, 70, 170, 260, 1200, 93), at("s7", 6.6), 0.035, 0.3)
add_sig(tick(1300, 0.05, 0.25, 94), at("s7", 7.26), 0.07, 0.25)
add_sig(stamp(), at("s7", 10.30), 0.30, 0.2)
add_sig(whoosh(0.55, 220, 800, 95), at("s7", 11.08), 0.07, 0.0)
add_sig(riser(1.4, 70, 150, 200, 900, 96), at("s7", 12.2), 0.04, 0.3)
add_sig(stamp(heavy=True), at("s7", 12.55), 0.44, 0.4)
add_sig(chime([130.81, 196.0], decay=0.7, dur=2.0), at("s7", 12.6), 0.06, 0.3)
add_sig(tick(1500, 0.04, 0.2, 97), at("s7", 13.3), 0.05, 0.0)

# S8
for i, lt in enumerate([0.45, 1.82, 2.95, 4.74]):
    add_sig(thud(68, 42, 0.5, drop=0.09), at("s8", lt), 0.16, -0.3)
    add_sig(tick(1200 + 90 * i, 0.05, 0.25, 100 + i), at("s8", lt), 0.05, -0.3)
add_sig(whoosh(0.44, 300, 1300, 105), at("s8", 5.2), 0.07, -0.2)
add_sig(chime([587.33, 880.0, 1174.66], decay=1.1, dur=2.8), at("s8", 5.55), 0.075, 0.0)
add_sig(riser(2.0, 110, 260, 300, 1600, 106), at("s8", 6.62), 0.045, 0.0)
add_sig(chime([146.83, 220.0, 293.66, 369.99, 440.0, 587.33, 659.25], decay=2.6, dur=5.2), at("s8", 8.9), 0.095, 0.0)
add_sig(tick(1450, 0.05, 0.2, 107), at("s8", 9.15), 0.05, 0.0)
add_sig(chime([1174.66], decay=1.6, dur=3.5), at("s8", 9.2), 0.03, 0.35)

# global fade-in/out for music
t_all = np.arange(N) / SR
mfade = np.clip(t_all / 0.8, 0, 1) * np.clip((TOTAL - t_all) / 2.2, 0, 1) ** 1.3
mL *= mfade; mR *= mfade

# level the bed to a controlled RMS (music only), leaving VO untouched
rms = np.sqrt(np.mean((mL ** 2 + mR ** 2) / 2.0))
target_rms = 0.075
g = target_rms / (rms + 1e-9)
print(f"music raw rms {rms:.4f} peak {max(np.abs(mL).max(), np.abs(mR).max()):.3f} -> gain {g:.3f}")
mL *= g; mR *= g
pk = max(np.abs(mL).max(), np.abs(mR).max())
if pk > 0.92:
    s = 0.92 / pk; mL *= s; mR *= s
print(f"music final rms {np.sqrt(np.mean((mL**2+mR**2)/2)):.4f} peak {max(np.abs(mL).max(), np.abs(mR).max()):.3f}")
write_wav(os.path.join(OUT_TMP, "music.wav"), mL, mR)
print("wrote", os.path.join(OUT_TMP, "vo_full.wav"), "and music.wav")
