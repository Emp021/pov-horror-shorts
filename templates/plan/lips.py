#!/usr/bin/env python3
"""The mouth's movement, measured from the voice takes: python plan/lips.py EP [take ...]  -> src/episodes/EP/lips.ts (every line that is not the viewer's own)
open 0..1 = how far the jaw drops, wide 0..1 = "ee" against "oo", 60 values a second, in the episode's own time"""
import json, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from povmix import load, library, SR
def main(ep, want):
    V = json.load(open(f"audio/{ep}/events.json", encoding="utf8"))["VOICE"]; out = []
    for v in V:
        if not v.get("text") or (v["take"] not in want if want else v["take"].startswith("you")): continue
        a, b = v["src"]; x = load(f"audio/{library(ep)}/voice/{v['take']}.mp3", a, b - a); h, n = SR // 60, 2048; x = np.pad(x, (n // 2, n)); K = int((b - a) * 60) + 1; f = np.fft.rfftfreq(n, 1 / SR)
        P = np.stack([np.abs(np.fft.rfft(x[k * h:k * h + n] * np.hanning(n))) ** 2 for k in range(K)]); E = lambda p, q: P[:, (f > p) & (f < q)].sum(1)
        e = np.sqrt(E(200, 3500)); e = np.convolve(np.pad(e, 1, mode="edge"), [.25, .5, .25], "valid"); o = np.clip((e / np.percentile(e, 93) - .07) / .93, 0, 1) ** .6; r = np.log10((E(1700, 3600) + 1e-9) / (E(250, 900) + 1e-9)); w = np.clip((r - np.percentile(r, 15)) / (np.ptp(np.percentile(r, [15, 85])) + 1e-9), 0, 1); w = np.convolve(np.pad(w, 2, mode="edge"), np.ones(5) / 5, "valid")
        s = np.zeros(K)                                         # a jaw has weight: it opens fast and falls shut a little slower
        for k in range(K): p = s[k - 1] if k else 0; s[k] = p + (o[k] - p) * (.62 if o[k] > p else .4)
        out.append(dict(take=v["take"], at=round(v["at"], 3), open=[round(float(q), 2) for q in s], wide=[round(float(q), 2) for q in w])); print(f"{ep} {v['take']}: {K} steps, jaw open {np.mean(s > .25):.0%} of the time, {int(((s[1:] > .35) & (s[:-1] <= .35)).sum())} openings, '{v['text']}'")
    open(f"src/episodes/{ep}/lips.ts", "w", encoding="utf8", newline="\n").write("// Made by plan/lips.py from the voice takes. Do not edit.\nimport type { Lips } from \"../../pov/life\";\nexport const LIPS: Lips = " + json.dumps(out) + ";\n")
if __name__ == "__main__": main(sys.argv[1], sys.argv[2:])
