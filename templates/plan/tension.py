#!/usr/bin/env python3
"""The tension meter: a finished video, second by second. Where does nothing new happen for too long?
   python plan/tension.py FILE|EP ... [--out out/tension] [--no-voice]        prints the weak stretches, draws one picture per video
Three things are measured ten times a second: SOUND (how loud, does it rise or break off), MOVEMENT (how much of the picture changes), NEW (a view not seen in the
last seconds, a spoken word, a sudden sound). Something new counts fully at once and fades within about two seconds. 0-100. It cannot tell whether a thing is
frightening, or whether a story is good. It is a guess from rules, not from viewers, until real drop-off curves have been laid beside it (LEARNT below).
NOT for narrated videos: every spoken word counts as something new, so 15 of 16 narrated Shorts got no mark at all, also those people left early (tested Dec 2026 against
their real watched-percentage; no link at all with stayed-to-watch). For horror with long quiet looks it is a place to look, never a verdict."""
import argparse, hashlib, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import povcfg
ENV = povcfg.env(); R, W, H, SR = 10, 72, 128, 16000; LEVELS = dict(weak=(34, 2.0), slow=(42, 1.5)); LEARNT = None   # below this score for so many seconds
def raw(a, t): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", *a, "-"], env=ENV, capture_output=True, check=True).stdout, t)
def find(x):
    for f in (x, f"out/{x}/{x}_hook.mp4", f"out/{x}/{x}.mp4"):
        if os.path.isfile(f): return f
    sys.exit(f"no video for '{x}'")
