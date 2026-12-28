#!/usr/bin/env python3
"""A tall cover (1080x1920) for the whole-story Short, out of the film's thumbnail: the same face, words and colour, stacked.
   python plan/cover.py PICTURE.png OUT.jpg --left 860 --words "DON'T" "OPEN" "IT." [--color "#ff2b36"] [--shade]
PICTURE = the big still of plan/thumbs.py (1920x1080), best one without words; --left = where the face's part begins, in its pixels; the last line of words
gets the colour; --shade darkens the upper left, where scraps of the thumbnail's own words may stand."""
import argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("picture"); p.add_argument("out"); p.add_argument("--left", type=int, required=True); p.add_argument("--words", nargs="+", required=True); p.add_argument("--color", default="#ff2b36"); p.add_argument("--shade", action="store_true"); a = p.parse_args()
FONT = "public/fonts/Poppins-ExtraBold.ttf"; im = Image.open(a.picture).convert("RGB"); im = im if im.size == (1920, 1080) else im.resize((1920, 1080), Image.LANCZOS)
s = 1080 / (1920 - a.left); pic = im.crop((a.left, 0, 1920, 1080)).resize((1080, round(1080 * s)), Image.LANCZOS); y0 = 1920 - pic.height
if y0 < 0: pic = pic.crop((0, -y0, 1080, pic.height)); y0 = 0
base = np.asarray(im.crop((0, 0, 40, 1080)), float).reshape(-1, 3).mean(0); C = np.ones((1920, 1080, 3)) * base; m = np.ones((pic.height, 1080, 1)); n = 260; m[:n] *= (np.linspace(0, 1, n) ** 1.5)[:, None, None]
if a.shade:
    Y = np.clip((np.arange(pic.height) - 230 * s) / (300 * s), 0, 1)[:, None]; X = np.clip((np.arange(1080) - 60) / 240, 0, 1)[None, :]; r = np.maximum(Y ** 2, X * X * (3 - 2 * X)); r[: round(180 * s), :60] = 0; m *= r[:, :, None]
m[:, :90] *= np.linspace(0, 1, 90)[None, :, None]; C[y0:] = C[y0:] * (1 - m) + np.asarray(pic, float) * m; I = Image.fromarray(C.clip(0, 255).astype(np.uint8)).convert("RGBA")
L, G = Image.new("RGBA", I.size), Image.new("RGBA", I.size); D, g = ImageDraw.Draw(L), ImageDraw.Draw(G); y = 150
for i, t in enumerate(a.words):
    size = 262
    while ImageFont.truetype(FONT, size).getlength(t) > 936: size -= 2
    F = ImageFont.truetype(FONT, size); last = i == len(a.words) - 1; D.text((72, y), t, font=F, fill=a.color if last else "#ffffff")
    if last: g.text((72, y), t, font=F, fill=a.color)
    y += round(size * .98)
sh = Image.new("RGBA", I.size); sh.putalpha(L.getchannel("A").filter(ImageFilter.GaussianBlur(14)).point(lambda v: v * .7))
I = Image.alpha_composite(Image.alpha_composite(Image.alpha_composite(I, G.filter(ImageFilter.GaussianBlur(26))), sh), L); I.convert("RGB").save(a.out, quality=93); print(a.out)
