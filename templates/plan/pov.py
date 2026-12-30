#!/usr/bin/env python3
"""One tool for every step of a POV episode. Run it from the project's root folder.

  python plan/pov.py setup                              write pov.config.json and check the tools
  python plan/pov.py list                               the episodes in src/episodes
  python plan/pov.py new     EP [--like maintenance]    a new episode from an existing one, named and registered
  python plan/pov.py review  EP | STORY                 EVERY part the skill has, one line each: decide on each before anything is built (plan/parts.py); stills, check, render and film refuse without it
  python plan/pov.py kit                                a picture of every hand grip and the face -> out/kit/sheet.png
  python plan/pov.py stills  EP 1.0 2.5 8 [--scale .4]  pictures at these seconds -> out/EP/stills/sheet.png
  python plan/pov.py check   EP                         types, grips, the viewer's hands, the scene's collisions: all must pass
  python plan/pov.py preview EP [--scale .35]           a small moving version, no blur
  python plan/pov.py motion  EP [--every 6]             every 6th frame, small, as sheets: the quick look at the movement
  python plan/pov.py listen  EP                         where every sound starts, how loud, the voices' pitch
  python plan/pov.py mix     EP [--no-words]            src/episodes/EP/mix.py -> audio/EP/mix.wav + "is every word understood?" + "is every effect heard?" (plan/heard.py)
  python plan/pov.py render  EP [--gentle] [--old]      the final picture with motion blur, in pieces that resume -> out/EP/silent.mp4 (--old = the slow way, by screenshots)
  python plan/pov.py patch   EP 44-99 488-500           re-render only these output frames and splice them in
  python plan/pov.py finish  EP                         picture + sound -> out/EP/EP.mp4, then loudness, flicker, pacing, a sheet
  python plan/pov.py opening EP|FILE ...                 the first 3 s as the feed judges them: voice, words, dead time -> out/opening.jpg
  python plan/pov.py hook    EP ... [--quick]           put a premise line and the strongest pictures in front (story/hooks/EP.json) -> out/EP/EP_hook.mp4
  python plan/pov.py deliver IN.mp4 OUT.mp4 [--flat]    the LAST step before an upload, once: headphone notice + dark scenes that survive YouTube
  python plan/pov.py join    NAME EP1 EP2 ...           the parts as one film -> out/NAME.mp4

  python plan/pov.py film    NAME EP1 EP2 ...           the 16:9 parts and their film sound -> out/NAME_film.mp4 (and .srt)

--wide = the 16:9 version (stills, check, preview, render, patch, finish); its files go to out/EP/wide.
EP = the folder name in src/episodes. Only one render runs on the GPU at a time (plan/gpu_lock.py)."""
import argparse, glob, hashlib, json, os, re, shutil, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import eyes, heard, parts, povcfg
ROOT = povcfg.ROOT; os.chdir(ROOT); ENV = povcfg.env(); PY = povcfg.load()["python"]; WIN = os.name == "nt"
NPX = shutil.which("npx.cmd" if WIN else "npx") or "npx"; NODE = shutil.which("node") or "node"
LOCK = [PY, "plan/gpu_lock.py", "--poll", "0.3"]; ENTRY = "src/index.tsx"; BUNDLE = "out/bundle"

def run(cmd, quiet=False, **k):
    r = subprocess.run([str(c) for c in cmd], env=ENV, text=True, encoding="utf8", errors="replace", stdout=subprocess.PIPE if quiet else None, stderr=subprocess.STDOUT if quiet else None, **k)
    return r
def must(cmd, **k):
    r = run(cmd, **k)
    if r.returncode: sys.exit((r.stdout or "")[-3000:] + f"\nFAILED ({r.returncode}): {' '.join(map(str, cmd))[:300]}")
    return r
def noise(s): return "\n".join(l for l in (s or "").splitlines() if "THREE." not in l and l.strip())
def comp(ep):
    if not re.fullmatch(r"[\w-]+", ep) or not os.path.isdir(f"src/episodes/{ep}"): sys.exit(f"no episode '{ep}' in src/episodes (python plan/pov.py list)")
    m = re.search(r'\bid: "(\w+)"', open(f"src/episodes/{ep}/Episode.tsx", encoding="utf8").read())
    if not m: sys.exit(f'src/episodes/{ep}/Episode.tsx has no  id: "Name"')
    return m[1]
