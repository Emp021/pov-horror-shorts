#!/usr/bin/env python3
"""The headphone notice: a small line laid over the opening of a finished video, never a title card, so the first sentence keeps its place.
   python plan/headphones.py IN.mp4 OUT.mp4 [--y 0.14] [--from 0.4] [--to 3.8]      tall and wide pictures; y = its middle, as a part of the height
   from headphones import notice                                                     -> (png, filter) for another tool's own encode
Only for a mix made in 3D (plan/space.py): the notice says so."""
import argparse, json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import povcfg
ENV = povcfg.env(); LINE1, LINE2 = "Use headphones", "for the best experience  \u2022  3D audio"; SS = 4

def icon(h, color):
    """a pair of headphones in one stroke weight, h pixels high"""
    n = h * SS; im = Image.new("L", (n, n)); d = ImageDraw.Draw(im); w = round(n * .085); m = n * .09
    d.arc((m, m, n - m, n - m + n * .12), 180, 360, fill=255, width=w)                                    # the band
    for x in (m, n - m - w): d.rectangle((x, n * .55, x + w, n * .66), fill=255)
    for x in (m - n * .015, n - m - n * .205): d.rounded_rectangle((x, n * .56, x + n * .22, n * .92), n * .085, fill=255)   # the cups
    im = im.resize((h, h), Image.LANCZOS); out = Image.new("RGBA", (h, h), color); out.putalpha(im); return out
def art(W, H, y):
    tall = H > W; k = W / 1080 if tall else H / 1080; f1, f2 = (ImageFont.truetype("public/fonts/Poppins-Bold.ttf", round(s * k)) for s in ((48, 32) if tall else (36, 23)))
    ih = round((78 if tall else 60) * k); gap = round((26 if tall else 20) * k); tw = max(f1.getlength(LINE1), f2.getlength(LINE2)); bw = ih + gap + tw; x = (W - bw) / 2 if tall else 72 * k; cy = H * y if tall else 92 * k
    ink = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(ink); ink.alpha_composite(icon(ih, (255, 255, 255, 255)), (round(x), round(cy - ih / 2)))
    lh1, lh2 = (58, 41) if tall else (44, 28); top = cy - (lh1 + lh2) * k / 2
    d.text((x + ih + gap, top + lh1 * k / 2), LINE1, font=f1, fill=(255, 255, 255, 255), anchor="lm"); d.text((x + ih + gap, top + (lh1 + lh2 / 2) * k), LINE2, font=f2, fill=(255, 255, 255, 205), anchor="lm")
    a = ink.getchannel("A"); soft = Image.new("L", (W, H)); ImageDraw.Draw(soft).rounded_rectangle((x - 40 * k, cy - ih * .75, x + bw + 40 * k, cy + ih * .75), ih * .7, fill=120)       # a breath of shade, no box
    soft = ImageChops.lighter(soft.filter(ImageFilter.GaussianBlur(34 * k)), a.filter(ImageFilter.GaussianBlur(5 * k)).point(lambda v: min(255, int(v * .9))))
    base = Image.new("RGBA", (W, H), (6, 5, 12, 0)); base.putalpha(soft); base.alpha_composite(ink); return base
def notice(W, H, png, src, out, y=.14, a=.4, b=3.8):
    """src, out = ffmpeg labels of the picture; the png must come in as a looped input. Fades in while it settles 10 pixels, fades out"""
    art(W, H, y).save(png); return lambda i: f"[{i}:v]format=rgba,fade=t=in:st={a}:d=0.35:alpha=1,fade=t=out:st={b - .4}:d=0.4:alpha=1[hp];[{src}][hp]overlay=x=0:y='10*pow(max(0,1-(t-{a})/0.35),3)':enable='between(t,{a},{b})':shortest=0:eof_action=pass[{out}]"
if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("src"); p.add_argument("out"); p.add_argument("--y", type=float, default=.14); p.add_argument("--from", dest="a", type=float, default=.4); p.add_argument("--to", dest="b", type=float, default=3.8); p.add_argument("-t", type=float)
    q = p.parse_args(); s = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", q.src], env=ENV, capture_output=True, text=True, check=True).stdout)["streams"][0]
    png = q.out + ".notice.png"; g = notice(s["width"], s["height"], png, "0:v", "v", q.y, q.a, q.b)(1)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *(["-t", str(q.t)] if q.t else []), "-i", q.src, "-loop", "1", "-framerate", "30", "-t", str(q.b + .1), "-i", png, "-filter_complex", g + ";[v]format=yuv420p[o]", "-map", "[o]", "-map", "0:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-threads", "4", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "copy", "-movflags", "+faststart", q.out], env=ENV, check=True); os.remove(png); print(q.out)
