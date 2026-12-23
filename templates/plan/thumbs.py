#!/usr/bin/env python3
"""The film's thumbnail (thumbs/index.tsx).   python plan/thumbs.py A B          quick look: out/thumbs/sheet.png, each one also at 168 and 120 px, as a phone shows it
                                           python plan/thumbs.py A --final    out/thumbs/A.jpg, 1280x720, under 2 MB (YouTube's limit)
A breath of noise goes over the final picture, so that dark glows do not show rings."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pov import LOCK, NODE, noise, run
ids = [a for a in sys.argv[1:] if not a.startswith("--")]; final = "--final" in sys.argv; O = "out/thumbs"
if not ids: sys.exit(__doc__)
os.makedirs(O, exist_ok=True); json.dump([{"id": i, "comp": "Thumb", "props": {"id": i}} for i in ids], open(f"{O}/jobs.json", "w"))
r = run([*LOCK, "--", NODE, "plan/stills.mjs", "--entry", "thumbs/index.tsx", "--bundle", "out/bundle_thumbs", "--jobs", f"{O}/jobs.json", "--out", O, "--scale", 1 if final else 0.5, "--tabs", 1], quiet=True)
if r.returncode: sys.exit(noise(r.stdout)[-3000:])
P = [Image.open(f"{O}/{i}.png").convert("RGB") for i in ids]
if final:
    for i, m in zip(ids, P):
        a = np.asarray(m.resize((1280, 720), Image.LANCZOS)).astype(np.float32); a += np.random.default_rng(3).normal(0, 1.1, a.shape[:2])[..., None]; im = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)); f = f"{O}/{i}.jpg"
        for q in (95, 92, 88, 84):
            im.save(f, quality=q, subsampling=0, optimize=True)
            if os.path.getsize(f) < 1_950_000: break
        print(f, f"{os.path.getsize(f) / 1e6:.2f} MB")
else:
    s = Image.new("RGB", (len(P) * 650, 480), "#0f0f0f"); d = ImageDraw.Draw(s)
    for k, m in enumerate(P):
        s.paste(m.resize((640, 360), Image.LANCZOS), (k * 650 + 5, 5)); s.paste(m.resize((168, 94), Image.LANCZOS), (k * 650 + 5, 375)); d.rectangle((k * 650 + 138, 451, k * 650 + 169, 465), fill="#000"); s.paste(m.resize((120, 68), Image.LANCZOS), (k * 650 + 190, 375))  # black box = the video's length
    s.save(f"{O}/sheet.png"); print(f"{O}/sheet.png")
