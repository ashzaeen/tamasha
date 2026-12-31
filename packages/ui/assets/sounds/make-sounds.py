"""Makes every sound in this folder from code (no recordings, no samples).

Run: python3 make-sounds.py   (needs numpy). Output: 22.05 kHz mono 16-bit WAV.
Licence: see LICENCE.md. Each sound is synthesised here, so Tamasha owns it outright.
"""
import os
import wave

import numpy as np

SR = 22050
OUT = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)


def t(sec):
    return np.arange(int(SR * sec)) / SR


def env(n, attack=0.005, release=0.1, sec=None):
    """Linear attack, exponential tail."""
    x = np.arange(n) / SR
    a = np.clip(x / max(attack, 1e-4), 0, 1)
    r = np.exp(-x / max(release, 1e-4))
    return a * r


def lowpass(x, cutoff):
    """One-pole low-pass; cutoff may be a number or one value per sample (a sweep)."""
    a = np.broadcast_to(np.exp(-2 * np.pi * np.asarray(cutoff, dtype=float) / SR), x.shape)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a[i]) * v + a[i] * acc
        y[i] = acc
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def place(buf, clip, at):
    i = int(at * SR)
    end = min(len(buf), i + len(clip))
    buf[i:end] += clip[: end - i]


def write(name, x, peak=0.85):
    x = np.asarray(x, dtype=np.float64)
    m = np.max(np.abs(x)) or 1.0
    x = x / m * peak
    # 5 ms fade at both ends so nothing clicks.
    f = int(0.005 * SR)
    x[:f] *= np.linspace(0, 1, f)
    x[-f:] *= np.linspace(1, 0, f)
    data = (x * 32767).astype('<i2').tobytes()
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)


def bell(freq, sec, decay=0.8, partials=((1, 1), (2.0, 0.5), (2.76, 0.35), (5.4, 0.2), (8.9, 0.1))):
    x = t(sec)
    s = sum(a * np.sin(2 * np.pi * freq * r * x) * np.exp(-x / (decay / r**0.5)) for r, a in partials)
    return s * env(len(x), 0.002, 99)


def noise(sec):
    return rng.uniform(-1, 1, int(SR * sec))


# Time's up: an old brass alarm clock, three rings.
def time_up():
    out = np.zeros(int(SR * 2.4))
    for k in range(3):
        x = t(0.6)
        hammer = (np.sign(np.sin(2 * np.pi * 18 * x)) + 1) / 2
        ring = bell(1760, 0.6, 0.25) * hammer + 0.6 * bell(2210, 0.6, 0.2) * hammer
        place(out, ring, k * 0.8)
    return out


# Night falls: a deep temple gong.
def gong():
    x = t(4.0)
    partials = [(1, 1), (1.48, 0.6), (2.03, 0.45), (2.7, 0.3), (3.6, 0.18), (4.4, 0.1)]
    wob = 1 + 0.004 * np.sin(2 * np.pi * 3 * x)
    s = sum(a * np.sin(2 * np.pi * 98 * r * x * wob) * np.exp(-x / (2.2 / r**0.4)) for r, a in partials)
    hit = lowpass(noise(0.08), 900) * env(int(SR * 0.08), 0.001, 0.02)
    s[: len(hit)] += hit * 2
    return s * np.clip(x / 0.02, 0, 1)


# Morning: a bright little rising chime.
def morning():
    out = np.zeros(int(SR * 2.0))
    for i, f in enumerate([784, 988, 1175, 1568]):
        place(out, bell(f, 1.4, 0.6) * (0.9 - 0.1 * i), i * 0.13)
    return out


# Drum roll into a hit, for the vote reveal.
def drumroll():
    sec = 2.2
    out = np.zeros(int(SR * sec))
    hit_t = 0.0
    while hit_t < 1.8:
        level = 0.25 + 0.75 * (hit_t / 1.8) ** 1.5
        n = int(SR * 0.05)
        stroke = highpass(noise(0.05), 1200) * env(n, 0.001, 0.015) * level
        place(out, stroke, hit_t)
        hit_t += 0.045 + 0.004 * rng.standard_normal()
    x = t(0.4)
    boom = (np.sin(2 * np.pi * 70 * x * np.exp(-x * 2)) * np.exp(-x / 0.15)) + 0.6 * noise(0.4) * np.exp(-x / 0.06)
    place(out, boom * 1.6, 1.8)
    return out


# Dramatic sting: a low minor cluster that swells and falls.
def sting():
    x = t(2.0)
    s = sum(np.sign(np.sin(2 * np.pi * f * x)) * 0.3 for f in [110, 130.8, 155.6, 220])
    s = lowpass(s, 900)
    shape = np.clip(x / 0.03, 0, 1) * np.exp(-x / 0.7)
    return s * shape


# A crow's caw, twice. The scene's crow.
def crow():
    out = np.zeros(int(SR * 1.3))
    for k in range(2):
        x = t(0.32)
        f = 520 + 140 * np.sin(np.pi * x / 0.32)
        phase = 2 * np.pi * np.cumsum(f) / SR
        saw = 2 * ((phase / (2 * np.pi)) % 1) - 1
        rasp = 1 + 0.6 * np.sin(2 * np.pi * 70 * x)
        caw = lowpass(saw * rasp + 0.4 * noise(0.32), 2600) * np.sin(np.pi * x / 0.32) ** 0.6
        place(out, caw, 0.05 + k * 0.5)
    return out


