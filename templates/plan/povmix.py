"""The first-person mixer: sounds sit at a DISTANCE from the viewer, not on a flat timeline. An episode's mix.py uses it:

    from povmix import *
    x = Mix("maintenance")                      # T, voice lines and footfalls come from the picture (events.json)
    x.put("room", x.sfx("creak", 0.34, 1.25), x.T["open"], -5.5, pan=-0.15)
    x.master()

Buses: me (my breath, heart, clothes: dry, close) | you (my own voice) | room (what I touch and tread on) | voice (someone here)
       out (behind a door or a wall, in the corridor's echo) | monster (close, distorted) | score (tension, hits)
Levels are dB of the sound's own peak (or RMS for speech). Times are seconds in the episode."""
import hashlib, json, os, re, subprocess, sys
from contextlib import contextmanager
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import heard, povcfg
SR = 48000; ENV = povcfg.env()
SPACES = {"room": (0.35, 0.06, 0.004, 0.22), "out": (1.1, 0.12, 0.012, 0.34), "voice": (0.9, 0.08, 0.01, 0.2), "monster": (0.7, 0.1, 0.006, 0.14), "you": (0.3, 0.07, 0.003, 0.08), "score": (1.4, 0.05, 0.01, 0.12)}
SPEECH = ("out", "voice", "monster", "you")
db = lambda d: 10 ** (d / 20)

class Named(np.ndarray):
    """samples that remember which recording they are, through fades, filters and cuts (for plan/heard.py)"""
    def __array_finalize__(self, a): self.name = getattr(a, "name", None)
