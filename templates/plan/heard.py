"""Is every effect of the part really heard? Runs by itself inside `pov.py mix` (plan/povmix.py calls it); `pov.py finish` refuses while an effect is never heard.

    python plan/heard.py EP                     show the last result again
    python plan/heard.py EP ok "name" "why"     leave one effect as it is, with the reason (kept in src/episodes/EP/heard.json)

FAIL  never heard    in none of its places is the effect louder than everything else together (250 Hz - 10 kHz: what a phone plays)
FAIL  a spoken line    softer than everything else plus 6 dB (LOW, from the mixer), or not understood by speech recognition in the finished mix (LOST, plan/words.py)
LOOK  hardly heard   at its best only 0 - 3 dB over the rest
LOOK  lost at        heard somewhere, but not at these seconds: a knock that matters? Or a quiet step under a voice, which is fine
      (a sound laid 10 times or more, a heart, a drip, is named only when more than half of them are lost)
Everything a mix.py lays with x.put(...) is measured, by the name of its recording. Not measured: the music bus.
It measures. Whether a sound is the RIGHT one, and whether it frightens, only a person with headphones can say."""
import json, os, sys
try: import numpy as np
except ImportError: np = None   # showing a result works without it
SR = 48000; WIN, HOP = int(.06 * SR), int(.02 * SR); EDGE = [250 * 2 ** (i / 3) for i in range(17)]   # 1/3 octaves from 250 Hz to 10 kHz


