"""One picture of the places touch_check.mjs reported, ringed: python plan/touch_look.py COMPOSITION TOUCH.json OUT.jpg [--max 12]     e.g. Maintenance out/maintenance/touch.json"""
import json, os, sys
from math import log2
from pathlib import Path
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) < 4: sys.exit(__doc__)
k, js, out = sys.argv[1:4]; mx = int(sys.argv[sys.argv.index("--max") + 1]) if "--max" in sys.argv else 12; sys.argv = sys.argv[:1]
import pov
L = [h for h in json.load(open(js))["bad"] if h.get("shots")]; seen, pick = set(), []
for h in L:
    q = (h["kind"], h["who"].split(" ")[0] if h["kind"] == "loose" else h["who"], h["what"].split(" /")[0].split(" #")[0], round(log2(h["px"]) / 1.5) if h["kind"] == "loose" else 0)
    if q not in seen: seen.add(q); pick.append(h)
pick = pick[:mx]; D = Path(out).with_suffix(""); D.mkdir(parents=True, exist_ok=True); [p.unlink() for p in D.glob("*.png")]
for i, h in enumerate(pick): h["s"] = h["shots"][len(h["shots"]) // 2]
(D / "jobs.json").write_text(json.dumps([{"id": f"t{i:02d}", "comp": k, "frame": h["s"][0], "props": {"noCaptions": True}} for i, h in enumerate(pick)]))
if not pick: sys.exit("nothing to look at")
pov.bundle(); r = pov.run([*pov.LOCK, "--", pov.NODE, "plan/stills.mjs", "--no-bundle", "--bundle", pov.BUNDLE, "--jobs", D / "jobs.json", "--out", D, "--scale", "0.7", "--tabs", 2], quiet=True)
if r.returncode: sys.exit(pov.noise(r.stdout)[-2000:])
WD = k.endswith("Wide"); FW, FH = (1920, 1080) if WD else (1080, 1920)
T, cols = 300, 6; sh = Image.new("RGB", (cols * T, -(-len(pick) // cols) * (T + 44)), (25, 25, 25))
for i, h in enumerate(pick):
    p = D / f"t{i:02d}.png"
    if not p.exists(): continue
    im = Image.open(p).convert("RGB"); f = im.width / FW; g, x, y, px = h["s"]; s = max(260, min(1000, px * 1.7)); x0, y0 = min(max(0, x - s / 2), FW - s), min(max(0, y - s / 2), FH - s); c = im.crop([int(v * f) for v in (x0, y0, x0 + s, y0 + s)]).resize((T, T)); d = ImageDraw.Draw(c); r_ = max(14, px / 2 * T / s); cx, cy = (x - x0) * T / s, (y - y0) * T / s; d.ellipse([cx - r_, cy - r_, cx + r_, cy + r_], outline=(255, 0, 224), width=3)
    X, Y = (i % cols) * T, i // cols * (T + 44); sh.paste(c, (X, Y + 44)); ImageDraw.Draw(sh).text((X + 4, Y + 3), f"{i + 1}. {h['kind']} f{g} {h['who'][:34]}\n{h['what'][:44]}\n{sorted(h['cms'])[len(h['cms']) // 2]} cm", fill=(255, 255, 0))
sh.save(out, quality=90); print(f"{len(pick)} places in {out}")