# Whoosh, for a card flip or someone sent away.
def whoosh():
    x = t(0.7)
    n = noise(0.7)
    s = lowpass(n, 2500) - lowpass(n, 300)
    return s * np.sin(np.pi * x / 0.7) ** 2


# Night ambient: crickets over a soft wind. Loops cleanly (12 s).
def night_ambient():
    sec = 12.0
    n = int(SR * sec)
    x = np.arange(n) / SR
    wind = lowpass(noise(sec + 1.0), 380)[: n]
    wind *= 0.5 + 0.3 * np.sin(2 * np.pi * x / sec * 2) ** 2
    crickets = np.zeros(n)
    for f, rate, off in [(4300, 0.55, 0.0), (4700, 0.8, 0.3), (3900, 0.65, 0.6)]:
        chirp_t = off
        while chirp_t < sec - 0.3:
            cx = t(0.18)
            pulse = (np.sin(2 * np.pi * 30 * cx) > 0).astype(float)
            c = np.sin(2 * np.pi * f * cx) * pulse * np.sin(np.pi * cx / 0.18)
            place(crickets, c * 0.12, chirp_t)
            chirp_t += 1 / rate + 0.1 * rng.random()
    s = wind + crickets
    # Crossfade the tail into the head so the loop has no seam.
    f = int(SR * 0.5)
    s[:f] = s[:f] * np.linspace(0, 1, f) + s[-f:] * np.linspace(1, 0, f)
    return s[: n - f]


# Reactions (everyone's phones, out of the game).
def clap():
    out = np.zeros(int(SR * 1.1))
    for k in range(5):
        n = int(SR * 0.08)
        c = (highpass(noise(0.08), 800)) * env(n, 0.001, 0.012)
        place(out, c, k * 0.19 + 0.01 * rng.random())
    return out


def laugh():
    out = np.zeros(int(SR * 1.1))
    for k, f in enumerate([330, 300, 280, 250]):
        x = t(0.17)
        tone = np.sign(np.sin(2 * np.pi * f * x)) * 0.5 + np.sin(2 * np.pi * f * 2 * x) * 0.3
        tone = lowpass(tone + 0.3 * noise(0.17), 1800)
        place(out, tone * np.sin(np.pi * x / 0.17), k * 0.22)
    return out


def gasp():
    x = t(0.6)
    n = noise(0.6)
    s = lowpass(n, 1500 + 2500 * x / 0.6) - lowpass(n, 400)
    return s * np.clip(x / 0.35, 0, 1) * np.exp(-np.clip(x - 0.4, 0, None) / 0.05)


def boo():
    x = t(1.0)
    f = 180 - 50 * x
    phase = 2 * np.pi * np.cumsum(f) / SR
    s = lowpass(np.sign(np.sin(phase)) + 0.2 * noise(1.0), 500)
    return s * np.clip(x / 0.08, 0, 1) * np.exp(-np.clip(x - 0.6, 0, None) / 0.12)


def fire():
    sec = 1.0
    out = lowpass(noise(sec), 700) * 0.4
    for _ in range(40):
        n = int(SR * 0.012)
        place(out, highpass(noise(0.012), 2000) * env(n, 0.0005, 0.003) * rng.uniform(0.4, 1), rng.uniform(0, sec - 0.02))
    x = t(sec)
    return out * np.sin(np.pi * x / sec) ** 0.5


def sob():
    out = np.zeros(int(SR * 1.3))
    for k, f0 in enumerate([520, 470]):
        x = t(0.55)
        f = f0 * (1 - 0.25 * x / 0.55) * (1 + 0.03 * np.sin(2 * np.pi * 7 * x))
        phase = 2 * np.pi * np.cumsum(f) / SR
        s = lowpass(np.sin(phase) + 0.4 * np.sign(np.sin(phase)), 1400)
        place(out, s * np.sin(np.pi * x / 0.55), k * 0.62)
    return out


# A throaty old-man cough, twice: Murubbi Ashche! (Murubbi spec, Twists).
def cough():
    out = np.zeros(int(SR * 1.2))
    for k, level in enumerate([1.0, 0.75]):
        sec = 0.28
        x = t(sec)
        n = noise(sec)
        body = lowpass(n, 1400) - lowpass(n, 250)
        voice = np.sign(np.sin(2 * np.pi * (140 - 40 * x / sec) * x)) * 0.35
        shape = np.clip(x / 0.01, 0, 1) * np.exp(-x / 0.09)
        place(out, lowpass(body + voice, 1800) * shape * level, 0.02 + k * 0.42)
    return out


if __name__ == '__main__':
    for name, fn in {
        'time-up': time_up,
        'gong': gong,
        'morning': morning,
        'drumroll': drumroll,
        'sting': sting,
        'crow': crow,
        'whoosh': whoosh,
        'night-ambient': night_ambient,
        'clap': clap,
        'laugh': laugh,
        'gasp': gasp,
        'boo': boo,
        'fire': fire,
        'sob': sob,
        'cough': cough,
    }.items():
        write(name, fn())
        print('wrote', name)
