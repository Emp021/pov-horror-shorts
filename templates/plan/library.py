#!/usr/bin/env python3
"""The horror library's page: every room, monster, scare, object and sound this project has, to look at and listen to.
   python plan/library.py [--stills]     -> deliver/horror-library/index.html (opens in any browser, needs no internet); --stills draws the pictures anew
Rooms, monsters and scares come from src/library/stage.tsx, objects from src/pov/objects.ts, sounds from audio/*/sfx and audio/*/music."""
import glob, html, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import povcfg
ENV = povcfg.env(); O = "deliver/horror-library"
SOUNDS = {
 "Doors": dict(knocks="Heavy knocks", latch="Door latch", creak="Door creaks open", slam="Door slams", bolt="Deadbolt turns", burst="Door bursts open", close="Door closes softly", wardrobe="Wardrobe opens by itself", doors="Elevator doors"),
 "Monsters": dict(bones="Bones crack", snarl="Snarl", shriek="Shriek", nails="Nails scratch", giant="Giant footsteps", wheeze="Wheezing breath", glove="Glove slides on cloth", drown="Drowning gurgle", struggle="A struggle", wetrun="Wet feet running"),
 "You": dict(breath_calm="Calm breath", breath_panic="Panicked breath", gasp="Gasp", heart="Heartbeat", steps="Your footsteps", rustle="Clothes rustle"),
 "Phone and machines": dict(buzz="Phone buzzes", ringtone="Ringtone", send="Message sent", click="Click", press="Button pressed", intercom="Intercom crackle", ding="Elevator bell", hum="Elevator hum", brake="Emergency brake", tick="Clock tick"),
 "Light and power": dict(tube="Light tube flickers", lightdie="Light dies", power="Power goes out"),
 "Water": dict(drip="Dripping", water="Water runs", drain="Drain gurgles", pipes="Pipes groan", curtain="Shower curtain"),
 "Wind-up toys and the room": dict(wind="Winding the key", strain="The spring strains", snap="The spring snaps", birds="Morning birds"),
 "Tension": dict(boom="Deep boom", drone="Dark drone", riser="Rising scare", violin="Violin tension", whoosh="Whoosh"),
}
MUSIC = dict(dread="Dread", climax="Climax", comfort="False comfort", morning="Morning")
OBJ = re.findall(r"\n  (\w+): \{ solids:", open("src/pov/objects.ts", encoding="utf8").read())
def table(name):
    """the labels stand once, in the stage itself"""
    s = open("src/library/stage.tsx", encoding="utf8").read(); a = s.index(f"export const {name}"); b = re.compile(r"\n\}( satisfies|;)").search(s, a).start(); return [(m[1], m[2]) for m in re.finditer(r'\n  (\w+): \{ label: "([^"]+)"', s[a:b])]
def files(kind):
    """every sound once, by its name; the first story that has it wins"""
    out = {}
    for f in sorted(glob.glob(f"audio/*/{kind}/*.*")): out.setdefault(os.path.basename(f).split(".")[0], f)
    return out
def stills():
    sys.argv = sys.argv[:1]; import pov
    n = len(table("ROOMS")) * (1 + len(table("MONSTERS"))); shot = lambda comp, k, d, s, c: pov.shoot([{"id": f"s_{i:02d}", "comp": comp, "frame": i} for i in range(k)], d, s, c)
    shot("LibrarySheet", n, "out/library", 0.25, 6); shot("ScareSheet", 5 * len(table("SCARES")), "out/library/scares", 0.25, 10); shot("GripSheet", 2 * len(OBJ), "out/grips", 0.42, 6)
