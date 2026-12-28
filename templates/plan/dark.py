#!/usr/bin/env python3
"""Dark scenes that survive YouTube: almost-black becomes black, the tones just above it come up a little, colours and everything brighter stay as they are.
   python plan/dark.py IN.mp4 OUT.mp4            the last step before an upload, once per video (never twice)
   from dark import vf                            -> the filter, for another tool's own last encode
Why (measured 2026-12-27/28, four finished scenes squeezed like YouTube does): 10-20% more contrast is left in dark detail everywhere; blocks that turned to mud at 720p:
22 -> 13%, 8 -> 3%, 13 -> 11%, 12 -> 10%; the same with VP9. The picture gets 0.4 to 1.4 L* brighter. A modest gain, not a miracle. What did not help: grain, a cleaner file alone (YouTube puts the colour steps back), a still paper texture (hides steps, looks dirty)."""
import argparse, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import povcfg
ENV = povcfg.env(); CURVE = [(0, 0), (.02, .009), (.045, .046), (.08, .096), (.14, .16), (.25, .262), (.45, .45), (1, 1)]; TAGS = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
def vf(curve=CURVE):
    """brightness only, worked out in 10 bit and dithered back to 8"""
    v, e = (lambda x: 64 + x * 876), "val"
    for (a, b), (c, d) in list(zip(curve, curve[1:]))[::-1]: e = f"if(lte(val,{v(c):.2f}),{v(b):.2f}+(val-{v(a):.2f})*{(d - b) / (c - a):.5f},{e})"
    return "setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709,format=yuv420p10le,lutyuv=y='" + e.replace(",", "\\,") + "',zscale=dither=error_diffusion,format=yuv420p"
def refuse(src):
    """stops for a file that went through here before, or that is no ordinary bt709 video; one without colour tags is taken as bt709"""
    pr = lambda *a: subprocess.run(["ffprobe", "-v", "error", *a, "-of", "csv=p=0", src], env=ENV, capture_output=True, text=True).stdout.strip()
    if pr("-show_entries", "format_tags=comment") == "dark.py": sys.exit(f"{src} has been through dark.py already")
    had = pr("-select_streams", "v:0", "-show_entries", "stream=color_range,color_space").split(",")
    if had[0] == "pc" or had[-1] not in ("bt709", "unknown", ""): sys.exit(f"{src} is {had}, this tool needs ordinary bt709 video (tv range)")
if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("src"); p.add_argument("out"); p.add_argument("--from", dest="a", type=float); p.add_argument("-t", type=float); q = p.parse_args()
    refuse(q.src)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *(["-ss", str(q.a)] if q.a else []), *(["-t", str(q.t)] if q.t else []), "-i", q.src, "-vf", vf(), "-c:v", "libx264", "-preset", "medium", "-crf", "13", "-aq-mode", "3", "-threads", "4", *TAGS, "-c:a", "copy" if not q.a else "aac", "-metadata", "comment=dark.py", "-movflags", "+faststart", q.out], env=ENV, check=True); print(q.out)
