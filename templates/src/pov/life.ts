// What makes a painted face live: a mouth that follows the voice, eyes that follow somebody, and small twitches. Pure, in seconds.
export type Lips = { take: string; at: number; /** 60 a second */ open: number[]; wide: number[] }[];
export type Life = { /** the jaw 0..1 */ open: number; /** 1 = "ee", 0 = "oo" */ wide: number; /** the pupils, -1..1 (right, down, as you see the face) */ look: [number, number]; /** a corner of the mouth jerks, 0..1 each side (your left, your right) */ jerk: [number, number]; /** a lower lid pulls up, 0..1 each side */ squint: [number, number] };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const h = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** the mouth at t, from plan/lips.py */
export const mouthAt = (lips: Lips, t: number): { open: number; wide: number } => {
  for (const l of lips) { const k = (t - l.at) * 60; if (k < 0 || k >= l.open.length) continue; const i = Math.floor(k), f = k - i, m = (a: number[]) => a[i] * (1 - f) + (a[i + 1] ?? a[i] * 0) * f; return { open: m(l.open), wide: m(l.wide) }; }
  return { open: 0, wide: 0.5 };
};
/** a twitch now and then: one every `every` seconds on average, 0.1-0.2 s long, on one side; more often with more `nerve` (0..1) */
export const twitchAt = (t: number, seed: number, nerve = 0.5, every = 1.1): { side: 0 | 1; u: number; kind: number } => {
  const n = Math.floor(t / every), t0 = n * every + h(n + seed) * (every - 0.24), d = 0.1 + 0.1 * h(n * 3 + seed), u = (t - t0) / d;
  if (h(n * 7 + seed) > 0.25 + 0.75 * nerve || u < 0 || u > 1) return { side: 0, u: 0, kind: 0 };
  return { side: h(n * 5 + seed) > 0.5 ? 1 : 0, u: Math.sin(Math.PI * Math.sqrt(u)), kind: h(n * 11 + seed) };
};
/** eyes never glide: they hold, then jump. A tiny restlessness round the place they look at */
export const dart = (t: number, seed: number, amount = 0.07): [number, number] => { const n = Math.floor(t / 0.37 + h(Math.floor(t / 2.9) + seed) * 0.8); return [(h(n + seed) - 0.5) * 2 * amount, (h(n * 1.7 + seed + 9) - 0.5) * 2 * amount]; };
/** everything together. look = where the eyes should be (gazeOf in creepface.tsx) */
export const lifeOf = (t: number, o: { lips?: Lips; look?: [number, number]; seed?: number; nerve?: number }): Life => {
  const { lips = [], look = [0, 0], seed = 1, nerve = 0.5 } = o, m = mouthAt(lips, t), w = twitchAt(t, seed, nerve), d = dart(t, seed), j: [number, number] = [0, 0], s: [number, number] = [0, 0];
  if (w.u) (w.kind < 0.55 ? j : s)[w.side] = w.u;
  return { ...m, look: [cl(look[0] + d[0], -1, 1), cl(look[1] + d[1], -1, 1)], jerk: j, squint: s };
};
