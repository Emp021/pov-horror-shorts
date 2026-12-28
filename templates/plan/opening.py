#!/usr/bin/env python3
"""The first three seconds, measured the way the feed judges them: when is there sound, when a voice, when does something HAPPEN, how long does nothing happen.
   python plan/opening.py EP|FILE ...  [--sheet out/opening.jpg] [--json out/opening.json] [--no-voice]
EP = a part in out/EP (its _open.mp4 if there is one). Prints one line per video and a contact sheet; exit 1 if one is WEAK. It cannot see whether the picture is frightening: look at the sheet."""
import argparse, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import povcfg
ENV = povcfg.env(); SR, W, H, SEC, FPS = 16000, 108, 192, 3.0, 30
AT = [0, .2, .5, .8, 1.2, 1.6, 2, 2.5, 2.95]

def raw(args, dtype): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", *args, "-"], env=ENV, capture_output=True, check=True).stdout, dtype)
def find(x):
    if os.path.isfile(x): return x
    for f in (f"out/{x}/{x}_open.mp4", f"out/{x}/{x}.mp4"):
        if os.path.isfile(f): return f
    sys.exit(f"no video for '{x}'")
def lum(v):
    c = v / 255.0; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); y = c @ np.array([.2126, .7152, .0722]); return np.where(y > .008856, 116 * np.cbrt(y) - 16, 903.3 * y)

