"""Synthesize placeholder sound effects + a lo-fi music bed into public/sfx.

Run:  python3 scripts/make-sfx.py
Replace any file later with a real one (same name) from Pixabay / Mixkit.
"""

import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "sfx"
RNG = np.random.default_rng(7)


def t(seconds: float) -> np.ndarray:
    return np.arange(int(SR * seconds)) / SR


def bandpass(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lowpass(x: np.ndarray, hz: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, hz, btype="low", fs=SR, output="sos"), x)


def highpass(x: np.ndarray, hz: float) -> np.ndarray:
    return sosfilt(butter(2, hz, btype="high", fs=SR, output="sos"), x)


def normalize(x: np.ndarray, peak: float = 0.9) -> np.ndarray:
    return x / (np.max(np.abs(x)) + 1e-9) * peak


def save(name: str, x: np.ndarray, peak: float = 0.9) -> None:
    x = normalize(x, peak)
    stereo = np.stack([x, x], axis=1) if x.ndim == 1 else x
    pcm = (np.clip(stereo, -1, 1) * 32767).astype("<i2")
    with tempfile.NamedTemporaryFile(suffix=".raw") as raw:
        raw.write(pcm.tobytes())
        raw.flush()
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2",
             "-i", raw.name, "-b:a", "192k", str(OUT / f"{name}.mp3")],
            check=True,
        )
    print("wrote", OUT / f"{name}.mp3")


def sweep(seconds: float, lo: float, hi: float, power: float, width: float, env_power: float, down: bool = False) -> np.ndarray:
    """Noise through a moving band-pass (the basis of every whoosh)."""
    tt = t(seconds)
    noise = RNG.standard_normal(tt.size)
    out = np.zeros_like(noise)
    chunk = 512
    for i in range(0, noise.size, chunk):
        p = i / noise.size
        p = 1 - p if down else p
        center = lo + (hi - lo) * p ** power
        seg = bandpass(noise[max(0, i - 2048): i + chunk], center * (1 - width), center * (1 + width))
        out[i: i + chunk] = seg[-min(chunk, noise.size - i):]
    env = np.sin(np.pi * np.clip(tt / seconds, 0, 1)) ** env_power
    return out * env


def whoosh_1() -> np.ndarray:
    return sweep(0.55, 300, 5500, 1.6, 0.4, 2.2)


def whoosh_2() -> np.ndarray:
    """Lower, longer, falling."""
    return sweep(0.75, 180, 2600, 1.2, 0.35, 1.6, down=True)


def whoosh_3() -> np.ndarray:
    """Airy, wide, quick swell."""
    tt = t(0.45)
    x = sweep(0.45, 800, 7000, 2.0, 0.55, 3.0)
    return x + 0.15 * np.sin(2 * np.pi * (220 + 400 * tt) * tt) * np.sin(np.pi * tt / 0.45) ** 3


def swipe() -> np.ndarray:
    """Short bright swipe with a fast attack."""
    tt = t(0.28)
    x = sweep(0.28, 1500, 9000, 1.0, 0.3, 1.0)
    return x * np.exp(-tt * 6)


def swoosh_fast() -> np.ndarray:
    """Very short, bright swoosh for zooms."""
    tt = t(0.22)
    return sweep(0.22, 900, 8000, 1.3, 0.35, 1.4) * np.exp(-tt * 4)


def pop_1() -> np.ndarray:
    tt = t(0.14)
    freq = 900 * np.exp(-tt * 28) + 380
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt * 38)


def pop_2() -> np.ndarray:
    """Higher, rounder pop (alternates with pop_1)."""
    tt = t(0.12)
    freq = 1300 * np.exp(-tt * 34) + 560
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt * 44)


def bell(f: float, seconds: float, decay: float) -> np.ndarray:
    tt = t(seconds)
    partials = [(1, 1.0), (2.0, 0.45), (2.76, 0.25), (5.4, 0.08)]
    x = sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * decay * (1 + m * 0.4)) for m, a in partials)
    return x * (1 - np.exp(-tt * 900))


def ding() -> np.ndarray:
    """Clean bright bell for good numbers."""
    return bell(1568, 0.9, 4.0)


def cash() -> np.ndarray:
    """Cash-register style: two quick bells over a short coin shimmer."""
    tt = t(0.8)
    x = np.zeros(tt.size)
    for start, f in [(0.0, 2093), (0.07, 2637)]:
        b = bell(f, 0.8 - start, 6.0)
        i = int(start * SR)
        x[i: i + b.size] += b[: x.size - i]
    shimmer = bandpass(RNG.standard_normal(tt.size), 5000, 11000) * np.exp(-tt * 14) * 0.25
    return x + shimmer


def notification() -> np.ndarray:
    """Soft two-note alert (up a fifth)."""
    a = bell(880, 0.25, 9.0)
    b = bell(1318, 0.45, 7.0)
    x = np.zeros(int(SR * 0.6))
    x[: a.size] += a
    i = int(0.12 * SR)
    x[i: i + b.size] += b[: x.size - i]
    return x


def camera() -> np.ndarray:
    """Shutter: two short mechanical clicks."""
    tt = t(0.22)
    x = np.zeros(tt.size)
    for start, f in [(0.0, 2600), (0.09, 1800)]:
        i = int(start * SR)
        n = int(0.05 * SR)
        tl = t(0.05)
        c = bandpass(RNG.standard_normal(n), f * 0.6, f * 1.8) * np.exp(-tl * 140) + 0.4 * np.sin(2 * np.pi * f * tl) * np.exp(-tl * 200)
        x[i: i + n] += c
    return x