def load(f, start=0.0, dur=None, af=None):
    """a piece of a sound file as mono samples; af = an ffmpeg filter chain"""
    # decoded pieces are kept in out/sndcache (name = the file, its date and size, and every setting), so a second mix takes seconds
    st = os.stat(f); key = hashlib.sha1(repr((os.path.abspath(f), st.st_mtime_ns, st.st_size, start, dur, af, SR)).encode()).hexdigest()[:20]; hit = f"out/sndcache/{key}.npy"
    if os.path.isfile(hit):
        try: return np.load(hit).astype(np.float64)
        except Exception: pass
    c = ["ffmpeg", "-v", "error", "-threads", "1", "-ss", str(start), *(["-t", str(dur)] if dur else []), "-i", f, *(["-af", af] if af else []), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    x = np.frombuffer(subprocess.run(c, check=True, capture_output=True, env=ENV).stdout, np.float32); os.makedirs("out/sndcache", exist_ok=True); tmp = f"{hit}.{os.getpid()}.npy"
    np.save(tmp, x)
    try: os.replace(tmp, hit)
    except OSError: pass
    return x.astype(np.float64)
def fade(x, a=0.004, b=0.04):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, min(len(x), int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def warm(x, k=3.0):
    """adds harmonics, so a phone's speaker can play a heartbeat or a boom"""
    return np.tanh(k * x / np.abs(x).max())
def curve(n, t, v): return np.interp(np.arange(n) / SR, t, v)
def _ir(rng, secs, bright, pre):
    n = int(secs * 1.5 * SR); t = np.arange(n) / SR; h = rng.standard_normal((n, 2)) * np.exp(-6.9 * t / secs)[:, None]
    k = np.exp(-np.arange(200) * bright); k /= k.sum(); h = np.stack([np.convolve(h[:, c], k)[:n] for c in (0, 1)], 1); h = np.concatenate([np.zeros((int(pre * SR), 2)), h]); return h / np.sqrt((h ** 2).sum(0))
def _smooth(x, n):
    """a moving average over n samples, centred"""
    c = np.cumsum(np.concatenate([[0.0], np.pad(x, (n // 2, n - n // 2 - 1), mode="edge")])); return (c[n:] - c[:-n]) / n
def _verb(x, h, wet):
    n = len(x) + len(h); return x + wet * np.fft.irfft(np.fft.rfft(x, n, axis=0) * np.fft.rfft(h, n, axis=0), n, axis=0)[:len(x)]
def lead_of(him, rest, a, b):
    """dB between the speech and the rest, only while a word is sounding (not in its pauses)"""
    w = [(rms(him, t, t + 0.05), rms(rest, t, t + 0.05)) for t in np.arange(a, b - 0.05, 0.05)]; top = max(h for h, _ in w); on = [(h, r) for h, r in w if h > top - 14]
    m = lambda v: 10 * np.log10(np.mean([10 ** (q / 10) for q in v])); return m([h for h, _ in on]) - m([r for _, r in on])
def rms(x, a, b): return 20 * np.log10(np.sqrt(np.mean(x[int(a * SR):int(b * SR)] ** 2)) + 1e-9)

def library(ep):
    """the folder with an episode's sounds: its own, or the one named in src/episodes/EP/sounds.txt (parts of one story share theirs)"""
    f = f"src/episodes/{ep}/sounds.txt"; return open(f, encoding="utf8").read().split()[0] if os.path.isfile(f) else ep
class Mix:
    """film = the 16:9 version: the episode's mix.py leaves out what belongs to the A/B card, and it goes to mix_film.wav"""
    def __init__(self, ep, film=False):
        self.ep, self.dir, self.lib, self.film = ep, f"audio/{ep}", f"audio/{library(ep)}", film; e = json.load(open(f"{self.dir}/events.json", encoding="utf8"))
        self.T, self.VOICE, self.steps, self.heavy = e["T"], e["VOICE"], e["steps"], e.get("heavy", []); self.N = int((self.T["end"] + 0.5) * SR)
        self.bus = {k: np.zeros((self.N, 2)) for k in ("me", "room", "out", "score", "voice", "monster", "you", "music")}; self.duck = np.ones(self.N); self.quiet = []; self.placed = []; self._note = None
    def _file(self, kind, name):
        for lib in (self.lib, *(f"audio/{d}" for d in sorted(os.listdir("audio")) if os.path.isdir(f"audio/{d}/{kind}") and f"audio/{d}" != self.lib)):   # its own story first, then every other one: a sound made once can be used everywhere
            for x in (".wav", ".mp3", ".flac", ".ogg"):
                if os.path.isfile(f"{lib}/{kind}/{name}{x}"): return f"{lib}/{kind}/{name}{x}"
        sys.exit(f"missing sound: {self.lib}/{kind}/{name}.mp3  (what it should be: src/episodes/{self.ep}/sounds.json)")
    def sfx(self, name, start=0.0, dur=None, af=None): x = load(self._file("sfx", name), start, dur, af).view(Named); x.name = name; return x
    def take(self, v, af=None):
        """a voice line's own piece of its take"""
        a, b = v["src"]; return load(self._file("voice", v["take"]), a, b - a, af)
    def put(self, bus, x, at, level, pan=0.0, speech=False):
        """level: dB of the peak, or of the speech's RMS with speech=True. pan -1 left .. 1 right"""
        with self.noted(x, at, bus, speech):
            x = np.asarray(x); ref = np.sqrt(np.mean(x[np.abs(x) > 0.05 * np.abs(x).max()] ** 2)) if speech else np.abs(x).max(); th = (pan + 1) * np.pi / 4
            self._add(bus, (x * db(level) / max(1e-9, ref))[:, None] * np.array([np.cos(th), np.sin(th)]) * 1.414, at)
    def _add(self, bus, y, at):
        """lays a stereo piece on a bus, and keeps it for the check whether it is heard"""
        i = int(at * SR); n = min(len(y), self.N - i); self.bus[bus][i:i + n] += y[:n]
        if self._note is not None: self._note.append((i, y[:max(0, n)].astype(np.float32)))
    @contextmanager
    def noted(self, x, at, bus, speech):
        if speech or self._note is not None: yield; return
        self._note = []; yield
        P, self._note = [p for p in self._note if len(p[1])], None; a = min((i for i, _ in P), default=0); y = np.zeros((max((i + len(q) for i, q in P), default=a) - a, 2), np.float32)
        for i, q in P: y[i - a:i - a + len(q)] += q
        f = sys._getframe(2)
        while f and os.path.basename(f.f_code.co_filename) != "mix.py": f = f.f_back
        self.placed.append((getattr(x, "name", None) or f"mix.py line {f.f_lineno if f else '?'}", at, bus, a, y))
    # ---- voices
    def mine(self, v, level=-18.5):
        """the viewer's own voice: close, warm, inside the head"""
        self.put("you", fade(self.take(v, "highpass=f=80,bass=g=3:f=160,acompressor=threshold=0.05:ratio=3:attack=5:release=90"), 0.012, 0.05), v["at"], level, speech=True)
    def person(self, v, level=-18): self.put("voice", fade(self.take(v, "highpass=f=90"), 0.01, 0.06), v["at"], level, speech=True)
    def behind_door(self, v, level=-19): self.put("out", fade(self.take(v, "highpass=f=90,lowpass=f=950,bass=g=3:f=180"), 0.01, 0.06), v["at"], level, speech=True)
    def creature(self, v, level=-16.5):
        """the take itself, driven, plus two copies a fifth lower, a little early and late, left and right"""
        x = fade(self.take(v, "highpass=f=45,bass=g=5:f=110"), 0.01, 0.15); lo = self.take(v, "aresample=48000,asetrate=33600,aresample=48000,atempo=1.4286,lowpass=f=2200"); at = v["at"]
        self.put("monster", warm(x, 2.2), at, level, speech=True); self.put("monster", fade(warm(lo, 1.8), 0.01, 0.15), at - 0.02, level - 3.5, -0.35, True); self.put("monster", fade(lo, 0.01, 0.15), at + 0.024, level - 4.5, 0.35, True)
    def step_back(self, a, b, by=-5):
        """everything that is not speech gives way while someone talks (by dB); -9 under a whisper"""
        self.duck[int((a - 0.05) * SR):int((b + 0.02) * SR)] = db(by)
    # ---- my body and my feet
    def heartbeat(self, x, start, end, times, fear, level=(-19, -7)):
        """x = one thump. fear 0..1 over `times`: slow and far -> fast and loud"""
        t = start
        while t < end:
            u = np.interp(t, times, fear); g = level[0] + (level[1] - level[0]) * u
            self.put("me", fade(x, 0.004, 0.1), t, g); self.put("me", fade(x, 0.004, 0.1), t + 0.17 - 0.04 * u, g - 5); t += 1.02 - 0.55 * u
    def silence(self, a, b): self.quiet.append((a, b))
    # ---- the whole
    def master(self, watch=None, lufs=-14):
        T = self.T; rng = np.random.default_rng(5); w = {k: _verb(self.bus[k], _ir(rng, *SPACES[k][:3]), SPACES[k][3]) for k in ("room", "out", "voice", "monster", "you", "score")}; w["me"] = self.bus["me"]
        k = int(0.12 * SR); d = _smooth(self.duck, k)[:, None]
        him = w["out"] + w["voice"] + w["monster"] + w["you"]; slow = _smooth(_smooth(self.duck ** 0.8, int(0.25 * SR)), int(0.25 * SR))[:, None]; rest = (w["me"] + w["room"] + w["score"]) * d + self.bus["music"] * slow; mix = him + rest; tt = np.arange(self.N) / SR
        still = np.ones(self.N)
        for a, b in self.quiet: still *= np.interp(tt, [0, a, a + 0.07, b - 0.004, b, tt[-1]], [1, 1, 0.05, 0.05, 1, 1])
        mix = mix * still[:, None]
        try: found = heard.check(self.placed, mix[: int(T["end"] * SR)], lambda i, n, bus: (still[i:i + n] * (d[i:i + n, 0] if bus in ("me", "room", "score") else 1))[:, None])
        except Exception as e: found = None; heard.forget(self.ep, self.film); print(f"the check of the effects FAILED: {type(e).__name__}: {e}")   # never lose a mix over its check
        self.placed = []
        mix = mix[: int(T["end"] * SR)]; n = int(0.12 * SR); mix[-n:] *= np.linspace(1, 0, n)[:, None]
        print("speech over everything else (wanted: 6 dB or more):")
        low = []
        for v in self.VOICE:
            if v.get("text"): a, b = v["at"], v["at"] + v["src"][1] - v["src"][0]; lead = lead_of(him, rest, a, b); low += [[v["take"], v["text"], float(lead)]] if lead < 6 else []; print(f"  {'LOW ' if lead < 6 else 'ok  '} {lead:5.1f} dB  {v['take']}: {v['text']}")
        pre, out = f"{self.dir}/pre{self.film:d}.wav", f"{self.dir}/mix{'_film' if self.film else ''}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-", pre], input=mix.tobytes(), check=True, env=ENV)
        m = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", pre, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, env=ENV).stderr; I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", pre, "-af", f"volume={lufs - I + 0.6}dB,alimiter=limit=0.84:attack=2:release=60:level=0", "-ar", "48000", out], check=True, env=ENV); os.remove(pre)
        fin = load(out, af="highpass=f=250,highpass=f=250"); pk = lambda a, b: max(rms(fin, x, x + 0.1) for x in np.arange(a, max(a + 0.02, b - 0.09), 0.02))
        talk = [v for v in self.VOICE if v.get("text")]
        if watch and talk:
            ref = np.median([pk(v["at"], v["at"] + v["src"][1] - v["src"][0]) for v in talk]); print("on a phone (above 250 Hz), dB under the speech (about 0-10 = heard, 15+ = lost, except a wanted silence):"); print("  " + "  ".join(f"{k} {ref - pk(a, b):.0f}" for k, (a, b) in watch.items()))
        if self.dir == f"audio/{self.ep}": heard.save_low(self.ep, self.film, low)
        if found and self.dir == f"audio/{self.ep}": heard.save(self.ep, self.film, found)
        print("wrote", out)

def describe(files):
    """where each sound starts, how loud it is, how high a voice is: what you need to place it without hearing it"""
    for f in files:
        x = load(f); h = SR // 100; e = np.sqrt(np.add.reduceat(x ** 2, np.arange(0, len(x), h)) / h + 1e-12); d = 20 * np.log10(e / e.max()); ev = []
        for i in range(3, len(d)):
            if d[i] > -18 and d[max(0, i - 4):i].min() < d[i] - 6 and (not ev or i - ev[-1] > 14): ev.append(i)
        p = []
        for i in range(0, len(x) - 8192, 2400):
            s = x[i:i + 8192:2] * np.hanning(4096)
            if np.sqrt((s ** 2).mean()) < 0.01: continue
            a = np.fft.irfft(np.abs(np.fft.rfft(s, 16384)) ** 2); lo, hi = 24000 // 400, 24000 // 45; k = lo + np.argmax(a[lo:hi])
            if a[k] > 0.35 * a[0]: p.append(24000 / k)
        print(f"{os.path.relpath(f):44s} {len(x) / SR:5.2f} s  peak {np.abs(x).max():.2f}  loudest {e.argmax() / 100:5.2f}  starts {[round(i / 100, 2) for i in ev[:14]]}" + (f"  pitch {np.median(p):.0f} Hz" if "voice" in f.replace(os.sep, "/").split("/") and p else ""))
