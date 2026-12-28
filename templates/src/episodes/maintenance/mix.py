"""The soundtrack of "Maintenance", in 3D for headphones. python plan/pov.py mix maintenance
What is mine (voice, breath, heart) and the score stay inside the head; what belongs to the room or to him gets a PLACE (plan/space.py)."""
import sys; sys.path.insert(0, "plan")
from povmix import *
from space import space3d
class Hall(space3d(Mix)): box = [-0.86, 0.86, 0.0, 2.62, -4.0, 2.2]                                     # the walls: their echoes put a sound outside the head
x = Hall("maintenance"); T, B, O = x.T, x.T["bend"], x.T["open"]
KNOCK, LEVER, HINGE, TUBE = (0.0, 1.45, -4.0), (0.375, 1.02, -3.9), (-0.46, 1.1, -3.9), (0.0, 2.5, -5.0)     # points of the picture: x right, y up, z back (metres)
def him(t):
    """where his mouth is: above the doorframe, then bent down before you, then at the lens"""
    u = float(np.clip((t - B - 0.4) / 1.2, 0, 1)); u = u * u * (3 - 2 * u); k = float(np.clip((t - T["lunge"]) / 0.27, 0, 1)) ** 1.6
    return (0.03, 2.3 - 0.8 * u, -4.6 + 1.5 * u + 0.62 * k)
PHONE, SHOULDER = (-0.1, -0.25, -0.38), (-0.18, -0.25, 0.02)                                              # beside the head: right, up, back
# ---- who speaks, and from where
for v in x.VOICE:
    at, n = v["at"], v["src"][1] - v["src"][0]
    if v["take"] == "monster":
        with x.at(him): x.creature(v)
        x.step_back(at, at + 2.85)
    elif v["take"] == "normal":
        with x.at(him): x.behind_door(v) if at < O else x.person(v)
        x.step_back(at, at + n)
    elif at > T["lunge"]: x.mine(v, -14)  # the scream
    else: x.mine(v, -18.5 if v["take"] == "you_calm" else -16 if at < T["down"] else -16.5); x.step_back(at, at + n, -5 if v["take"] == "you_calm" else -9)
# ---- outside the door
with x.at(KNOCK):
    for k, (s, g) in zip(T["knocks"], [(1.405, -9), (1.965, -8), (3.085, -6)]): x.put("out", fade(x.sfx("knocks", s, 0.42, "bass=g=7:f=95,lowpass=f=3200"), 0.002, 0.2), k, g)
with x.at(TUBE): x.put("out", fade(x.sfx("tube", 0.38, 0.5, "highpass=f=300"), 0.01, 0.1), B + 0.1, -14, 0.2)
# ---- the room: every footfall of the picture, the handle, the door, the phone
STEP = [4.11, 4.78, 5.48, 7.81]; foot = lambda i: fade(x.sfx("steps", STEP[i % 4], 0.45, "bass=g=4:f=90"), 0.003, 0.15)
with x.near((0, -1.45, 0)):                                                                             # my own feet
    for i, t in enumerate(x.steps): x.put("room", foot(i), t, -14 if t < O else -13 if t < B else -9, -0.12 if i % 2 else 0.12)
    x.put("room", foot(2), 0.85, -18, 0.1)
with x.at(LEVER): x.put("room", fade(x.sfx("latch", 1.2, 0.45), 0.003, 0.15), O - 0.18, -4, 0.18); x.put("room", fade(x.sfx("latch", 0.1, 0.3), 0.003, 0.1), O - 0.42, -14, 0.18)
with x.at(HINGE): x.put("room", fade(x.sfx("creak", 0.34, 1.25, "highpass=f=140"), 0.06, 0.25), O, -5.5, -0.15)
bz = fade(x.sfx("buzz", 0.5, 0.21, "bass=g=4:f=170"), 0.012, 0.03)
with x.near(PHONE):
    for t in (T["buzz"], T["buzz"] + 0.28, T["msg"], T["msg"] + 0.28): x.put("room", bz, t, -7 if t < T["up"] else -9, -0.12)
