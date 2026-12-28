#!/usr/bin/env python3
"""Three openings side by side, before the voices are made: keep the strongest.
   python plan/openings.py EP                    reads story/openings/EP.json -> out/openings/EP.mp4 and EP.jpg (first pictures), and the facts
   python plan/openings.py EP pick B "why" [--user]
story/openings/EP.json: {"A": {"kind": "rule", "line": "It only moves when you look away.", "odd": "she stands nearer than before", "from": "door-1", "at": 12.4}, "B": ..., "C": ...}
"from" = an episode (its preview or finished film) or a video file; "at" = the second where the opening starts. No score: 18 signs of the first three seconds were
measured on 18 Shorts of the same channel against stayed-to-watch, and none was good enough to choose alone. Best lead: something visibly odd in the first picture."""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import povcfg
os.chdir(povcfg.ROOT); ENV = povcfg.env(); W, H, S = 540, 960, 3.0; KINDS = "rule fact knows-you too-late request message".split()   # the six kinds of hook-writer's horror page
WEAK = r"^(hello|who is it|what|help|no|hey|going down)\b[\s?!.]*$"
def find(x):
    for f in (x, f"out/{x}/preview.mp4", f"out/{x}/{x}.mp4"):
        if os.path.isfile(f): return f
    sys.exit(f"no video for '{x}' (python plan/pov.py preview {x})")
def font(px):
    import glob
    f = (sorted(glob.glob("public/**/*oppins*[Bb]old*.ttf", recursive=True)) + glob.glob("C:/Windows/Fonts/arialbd.ttf") + glob.glob("/usr/share/fonts/**/DejaVuSans-Bold.ttf", recursive=True)); return ImageFont.truetype(f[0], px)
def caption(line, tag, out):
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); f = font(38); rows, r = [], ""
    for w in line.split():
        if d.textlength(f"{r} {w}", f) > W - 90 and r: rows.append(r); r = w
        else: r = f"{r} {w}".strip()
    rows.append(r); d.rounded_rectangle((20, H * .665 - 40, W - 20, H * .665 + 46 * len(rows) - 4), 18, fill=(8, 8, 14, 255))   # covers the caption the clip has already
    for i, r in enumerate(rows): d.text((W / 2, H * .665 + i * 46), r, font=f, fill="white", stroke_width=6, stroke_fill="#0b0a12", anchor="mm")
    d.text((26, 20), tag, font=font(56), fill="#f3c64a", stroke_width=5, stroke_fill="#0b0a12"); im.save(out)
def main(ep):
    p = f"story/openings/{ep}.json"
    if not os.path.isfile(p): sys.exit(f"no {p}: see the top of this file")
    j = json.load(open(p, encoding="utf8")); O = {k: v for k, v in j.items() if len(k) == 1}; A = sys.argv[2:]; bad = []
    if A[:1] == ["pick"]:
        if len(A) < 3 or A[1] not in O: sys.exit(f'python plan/openings.py {ep} pick {"|".join(O)} "why"')
        j["picked"] = {"id": A[1], "why": A[2], "by": "user" if "--user" in A else "me"}; json.dump(j, open(p, "w", encoding="utf8"), indent=1, ensure_ascii=False); print(f"{ep}: opening {A[1]} ({j['picked']['by']})"); return
    if len(O) < 3: bad.append(f"only {len(O)} openings, make three")
    if len({v.get("kind") for v in O.values()}) < len(O): bad.append("two of the same kind: three wordings of one idea test nothing")
    os.makedirs("out/openings", exist_ok=True); inp, fl, firsts = [], [], []
    for i, (k, v) in enumerate(O.items()):
        n = len(v["line"].split()); f = find(v["from"]); caption(v["line"], k, f"out/openings/{ep}_{k}.png"); inp += ["-ss", str(v["at"]), "-t", str(S), "-i", f, "-i", f"out/openings/{ep}_{k}.png"]
        fl.append(f"[{2 * i}:v]fps=30,scale={W}:{H},setsar=1[v{i}];[v{i}][{2 * i + 1}:v]overlay[o{i}]")
        g = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(v["at"]), "-t", "1", "-i", f, "-vf", "fps=10,scale=108:192", "-f", "rawvideo", "-pix_fmt", "gray", "-"], env=ENV, capture_output=True, check=True).stdout, np.uint8).reshape(-1, 192, 108).astype(float)
        mid = g[0][40:150, 18:90]; no = [w for t, w in ((not v.get("odd"), "nothing odd named for the first picture"), (n < 4 or n > 10, "6-9 words wanted"), (re.match(WEAK, v["line"], re.I), "a weak first line"), (v.get("kind") not in KINDS, "kind: " + "|".join(KINDS)), (g[0].mean() < 9, "the first picture is nearly black")) if t]
        print(f"  {k} [{v.get('kind')}] {v['line']}  ({n} words) | light {g[0].mean():.0f}, light against dark in the middle {np.percentile(mid, 95) - np.percentile(mid, 5):.0f}, movement {np.abs(np.diff(g, axis=0)).mean():.1f}" + "".join(f"\n      NO: {w}" for w in no)); bad += no
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(fl) + ";" + "".join(f"[o{i}]" for i in range(len(O))) + f"hstack={len(O)}[o]", "-map", "[o]", "-an", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", f"out/openings/{ep}.mp4"], env=ENV, check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"out/openings/{ep}.mp4", "-frames:v", "1", f"out/openings/{ep}.jpg"], env=ENV, check=True); print(f"out/openings/{ep}.mp4  (ask: \"Which one would make you stop?\")"); sys.exit(1 if bad else 0)
if __name__ == "__main__":
    if len(sys.argv) < 2: print(__doc__); sys.exit(0)
    main(sys.argv[1])
