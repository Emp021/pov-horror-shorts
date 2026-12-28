#!/usr/bin/env python3
"""Open a finished Short on its PREMISE: a whole sentence from one of the characters, heard from the first moment, over the strongest pictures of the story. No 3D render, no new voices.
   python plan/hook.py EP ... [--quick]        --quick = only the first 6 s, small, to look at and listen to
Reads story/hooks/EP.json, out/EP/silent.mp4, audio/EP/mix.wav; writes out/EP/EP_hook.mp4 (-14 LUFS, peak <= -1 dBFS). The first version stays as it is. The recipe:
 { "pieces": [{ "from": "door-1", "a": 23.35, "b": 24.35, "zoom": [1.1, 1.2], "at": [0.6, 0.4] }],   pictures without a caption or a card; zoom and at (0..1) push in, and crop the part tag away
     "clean": true takes the piece from out/EP/clean.mp4, a render without tag and card, if you made one; a piece that has its own line and caption needs no "say"
 "y": 0.77,                                                                                     height of the caption: below a face, never on its mouth (0.665 = as in the story; over 0.78 the app's buttons cover it)
   "start": 0.0,                                                                                  where the story then begins. The last piece ending exactly there = no cut: the line lies over the story's own start
   "say": [{ "file": "audio/maintenance/voice/you_scared.mp3", "src": [0.05, 2.0], "at": 0.04, "color": "#7fd4ff", "italic": false, "words": [["You", 0.11], ...] }] }     at = when its first WORD is heard (it may lie after the cut, over the story); "until" = its caption leaves early, at a cut inside the front; word times are the voice file's
"""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from povmix import SR, ENV
FPS, W, H, QUICK = 30, 1080, 1920, "--quick" in sys.argv; TAGS = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
sh = lambda c, **k: subprocess.run([str(q) for q in c], check=True, env=ENV, **k)
def snd(f, *pre): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", *map(str, pre), "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], check=True, env=ENV, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def fade(x, a, b):
    x = x.copy(); i, j = max(1, int(a * SR)), max(1, int(b * SR)); x[:i] *= np.linspace(0, 1, i)[:, None]; x[-j:] *= np.linspace(1, 0, j)[:, None]; return x
def rms(x):
    """the loudness of the parts that sound"""
    q = SR // 20; e = np.sqrt((x[:len(x) // q * q].reshape(-1, q, 2) ** 2).mean((1, 2))); return float(np.sqrt((e[e > e.max() * .15] ** 2).mean()))
def loud(f): t = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], env=ENV, capture_output=True, text=True).stderr; return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", t)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", t)[-1])

def caption(words, on, color, italic, y=0.665, size=74, width=900):
    """the same caption as src/pov/overlay.tsx: the phrase stays up whole, the words already said take the speaker's colour"""
    f = ImageFont.truetype("public/fonts/Poppins-ExtraBold.ttf", size); im = Image.new("RGBA", (W, H)); rows, row, x = [], [], 0
    for i, w in enumerate(words):
        n = f.getlength(w)
        if row and x + n > width: rows.append((row, x - 20)); row, x = [], 0
        row.append((i, w, x)); x += n + 20
    rows.append((row, x - 20)); lh = size * 1.16; top = H * y - lh * len(rows) / 2
    for shadow in (True, False):
        layer = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(layer)
        for r, (row, n) in enumerate(rows):
            for i, w, x in row: d.text(((W - n) / 2 + x, top + lh * (r + .5) + (6 if shadow else 0)), w, font=f, anchor="lm", stroke_width=6, stroke_fill=(0, 0, 0, 150) if shadow else "#0b0a12", fill=(0, 0, 0, 150) if shadow else color if i <= on else "#ffffff")
        im = Image.alpha_composite(im, layer.filter(ImageFilter.GaussianBlur(8)) if shadow else layer)
    if italic: k = .2; im = im.transform(im.size, Image.AFFINE, (1, k, -k * H * y, 0, 1, 0), Image.BICUBIC)
    return im

