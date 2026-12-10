"""Word-level timing without a speech model.

Each spoken segment (start|end|text from the voice pauses) is split into words.
Word boundaries start proportional to word length, then snap to the quietest
10 ms frame nearby (the small gaps between words). Output: src/data/words.json
Run: python3 scripts/align.py
"""
import json
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 16000
HOP = 160  # 10 ms

pcm = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", str(ROOT / "public/voiceover/voiceover.mp3"),
     "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
    check=True, capture_output=True,
).stdout
audio = np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768
frames = audio[: len(audio) // HOP * HOP].reshape(-1, HOP)
rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
rms = np.convolve(rms, np.ones(3) / 3, mode="same")


def weight(word: str) -> float:
    return len(word) + 1.5


segments = []
for line in (ROOT / "scripts/segments.txt").read_text(encoding="utf-8").splitlines():
    if not line.strip():
        continue
    s, e, text = line.split("|")
    s, e = float(s), float(e)
    words = text.split()
    w = np.array([weight(x) for x in words])
    bounds = s + (e - s) * np.concatenate([[0], np.cumsum(w) / w.sum()])
    snapped = [s]
    for b in bounds[1:-1]:
        lo = max(int((b - 0.13) * 100), int(snapped[-1] * 100) + 8)
        hi = min(int((b + 0.13) * 100), int(e * 100) - 8)
        if hi <= lo:
            snapped.append(b)
            continue
        i = lo + int(np.argmin(rms[lo:hi]))
        snapped.append(i / 100)
    snapped.append(e)
    segments.append({
        "start": s, "end": e, "text": text,
        "words": [{"text": wd, "start": round(snapped[i], 2), "end": round(snapped[i + 1], 2)}
                  for i, wd in enumerate(words)],
    })

out = ROOT / "src/data/words.json"
out.write_text(json.dumps(segments, ensure_ascii=False, indent=1), encoding="utf-8")
for si, seg in enumerate(segments):
    print(si, "  ".join(f"[{i}]{w['text']}@{w['start']}" for i, w in enumerate(seg["words"])))