def typing() -> np.ndarray:
    """About 0.9 s of light key taps."""
    tt = t(0.9)
    x = np.zeros(tt.size)
    for k, start in enumerate(np.cumsum(RNG.uniform(0.07, 0.13, 9))):
        i = int(start * SR)
        n = int(0.03 * SR)
        if i + n >= x.size:
            break
        tl = t(0.03)
        x[i: i + n] += bandpass(RNG.standard_normal(n), 1500, 6000) * np.exp(-tl * 220) * (0.7 + 0.3 * (k % 2))
    return x


def music(seconds: float = 82.0, bpm: float = 112.0) -> np.ndarray:
    """Light, upbeat corporate bed: plucky arpeggio, warm pad, bass, soft kick / clap / hats."""
    total = int(SR * seconds)
    out = np.zeros((total, 2))
    beat = 60 / bpm
    bar = beat * 4
    # C - G - Am - F (bright, positive)
    chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]

    def midi(n: int) -> float:
        return 440 * 2 ** ((n - 69) / 12)

    def pluck(f: float, dur: float) -> np.ndarray:
        tt = t(dur)
        tone = np.sign(np.sin(2 * np.pi * f * tt)) * 0.3 + np.sin(2 * np.pi * f * tt)
        return lowpass(tone * np.exp(-tt * 9), 3500)

    def pad(fs: list[float], dur: float) -> np.ndarray:
        tt = t(dur)
        x = sum(np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 1.003 * tt) for f in fs)
        env = np.minimum(1, tt / 0.4) * np.minimum(1, (dur - tt) / 0.4)
        return x * env

    def place(sig: np.ndarray, start: float, gain: float, pan: float = 0.0) -> None:
        i = int(start * SR)
        if i >= total:
            return
        n = min(sig.size, total - i)
        out[i: i + n, 0] += sig[:n] * gain * (1 - pan)
        out[i: i + n, 1] += sig[:n] * gain * (1 + pan)

    kt = t(0.3)
    kick = np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-kt * 35)) / SR) * np.exp(-kt * 12)
    ht = t(0.05)
    hat = highpass(RNG.standard_normal(ht.size), 8000) * np.exp(-ht * 110)
    ct = t(0.18)
    clap = bandpass(RNG.standard_normal(ct.size), 1200, 6000) * np.exp(-ct * 28)

    n_bars = int(seconds / bar) + 1
    for b in range(n_bars):
        start = b * bar
        chord = chords[b % 4]
        place(pad([midi(n) for n in chord], bar), start, 0.05)
        place(np.sin(2 * np.pi * midi(chord[0] - 24) * t(bar)) * np.exp(-t(bar) * 0.6), start, 0.28)
        arp = chord + [chord[0] + 12, chord[1] + 12, chord[2], chord[1], chord[0] + 12]
        for k in range(8):
            place(pluck(midi(arp[k % len(arp)] + 12), beat * 0.9), start + k * beat / 2, 0.09, pan=0.35 if k % 2 else -0.35)
        for k in range(4):
            bt = start + k * beat
            place(kick, bt, 0.45)
            if k in (1, 3):
                place(clap, bt, 0.14)
            place(hat, bt + beat / 2, 0.07, pan=0.3)

    out = lowpass(out.T, 7000).T
    fade = int(SR * 1.0)
    out[:fade] *= np.linspace(0, 1, fade)[:, None]
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return out


def impact() -> np.ndarray:
    tt = t(1.6)
    freq = 120 * np.exp(-tt * 6) + 38
    phase = 2 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-tt * 2.6)
    crack = lowpass(RNG.standard_normal(tt.size), 1800) * np.exp(-tt * 22)
    sub = np.tanh(2.2 * body)
    return sub + 0.35 * crack


def click() -> np.ndarray:
    tt = t(0.08)
    a = np.sin(2 * np.pi * 2100 * tt) * np.exp(-tt * 120)
    b = bandpass(RNG.standard_normal(tt.size), 2000, 7000) * np.exp(-tt * 260)
    return a * 0.6 + b


def riser() -> np.ndarray:
    """1.8 s rising noise + tone sweep that ends on the reveal."""
    tt = t(1.8)
    noise = RNG.standard_normal(tt.size)
    out = np.zeros_like(noise)
    chunk = 512
    for i in range(0, noise.size, chunk):
        p = i / noise.size
        center = 400 + 6000 * p ** 2
        seg = bandpass(noise[max(0, i - 2048): i + chunk], center * 0.7, center * 1.3)
        out[i: i + chunk] = seg[-min(chunk, noise.size - i):]
    freq = 110 * 2 ** (3 * tt / 1.8)
    tone = np.sin(2 * np.pi * np.cumsum(freq) / SR) * 0.35
    env = (tt / 1.8) ** 2.2
    return (out + tone) * env


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("whoosh_1", whoosh_1), ("whoosh_2", whoosh_2), ("whoosh_3", whoosh_3),
                     ("swipe", swipe), ("swoosh_fast", swoosh_fast)]:
        save(name, fn(), 0.8)
    save("pop_1", pop_1(), 0.8)
    save("pop_2", pop_2(), 0.8)
    save("ding", ding(), 0.7)
    save("cash", cash(), 0.7)
    save("notification", notification(), 0.7)
    save("camera", camera(), 0.7)
    save("typing", typing(), 0.6)
    save("impact", impact(), 0.95)
    save("riser", riser(), 0.8)
    save("click", click(), 0.7)
    save("music", music(), 0.7)
