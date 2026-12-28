"""3D sound for headphones: a sound sits at a PLACE around the viewer, and stays there when the head turns.

    from space import space3d
    x = space3d(Mix)("door-1")                       # any mixer; everything it could do before still works
    with x.at((0.4, 2.3, 1.0)): x.click(T["press"])  # a point of the set, metres, as in the picture (x right, y up, z back)
    with x.near((0.16, 0.0, 0.10)): x.ear(v)         # a point beside the head (right, up, back): it moves with the head
    with x.near(lambda t: (...)): x.cotton(...)      # a path, t = seconds in the episode
Inside such a block a sound's pan is ignored; its level keeps its meaning. Without a block nothing changes: my own voice, breath and heart belong
inside the head, and score and bass belong everywhere. Needs plan/ears.npz (python plan/ears.py) and audio/EP/head.json (node plan/head.mjs EP)."""
import json, os
from contextlib import contextmanager
import numpy as np
from povmix import SR, db
HERE = os.path.dirname(os.path.abspath(__file__)); HOP, NF = 480, 2048; C = 343.0

def _smooth_oct(m, f, w=1 / 3):
    """a magnitude curve averaged over w octaves"""
    out = np.empty_like(m); cs = np.concatenate([[0], np.cumsum(m)])
    for i, q in enumerate(f): a, b = np.searchsorted(f, [q * 2 ** (-w / 2), q * 2 ** (w / 2)]); b = max(b, a + 1); out[i] = (cs[b] - cs[a]) / (b - a)
    return out
class Ears:
    """the measured pair of ears, evened out: over all directions together it colours nothing, so a phone's speaker sounds as before"""
    def __init__(self):
        z = np.load(os.path.join(HERE, "ears.npz")); h = z["h"].astype(np.float64); az, el = z["az"].astype(float), z["el"].astype(float); self.el0, self.del_ = el[0], el[1] - el[0]; self.daz = az[1] - az[0]
        h = h[..., 240:752].copy(); h[..., :16] *= np.linspace(0, 1, 16); h[..., -128:] *= np.linspace(1, 0, 128)
        H = np.fft.rfft(h, NF); f = np.fft.rfftfreq(NF, 1 / SR); w = np.cos(np.radians(el)) + .05
        P = ((np.abs(H) ** 2).mean((0, 2)) * w[:, None]).sum(0) / w.sum(); eq = 1 / np.sqrt(_smooth_oct(P, f)); ref = np.median(eq[(f > 300) & (f < 6000)]); eq = np.clip(eq / ref, db(-9), db(9))
        eq[f < 120] = eq[np.searchsorted(f, 120)]
        c = np.fft.irfft(np.log(eq)); c[1:NF // 2] *= 2; c[NF // 2 + 1:] = 0; E = np.exp(np.fft.rfft(c))                  # minimum phase: no smear before the hit
        h = np.fft.irfft(H * E, NF)[..., :700]; h[..., -100:] *= np.linspace(1, 0, 100); P = ((h ** 2).sum(-1).sum(-1).mean(0) * w).sum() / w.sum(); self.h = h * np.sqrt(2 / P); self.n = self.h.shape[-1]   # all round = as loud as pan 0
        self.H = np.fft.rfft(self.h, NF)
    def at(self, az, el):
        """the pair for directions in degrees: arrays in, [k, ear, freq] out"""
        a = (np.asarray(az) % 360) / self.daz; e = np.clip((np.asarray(el) - self.el0) / self.del_, 0, self.H.shape[1] - 1.001); i, j = np.floor(a).astype(int), np.floor(e).astype(int); u, v = (a - i)[:, None, None], (e - j)[:, None, None]; n = self.H.shape[0]
        return (1 - u) * (1 - v) * self.H[i % n, j] + u * (1 - v) * self.H[(i + 1) % n, j] + (1 - u) * v * self.H[i % n, j + 1] + u * v * self.H[(i + 1) % n, j + 1]
_EARS = None
def ears():
    global _EARS; _EARS = _EARS or Ears(); return _EARS

def render(x, rel):
    """x mono; rel(k) -> [right, up, back] metres for hop k (or an array [k, 3]). Returns stereo, NF samples longer. Overlapping 20 ms windows: a moving source glides"""
    K = len(x) // HOP + 2; p = np.asarray(rel(K) if callable(rel) else rel, float); p = np.broadcast_to(p, (K, 3)) if p.ndim == 1 else p[:K]
    d = np.sqrt((p ** 2).sum(1)) + 1e-6; az = np.degrees(np.arctan2(p[:, 0], -p[:, 2])); el = np.degrees(np.arcsin(np.clip(p[:, 1] / d, -1, 1)))
    F = ears().at(az, el); side = p[:, 0] / d; close = np.clip((0.7 - d) / 0.6, 0, 1); f = np.fft.rfftfreq(NF, 1 / SR); low = 1 / (1 + (f / 1500) ** 2)   # beside the ear even deep sounds reach one ear only
    g = np.stack([-side, side], 1) * close[:, None] * 7.0; G = F * db(g[:, :, None] * (0.35 + 0.65 * low)); band = (f > 150) & (f < 6000); pw = lambda q: (np.abs(q[..., band]) ** 2).mean((1, 2)); F = G * np.sqrt(pw(F) / pw(G))[:, None, None]   # nearer, not louder
    win = np.hanning(2 * HOP + 1)[:-1]; pad = np.concatenate([np.zeros(HOP), x, np.zeros(2 * HOP)]); out = np.zeros((len(pad) + NF, 2))
    for a in range(0, K, 256):
        b = min(K, a + 256); s = np.stack([pad[k * HOP:k * HOP + 2 * HOP] * win for k in range(a, b)]); y = np.fft.irfft(np.fft.rfft(s, NF)[:, None, :] * F[a:b], NF)
        for k in range(a, b): out[k * HOP:k * HOP + NF] += y[k - a].T
    return out[HOP:HOP + len(x) + NF - 2 * HOP]

def rotate(v, yaw, pitch):
    """a direction of the set (x right, y up, z back) as the head hears it: right, up, back"""
    cy, sy, cp, sp = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch); r = cy * v[:, 0] + sy * v[:, 2]; b = -sy * v[:, 0] + cy * v[:, 2]
    return np.stack([r, cp * v[:, 1] + sp * b, -sp * v[:, 1] + cp * b], 1)

