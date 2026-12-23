"""Can every spoken word still be understood in the finished mix? python plan/words.py <episode>   (local speech recognition)"""
import difflib, json, re, sys
from faster_whisper import WhisperModel
ep = sys.argv[1]; V = [v for v in json.load(open(f"audio/{ep}/events.json", encoding="utf8"))["VOICE"] if v.get("text")]
norm = lambda s: re.sub(r"[^a-z' ]", " ", s.lower().replace("\u2019", "'")).split()
want = [(w, i) for i, v in enumerate(V) for w in norm(v["text"])]
seg, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(f"audio/{ep}/mix.wav", beam_size=5)
got = norm(" ".join(s.text for s in seg)); ok = set()
for m in difflib.SequenceMatcher(None, [w for w, _ in want], got, autojunk=False).get_matching_blocks(): ok.update(range(m.a, m.a + m.size))
bad = 0
for i, v in enumerate(V):
    lost = [w for k, (w, j) in enumerate(want) if j == i and k not in ok]; bad += bool(lost); print(f"  {'LOST ' if lost else 'ok   '} {v['take']}: {v['text']}" + (f"   <- not heard: {' '.join(lost)}" if lost else ""))
print("every word is understood" if not bad else f"{bad} lines are hard to understand: raise the line, or step_back() what covers it"); print("  heard:", " ".join(got))