def make(ep):
    r = json.load(open(f"story/hooks/{ep}.json", encoding="utf8")); P, start = r["pieces"], round(r.get("start", 0) * FPS); O = f"out/{ep}/hook"; os.makedirs(O, exist_ok=True)
    fr = [(round(p["a"] * FPS), round(p["b"] * FPS)) for p in P]; n = sum(b - a for a, b in fr); joined = P[-1]["from"] == ep and fr[-1][1] == start
    # ---- sound: the pictures' own sound underneath, the line in front, the cut itself is heard
    at = lambda f: int(f / FPS * SR); key = lambda p: (p["from"], "mix_film" if p.get("clean") else "mix"); mix = {e: snd(f"audio/{e[0]}/{e[1]}.wav") for e in {key(p) for p in P} | {(ep, "mix")}}; mix[ep] = mix[(ep, "mix")]; head = []
    for i, (p, (a, b)) in enumerate(zip(P, fr)): last = i == len(P) - 1; head.append(fade(mix[key(p)][at(a):at(b)], .006, .002 if last and joined else .02))
    head = np.concatenate(head); rest = mix[ep][at(start):]; y = np.concatenate([head, fade(rest, .002 if joined else .006, .001)]); duck = np.ones(len(y)); tail = 0; ref = rms(mix[ep]); caps = []
    lines = []
    for s in r["say"]:
        first = s["words"][0][1]; lead = min(s["at"], first - s["src"][0]); x = fade(snd(s["file"], "-ss", s["src"][0], "-t", s["src"][1] - s["src"][0])[int((first - s["src"][0] - lead) * SR):], .004, .05); t0 = s["at"] - lead; x *= 10 ** (s.get("db", 0) / 20) * ref * 1.25 / rms(x); i = int(t0 * SR)
        lines.append((i, x)); e = i + len(x); duck[max(0, i - SR // 50):e] = 10 ** (r.get("duck", -9) / 20); W_ = [(k, s["at"] + t - first) for k, t in s["words"]]; tail = max(tail, e / SR if s["at"] < n / FPS else 0)
        nxt = [q["at"] - .06 for q in r["say"] if q["at"] > s["at"]]; stop = min([n / FPS if not joined and s["at"] < n / FPS else e / SR + .12] + nxt + [s.get("until", 1e9)])
        for k in range(len(W_)): caps.append((0 if k == 0 and s["at"] < .3 else W_[k][1] - .05, W_[k + 1][1] - .05 if k + 1 < len(W_) else stop, caption([w for w, _ in W_], k, s["color"], s.get("italic"), s.get("y", r.get("y", .665)))))
    if tail > n / FPS + .12 and not joined: print(f"  {ep}: the line ends {tail - n / FPS:.2f} s after the cut: give the pictures more time")
    k = int(.06 * SR); y *= np.convolve(np.pad(duck, k, mode="edge"), np.ones(k) / k, "same")[k:-k][:, None]
    for i, x in lines: y[i:i + len(x)] += x[:len(y) - i]
    j = len(head); lib = r.get("sfx") or os.path.dirname(r["say"][0]["file"]).replace("voice", "sfx")
    for f, t, g in [] if joined else (("whoosh.wav", -.16, .3), ("boom.mp3", 0., .4)):
        if os.path.isfile(f"{lib}/{f}"): z = snd(f"{lib}/{f}")[:int(1.1 * SR)]; z = z / (np.abs(z).max() + 1e-9) * g * (np.linspace(1, 0, len(z)) ** 1.6)[:, None]; i = max(0, j + int(t * SR)); y[i:i + len(z)] += z[:len(y) - i]
    if QUICK: y = y[:6 * SR]
    wav = f"{O}/open.wav"; sh(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", SR, "-ac", 2, "-i", "-", wav], input=y.tobytes())
    # ---- picture
    inp, g, S = [], [], 2
    for i, (p, (a, b)) in enumerate(zip(P, fr)):
        inp += ["-ss", f"{a / FPS:.4f}", "-t", f"{(b - a) / FPS + .2:.4f}", "-i", f"out/{p['from']}/{'clean' if p.get('clean') else 'silent'}.mp4"]; m = b - a; z0, z1 = p.get("zoom", [1, 1]); u, v = p.get("at", [.5, .5])
        g.append(f"[{i}:v]trim=end_frame={m},setpts=PTS-STARTPTS" + (f",scale={W * S}:{H * S}:flags=lanczos,zoompan=z='{z0}+({z1}-{z0})*on/{m}':x='(iw-iw/zoom)*{u}':y='(ih-ih/zoom)*{v}':d=1:s={W}x{H}:fps={FPS}" if (z0, z1) != (1, 1) else "") + f",setsar=1[p{i}]")
    g.append("".join(f"[p{i}]" for i in range(len(P))) + f"concat=n={len(P)}:v=1[h0]"); q = len(P)
    inp += ["-ss", f"{start / FPS:.4f}", *(["-t", str(6 - n / FPS)] if QUICK else []), "-i", f"out/{ep}/silent.mp4"]; g.append(f"[{q}:v]setpts=PTS-STARTPTS,setsar=1[r]"); g.append("[h0][r]concat=n=2:v=1[c0]")
    for i, (a, b, im) in enumerate(caps): im.save(f"{O}/c{i}.png"); inp += ["-i", f"{O}/c{i}.png"]; g.append(f"[c{i}][{q + 1 + i}:v]overlay=enable='between(t,{a - .001:.3f},{b - .017:.3f})'[c{i + 1}]")
    out = f"{O}/quick.mp4" if QUICK else f"out/{ep}/{ep}_hook.mp4"; tmp = f"{O}/silent.mp4"; end = f"[c{len(caps)}]" + ("scale=540:-2" if QUICK else "null") + ",format=yuv420p[v]"
    sh(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex_threads", 2, "-filter_complex", ";".join(g + [end]), "-map", "[v]", "-r", FPS, "-threads", 3, "-c:v", "libx264", "-preset", "veryfast" if QUICK else "medium", "-crf", 20 if QUICK else 14, *TAGS, tmp])
    gain, lim = -14 - loud(wav)[0], .84
    while True:
        sh(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-i", wav, "-af", f"volume={gain}dB,alimiter=limit={lim}:attack=2:release=60:level=0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", SR, "-shortest", "-movflags", "+faststart", out]); I, pk = loud(out)
        if pk <= -1 or lim < .5: break
        lim *= .92
    os.remove(tmp); print(f"{out}: {n / FPS:.2f} s in front{' (over the story itself)' if joined else ''}, {len(y) / SR:.1f} s in all, {I} LUFS, peak {pk} dBFS", flush=True)

if __name__ == "__main__":
    E = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not E: sys.exit(__doc__)
    for e in E: make(e)