def space3d(Base):
    class Space(Base):
        box = None                                           # the room's walls [x0, x1, y0, y1, z0, z1]: their first echoes put a sound OUTSIDE the head
        wall = (0.5, 3500.0)                                 # what a wall gives back, and up to which pitch
        def __init__(self, ep, *a, out=None, **k):
            super().__init__(ep, *a, **k); self._place = None; h = json.load(open(f"audio/{ep}/head.json")); self.head = np.array(h["head"], float); self.hfps = h["fps"]
            if out: os.makedirs(out, exist_ok=True); self.dir = out
        @contextmanager
        def at(self, p): old, self._place = self._place, (p, False); yield; self._place = old
        @contextmanager
        def near(self, p): old, self._place = self._place, (p, True); yield; self._place = old
        @contextmanager
        def flat(self): old, self._place = self._place, None; yield; self._place = old
        def _heads(self, t): i = np.clip(t * self.hfps, 0, len(self.head) - 1.001); j = i.astype(int); return self.head[j] + (self.head[j + 1] - self.head[j]) * (i - j)[:, None]
        def put(self, bus, x, at, level, pan=0.0, speech=False):
            if self._place is None: return super().put(bus, x, at, level, pan, speech)
            with self.noted(x, at, bus, speech): self._put(bus, np.asarray(x), at, level, speech)
        def _put(self, bus, x, at, level, speech):
            ref = np.sqrt(np.mean(x[np.abs(x) > 0.05 * np.abs(x).max()] ** 2)) if speech else np.abs(x).max(); x = x * db(level) / max(1e-9, ref); at = max(0.0, at)
            p, mine = self._place; K = len(x) // HOP + 2; t = at + np.arange(K) * HOP / SR; P = np.array([p(q) for q in t], float) if callable(p) else np.broadcast_to(np.asarray(p, float), (K, 3)); H = self._heads(t)
            direct = P if mine else rotate(P - H[:, :3], H[:, 3], H[:, 4]); y = render(x, direct); self._add(bus, y, at)
            if self.box is None: return
            W = P if not mine else H[:, :3] + self._unrotate(P, H); f = np.fft.rfftfreq(len(x) + 512, 1 / SR); dull = np.fft.irfft(np.fft.rfft(x, len(x) + 512) / (1 + (f / self.wall[1]) ** 2), len(x) + 512)[:len(x)]; d0 = max(0.35, float(np.sqrt((direct ** 2).sum(1)).mean()))
            for ax in range(3):
                for s in (0, 1):
                    M = W.copy(); M[:, ax] = 2 * self.box[2 * ax + s] - M[:, ax]; r = rotate(M - H[:, :3], H[:, 3], H[:, 4]); d = float(np.sqrt((r ** 2).sum(1)).mean()); self._add(bus, render(dull, r) * self.wall[0] * min(1.0, d0 / d), at + max(0.0, d - d0) / C)
        def _unrotate(self, P, H): cy, sy, cp, sp = np.cos(H[:, 3]), np.sin(H[:, 3]), np.cos(H[:, 4]), np.sin(H[:, 4]); u = cp * P[:, 1] - sp * P[:, 2]; b = sp * P[:, 1] + cp * P[:, 2]; return np.stack([cy * P[:, 0] - sy * b, u, sy * P[:, 0] + cy * b], 1)
    Space.__name__ = Base.__name__ + "3D"; return Space
