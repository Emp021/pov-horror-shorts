#!/usr/bin/env python3
"""The whole story as ONE vertical Short: no part tags, no A/B cards, no black between the parts; the last part keeps its closing question.
   python plan/full_short.py plan  EP ...           which frames need a new picture
   python plan/full_short.py clean EP ...           renders only those frames (<id>Clean) and splices them in -> out/EP/clean.mp4 (resumes)
   python plan/full_short.py join  NAME EP1 EP2 ... -> out/NAME/silent.mp4 + audio/NAME/mix.wav; then the opening: python plan/hook.py NAME (recipe story/hooks/NAME.json)
EP needs out/EP/silent.mp4 and audio/EP/mix_film.wav (the film's sound has no countdown clock). A part whose picture was changed after its render needs the same change on the new frames:
story/curves.json {"EP": "0/0 0.5/0.43 1/0.98"} (ffmpeg curves). plan/full_check.py NAME looks at the result, plan/full_seams.py at the splices."""
import json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pov
from pov import TAGS, bundle, comp, fast, must
from povmix import SR, ENV
CURVES = json.load(open("story/curves.json", encoding="utf8")) if os.path.isfile("story/curves.json") else {}
curve = CURVES.get
def count(f): return int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], check=True, env=ENV, capture_output=True, text=True).stdout.strip().strip(","))
def ranges(ep):
    T = json.load(open(f"audio/{ep}/events.json", encoding="utf8"))["T"]; s = open(f"src/episodes/{ep}/Episode.tsx", encoding="utf8").read(); R = []
    if re.search(r"\btag: \{", s): R.append((0, int(T["tag"] * 30) + 2))
    if re.search(r"\bchoice: \{", s): R.append((int(T["choice"] * 30) - 1, int(np.ceil((T["choice"] + T.get("secs", 3)) * 30)) + 1))
    return R
def clean(ep):
    D, out = f"out/{ep}", f"out/{ep}/clean.mp4"; R = ranges(ep); n = count(f"{D}/silent.mp4"); c = comp(ep) + "Clean"; tag = bundle(); W = f"{D}/clean_{tag}"; os.makedirs(W, exist_ok=True)
    must([pov.NODE, "plan/blur_plan.mjs", "--serve", pov.BUNDLE, "--comp", c + "Sub", "--out", f"{W}/blur.json"]); p = json.load(open(f"{W}/blur.json"))["plan"]; assert len(p) == n, (len(p), n)
    f, inp, at, g = [], ["-i", f"{D}/silent.mp4"], 0, curve(ep)
    for i, (x, y) in enumerate(R):
        m = f"{W}/p{i}_m.mp4"
        if not os.path.isfile(m): fast(c, f"{W}/blur.json", m, f"{W}/work", False, x, y + 1, 10)
        if x > at: f.append(f"[0:v]trim=start_frame={at}:end_frame={x},setpts=PTS-STARTPTS[p{len(f)}]")
        inp += ["-i", m]; f.append(f"[{i + 1}:v]setpts=PTS-STARTPTS" + (f",curves=all='{g}',format=yuv420p" if g else "") + f"[p{len(f)}]"); at = y + 1
    if at < n: f.append(f"[0:v]trim=start_frame={at},setpts=PTS-STARTPTS[p{len(f)}]")
    must(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(f) + ";" + "".join(f"[p{k}]" for k in range(len(f))) + f"concat=n={len(f)}:v=1[v]", "-map", "[v]", "-r", "30", "-threads", "3", "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", *TAGS, out + ".part.mp4"])
    assert count(out + ".part.mp4") == n; os.replace(out + ".part.mp4", out); print(f"{out}: ready, new frames " + ", ".join(f"{x}-{y}" for x, y in R), flush=True)
def picture(f):
    """how many frames until the closing black"""
    n = count(f); s = max(0, n - 60); q = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"trim=start_frame={s},scale=64:114,format=gray", "-an", "-fps_mode", "passthrough", "-f", "rawvideo", "-"], env=ENV, capture_output=True, check=True).stdout
    top = np.frombuffer(q, np.uint8).reshape(-1, 64 * 114).max(1); k = len(top)
    while k and top[k - 1] <= 24: k -= 1
    return s + k
def join(name, eps):
    V = [f"out/{e}/clean.mp4" for e in eps]; keep = [picture(v) for v in V[:-1]] + [count(V[-1])]; at = np.concatenate([[0], np.cumsum(keep)]) / 30; total = at[-1]; mix = np.zeros((int((total + 3) * SR), 2)); os.makedirs(f"out/{name}", exist_ok=True); os.makedirs(f"audio/{name}", exist_ok=True)
    for e, a, k in zip(eps, at, keep):  # a part's last sound rolls on under the next one
        x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"audio/{e}/mix_film.wav", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], check=True, env=ENV, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
        m = min(len(x), int((k / 30 + 1.1) * SR)); x = x[:m].copy(); j = m - int(k / 30 * SR)
        if j > 0: x[-j:] *= (np.linspace(1, 0, j) ** 1.3)[:, None]
        i = int(round(a * SR)); mix[i:i + m] += x
    must(["ffmpeg", "-v", "error", "-y", *sum((["-i", v] for v in V), []), "-filter_complex", "".join(f"[{i}:v]trim=end_frame={k},setpts=PTS-STARTPTS[v{i}];" for i, k in enumerate(keep)) + "".join(f"[v{i}]" for i in range(len(V))) + f"concat=n={len(V)}:v=1[v]", "-map", "[v]", "-r", "30", "-threads", "3", "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", *TAGS, f"out/{name}/silent.mp4"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", f"audio/{name}/mix.wav"], input=mix[: int(total * SR)].tobytes(), check=True, env=ENV)
    json.dump(dict(eps=eps, at=list(at[:-1]), keep=keep), open(f"out/{name}/parts.json", "w")); print(f"out/{name}/silent.mp4: {total:.1f} s, parts start at " + " ".join(f"{q:.2f}" for q in at[:-1]))
if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ("plan", "clean", "join"): sys.exit(__doc__)
    if a[0] == "plan": t = 0; [print(e, ranges(e), "curve" if curve(e) else "") for e in a[1:]]; print("frames:", sum(y - x + 1 for e in a[1:] for x, y in ranges(e)))
    if a[0] == "clean":
        for e in a[1:]: clean(e)
    if a[0] == "join": join(a[1], a[2:])
