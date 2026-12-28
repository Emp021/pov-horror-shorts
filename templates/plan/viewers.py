#!/usr/bin/env python3
"""What the real viewers did, for the parts of our stories. Reads tables of YouTube Studio that lie on this PC already, asks nobody and costs nothing.
   python plan/viewers.py                      every part that has numbers, the newest and what changed since the table before
pov.config.json: "studio_numbers": the folder with <date>.json tables ({"through": date, "videos": {id: {views, stayed, watched, shares, likes}}}).
story/published.json: {"door-1": "video id", ...}"""
import glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import povcfg
os.chdir(povcfg.ROOT); d = povcfg.load().get("studio_numbers")
if not d or not os.path.isdir(d): sys.exit('no numbers: put "studio_numbers": "<folder with the Studio tables>" into pov.config.json')
T = [json.load(open(f, encoding="utf8")) for f in sorted(glob.glob(d + "/20*.json"))]; P = json.load(open("story/published.json", encoding="utf8"))
if not T: sys.exit("no table there yet")
now, old = T[-1], T[-2]["videos"] if len(T) > 1 else {}; print(f"up to {now['through']}   (Studio is 1-2 days behind)\npart    views        stayed  watched  shares  likes"); n = 0
for ep, i in P.items():
    v = now["videos"].get(i)
    if not v or not v.get("views"): continue
    o = old.get(i, {}); n += 1; few = "   too few views to judge" if v["views"] < 500 else ""
    print(f"{ep:<6} {v['views']:>6.0f} {'+%d' % (v['views'] - o['views']) if o.get('views') else '':>6} {v['stayed'] or 0:>6.1f}% {v['watched'] or 0:>6.1f}% {v['shares']:>6.0f} {v['likes']:>6.0f}{few}")
print(f"{n} of {len(P)} have numbers. A gap under 10 points in 'stayed' proves nothing: one identical Short held 70.8% and 79.1%.")