# ---- me
cloth = lambda s, d: fade(x.sfx("rustle", s, d, "highpass=f=300"), 0.03, 0.15)
with x.near(SHOULDER): x.put("me", cloth(0.2, 0.75), T["up"] - 0.05, -12, -0.3); x.put("me", cloth(0.9, 0.7), T["down"], -14, -0.3); x.put("me", cloth(0.2, 0.5), T["reach"], -18, 0.3)
for s, d, t in [(3.85, 2.1, O + 0.55), (0.95, 1.7, T["up"] + 0.3)]: x.put("me", fade(x.sfx("breath_calm", s, d, "highpass=f=260,afftdn=nf=-60"), 0.12, 0.25), t, -17)
x.put("me", fade(x.sfx("breath_panic", 0.35, 0.45, "highpass=f=200"), 0.02, 0.1), B + 0.52, -4.5)  # the gasp as the smile slides in
p = x.sfx("breath_panic", 1.0, 6.6, "highpass=f=200"); n = min(len(p), int((T["lunge"] - 0.22 - B - 1.15) * SR)); x.put("me", fade(p[:n] * curve(n, [0, 0.4, 0.75, 3.2, 3.8, 4.1, 4.3, 6.2, 6.4], [0.7, 0.45, 0.3, 0.3, 0.8, 0.8, 0.12, 0.12, 0.5]), 0.05, 0.02), B + 1.15, -9.5)
x.heartbeat(warm(x.sfx("heart", 0.8, 0.3, "lowpass=f=260"), 3.5), O + 1.25, T["lunge"] - 0.25, [O + 1.25, T["msg"], B + 0.5, T["choice"], T["lunge"]], [0, 0.35, 0.75, 0.8, 1])
# ---- the fear itself: a drone that grows, a riser that lands on the smile, bones
S0 = O + 0.45; n = int((T["lunge"] - 0.22 - S0) * SR); d = x.sfx("drone", 1.0, 17.0, "highpass=f=40"); d = np.concatenate([d, d[::-1]])[:n]
x.put("score", fade(d * curve(n, [0, 1.5, T["msg"] - S0, B + 0.4 - S0, B + 1.4 - S0, T["choice"] - S0, n / SR], [0, 0.35, 0.45, 0.9, 0.5, 0.5, 1]), 0.5, 0.03), S0, -15)
HIT = B + 0.5; x.put("score", fade(x.sfx("riser", 0.0, 4.4), 0.4, 1.4), HIT - 2.17, -7)  # 2.17 s = where this riser peaks
with x.at(him):                                                                                          # his bones, where he bends
    for s, d_, t, g, pn in [(1.35, 0.7, B + 0.45, -6, 0.1), (1.6, 0.45, B + 0.85, -5, -0.1), (3.75, 0.5, B + 1.2, -6, 0.05)]: x.put("score", fade(x.sfx("bones", s, d_), 0.003, 0.12), t, g, pn)
# ---- the choice: a boom, the two answers sliding in, a clock that speeds up, a held breath, the lunge
C, E = T["choice"], T["lunge"]; boom = warm(x.sfx("boom", 0, 3.0), 3.0); wh = fade(x.sfx("whoosh"), 0.02, 0.2); tick = fade(x.sfx("tick", 0.38, 0.3, "highpass=f=350"), 0.002, 0.1)
x.put("score", fade(boom, 0.002, 1.2), C - 0.02, -9); x.put("room", wh, C - 0.02, -11, -0.7); x.put("room", wh, C + 0.08, -11, 0.7)
for t, g in [(0.02, -9), (1, -8), (2, -6), (2.5, -6), (2.75, -5)]: x.put("room", tick, C + t, g)
x.silence(E - 0.24, E)
with x.at(him): x.put("monster", fade(warm(x.sfx("snarl", 0, 0.9, "bass=g=5:f=120"), 1.6), 0.002, 0.45), E, -2.5)
x.put("score", fade(x.sfx("riser", 2.17, 0.8), 0.002, 0.5), E, -6); x.put("score", fade(boom, 0.002, 1.5), T["dark"] - 0.02, -4)
x.master(watch=dict(knock=(1.12, 1.3), handle=(O - 0.2, O), creak=(O + 0.15, O + 0.95), buzz=(T["buzz"], T["buzz"] + 0.25), smile=(HIT, HIT + 0.3), card=(C - 0.02, C + 0.25), silence=(E - 0.17, E - 0.03), lunge=(E, T["dark"])))
