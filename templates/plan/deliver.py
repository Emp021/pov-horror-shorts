#!/usr/bin/env python3
"""The last step before an upload: the headphone notice and the dark-scene curve in ONE encode. Once per video, for every Short and every film.
   python plan/deliver.py IN.mp4 OUT.mp4 [--y 0.14] [--from 0.4] [--to 3.8]
   --flat = the sound is not mixed in 3D (plan/space.py): no notice, because it would not be true
Then LOOK at the first four seconds: the notice may not lie on a face, the part tag (y: 380 or lower in the episode) or a caption. --y moves it."""
import argparse, json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dark import ENV, TAGS, refuse, vf
from headphones import notice
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("src"); p.add_argument("out"); p.add_argument("--flat", action="store_true")
p.add_argument("--y", type=float, default=.14); p.add_argument("--from", dest="a", type=float, default=.4); p.add_argument("--to", dest="b", type=float, default=3.8); q = p.parse_args(); refuse(q.src)
if os.path.abspath(q.src) == os.path.abspath(q.out): sys.exit("IN and OUT are the same file")
s = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", q.src], env=ENV, capture_output=True, text=True, check=True).stdout)["streams"][0]
png = q.out + ".notice.png"; g, more = f"[0:v]{vf()}[v]", []
if not q.flat: g = f"[0:v]{vf()}[d];" + notice(s["width"], s["height"], png, "d", "n", q.y, q.a, q.b)(1) + ";[n]format=yuv420p[v]"; more = ["-loop", "1", "-framerate", "30", "-t", str(q.b + .1), "-i", png]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", q.src, *more, "-filter_complex", g, "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "13", "-aq-mode", "3", "-threads", "4", *TAGS, "-c:a", "copy", "-metadata", "comment=dark.py", "-movflags", "+faststart", q.out], env=ENV, check=True)
if more: os.remove(png)
print(q.out, "" if q.flat else "(with the headphone notice)")
