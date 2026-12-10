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


def soft_transition() -> np.ndarray:
    """Gentle airy breath with a soft low tone."""
    tt = t(0.9)
    air = lowpass(sweep(0.9, 400, 2200, 1.0, 0.5, 2.0), 3000)
    tone = np.sin(2 * np.pi * 196 * tt) * np.sin(np.pi * tt / 0.9) ** 2 * 0.25
    return air + tone


def zoom_in() -> np.ndarray:
    """Soft rising swell for camera zooms."""
    tt = t(0.6)
    freq = 260 * 2 ** (1.2 * tt / 0.6)
    tone = np.sin(2 * np.pi * np.cumsum(freq) / SR) * 0.3
    air = sweep(0.6, 500, 4000, 1.5, 0.4, 1.2)
    env = (tt / 0.6) ** 1.5 * np.exp(-np.clip(tt - 0.5, 0, None) * 40)
    return (air + tone) * env


def pop() -> np.ndarray:
    tt = t(0.14)
    freq = 900 * np.exp(-tt * 28) + 380
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-tt * 38)


def tick() -> np.ndarray:
    tt = t(0.05)
    click = np.sin(2 * np.pi * 3200 * tt) * np.exp(-tt * 160)
    return click + 0.3 * highpass(RNG.standard_normal(tt.size), 4000) * np.exp(-tt * 300)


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


def music(seconds: float = 84.0, bpm: float = 84.0) -> np.ndarray:
    """Soft lo-fi bed: electric-piano chords, kick, rim hat, vinyl-free."""
    total = int(SR * seconds)
    out = np.zeros((total, 2))
    beat = 60 / bpm
    bar = beat * 4
    # Fmaj7 - Em7 - Dm7 - Cmaj7 (warm, neutral)
    chords = [
        [53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59],
    ]

    def midi(n: int) -> float:
        return 440 * 2 ** ((n - 69) / 12)

    def epiano(f: float, dur: float) -> np.ndarray:
        tt = t(dur)
        tone = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 2 * f * tt)
                + 0.08 * np.sin(2 * np.pi * 3 * f * tt))
        env = (1 - np.exp(-tt * 40)) * np.exp(-tt * 0.9)
        trem = 1 + 0.12 * np.sin(2 * np.pi * 4.5 * tt)
        return tone * env * trem

    def place(sig: np.ndarray, start: float, gain: float, pan: float = 0.0) -> None:
        i = int(start * SR)
        if i >= total:
            return
        n = min(sig.size, total - i)
        out[i: i + n, 0] += sig[:n] * gain * (1 - pan) / 2 * 2
        out[i: i + n, 1] += sig[:n] * gain * (1 + pan) / 2 * 2

    kick_t = t(0.4)
    kick = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-kick_t * 30)) / SR) * np.exp(-kick_t * 9)
    hat_t = t(0.06)
    hat = highpass(RNG.standard_normal(hat_t.size), 7000) * np.exp(-hat_t * 90)
    snare_t = t(0.25)
    snare = bandpass(RNG.standard_normal(snare_t.size), 900, 5000) * np.exp(-snare_t * 22)

    n_bars = int(seconds / bar) + 1
    for b in range(n_bars):
        start = b * bar
        chord = chords[b % 4]
        for j, note in enumerate(chord):
            place(epiano(midi(note), bar * 1.05), start + j * 0.012, 0.16, pan=(j - 1.5) * 0.25)
        place(epiano(midi(chord[0] - 12), bar), start, 0.22)
        for k in range(4):
            bt = start + k * beat
            if k in (0, 2) or (k == 3 and b % 2 == 1):
                place(kick, bt + (0.5 * beat if k == 3 else 0), 0.55)
            if k in (1, 3):
                place(snare, bt + 0.01, 0.16)
            for h in range(2):
                place(hat, bt + h * beat / 2 + (0.03 if h else 0), 0.08 if h else 0.12, pan=0.3)

    out = lowpass(out.T, 5200).T
    fade = int(SR * 2.5)
    out[:fade] *= np.linspace(0, 1, fade)[:, None]
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return out


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("whoosh_1", whoosh_1), ("whoosh_2", whoosh_2), ("whoosh_3", whoosh_3),
                     ("swipe", swipe), ("soft_transition", soft_transition), ("zoom_in", zoom_in)]:
        save(name, fn(), 0.8)
    save("pop", pop(), 0.8)
    save("tick", tick(), 0.6)
    save("impact", impact(), 0.95)
    save("riser", riser(), 0.8)
    save("click", click(), 0.7)
    if not (OUT / "music.mp3").exists():
        save("music", music(), 0.7)