def bands(x):
    """stereo [n, 2] -> loudness per 20 ms and third of an octave, both ears together"""
    n = max(1, 1 + (len(x) - WIN) // HOP); x = np.pad(x, ((0, max(0, WIN - len(x))), (0, 0))); f = np.fft.rfftfreq(WIN, 1 / SR); w = np.hanning(WIN)[:, None]; cut = [np.searchsorted(f, e) for e in EDGE]; out = np.empty((n, len(EDGE) - 1))
    for i in range(n): c = np.concatenate([[0], np.cumsum((np.abs(np.fft.rfft(x[i * HOP:i * HOP + WIN] * w, axis=0)) ** 2).sum(1))]); out[i] = [c[b] - c[a] for a, b in zip(cut, cut[1:])]
    return out + 1e-9
def lead(x, rest):
    """dB over the rest, in the best third of an octave where the effect itself is strong; its best 0.1 s counts"""
    E, B = bands(x), bands(rest); r = np.where(E > E.max() * 10 ** -2.0, 10 * np.log10(E / B), -99).max(axis=1); return float(np.convolve(r, [.5, .5], "valid").max() if len(r) > 1 else r[0])
def check(placed, mix, gain):
    """placed: [(name, second, first sample, stereo piece)] as laid on the buses; mix: the whole, before mastering; gain(first, n, bus): what the mixer did to the piece -> [(level, what, name, text)]"""
    got = {}
    for name, at, bus, i, y in placed:
        i0 = max(0, i); y = y[i0 - i:max(0, len(mix) - i0) + i0 - i]
        if len(y) < SR // 100 or np.abs(y).max() < 1e-5: got.setdefault(name, []).append((at, -99.0)); continue
        y = y * gain(i0, len(y), bus); got.setdefault(name, []).append((at, lead(y, mix[i0:i0 + len(y)] - y)))
    out = []
    for name, v in got.items():
        top = max(r for _, r in v); lost = [f"{t:.1f}" for t, r in sorted(v) if r < 0]
        if top < 0: out.append(("FAIL", "never heard", name, f"{top:+.0f} dB at best, {len(v)}x, first at {v[0][0]:.1f} s: louder, another moment, a brighter piece, or leave it out"))
        elif top < 3: out.append(("LOOK", "hardly heard", name, f"{top:+.0f} dB at best, {len(v)}x, first at {v[0][0]:.1f} s"))
        elif lost and (len(v) < 10 or len(lost) > len(v) / 2): out.append(("LOOK", "lost at", name, f"{', '.join(lost[:8])}{' ...' if len(lost) > 8 else ''} s ({len(lost)} of {len(v)})"))
    return sorted(out), len(placed), len(got)


files = lambda ep: [f"audio/{ep}/heard.json", f"audio/{ep}/heard_film.json"]
def read(p): return json.load(open(p, encoding="utf8")) if os.path.isfile(p) else {}
def excused(ep): return read(f"src/episodes/{ep}/heard.json")
def save(ep, film, result):
    f, n, k = result; json.dump({"places": n, "effects": k, "found": f}, open(files(ep)[film], "w", encoding="utf8"), indent=1, ensure_ascii=False); show(ep, film)
def bad(ep):
    """what still stops `finish`; None = never checked"""
    d = [r for r in map(read, files(ep)) if r]; ok = excused(ep); return sorted({n for r in d for l, _, n, _ in r["found"] if l == "FAIL" and n not in ok}) if d else None
def forget(ep, film=False):
    """the check itself failed: an old result must not speak for the new mix"""
    if os.path.isfile(files(ep)[film]): os.remove(files(ep)[film])
sound = lambda ep: [f"audio/{ep}/speech.json", f"audio/{ep}/speech_film.json", f"audio/{ep}/words.json"]
def save_low(ep, film, low): json.dump(low, open(sound(ep)[film], "w", encoding="utf8"), indent=1, ensure_ascii=False)
def save_lost(ep, lost): json.dump(lost, open(sound(ep)[2], "w", encoding="utf8"), indent=1, ensure_ascii=False)
def forget_words(ep):
    if os.path.isfile(sound(ep)[2]): os.remove(sound(ep)[2])
def speech(ep):
    """[(take, what)] of lines that are too soft or not understood, with their excuses; None = not checked"""
    if not (os.path.isfile(sound(ep)[0]) and os.path.isfile(sound(ep)[2])): return None
    L = lambda p: json.load(open(p, encoding="utf8")) if os.path.isfile(p) else []; out = {}
    for f in (0, 1):
        for take, text, db in L(sound(ep)[f]): out.setdefault(take, f'"{text}" only {db:.1f} dB over the rest{" (film)" if f else ""} (wanted 6)')
    for take, text, words, much in L(sound(ep)[2]):
        if much: out.setdefault(take, f'"{text}": not heard: {words}')
    return sorted(out.items())
def speech_bad(ep):
    s = speech(ep); ok = excused(ep); return None if s is None else [f"{t}: {w}" for t, w in s if t not in ok]
def show_speech(ep):
    ok = excused(ep)
    for t, w in speech(ep) or []: print(f"  {'ok  ' if t in ok else 'FAIL'} line {t}: {'left as it is: ' + ok[t] if t in ok else w}")
def show(ep, film=False):
    d, ok = read(files(ep)[film]), excused(ep)
    if not d: return None if film else print(f"{ep}: no effect was checked yet: python plan/pov.py mix {ep}")
    print(f"effects over everything else{' (film)' if film else ''}: {d['effects']} effects in {d['places']} places")
    for l, w, n, t in d["found"]: print(f"  {'ok  ' if n in ok else l} {w:12s} {n:16s} {'left as it is: ' + ok[n] if n in ok else t}")
    if not d["found"]: print("  all of them are heard")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); A = sys.argv[1:]
    if len(A) == 4 and A[1] == "ok":
        if len(A[3].split()) < 3: sys.exit("say why, in three words or more")
        if A[2] not in {n for f in files(A[0]) for _, _, n, _ in read(f).get("found", [])} | {t for t, _ in speech(A[0]) or []}: sys.exit(f"{A[2]} is not on the list")
        j = excused(A[0]); j[A[2]] = A[3]; json.dump(j, open(f"src/episodes/{A[0]}/heard.json", "w", encoding="utf8"), indent=1, ensure_ascii=False)
    elif len(A) != 1: sys.exit(__doc__)
    show(A[0]); show(A[0], True); show_speech(A[0])
