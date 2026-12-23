"""Ready-made sounds for a first-person mix, on top of povmix.Mix: what every episode needs (a phone, my body, the A/B card, the lunge).
    from povkit import *
    x = Kit("mm-1", film="film" in sys.argv)
The start times below belong to the takes in audio/<library>/sfx: after making new ones, `pov.py listen` prints theirs."""
from povmix import *
STEP = [4.11, 4.78, 5.48, 7.81]; DRIP = [0.08, 2.05, 4.32, 7.37, 9.79, 12.27]

class Kit(Mix):
    def foot(self, i): return fade(self.sfx("steps", STEP[i % 4], 0.45, "bass=g=4:f=90"), 0.003, 0.15)
    def my_steps(self, level=lambda t: -13):
        for i, t in enumerate(self.steps): self.put("room", self.foot(i), t, level(t), -0.12 if i % 2 else 0.12)
    def cloth(self, t, level=-13, pan=-0.3, s=0.2, d=0.7): self.put("me", fade(self.sfx("rustle", s, d, "highpass=f=300"), 0.03, 0.15), t, level, pan)
    def buzz(self, *times, level=-8):
        b = fade(self.sfx("buzz", 0.5, 0.21, "bass=g=4:f=170"), 0.012, 0.03)
        for t in times: self.put("room", b, t, level, -0.12); self.put("room", b, t + 0.28, level, -0.12)
    def drips(self, times, level=-20, far=True, pan=0.15):
        """the leak: far = behind a door, down the hall"""
        for i, t in enumerate(times): self.put("out" if far else "voice", fade(self.sfx("drip", DRIP[i % 6], 1.1, "lowpass=f=2200" if far else "highpass=f=200"), 0.004, 0.4), t, level(t) if callable(level) else level, pan)
    def panic(self, a, b, level=-10, shape=None):
        p = self.sfx("breath_panic", 1.0, 6.6, "highpass=f=200"); n = min(len(p), int((b - a) * SR)); q = p[:n]
        self.put("me", fade(q * curve(n, *shape) if shape else q, 0.05, 0.1), a, level)
    def calm(self, *at, level=-17):
        for s, d, t in at: self.put("me", fade(self.sfx("breath_calm", s, d, "highpass=f=260,afftdn=nf=-60"), 0.12, 0.25), t, level)
    def gasp(self, t, level=-4.5): self.put("me", fade(self.sfx("breath_panic", 0.35, 0.45, "highpass=f=200"), 0.02, 0.1), t, level)
    def heart(self, a, b, times, fear): self.heartbeat(warm(self.sfx("heart", 0.8, 0.3, "lowpass=f=260"), 3.5), a, b, times, fear)
    def drone(self, a, b, times, amount, level=-15):
        """the fear itself: a drone whose strength follows `amount` over `times`"""
        d = self.sfx("drone", 1.0, 17.0, "highpass=f=40"); d = np.concatenate([d, d[::-1], d, d[::-1]]); n = int((b - a) * SR)
        self.put("score", fade(d[:n] * curve(n, [t - a for t in times], amount), 0.5, 0.05), a, level)
    def violin(self, a, b, level=-17, src=5.0, cut=0.05): self.put("score", fade(self.sfx("violin", src, b - a, "highpass=f=250"), 0.8, cut), a, level)
    def riser(self, hit, level=-7): self.put("score", fade(self.sfx("riser", 0.0, 4.4), 0.4, 1.4), hit - 2.17, level)  # 2.17 s = where this riser peaks
    def sting(self, t, level=-8, tail=0.9): self.put("score", fade(self.sfx("riser", 2.17, tail), 0.002, tail * 0.7), t, level)
    def bones(self, *at):
        for s, d, t, g, pan in at: self.put("score", fade(self.sfx("bones", s, d), 0.003, 0.12), t, g, pan)
    def boom(self, t, level=-9, tail=1.2): self.put("score", fade(warm(self.sfx("boom", 0, 3.0), 3.0), 0.002, tail), t - 0.02, level)
    def whoosh(self, t, level=-11, pan=0.0): self.put("room", fade(self.sfx("whoosh"), 0.02, 0.2), t, level, pan)
    def choice(self, secs):
        """the A/B card: a boom, the answers sliding in, a clock that speeds up. The film has no card: only a softer boom"""
        c = self.T["choice"]; self.boom(c, -12 if self.film else -9)
        if self.film: return
        self.whoosh(c - 0.02, -11, -0.7); self.whoosh(c + 0.08, -11, 0.7)
        tick = fade(self.sfx("tick", 0.38, 0.3, "highpass=f=350"), 0.002, 0.1)
        for t, g in [*[(k + 0.02 * (k == 0), -9 + 0.8 * k) for k in range(int(secs))], (secs - 0.5, -6), (secs - 0.25, -5)]: self.put("room", tick, c + t, g)
    def ringback(self, t, dur, level=-24):
        """the tone you hear while it rings at the other end"""
        n = int(dur * SR); k = np.arange(n) / SR; self.put("me", fade(np.tanh(1.4 * (np.sin(2 * np.pi * 440 * k) + np.sin(2 * np.pi * 480 * k)) / 2), 0.02, 0.03), t, level, -0.25)
    def far_creature(self, v, level=-15):
        """the creature behind a door"""
        x = fade(self.take(v, "highpass=f=60,bass=g=3:f=130,lowpass=f=3000"), 0.01, 0.15); lo = self.take(v, "aresample=48000,asetrate=33600,aresample=48000,atempo=1.4286,lowpass=f=900")
        self.put("out", warm(x, 2.4), v["at"], level, speech=True); self.put("out", fade(warm(lo, 1.8), 0.01, 0.15), v["at"] - 0.02, level - 8, 0.0, True)
    def giant(self, times, level, pan=lambda t: 0.0):
        """his feet: the times come from the picture (rig.heavy)"""
        for i, t in enumerate(times): self.put("room", fade(warm(self.sfx("giant", [0.69, 4.5, 9.11, 6.1][i % 4] - 0.03, 0.9, "bass=g=2:f=100,volume=2"), 1.8), 0.004, 0.35), t - 0.03, level(t), pan(t))