def read(f):
    n = int(SEC * FPS)
    v = raw(["-t", str(SEC + .3), "-i", f, "-an", "-vf", f"fps={FPS},scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24"], np.uint8).reshape(-1, H, W, 3)[:n]
    a = raw(["-t", str(SEC + .2), "-i", f, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le"], np.float32)
    hi = raw(["-t", str(SEC), "-i", f, "-vn", "-ac", "1", "-ar", str(SR), "-af", "highpass=f=250", "-f", "f32le"], np.float32)
    return v, a, hi

def measure(v, hi):
    g = v.astype(np.float32).mean(3)
    d = np.abs(g[3:] - g[:-3]).mean((1, 2))                          # change over 0.1 s, 0-255
    rel = d / (g.mean() + 8)                                         # a dark picture changes by less and is seen just as well
    event = np.flatnonzero(rel > .30); still = rel < .06
    run = best = at = 0
    for i, s in enumerate(still):
        run = run + 1 if s else 0
        if run > best: best, at = run, i - run + 1
    db = lambda x: float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-6)); q = int(.1 * SR); e = np.array([db(hi[i:i + q]) for i in range(0, len(hi) - q, q // 2)])
    rise = np.array([e[i] - e[max(0, i - 4):i].mean() if i else 0 for i in range(len(e))]); hits = np.flatnonzero((rise > 8) & (e > -24)) * .05
    return dict(sound0=round(db(hi[:int(.25 * SR)]), 1), sound1=round(db(hi[:SR]), 1), hit=round(float(hits[0]), 2) if len(hits) else None,
                event=round(float(event[0] + 1.5) / FPS, 2) if len(event) else None, moves=round(float(rel[:FPS].mean()), 3), moves3=round(float(rel.mean()), 3),
                still=round(best / FPS, 2), still_at=round(at / FPS, 2), L=round(float(lum(v[:FPS:6]).mean()), 0))

def known(x):
    """the script's own word times, when the part has them and opens where the story opens (a cold open shifts them)"""
    f = f"audio/{x}/events.json"
    if not os.path.isfile(f) or os.path.isfile(f"out/{x}/{x}_open.mp4"): return None
    V = sorted((v["at"], v.get("text", "")) for v in json.load(open(f, encoding="utf8"))["VOICE"]); w = [(t + i * .3, k) for t, s in V for i, k in enumerate(s.split())]
    w = [q for q in w if q[0] < SEC]; return (round(w[0][0], 2) if w else None, sum(t < 2 for t, _ in w), " ".join(k for _, k in w))

def voices(items, model="base"):
    """onset of the first word, and how many are said in 2 s (local speech recognition). It always listens to 30 s at a time, so 7 openings share one window"""
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device="cpu", compute_type="int8", cpu_threads=2); out = []; n, slot, pad = int((SEC + .2) * SR), 4 * SR, int(.4 * SR)  # a little silence first: a word on the very first sample is missed
    for k in range(0, len(items), 7):
        pack = items[k:k + 7]; x = np.zeros(slot * len(pack), np.float32)
        for i, a in enumerate(pack): c = a[:n]; x[i * slot + pad:i * slot + pad + len(c)] = c
        seg, _ = m.transcribe(x, language="en", beam_size=1, temperature=0, word_timestamps=True, condition_on_previous_text=False)
        w = [(q.start, q.word.strip()) for s in seg for q in s.words if q.probability > .2]
        for i in range(len(pack)): mine = [(t - i * 4 - .4, q) for t, q in w if i * 4 + .1 <= t < i * 4 + .4 + SEC]; out.append((round(max(0, mine[0][0]), 2) if mine else None, sum(t < 2 for t, _ in mine), " ".join(q for _, q in mine)[:60]))
    return out

def verdict(r):
    """what is wrong with an opening. Measured against stayed-to-watch on 14 Shorts of one channel (Dec 2026): the ten that kept 74-86% had a first word by 0.25 s and 6-9 words in 2 s;
    0 words kept 50% and 71%, 2-3 slow words 56%. A bang or a cut in the first second made no difference, so `event` and `hit` are only printed. One Short that passes kept 65%: necessary, not enough"""
    bad = []
    if r["sound0"] < -30: bad.append(f"silent start ({r['sound0']} dB)")
    if "words2" in r:
        if r["voice"] is None: bad.append("nobody speaks in 3 s")
        else:
            if r["voice"] > .4: bad.append(f"first word only at {r['voice']} s (wanted: by 0.25)")
            if r["words2"] < 5: bad.append(f"{r['words2']} words in 2 s: no whole sentence (wanted: 5-9)")
    if r["still"] > 1.6: bad.append(f"{r['still']} s without movement from {r['still_at']} s")
    if r["L"] < 10: bad.append(f"too dark (L* {r['L']:.0f})")
    return bad

if __name__ == "__main__":
    P = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); P.add_argument("what", nargs="+"); P.add_argument("--sheet", default="out/opening.jpg"); P.add_argument("--json"); P.add_argument("--no-voice", action="store_true"); o = P.parse_args()
    files = [find(x) for x in o.what]
    with ThreadPoolExecutor(4) as ex: data = list(ex.map(read, files))
    rows = [measure(v, hi) for v, _, hi in data]
    if not o.no_voice:
        V = [known(x) for x in o.what]; ask = [i for i, v in enumerate(V) if v is None]
        for i, v in zip(ask, voices([data[i][1] for i in ask]) if ask else []): V[i] = v
        soft = [i for i in ask if V[i][0] is None or V[i][0] > .4 or V[i][1] < 5]  # the small model misses soft words: a better one listens again before a voice is called weak
        for i, v in zip(soft, voices([data[i][1] for i in soft], "small.en") if soft else []): V[i] = max(V[i], v, key=lambda q: q[1])
        for r, (t, n, said) in zip(rows, V): r.update(voice=t, words2=n, said=said)
    from PIL import Image, ImageDraw
    S = Image.new("RGB", (W * 2 * len(AT), (H * 2 + 18) * len(files))); D = ImageDraw.Draw(S); weak = 0
    for y, (x, (v, _, _), r) in enumerate(zip(o.what, data, rows)):
        q = os.path.splitext(x.replace("\\", "/"))[0].split("/"); r["name"] = q[-3] + " " + q[-1] if len(q) > 2 and q[-1] == "quick" else q[-1]; r["bad"] = verdict(r); weak += bool(r["bad"]); top = y * (H * 2 + 18)
        for i, t in enumerate(AT): S.paste(Image.fromarray(v[min(int(t * FPS), len(v) - 1)]).resize((W * 2, H * 2)), (i * W * 2, top + 18)); D.text((i * W * 2 + 4, top + 3), f"{r['name']}  {t} s", fill="yellow")
        print(f"{r['name'][:26]:26} {'WEAK' if r['bad'] else 'ok  '} sound {r['sound0']:6} dB | word {str(r.get('voice')):5} ({r.get('words2', '-')} in 2 s) | event {str(r['event']):5} | hit {str(r['hit']):5} | moves {r['moves']:.3f}/{r['moves3']:.3f} | still {r['still']:.2f} | L* {r['L']:.0f}" + (f"\n{'':31} <- " + "; ".join(r["bad"]) if r["bad"] else ""))
    os.makedirs(os.path.dirname(o.sheet) or ".", exist_ok=True); S.save(o.sheet, quality=88); print("sheet:", o.sheet)
    if o.json: json.dump(rows, open(o.json, "w"), indent=1, default=float)
    sys.exit(1 if weak else 0)