def words(f, model="base"):
    """when each word starts; kept in out/tension/words"""
    s = os.stat(f); k = hashlib.sha1(f"{os.path.abspath(f)}{s.st_size}{s.st_mtime_ns}{model}".encode()).hexdigest()[:16]; c = f"out/tension/words/{k}.json"
    if os.path.isfile(c): return json.load(open(c, encoding="utf8"))
    os.environ.setdefault("HF_HUB_OFFLINE", "1"); global _M
    try: _M
    except NameError:
        from faster_whisper import WhisperModel; _M = WhisperModel(model, device="cpu", compute_type="int8", cpu_threads=2)
    seg, _ = _M.transcribe(raw(["-i", f, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le"], np.float32).copy(), beam_size=1, language="en", word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
    w = [[round(float(q.start), 2), q.word.strip()] for g in seg for q in g.words if q.probability > .35]; os.makedirs(os.path.dirname(c), exist_ok=True); json.dump(w, open(c, "w", encoding="utf8")); return w
def measure(f, voice=True):
    wide = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", f], env=ENV, capture_output=True, text=True).stdout.split(","); wide = int(wide[0]) > int(wide[1]); w, h = (H, W) if wide else (W, H)
    v = raw(["-i", f, "-an", "-vf", f"fps={R},scale={w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24"], np.uint8).reshape(-1, h, w, 3); a = raw(["-i", f, "-vn", "-ac", "1", "-ar", str(SR), "-af", "highpass=f=130", "-f", "f32le"], np.float32); n = min(len(v), int(len(a) / SR * R))
    g = v[:n].astype(np.float32); y = g.mean(3); lum = y.mean((1, 2)) + 9; mv = np.zeros(n); mv[1:] = np.abs(y[1:] - y[:-1]).mean((1, 2)) / lum[1:]
    b = g.reshape(n, h // 8, 8, w // 8, 8, 3).mean((2, 4)).reshape(n, -1) / lum[:, None]; nw = np.zeros(n)                       # the picture in blocks, brightness taken out
    for i in range(1, n): j = b[max(0, i - 40):max(1, i - 3)]; nw[i] = np.abs(j - b[i]).mean(1).min()                               # how unlike everything of the last 4 s
    d = 10 * np.log10(np.array([np.mean(a[int(i * SR / R):int((i + 1) * SR / R)] ** 2) for i in range(n)]) + 1e-7)
    return dict(n=n, wide=wide, mv=mv, nw=nw, db=d, lum=lum - 9, words=words(f) if voice else [])
def score(m):
    n, d = m["n"], m["db"]; sm = lambda x, k: np.convolve(np.pad(x, (k // 2, k - 1 - k // 2), mode="edge"), np.ones(k) / k, "valid"); cl = lambda x: np.clip(x, 0, 1); ref = np.percentile(d, 90)
    loud = cl((sm(d, 5) - (ref - 26)) / 26); long_ = sm(d, 31); turn = cl(np.abs(sm(d, 7) - long_) / 14); sound = cl(.75 * loud + .5 * turn)     # a break into silence is tension too, for a moment
    move = cl(np.log(np.maximum(sm(m["mv"], 5), 1e-4) / .012) / np.log(.22 / .012)); I = np.zeros(n); I = np.maximum(I, cl((m["nw"] - .035) / .22))
    for i in range(3, n):
        up = d[i] - d[i - 3:i].mean()
        if up > 7 and d[i] > ref - 20: I[i] = max(I[i], min(.8, .3 + (up - 7) / 20))
    for t, _ in m["words"]: i = min(n - 1, int(t * R)); I[i] = max(I[i], .55)
    new = np.zeros(n); k = np.exp(-1 / (R * 1.5))
    for i in range(n): new[i] = max(I[i], new[i - 1] * k if i else 0)
    T = 100 * (.25 * sound + .25 * move + .5 * new); return dict(T=sm(T, 5), sound=100 * sound, move=100 * move, new=100 * new)
def dull(T, n, level, tail=1.0):
    lim, long_ = LEVELS[level]; out, i = [], 0; low = T < lim
    while i < n:
        if low[i]:
            j = i
            while j < n and (low[j] or low[j:j + 4].any()): j += 1                                                                       # one blink does not wake anybody
            if (j - i) / R >= long_ and i / R < n / R - tail: out.append((i / R, j / R, float(T[i:j].mean())))
            i = j
        else: i += 1
    return out
BG, INK, DIM, GRID, BLUE, SLOW, BAD = "#191919", "#efefef", "#9c9c9c", "#383838", "#338ced", "#f18a59", "#dc3c3d"
def draw(a, name, out, strip=True, w=1500, h=300):
    """the curve over the film itself: one second is as wide in both"""
    from PIL import Image, ImageDraw, ImageFont
    ft = lambda n, b="Bold": ImageFont.truetype(f"public/fonts/Poppins-{b}.ttf", n); L, Rm, top = 70, 30, 74; pw, n, sec = w - L - Rm, len(a["T"]), a["seconds"]; X = lambda t: L + pw * t / sec; th = 0
    if strip:
        v = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", a["file"]], env=ENV, capture_output=True, text=True).stdout.strip().split(","); asp = int(v[0]) / int(v[1]); k = 18 if asp < 1 else 10; tw = pw // k; th = int(tw / asp); fr = raw(["-i", a["file"], "-an", "-vf", f"fps={k / sec:.5f},scale={tw}:{th}", "-f", "rawvideo", "-pix_fmt", "rgb24"], np.uint8).reshape(-1, th, tw, 3)[:k]
    im = Image.new("RGB", (w, top + h + 44 + (th + 16 if strip else 0)), BG); d = ImageDraw.Draw(im, "RGBA"); Y = lambda q: top + h - h * q / 100; d.text((L, 16), name, font=ft(26), fill=INK); d.text((w - Rm, 22), f"average {a['mean']:.0f}", font=ft(20), fill=DIM, anchor="ra")
    for q in (0, 50, 100): d.line((L, Y(q), w - Rm, Y(q)), fill=GRID, width=1); d.text((L - 12, Y(q)), str(q), font=ft(16), fill=DIM, anchor="rm")
    P = [(X(i / R), Y(t)) for i, t in enumerate(a["T"])]; d.polygon([(X(0), Y(0)), *P, (P[-1][0], Y(0))], fill=(57, 135, 229, 46)); d.line(P, fill=BLUE, width=3, joint="curve")
    for key, col, word in (("weak", BAD, "WEAK"), ("slow", SLOW, "slow")):
        for s0, s1, _ in a[key]: c = tuple(int(col[i:i + 2], 16) for i in (1, 3, 5)); d.rectangle((X(s0), top, X(s1), top + h), fill=(*c, 62)); d.rectangle((X(s0), top + h - 5, X(s1), top + h), fill=col); d.text(((X(s0) + X(s1)) / 2, top + 6), f"! {word}", font=ft(17), fill=INK, anchor="ma"); d.text(((X(s0) + X(s1)) / 2, top + 28), f"{s0:.0f}-{s1:.0f} s", font=ft(15), fill=INK, anchor="ma")
    for t in range(0, int(sec) + 1, 5): d.text((X(t), top + h + 10), f"{t} s", font=ft(16), fill=DIM, anchor="ma")
    if strip:
        for i, q in enumerate(fr): im.paste(Image.fromarray(q), (L + i * tw, top + h + 44))
    im.save(out)
if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("videos", nargs="+"); p.add_argument("--out", default="out/tension"); p.add_argument("--no-voice", action="store_true"); q = p.parse_args(); os.makedirs(q.out, exist_ok=True); A = {}
    F = [find(x) for x in q.videos]
    with ThreadPoolExecutor(2) as ex: M = list(ex.map(lambda f: measure(f, False), F))
    for x, f, m in zip(q.videos, F, M):
        if not q.no_voice: m["words"] = words(f)
        s = score(m); W_ = dull(s["T"], m["n"], "weak"); S_ = [q for q in dull(s["T"], m["n"], "slow") if not any(a < q[1] and b > q[0] for a, b, _ in W_)]; A[x] = dict(file=f, seconds=m["n"] / R, mean=round(float(s["T"].mean()), 1), weak=W_, slow=S_, T=[round(float(t), 1) for t in s["T"]], parts={k: [round(float(t), 1) for t in s[k]] for k in ("sound", "move", "new")}, words=m["words"])
        nm = os.path.splitext(os.path.basename(f))[0]; print(f"{nm:44s} {m['n'] / R:6.1f} s | mean {s['T'].mean():3.0f} | p10 {np.percentile(s['T'], 10):3.0f} | words {len(m['words']):3d} | WEAK " + (", ".join(f"{a:.1f}-{b:.1f}" for a, b, _ in W_) or "-") + " | slow " + (", ".join(f"{a:.1f}-{b:.1f}" for a, b, _ in S_) or "-"), flush=True); draw(A[x], nm, f"{q.out}/{nm}.png")
    json.dump(A, open(q.out + "/tension.json", "w"), indent=0)
