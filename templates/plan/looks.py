"""Stills of several compositions in ONE browser: python plan/looks.py OUT SCALE DT1:0,1.5,3 DT1Wide:0,1.5 ...   -> OUT/tall.png, OUT/wide.png"""
import glob, json, os, sys
sys.argv, A = sys.argv[:1], sys.argv[1:]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pov
o, scale = A[0], A[1]; jobs = [{"id": f"s_{c}_{float(t):06.2f}", "comp": c, "frame": round(float(t) * 30)} for a in A[2:] for c, ts in [a.split(":")] for t in ts.split(",")]
os.makedirs(o, exist_ok=True); [os.remove(f) for f in glob.glob(o + "/s_*.png")]; json.dump(jobs, open(o + "/jobs.json", "w")); pov.bundle()
r = pov.run([*pov.LOCK, "--", pov.NODE, "plan/stills.mjs", "--no-bundle", "--bundle", pov.BUNDLE, "--jobs", o + "/jobs.json", "--out", o, "--scale", scale, "--tabs", 2], quiet=True)
print("\n".join(l for l in pov.noise(r.stdout).splitlines() if not l.startswith("done"))[-1500:])
for name, w, n in (("tall", False, 6), ("wide", True, 3)):
    f = [f"{o}/{j['id']}.png" for j in jobs if j["comp"].endswith("Wide") == w and os.path.isfile(f"{o}/{j['id']}.png")]
    if f: pov.sheet(f, f"{o}/{name}.png", n)