def main():
    if "--stills" in sys.argv or not os.path.isfile("out/library/scares/s_00.png"): stills()
    from PIL import Image
    for d in ("pictures", "sounds"): os.makedirs(f"{O}/{d}", exist_ok=True)
    pic = lambda src, name: Image.open(src).convert("RGB").save(f"{O}/pictures/{name}.jpg", quality=86) or f"pictures/{name}.jpg"
    F, U = files("sfx"), files("music"); R, M, S = table("ROOMS"), table("MONSTERS"), table("SCARES"); jobs = []; nice = lambda n: n.replace("_", " ").capitalize()
    def snd(kind, n): out = f"{O}/sounds/{kind}_{n}.mp3"; jobs.append(((F if kind == "sfx" else U)[n], out)); return f"sounds/{kind}_{n}.mp3"
    named = {n for g in SOUNDS.values() for n in g}; groups = {g: {k: l for k, l in d.items() if k in F} for g, d in SOUNDS.items()}; groups["Others"] = {n: nice(n) for n in F if n not in named}; groups = {g: d for g, d in groups.items() if d}; music = {n: MUSIC.get(n, nice(n)) for n in U}
    e = html.escape; fig = lambda src, cap, cls="": f'<figure class="{cls}"><img loading="lazy" src="{src}" alt="{e(cap)}"><figcaption>{e(cap)}</figcaption></figure>'
    rooms = "".join(fig(pic(f"out/library/s_{i:02d}.png", f"room_{k}"), l) for i, (k, l) in enumerate(R)); n = len(R)
    head = "".join(f"<th scope=col>{e(l)}</th>" for k, l in R)
    grid = "".join(f"<tr><th scope=row>{e(l)}</th>" + "".join(f'<td><img loading="lazy" src="{pic(f"out/library/s_{n + j * n + i:02d}.png", f"{mk}_{rk}")}" alt="{e(l)}, {e(rl)}"></td>' for i, (rk, rl) in enumerate(R)) + "</tr>" for j, (mk, l) in enumerate(M))
    scares = "".join(f'<div class=strip><h3>{e(l)}</h3><div>' + "".join(f'<img loading="lazy" src="{pic(f"out/library/scares/s_{i * 5 + q:02d}.png", f"scare_{k}_{q}")}" alt="{e(l)}, moment {q + 1}">' for q in range(5)) + "</div></div>" for i, (k, l) in enumerate(S))
    objects = "".join(fig(pic(f"out/grips/s_{2 * i + 1:02d}.png", f"object_{o}"), o.capitalize(), "sq") for i, o in enumerate(OBJ)); play = lambda src, l: f'<button class=snd data-src="{src}"><span aria-hidden=true>&#9654;</span>{e(l)}</button>'
    sounds = "".join(f"<h3>{e(g)}</h3><div class=snds>" + "".join(play(snd("sfx", k), l) for k, l in d.items()) + "</div>" for g, d in groups.items()) + ("<h3>Music</h3><div class=snds>" + "".join(play(snd("music", k), l) for k, l in music.items()) + "</div>" if music else "")
    with ThreadPoolExecutor(2) as x: list(x.map(lambda j: os.path.isfile(j[1]) or subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-i", j[0], "-t", "20", "-b:a", "96k", j[1]], env=ENV, check=True), jobs))
    shutil.copy("public/fonts/Poppins-Bold.ttf", f"{O}/Poppins-Bold.ttf"); ns = sum(map(len, groups.values()))
    open(f"{O}/index.html", "w", encoding="utf8").write(PAGE.format(rooms=rooms, head=head, grid=grid, scares=scares, objects=objects, sounds=sounds, nr=len(R), nm=len(M), ns=len(S), no=len(OBJ), nf=ns, nu=len(music))); print(f"{O}/index.html: {len(R)} rooms, {len(M)} monsters, {len(S)} scares, {len(OBJ)} objects, {ns} sounds, {len(music)} pieces of music")
PAGE = """<!DOCTYPE html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Horror library</title><style>
@font-face{{font-family:P;src:url(Poppins-Bold.ttf)}}*{{box-sizing:border-box}}body{{margin:0;background:#100e16;color:#ece8f0;font:16px/1.5 system-ui,sans-serif}}header,section{{max-width:1240px;margin:0 auto;padding:28px 20px}}h1,h2,h3{{font-family:P,sans-serif;line-height:1.2;margin:0}}h1{{font-size:38px}}h2{{font-size:26px;margin-bottom:6px}}h3{{font-size:16px;margin:22px 0 10px;color:#c9c2d3}}p{{margin:6px 0 18px;color:#a9a2b5;max-width:70ch}}
nav{{position:sticky;top:0;background:#100e16f2;border-bottom:1px solid #2b2734;z-index:2}}nav div{{max-width:1240px;margin:0 auto;padding:10px 20px;display:flex;gap:18px;flex-wrap:wrap}}nav a{{color:#ffb03a;text-decoration:none;font-weight:600}}nav a:hover,nav a:focus-visible{{text-decoration:underline}}
section{{scroll-margin-top:56px}}.row{{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px}}figure{{margin:0}}img{{display:block;width:100%;height:auto;border-radius:8px;background:#1b1823}}figcaption{{margin-top:6px;font-size:14px;color:#c9c2d3}}.wide{{overflow-x:auto}}table{{border-collapse:separate;border-spacing:8px;min-width:900px;width:100%}}th{{font-size:14px;color:#c9c2d3;font-weight:600;text-align:left;vertical-align:middle}}td{{width:14%}}
.strip div{{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;max-width:760px}}.snds{{display:flex;flex-wrap:wrap;gap:8px}}.snd{{font:inherit;font-size:15px;color:#ece8f0;background:#211d2b;border:1px solid #373143;border-radius:8px;padding:9px 14px;cursor:pointer;min-height:44px}}.snd span{{color:#ffb03a;margin-right:8px;font-size:12px}}.snd:hover{{background:#2b2637}}.snd:focus-visible{{outline:2px solid #ffb03a;outline-offset:2px}}.snd.on{{background:#ffb03a;color:#14121c;border-color:#ffb03a}}.snd.on span{{color:#14121c}}</style>
<header><h1>Horror library</h1><p>Everything your stories built. Every new story still gets its own new monster and new places, and they join this page. Old ones come back only when you want them.</p></header>
<nav><div><a href=#rooms>Rooms ({nr})</a><a href=#monsters>Monsters ({nm})</a><a href=#scares>Scares ({ns})</a><a href=#objects>Objects ({no})</a><a href=#sounds>Sounds ({nf} + {nu} music)</a></div></nav>
<section id=rooms><h2>Rooms</h2><p>Empty, as you would first see them.</p><div class=row>{rooms}</div></section>
<section id=monsters><h2>Monsters in every room</h2><p>Each row is one monster, each column is one room.</p><div class=wide><table><thead><tr><td></td>{head}</tr></thead><tbody>{grid}</tbody></table></div></section>
<section id=scares><h2>Scares</h2><p>Five moments of each, from left to right.</p>{scares}</section>
<section id=objects><h2>Objects you can hold</h2><p>Plain shapes for now. They get their real look when a story needs them.</p><div class=row>{objects}</div></section>
<section id=sounds><h2>Sounds</h2><p>Click to play, click again to stop.</p>{sounds}</section>
<script>let a=null,b=null;const off=()=>{{if(a)a.pause();if(b)b.classList.remove('on');a=b=null}};document.querySelectorAll('.snd').forEach(q=>q.onclick=()=>{{const same=b===q;off();if(same)return;b=q;a=new Audio(q.dataset.src);q.classList.add('on');a.onended=off;a.play().catch(e=>{{if(e.name!=='AbortError'){{off();q.title='Could not play: '+e.message}}}})}})</script></html>"""
if __name__ == "__main__": main()
