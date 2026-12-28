"""The 16:9 parts as one film: no black between the parts, sound running on over the cuts, movie captions, a subtitle file.
   python plan/film.py NAME EP1 EP2 ... [--draft]      -> out/NAME_film.mp4, out/NAME_film.srt   (pov.py film calls it)
Each EP needs out/EP/wide/silent.mp4 (pov.py render EP --wide) and audio/EP/mix_film.wav (pov.py mix EP).
A Short ends in black; in the film each part is cut at its last picture and its last sound rolls on under the next one.
Captions are burned in when story/NAME.captions.json exists: who speaks (name, colour), the font, and lines the Shorts do not caption."""
import json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from povmix import SR, ENV
A = [a for a in sys.argv[1:] if not a.startswith("--")]; draft = "--draft" in sys.argv; name, eps = A[0], A[1:]; sh = lambda c, **k: subprocess.run([str(q) for q in c], check=True, env=ENV, **k)
TAGS = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
def frames(f): return int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], check=True, env=ENV, capture_output=True, text=True).stdout.strip().strip(","))
def stereo(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], check=True, env=ENV, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
def picture(f):
    """how many frames until the closing black"""
    n = frames(f); s = max(0, n / 30 - 2)
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vf", f"trim=start_frame={int(s * 30)},scale=320:-1,blackdetect=d=0.06:pix_th=0.04:pic_th=0.995", "-an", "-f", "null", "-"], env=ENV, capture_output=True, text=True).stderr
    for a, b in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", o):
        if float(b) * 30 >= n - 2.5: return round(float(a) * 30)
    # one or two black frames are too short for blackdetect: measure the last pictures one by one
    q = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"trim=start_frame={n - 6},scale=64:36,format=gray", "-an", "-fps_mode", "passthrough", "-f", "rawvideo", "-"], env=ENV, capture_output=True, check=True).stdout
    top = np.frombuffer(q, np.uint8).reshape(-1, 64 * 36).max(1); k = n
    while k > n - len(top) and top[k - n - 1] <= 24: k -= 1
    return k
vids = [f"out/{e}/wide/silent.mp4" for e in eps]; keep = [picture(v) for v in vids[:-1]] + [frames(vids[-1])]; lens = [k / 30 for k in keep]; at = np.concatenate([[0], np.cumsum(lens)]); total = at[-1]
# ---- sound: everything after a part's last picture runs on under the next part, fading
mix = np.zeros((int((total + 3) * SR), 2)); SPILL = 1.1
for e, a, n in zip(eps, at, lens):
    x = stereo(f"audio/{e}/mix_film.wav"); m = min(len(x), int((n + SPILL) * SR)); x = x[:m].copy(); k = m - int(n * SR)
    if k > 0: x[-k:] *= (np.linspace(1, 0, k) ** 1.3)[:, None]
    i = int(round(a * SR)); mix[i:i + m] += x
mix = mix[: int(total * SR)]; os.makedirs("out", exist_ok=True); wav, silent, out, ass = f"out/{name}_film.wav", f"out/{name}_silent.mp4", f"out/{name}_film.mp4", f"out/{name}_film.ass"
sh(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", SR, "-ac", 2, "-i", "-", wav], input=mix.tobytes())
# ---- captions: name and line in the speaker's colour, small, low, one at a time
cf = f"story/{name}.captions.json"; C = json.load(open(cf, encoding="utf8")) if os.path.isfile(cf) else None; L = []
for e, a, n in zip(eps, at, lens):
    own = [dict(who=l["who"], a=l["a"], b=l["b"], text=" ".join(w for w, _ in l["words"])) for l in json.load(open(f"audio/{e}/events.json", encoding="utf8"))["LINES"]] + [l for l in (C or {}).get("more", []) if l["ep"] == e]
    L += [dict(l, a=a + l["a"], b=a + l["b"]) for l in sorted(own, key=lambda l: l["a"]) if l["a"] < n]
for i, l in enumerate(L):
    w = (C or {}).get("who", {}).get(l["who"], {}); l["name"], l["color"] = w.get("name", ""), w.get("color", "#FFFFFF"); l["sound"] = w.get("sound")
    if l["sound"]: l["text"] = f"[{l['sound']}]"
    nxt = L[i + 1]["a"] if i + 1 < len(L) else total
    l["b"] = min(max(l["b"] + 0.15, l["a"] + max(1.1, len(l["text"]) / 17)), nxt - 0.05)
full = lambda l: (l["name"] + ": " if l["name"] else "") + l["text"]
ts = lambda t: f"{int(t // 3600):02d}:{int(t // 60) % 60:02d}:{int(t) % 60:02d},{int(t * 1000) % 1000:03d}"
open(f"out/{name}_film.srt", "w", encoding="utf8", newline="\n").write("\n".join(f"{i + 1}\n{ts(l['a'])} --> {ts(l['b'])}\n{full(l)}\n" for i, l in enumerate(L)))
if C:
    T = lambda t: f"{int(t // 3600)}:{int(t // 60) % 60:02d}:{t % 60:05.2f}"; bgr = lambda c: f"&H00{c[5:7]}{c[3:5]}{c[1:3]}"
    rows = [f"Dialogue: 0,{T(l['a'] - 0.04)},{T(l['b'])},Line,,0,0,0,," + r"{\fad(70,90)\blur0.7\1c" + bgr(l["color"]) + "&}" + (r"{\b1}" + l["name"] + r":{\b0} " if l["name"] else "") + (r"{\i1}" if l["sound"] else "") + l["text"] for l in L]
    open(ass, "w", encoding="utf8").write("[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 0\nScaledBorderAndShadow: yes\nYCbCr Matrix: TV.709\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
        + f"Style: Line,{C['font']},{C['size']},&H00FFFFFF,&H00FFFFFF,&H00100C0C,&H70000000,0,0,0,0,100,100,0.3,0,1,3,2,2,160,160,60,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n" + "\n".join(rows) + "\n")
# ---- picture: one encode, cut and captioned
g = "".join(f"[{i}:v]trim=end_frame={k},setpts=PTS-STARTPTS[v{i}];" for i, k in enumerate(keep)) + "".join(f"[v{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1" + (f",ass={ass}" if C else "") + "[v]"
sh(["ffmpeg", "-v", "error", "-y", *sum([["-i", v] for v in vids], []), "-filter_complex", g, "-map", "[v]", "-r", "30", "-c:v", "libx264", "-preset", "ultrafast" if draft else "medium", "-crf", "20" if draft else "14", "-pix_fmt", "yuv420p", *TAGS, silent])
def loud(f):
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], env=ENV, capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", o)[-1])
gain, lim = -14 - loud(wav)[0], 0.84
while True:
    sh(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", wav, "-af", f"volume={gain}dB,alimiter=limit={lim}:attack=2:release=60:level=0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", SR, "-shortest", "-movflags", "+faststart", out]); I, pk = loud(out)
    if pk <= -1 or lim < 0.5: break
    lim *= 0.92
for f in (wav, silent): os.remove(f)
print(f"{out}: {total:.1f} s, {I} LUFS, true peak {pk} dBFS; parts start at " + " ".join(f"{q:.2f}" for q in at[:-1]) + f"; {len(L)} captions{'' if C else ' (subtitle file only)'}")
