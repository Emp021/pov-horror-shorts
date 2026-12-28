"""Word times of voice takes: python plan/take_words.py FILE ...   (word onsets +-0.1 s; check against the first loud moment)"""
import sys, os
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=2)
for f in sys.argv[1:]:
    seg, i = m.transcribe(f, word_timestamps=True, beam_size=5); w = [x for s in seg for x in s.words]
    print(os.path.basename(f), f"{i.duration:.2f}s", " ".join(f"{x.word.strip()}@{x.start:.2f}-{x.end:.2f}" for x in w), flush=True)