WIDE = "--wide" in sys.argv
def cid(ep): return comp(ep) + ("Wide" if WIDE else "")
def D_(ep): d = f"out/{ep}/wide" if WIDE else f"out/{ep}"; os.makedirs(d, exist_ok=True); return d
def source_hash():
    h = hashlib.sha1()
    for f in sorted(glob.glob("src/**/*", recursive=True) + glob.glob("public/**/*", recursive=True)):
        if f.endswith((".py", ".pyc", ".txt")) or os.path.basename(f) in ("touch.json", "sounds.json", "parts.json", "heard.json", "eyes.json"): continue  # sound and notes: no new picture
        if os.path.isfile(f): h.update(f.encode()); h.update(open(f, "rb").read())
    return h.hexdigest()[:16]
def bundle():
    """builds the project once per change of the sources"""
    tag = source_hash(); mark = BUNDLE + ".hash"
    if os.path.isdir(BUNDLE) and os.path.isfile(mark) and open(mark).read() == tag: return tag
    os.makedirs("out", exist_ok=True); print("bundling...", flush=True)
    must([NPX, "remotion", "bundle", ENTRY, f"--out-dir={BUNDLE}", "--log=error"]); open(mark, "w").write(tag)
    return tag
def sheet(files, out, cols=6):
    from PIL import Image
    a = [Image.open(f).convert("RGB") for f in files]; n = min(len(a), cols); r = -(-len(a) // n); w, h = a[0].size
    s = Image.new("RGB", (n * (w + 4), r * (h + 4)))
    for i, im in enumerate(a): s.paste(im, ((i % n) * (w + 4), (i // n) * (h + 4)))
    s.save(out); print("sheet:", out)
def shoot(jobs, folder, scale, cols=6):
    os.makedirs(folder, exist_ok=True)
    for f in glob.glob(folder + "/s_*.png"): os.remove(f)
    json.dump(jobs, open(folder + "/jobs.json", "w")); bundle()
    r = run([*LOCK, "--", NODE, "plan/stills.mjs", "--no-bundle", "--bundle", BUNDLE, "--jobs", folder + "/jobs.json", "--out", folder, "--scale", scale, "--tabs", 2], quiet=True)
    if r.returncode: sys.exit(noise(r.stdout)[-3000:])
    sheet([f"{folder}/{j['id']}.png" for j in jobs], folder + "/sheet.png", cols)

def c_setup(a):
    p = povcfg.NAME
    if not os.path.isfile(p): json.dump(povcfg.detect(), open(p, "w"), indent=2); print("wrote", p)
    ok = True
    def line(name, good, hint=""):
        nonlocal ok; ok &= bool(good); print(f"  {'ok     ' if good else 'MISSING'} {name}{'' if good else '  <- ' + hint}")
    line("node", shutil.which("node"), "install Node.js 20 or newer"); line("npm packages", os.path.isdir("node_modules/remotion"), "run: npm install")
    for t in ("ffmpeg", "ffprobe"): line(t, shutil.which(t, path=ENV["PATH"]), "install ffmpeg, or put its folder in pov.config.json")
    for m in ("numpy", "PIL", "faster_whisper"): line(f"python: {m}", run([PY, "-c", f"import {m}"], quiet=True).returncode == 0, "python -m pip install -r requirements.txt (from the skill's folder)")
    print("all set" if ok else "fix the lines marked MISSING, then run setup again"); sys.exit(0 if ok else 1)
def c_list(a):
    for d in sorted(glob.glob("src/episodes/*/")): ep = os.path.basename(os.path.dirname(d)); print(f"  {ep}  ({comp(ep)})")
def c_new(a):
    ep, old = a.ep, a.like; src, dst = f"src/episodes/{old}", f"src/episodes/{ep}"
    if not re.fullmatch(r"[a-z][a-z0-9]*(-[a-z0-9]+)*", ep): sys.exit("an episode's name: small letters, digits and single hyphens, e.g. lift-1")
    if os.path.exists(dst): sys.exit(f"{dst} is already there")
    cid = comp(old); new = "".join(w.capitalize() for w in ep.split("-")); up = lambda n: n.upper().replace("-", "_"); index = "src/episodes/index.ts"; s = open(index, encoding="utf8").read()
    if not re.search(r"\[[^\]]*\];", s): sys.exit(f"{index} has no list to add to")
    shutil.copytree(src, dst, ignore=shutil.ignore_patterns("__pycache__", "parts.json"))
    for f, pairs in {"Episode.tsx": [(f'id: "{cid}"', f'id: "{new}"'), (f"export const {up(old)}:", f"export const {up(ep)}:")], "mix.py": [(f'("{old}"', f'("{ep}"')]}.items():
        t = open(f"{dst}/{f}", encoding="utf8").read()
        for x, y in pairs:
            if x not in t: shutil.rmtree(dst); sys.exit(f"{src}/{f} has no  {x}")
            t = t.replace(x, y)
        open(f"{dst}/{f}", "w", encoding="utf8", newline="\n").write(t)
    s = re.sub(r"(\[[^\]]*)\];", lambda m: m[1] + f", {up(ep)}];", s, count=1) if not re.search(r"= \[\s*\];", s) else s.replace("[];", f"[{up(ep)}];")
    k = s.rindex("import "); e = s.index("\n", k) + 1; open(index, "w", encoding="utf8", newline="\n").write(s[:e] + f'import {{ {up(ep)} }} from "./{ep}/Episode";\n' + s[e:])
    print(f"{dst} is ready (composition {new}). Its sounds go to audio/{ep}/; copy the ones you reuse from audio/{old}/\nnext, before you build: python plan/pov.py review {ep}")
def c_kit(a): shoot([{"id": f"s_{i}", "comp": "KitSheet", "frame": i} for i in range(7)], "out/kit", a.scale, 7)
def c_review(a): parts.review(a.ep)
def c_stills(a):
    c = cid(a.ep); parts.gate(a.ep, "plan"); O = D_(a.ep) + "/stills"; pre = "wide_" if WIDE else ""; S = a.seconds or [re.search(r"s_([\d.]+)$", n)[1] for n in eyes.load(a.ep)["pages"] if n.startswith("wide_") == WIDE]
    if not S: sys.exit("which seconds? one for every story beat: python plan/pov.py stills EP 1.8 3.5 8.6 ... (later without seconds: the same ones again)")
    shoot([{"id": f"s_{float(s):06.2f}", "comp": c, "frame": round(float(s) * 30), "props": {"inkProbe": True}} for s in S], O, a.scale, a.cols or (4 if WIDE else 6))
    must([PY, "plan/eyes.py", "make", a.ep, "--stills", O, "--bundle", BUNDLE, "--entry", ENTRY, "--lock", "|".join(map(str, [*LOCK, "--"])), *(["--prefix", pre] if pre else []), *(["--part"] if a.seconds else [])])
def c_check(a):
    c = cid(a.ep); os.makedirs("out", exist_ok=True); jobs = {"types": [NPX, "tsc", "--noEmit", "--incremental", "--tsBuildInfoFile", "out/.tsinfo"], "grips": [NODE, "plan/hands_test.mjs"], "the viewer's hands": [NODE, "plan/hands_check.mjs", a.ep, *(["wide"] if WIDE else [])]}
    run_ = {k: subprocess.Popen(v, env=ENV, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf8", errors="replace") for k, v in jobs.items()}; bad = []
    for k, p in run_.items():
        o = p.communicate()[0]; print(f"== {k}: {'ok' if p.returncode == 0 else 'FAILED'}\n{noise(o)[-1800:] if p.returncode or k != 'types' else ''}", flush=True)
        if p.returncode: bad.append(k)
    if "types" not in bad:
        bundle(); allow = f"src/episodes/{a.ep}/touch.json"
        r = run([*LOCK, "--", NODE, "plan/solid_check.mjs", "--no-bundle", "--bundle", BUNDLE, "--comp", c, "--out", D_(a.ep) + "/solid", "--every", a.every, "--tabs", 2, *(["--allow", allow] if os.path.isfile(allow) else [])], quiet=True)
        print(f"== the scene: {'ok' if r.returncode == 0 else 'FAILED (pictures in out/' + a.ep + '/solid)'}\n{noise(r.stdout)[-2500:]}")
        if r.returncode: bad.append("the scene")
        print(f"== flicker and floating things (look at each; a thing that is meant goes into {allow} with a kind and a why)")
        r = run([*LOCK, "--", NODE, "plan/touch_check.mjs", "--serve", BUNDLE, "--comp", c, "--every", 15, "--json", D_(a.ep) + "/touch.json", *(["--allow", allow] if os.path.isfile(allow) else [])], quiet=True); print(noise(r.stdout)[-1800:])
    json.dump({"passed": not bad, "bad": bad, "when": time.strftime("%Y-%m-%d %H:%M")}, open(D_(a.ep) + "/check.json", "w"))
    if parts.need(a.ep):
        left = [x for x in parts.check(a.ep, "render") if not re.match(r"(check|motion-sheets) ", x)]; print("== the parts review: " + ("ok" if not left else f"FAILED (python plan/pov.py review {a.ep})\n  " + "\n  ".join(left)))
        if left: bad.append("the parts review")
    print("ALL PASSED" if not bad else "NOT READY TO RENDER: " + ", ".join(bad)); sys.exit(1 if bad else 0)
def c_preview(a):
    c = cid(a.ep); bundle(); o = D_(a.ep) + "/preview.mp4"
    must([*LOCK, "--", NPX, "remotion", "render", BUNDLE, c, o, f"--scale={a.scale}", "--gl=angle", "--timeout=240000", "--concurrency=4", "--crf=18", "--muted", "--log=error"]); print(o)
def c_motion(a):
    c = cid(a.ep); bundle(); d = D_(a.ep) + "/motion"
    must([*LOCK, "--", NODE, "plan/motion.mjs", "--bundle", BUNDLE, "--comp", c, "--out", d, "--every", a.every, "--scale", a.scale or (0.17 if WIDE else 0.16), "--from", a.start, "--to", a.to])
    f = sorted(glob.glob(d + "/*.jpeg")); k = a.cols * 5 if WIDE else a.cols * 3
    for i in range(0, len(f), k): sheet(f[i:i + k], f"{D_(a.ep)}/motion_{i // k}.png", a.cols)
def sources(ep): return sorted(glob.glob(f"audio/{ep}/sfx/*.*") + glob.glob(f"audio/{ep}/voice/*.*"))
def c_listen(a):
    must([NODE, "plan/events.mjs", a.ep]); import povmix; povmix.describe(sources(povmix.library(a.ep)))
def c_mix(a):
    comp(a.ep); must([NODE, "plan/events.mjs", a.ep])
    if "space3d" in open(f"src/episodes/{a.ep}/mix.py", encoding="utf8").read():  # 3D for headphones: the viewer's head, and once per computer the pair of ears
        if not os.path.isfile("plan/ears.npz"): must([NPX, "remotion", "browser", "ensure"]); must([PY, "plan/ears.py"])
        must([NODE, "plan/head.mjs", a.ep])
    cmds = [[PY, f"src/episodes/{a.ep}/mix.py"]] + ([[PY, f"src/episodes/{a.ep}/mix.py", "film"]] if " film: {" in open(f"src/episodes/{a.ep}/Episode.tsx", encoding="utf8").read() else [])
    ps = [subprocess.Popen(c, env=ENV, text=True, encoding="utf8", stdout=subprocess.PIPE, stderr=subprocess.STDOUT) for c in cmds]; out = [p.communicate()[0] for p in ps]; print(out[0]); print("the film's version:", ((out[1].splitlines() or ["(no output)"])[-1] + ("" if ps[1].returncode == 0 else f"  FAILED ({ps[1].returncode})")) if len(out) > 1 else "none")
    if any(p.returncode for p in ps): sys.exit("\n".join(out))
    heard.forget_words(a.ep)   # an old answer must not speak for a new mix
    if not a.no_words: must([PY, "plan/words.py", a.ep]); heard.show_speech(a.ep)
def plan_of(ep, c, gentle=False, measure=True):
    """how many pictures make one frame: the episode's own plan, raised where plan/blur_auto.mjs sees something fast that `movers` forgot"""
    o = f"{D_(ep)}/blur.json"; must([NODE, "plan/blur_plan.mjs", "--serve", BUNDLE, "--comp", c + "Sub", "--out", o]); own = json.load(open(o))["plan"]
    if not measure: return own
    m = f"{D_(ep)}/blur_seen_{source_hash()}.json"
    if not os.path.isfile(m): print(noise(must([*LOCK, *(["--gentle"] if gentle else []), "--", NODE, "plan/blur_auto.mjs", "--serve", BUNDLE, "--comp", c + "Sub", "--out", m], quiet=True).stdout), flush=True)
    seen = json.load(open(m))["plan"]; p = [max(a, b) if b >= 6 else a for a, b in zip(own, seen)]; json.dump({"comp": c + "Sub", "plan": p}, open(o, "w")); print(f"{sum(own)} exposures planned, {sum(p)} with what was measured"); return p
def fast(c, plan, out, work, gentle, s=0, e=None, crf=14):
    """the same picture without a screenshot per exposure (plan/fast_render.mjs); finished pieces are kept, so a hung run is simply started again"""
    for n in range(3):
        r = run([*LOCK, "--limit", 5400, *(["--gentle"] if gentle else []), "--", NODE, "plan/fast_render.mjs", "--serve", BUNDLE, "--comp", c + "Sub", "--plan", plan, "--own-plan", "--out", out, "--work", work, "--crf", crf, "--from", s, *(["--to", e] if e is not None else [])], quiet=True)
        print(noise(r.stdout)[-1500:], flush=True)
        if r.returncode == 0: return
        print(f"  stopped (try {n + 1})", flush=True)
    sys.exit(f"giving up on {out}; try --old")
def part(c, out, s, e, gentle, crf=14, minutes=8):
    """one stretch of exposures; a hung browser is killed and tried again"""
    lock = LOCK + ["--poll", 0.3, "--limit", minutes * 60] + (["--gentle"] if gentle else [])  # the limit starts when the GPU is ours: waiting for another render is no hang
    for n in range(3):
        r = run([*lock, "--", NPX, "remotion", "render", BUNDLE, c + "Sub", out + ".part.mp4", f"--frames={s}-{e}", "--gl=angle", "--timeout=240000", "--concurrency=3", "--codec=h264", f"--crf={crf}", "--pixel-format=yuv420p", "--muted", "--log=error"])
        if r.returncode == 124: print(f"  hung for {minutes} min, trying again", flush=True); continue
        if r.returncode == 0 and os.path.isfile(out + ".part.mp4"): os.replace(out + ".part.mp4", out); return
        print(f"  failed (try {n + 1})")
    sys.exit(f"giving up on {out}")
def c_render(a):
    c = cid(a.ep); parts.gate(a.ep, "render")
    if parts.need(a.ep): eyes.gate(a.ep, max(os.path.getmtime(f) for f in glob.glob(f"src/episodes/{a.ep}/*.ts*")), "render", "wide_" if WIDE else "")
    O = D_(a.ep); tag = bundle()
    if not a.old: plan_of(a.ep, c, a.gentle); fast(c, f"{O}/blur.json", f"{O}/silent.mp4", f"{O}/fast_{tag}", a.gentle); print(f"{O}/silent.mp4  (next: python plan/pov.py finish {a.ep})"); return
    d = f"{O}/chunks_{tag}"; os.makedirs(d, exist_ok=True); p = plan_of(a.ep, c, measure=False); total = sum(p); names = []
    for s in range(0, total, a.chunk):
        e, f, t0 = min(s + a.chunk, total) - 1, f"{d}/c{s:05d}.mp4", time.time(); names.append(os.path.basename(f))
        if os.path.isfile(f): print("have", f); continue
        part(c, f, s, e, a.gentle); print(f"done {e + 1}/{total} exposures ({(time.time() - t0) / 60:.1f} min)", flush=True)
    open(d + "/list.txt", "w").write("".join(f"file '{n}'\n" for n in names))
    must(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", d + "/list.txt", "-c", "copy", f"{O}/sub.mp4"])
    must([PY, "plan/blur_merge.py", f"{O}/sub.mp4", f"{O}/blur.json", f"{O}/silent.mp4"]); print(f"{O}/silent.mp4  (next: python plan/pov.py finish {a.ep})")
def c_patch(a):
    c = cid(a.ep); bundle(); D = D_(a.ep); p = plan_of(a.ep, c); R = [tuple(map(int, r.split("-"))) for r in a.ranges]; f, inp, at = [], ["-i", f"{D}/silent.mp4"], 0
    for i, (x, y) in enumerate(R):
        if x < at or y < x or y >= len(p): sys.exit(f"ranges go up and stay inside 0-{len(p) - 1}")
        fast(c, f"{D}/blur.json", f"{D}/patch{i}_m.mp4", f"{D}/patch_work", False, x, y + 1, 10)
        if x > at: f.append(f"[0:v]trim=start_frame={at}:end_frame={x},setpts=PTS-STARTPTS[p{len(f)}]")
        inp += ["-i", f"{D}/patch{i}_m.mp4"]; f.append(f"[{i + 1}:v]setpts=PTS-STARTPTS[p{len(f)}]"); at = y + 1
    if at < len(p): f.append(f"[0:v]trim=start_frame={at},setpts=PTS-STARTPTS[p{len(f)}]")
    must(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(f) + ";" + "".join(f"[p{k}]" for k in range(len(f))) + f"concat=n={len(f)}:v=1[v]", "-map", "[v]", "-r", "30", "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", *TAGS, f"{D}/patched.mp4"])
    os.replace(f"{D}/patched.mp4", f"{D}/silent.mp4"); print(f"{D}/silent.mp4 patched; run finish again")
TAGS = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
def loudness(f):
    o = run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], quiet=True).stdout; return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", o)[-1])
def c_finish(a):
    comp(a.ep); D = D_(a.ep); o, w = f"{D}/{a.ep}.mp4", f"audio/{a.ep}/{'mix_film' if WIDE else 'mix'}.wav"; lim = 0.84
    if not os.path.isfile(w): sys.exit(f"no {w}: run mix first")
    lost = heard.bad(a.ep)
    if lost is None and not os.path.isfile(o): sys.exit(f"{a.ep}: the effects were never checked: python plan/pov.py mix {a.ep}")   # parts finished before the check existed are left alone
    if lost: sys.exit(f"{a.ep}: NOT finished, never heard: {', '.join(lost)}. Repair mix.py, or: python plan/heard.py {a.ep} ok \"name\" \"why\"")
    said = heard.speech_bad(a.ep)
    if said is None and not os.path.isfile(o): sys.exit(f"{a.ep}: nobody checked whether every line is understood: python plan/pov.py mix {a.ep} (without --no-words)")
    if said: sys.exit(f"{a.ep}: NOT finished, lines that cannot be understood: " + "; ".join(said) + f". Raise the line or step_back() what covers it, or: python plan/heard.py {a.ep} ok \"<take>\" \"why\"")
    while True:  # AAC can push a peak over what the WAV had: measure the finished file, not the mix
        must(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/silent.mp4", "-i", w, "-af", f"alimiter=limit={lim}:attack=2:release=60:level=0", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", o])
        i, pk = loudness(o)
        if pk <= -1 or lim < 0.5: break
        lim *= 0.92
    print(f"{o}: {i} LUFS, true peak {pk} dBFS")
    secs = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", o], quiet=True).stdout); rows = -(-int(secs * 2) // 14)
    js = [subprocess.Popen(c, env=ENV, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for c in ([PY, "plan/flicker.py", o], [PY, "plan/analyze_pacing.py", o], ["ffmpeg", "-v", "error", "-y", "-i", o, "-vf", f"fps=2,scale={320 if WIDE else 180}:-1,tile=14x{max(1, rows)}:padding=2", "-frames:v", "1", f"{D}/sheet.png"])]
    fl, pa, _ = [j.communicate()[0] for j in js]; print("\n".join(fl.splitlines()[:3])); print("  " + ", ".join(re.sub(r'[",]', "", l).strip() for l in pa.splitlines() if re.search(r"frac_|hard_cuts|L_mean", l)), "(wanted: still 0.2-0.7, only the final cut to black, L 13-20)")
    print(f"now LOOK at {D}/sheet.png and at every flagged frame, and listen on a phone")
def c_join(a):
    fs = [f"out/{e}/{e}.mp4" for e in a.eps]
    for f in fs:
        if not os.path.isfile(f): sys.exit(f"missing {f}: finish that part first")
    n = len(fs); must(["ffmpeg", "-v", "error", "-y", *sum((["-i", f] for f in fs), []), "-filter_complex", "".join(f"[{i}:v][{i}:a]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a]", "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", *TAGS, "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", f"out/{a.name}.mp4"]); print(f"out/{a.name}.mp4", loudness(f"out/{a.name}.mp4"))

def c_film(a):
    parts.gate(a.name, "render"); must([PY, "plan/film.py", a.name, *a.eps])
def c_deliver(a):
    m = re.search(r"(?:^|[/\\])out[/\\]([\w-]+)[/\\]", a.src)
    if m and os.path.isdir(f"src/episodes/{m[1]}"): parts.gate(m[1], "done")
    must([PY, "plan/deliver.py", a.src, a.out, *(["--flat"] if a.flat else []), "--y", a.y])
def c_opening(a):
    os.makedirs("out", exist_ok=True); r = run([PY, "plan/opening.py", *a.eps, "--json", "out/opening.json"]).returncode
    for ep, row in zip(a.eps, json.load(open("out/opening.json")) if os.path.isfile("out/opening.json") else []):
        if os.path.isdir(f"src/episodes/{ep}"): json.dump({"ok": not row["bad"], "why": row["bad"]}, open(f"out/{ep}/opening.json", "w"))
    sys.exit(r)
def c_hook(a): must([PY, "plan/hook.py", *a.eps, *(["--quick"] if a.quick else [])])

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"): print(__doc__); sys.exit(0)
    P = argparse.ArgumentParser(add_help=False); S = P.add_subparsers(dest="cmd", required=True)
    for n in "setup list new review kit stills check preview listen mix render patch finish join film motion opening hook deliver".split():
        q = S.add_parser(n)
        if n in ("motion", "stills", "check", "preview", "render", "patch", "finish"): q.add_argument("--wide", action="store_true")
        if n in ("join", "film"): q.add_argument("name"); q.add_argument("eps", nargs="+")
        elif n in ("opening", "hook"): q.add_argument("eps", nargs="+"); q.add_argument("--quick", action="store_true")
        elif n == "deliver": q.add_argument("src"); q.add_argument("out"); q.add_argument("--flat", action="store_true"); q.add_argument("--y", default="0.14")
        elif n not in ("setup", "list", "kit"): q.add_argument("ep")
        if n == "new": q.add_argument("--like", default="maintenance")
        if n in ("stills", "kit", "preview"): q.add_argument("--scale", default="0.35" if n == "preview" else "0.6" if n == "stills" else "0.4")
        if n == "motion": q.add_argument("--every", default="6"); q.add_argument("--scale", default=""); q.add_argument("--from", dest="start", default="0"); q.add_argument("--to", default="100000"); q.add_argument("--cols", type=int, default=15 if not WIDE else 9)
        if n == "stills": q.add_argument("seconds", nargs="*"); q.add_argument("--cols", type=int, default=0)
        if n == "check": q.add_argument("--every", default="4")
        if n == "mix": q.add_argument("--no-words", action="store_true")
        if n == "render": q.add_argument("--gentle", action="store_true"); q.add_argument("--old", action="store_true"); q.add_argument("--chunk", type=int, default=200)
        if n == "patch": q.add_argument("ranges", nargs="+")
    a = P.parse_args(); globals()["c_" + a.cmd](a)
