// A hand that finds its own hold. Say what the object is made of and from where the hand comes; the palm moves in until it touches, every
// finger closes joint by joint until it meets the surface, the thumb looks for the place opposite them. Pure: plan/grip_test.mjs measures it.
//   const mug = [{ cyl: [0.041, 0.048] }, { ring: [0.026, 0.006], at: [0, 0, 0.05], rot: [0, 90, 0] }] as Solid[];
//   gripOf(mug, { from: [1, 0, 0], thumb: [0, 1, 0] })          a fist round it: the palm on the +x side, the thumb's side up
//   gripOf(key, { from: [0, 0, 1], thumb: [-1, 0, 0], pinch: [0, 0.02, 0] })     held at a point between the thumb and the index finger
// The grip's frame is the OBJECT's own frame: hang both on the same matrix. close 0..1 = reaching hand .. holding hand.
import * as THREE from "three";
import { boltGrip, BOLT_BOX, finger, join, mirrored, nail, pad } from "./hands";
import type { HandGeo } from "./hands";

export type V = [number, number, number];
/** half sizes / radius and half height (along y; a second radius = the top's) / a ball / a ring round z: its radius and its tube's */
export type Solid = ({ box: V } | { cyl: [number, number] | [number, number, number] } | { ball: number } | { ring: [number, number] }) & { at?: V; rot?: V; /** touches nothing: skipped by the hand (a blade behind the guard) */ ghost?: boolean };
export type Hold = { /** where the hand's middle goes, in the object's frame */ at?: V; /** the side the palm is on */ from: V; /** the way the thumb's side of the hand points */ thumb: V; side?: "R" | "L"; pinch?: V; /** 0..1 */ close?: number };
type Q = { inv: THREE.Matrix4; s: Solid };
const D = Math.PI / 180, add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a: V) => Math.hypot(...a), unit = (a: V): V => { const n = len(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }, cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const turn = (v: V, k: V, a: number): V => { const c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };
const matOf = (s: Solid) => new THREE.Matrix4().compose(new THREE.Vector3(...(s.at ?? [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...((s.rot ?? [0, 0, 0]).map((x) => x * D) as V))), new THREE.Vector3(1, 1, 1));
const prim = (s: Solid, x: number, y: number, z: number): number => {
  if ("ball" in s) return Math.hypot(x, y, z) - s.ball;
  if ("ring" in s) return Math.hypot(Math.hypot(x, y) - s.ring[0], z) - s.ring[1];
  if ("box" in s) { const a = Math.abs(x) - s.box[0], b = Math.abs(y) - s.box[1], c = Math.abs(z) - s.box[2]; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(0, Math.max(a, b, c)); }
  const [r1, h] = s.cyl, r2 = s.cyl[2] ?? r1, q = Math.hypot(x, z);       // a cone with flat ends
  const k2x = r2 - r1, k2y = 2 * h, cax = q - Math.min(q, y < 0 ? r1 : r2), cay = Math.abs(y) - h, t = Math.min(1, Math.max(0, ((r2 - q) * k2x + (h - y) * k2y) / (k2x * k2x + k2y * k2y))), cbx = q - r2 + k2x * t, cby = y - h + k2y * t;
  return (cbx < 0 && cay < 0 ? -1 : 1) * Math.sqrt(Math.min(cax * cax + cay * cay, cbx * cbx + cby * cby));
};
/** metres from a point to the object: + outside, - inside */
export const fieldOf = (solids: Solid[], ghosts = false) => {
  const qs: Q[] = solids.filter((s) => ghosts || !s.ghost).map((s) => ({ s, inv: matOf(s).invert() }));
  return (p: V) => { let d = 9; for (const { s, inv } of qs) { const e = inv.elements, [x, y, z] = p; d = Math.min(d, prim(s, e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14])); } return d; };
};

// ---- the hand, palm down on z = 0: +y along the fingers, the thumb at -x, the object below (z < 0). A right hand
const GAP = 0.0007;
const F = [{ x: -0.0305, r: 0.0089, l: [0.04, 0.0255, 0.0195] }, { x: -0.0103, r: 0.0092, l: [0.0435, 0.0285, 0.0205] }, { x: 0.0101, r: 0.009, l: [0.0405, 0.0265, 0.0195] }, { x: 0.0296, r: 0.0081, l: [0.032, 0.0205, 0.0175] }], T = { r: 0.0104, l: [0.036, 0.032, 0.0255], at: [-0.03, -0.034, 0.0155] as V };
const PADS: [V, V, V][] = [[[0, -0.004, 0.0162], [0.0425, 0.046, 0.0155], [0, 0, 0]], [[0.002, -0.05, 0.0186], [0.0345, 0.036, 0.0165], [5, 0, 0]]];
type Chain = { p: V[]; r: number; touch: number };
/** straight capsules from joint to joint: how much air is left round them */
const air = (p: V[], r: number, f: (q: V) => number, from = 0) => { let m = 9, at = -1; for (let i = from; i < p.length - 1; i++) for (let k = i === from ? 1 : 0; k <= 5; k++) { const d = f(add(p[i], [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1], p[i + 1][2] - p[i][2]], k / 5)) - r - GAP; if (d < m) { m = d; at = i; } } return { m, at }; };
/** close one finger: all joints together; a bone that touches stops itself and those before it, the rest goes on */
const curl = (base: V, dir: V, axis: V, l: number[], r: number, f: (q: V) => number, max: number[], pace: number[], amount = 1): Chain & { a: number[] } => {
  const a = l.map(() => 0), pose = (b: number[]) => { const p: V[] = [base]; let d = dir; b.forEach((x, i) => { d = turn(d, axis, x * D); p.push(add(p[i], d, l[i])); }); return p; };
  let free = 0, touch = 0; const step = 1.25;
  if (air(pose(a), r, f).m < 0) { for (let k = 0; k < 40 && air(pose(a), r, f).m < 0; k++) a[0] -= 1; }                  // it lies on something: lift the whole finger first
  for (let n = 0; n < 400 && free < l.length; n++) {
    const b = a.map((x, i) => (i < free ? x : Math.min(max[i], x + step * pace[i]))); if (b.every((x, i) => x === a[i])) break;
    const w = air(pose(b), r, f); if (w.m >= 0) { a.splice(0, a.length, ...b); continue; }
    touch++; free = Math.max(free + 1, Math.min(l.length, w.at + 1));
  }
  const c = a.map((x) => x * amount); return { p: pose(c), r, touch, a: c };
};
const segs = (a: V, b: V, q: V) => { const d: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.min(1, Math.max(0, dot([q[0] - a[0], q[1] - a[1], q[2] - a[2]], d) / (dot(d, d) || 1))); return Math.hypot(q[0] - a[0] - d[0] * t, q[1] - a[1] - d[1] * t, q[2] - a[2] - d[2] * t); };
const chainField = (c: Chain[]) => (q: V) => { let m = 9; for (const h of c) for (let i = 0; i < h.p.length - 1; i++) m = Math.min(m, segs(h.p[i], h.p[i + 1], q) - h.r); return m; };
const palmField = (q: V) => { const x = Math.max(0, Math.abs(q[0]) - 0.03), y = Math.max(0, Math.abs(q[1] + 0.024) - 0.05); return Math.hypot(x, y, q[2] - 0.0165) - 0.0135; };

type Found = { score: number; fingers: Chain[]; thumb: Chain; toObj: THREE.Matrix4; /** the way the open thumb points */ wide?: V };
const LIFT = 0.022;
const solve = (solids: Solid[], h: Hold): Found => {
  const obj = fieldOf(solids), z = unit(h.from), x0 = unit(add(h.thumb, z, -dot(h.thumb, z))), at = h.at ?? [0, 0, 0]; let best: Found | null = null;
  const tries: { held: number; tilt: number; m: THREE.Matrix4; f: (q: V) => number; fingers: Chain[] }[] = [];
  const padPts: V[] = PADS.flatMap(([c, s]) => { const o: V[] = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = i / 3.2, v = j / 3.2, w = 1 - Math.abs(u) ** 2.4 - Math.abs(v) ** 2.4; if (w > 0) o.push([c[0] + u * s[0], c[1] + v * s[1], c[2] - w ** (1 / 2.4) * s[2]]); } return o; });
  for (const tilt of [0, 10, -10]) for (const slide of [0.002, 0.012, 0.022]) {
    const x = turn(x0, z, tilt * D).map((q) => -q) as V, y = cross(z, x), M = (s: number) => new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)).setPosition(...add(add(at, z, s), y, -slide));
    const world = (m: THREE.Matrix4) => { const e = m.elements; return (q: V): V => [e[0] * q[0] + e[4] * q[1] + e[8] * q[2] + e[12], e[1] * q[0] + e[5] * q[1] + e[9] * q[2] + e[13], e[2] * q[0] + e[6] * q[1] + e[10] * q[2] + e[14]]; };
    let s = 0.22; for (let n = 0; n < 60; n++) { const w = world(M(s)), m = Math.min(...padPts.map((q) => obj(w(q)))); if (m < GAP + 0.00005) break; s -= Math.max(0.00005, m - GAP); if (s < -0.1) break; }
    const m = M(s), w = world(m), f = (q: V) => obj(w(q)), solid = (q: V) => Math.min(f(q), palmField(q) + 0.003);
    const fingers: Chain[] = [];
    for (const i of [1, 2, 0, 3]) {                                                                                              // the middle ones first; the outer ones may lean toward them, for a small round thing
      const g = F[i]; let pick: { c: Chain; s: number } | null = null;
      for (const lean of [0, 0.12, 0.24, 0.36]) {
        const c = curl([g.x, 0.037, 0.0148], unit([(i - 1.4) * 0.05 - Math.sign(i - 1.5) * lean, 1, 0]), [-1, 0, 0], g.l, g.r, (q) => (q[1] > 0.03 ? f(q) : solid(q)), [92, 106, 68], [1, 1.12, 0.62]), tip = c.p[3];
        const near = Math.min(9, ...fingers.filter(Boolean).flatMap((o) => [1, 2, 3].flatMap((k) => [1, 2, 3].map((n) => segs(o.p[n - 1], o.p[n], c.p[k]) - o.r - c.r)))); if (near < -0.0012 && lean) continue;
        const q = -Math.max(0, f(tip) - c.r - 0.0015) * 120 - lean * 1.2 + Math.min(2, c.touch) * 0.4; if (!pick || q > pick.s + 0.02) pick = { c, s: q };
      }
      fingers[i] = pick!.c;
    }
    tries.push({ held: fingers.reduce((n, c) => n + Math.min(2, c.touch) - 60 * Math.max(0, f(c.p[3]) - c.r - 0.002), 0) - Math.abs(tilt) * 0.03, tilt, m, f, fingers });
  }
  for (const { held, m, f, fingers } of tries.sort((a, b) => b.held - a.held).slice(0, 4)) {
    const tips = fingers.slice(0, 2).map((c) => c.p[3]); let goal: V = [(tips[0][0] + tips[1][0]) / 2, (tips[0][1] + tips[1][1]) / 2, (tips[0][2] + tips[1][2]) / 2];
    if (goal[2] > -0.014) { let d = 0.002; while (d < 0.06 && f([-0.03, 0.004, -d]) < 0) d += 0.0005; goal = [-0.03, 0.004, -d - T.r]; }              // a flat thing: the fingers lie behind it, the thumb comes round to its front
    const others = chainField(fingers), tf = (q: V) => Math.min(f(q), others(q) + 0.0004); let th: { c: Chain; s: number } | null = null;
    for (let a = -10; a <= 110; a += 12) for (let b = -60; b <= 72; b += 12) {                                                    // a = how far it swings under the palm, b = along the fingers (+) or away from them (-)
      const d = unit([-Math.cos(a * D) * Math.cos(b * D), Math.sin(b * D), -Math.sin(a * D) * Math.cos(b * D)]); if (air([T.at, add(T.at, d, T.l[0])], T.r, tf, 0).m < -0.0002) continue;
      const root = add(T.at, d, T.l[0]), ax = unit(cross(d, unit([goal[0] - root[0], goal[1] - root[1], goal[2] - root[2]]))), c = curl(root, d, ax, [T.l[1], T.l[2]], T.r, tf, [58, 78], [1, 1.2]), tip = c.p[2], gap = Math.max(0, f(tip) - T.r - GAP);
      if (air(c.p, T.r, tf).m < -0.0006) continue;
      const miss = len([tip[0] - goal[0], tip[1] - goal[1], tip[2] - goal[2]]), over = Math.min(gap, Math.max(0, others(tip) - T.r - GAP));  // on the thing, or on the fingers that hold it
      const q = -over * 220 - Math.max(0, miss - 0.02) * 55 - Math.abs(a - 55) * 0.004 - Math.abs(b) * 0.003 + (c.touch ? 0.4 : 0) - Math.max(0, tip[0] - 0.012) * 60 - Math.max(0, -0.052 - tip[0]) * 60 - Math.max(0, -(c.a[0] - 0)) * 0.03;
      if (!th || q > th.s) th = { s: q, c: { p: [[-0.012, -0.046, 0.0185], T.at, root, ...c.p.slice(1)], r: T.r, touch: c.touch } };
    }
    if (!th) continue;
    const score = held + th.s; if (!best || score > best.score) best = { score, fingers, thumb: th.c, toObj: m };
  }
  if (!best) throw new Error("autogrip: no room for the hand there; try another `from` or `thumb`");
  return best;
};
/** the smooth finger that lies outside its straight bones, and its nail */
const flesh = (c: Chain, f: (q: V) => number, thumb: boolean, up: V) => {
  const mid = (a: V, b: V, k = 0.5): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; let p = c.p.map((q) => [...q] as V), g = finger([p[0], p[1]], c.r);
  const n = p.length, build = (): V[] => (thumb ? [p[0], p[1], mid(p[1], p[2], 0.55), p[2], mid(p[2], p[3]), p[3], mid(p[3], p[4]), p[4]] : [[p[0][0] * 0.92, 0.004, 0.0205], p[0], mid(p[0], p[1]), p[1], mid(p[1], p[2]), p[2], mid(p[2], p[3]), p[3]]);
  for (let k = 0; k < 14; k++) {                                                                                                  // a smooth curve cuts corners: push the joints out until the skin itself is clear
    g = finger(build(), c.r, 0.9); const a = g.attributes.position; let w = 9, at: V = [0, 0, 0]; for (let i = 0; i < a.count; i++) { const q: V = [a.getX(i), a.getY(i), a.getZ(i)], d = f(q); if (d < w) { w = d; at = q; } }
    if (w > 0.0002) break;
    const e = 0.0004, v = unit([f(add(at, [e, 0, 0])) - f(add(at, [-e, 0, 0])), f(add(at, [0, e, 0])) - f(add(at, [0, -e, 0])), f(add(at, [0, 0, e])) - f(add(at, [0, 0, -e]))]);
    p = p.map((q, i) => (i < (thumb ? 2 : 1) ? q : add(q, v, (0.0006 - w) * Math.max(0, 1 - len([q[0] - at[0], q[1] - at[1], q[2] - at[2]]) / 0.05))));
  }
  const d = unit([p[n - 1][0] - p[n - 2][0], p[n - 1][1] - p[n - 2][1], p[n - 1][2] - p[n - 2][2]]); return { skin: g, nail: nail(p[n - 1], d, up, c.r * 0.9) };
};
const open = (c: Chain, u: number, base: number, to?: V): Chain => {                                                                       // the same finger, opened: every bend shrinks
  if (u >= 1) return c; const dirs = c.p.slice(base + 1).map((q, i) => { const a = c.p[base + i]; return [q[0] - a[0], q[1] - a[1], q[2] - a[2]] as V; }), L0 = dirs.map(len), k = 0.32 + 0.68 * u, ref = to ?? unit(base ? [c.p[base][0] - c.p[base - 1][0], c.p[base][1] - c.p[base - 1][1], c.p[base][2] - c.p[base - 1][2]] : [0, 1, 0.12]);
  let prev = ref, was = ref; const p = c.p.slice(0, base + 1); dirs.forEach((d, i) => { const n = unit(d), ax = cross(was, n), s = len(ax), a = Math.atan2(s, dot(was, n)); const nd = s < 1e-6 ? prev : unit(turn(prev, unit(ax), a * k)); p.push(add(p[p.length - 1], nd, L0[i])); prev = nd; was = n; }); return { ...c, p };
};
/** the side the open thumb waits on: the one from which it can close, and the hand can arrive, without touching anything */
const wideOf = (s: Found, f: (q: V) => number): V => {
  let best: V = [-0.83, 0.55, -0.14], most = -9;
  for (const d of [[-0.83, 0.55, -0.14], [-0.85, 0.15, -0.5], [-0.8, -0.35, -0.5], [-0.55, -0.45, -0.7], [-0.7, -0.65, -0.3], [-0.45, -0.8, -0.35]] as V[]) {
    let w = 9; for (let k = 0; k <= 16; k++) { const c = open(s.thumb, k / 16, 1, unit(d)); w = Math.min(w, air(c.p, c.r, (q) => f(add(q, [0, 0, (1 - k / 16) * LIFT])), 1).m); }
    for (let k = 1; k <= 6; k++) { const c = open(s.thumb, 0, 1, unit(d)); w = Math.min(w, air(c.p, c.r, (q) => f(add(q, [0, 0, LIFT + 0.01 * k])), 1).m); }
    if (w > most + 0.0004) { most = w; best = unit(d); } if (w > -0.0003) break;
  }
  return best;
};
const cache = new Map<string, HandGeo>(), solved = new Map<string, Found>();
const flipV = (v: V): V => [-v[0], v[1], v[2]], flipS = (s: Solid): Solid => ({ ...s, at: s.at && flipV(s.at), rot: s.rot && [s.rot[0], -s.rot[1], -s.rot[2]] });
const pinchOf = (solids: Solid[], h: Hold): HandGeo => {
  const f = fieldOf(solids), z = unit(h.from), n0 = unit(add(h.thumb, z, -dot(h.thumb, z))), x = n0.map((q) => -q) as V, y = cross(z, x), P = h.pinch!, face = (s: number) => { let t = 0; while (t < 0.03 && f(add(P, x, s * t)) < 0) t += 0.0002; return t; }; // half the thickness on either side
  const b = boltGrip(), R = face(1), L = face(-1), g = (q: THREE.BufferGeometry) => { const o = q.clone(), a = o.attributes.position as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const px = a.getX(i), w = Math.min(1, Math.max(0, 1 - (a.getZ(i) - 0.012) / 0.045)), k = w * w * (3 - 2 * w); a.setX(i, px + (px > 0 ? R - BOLT_BOX.x : BOLT_BOX.x - L) * k * (Math.abs(px) < 0.034 ? 1 : 0.5)); } o.computeVertexNormals(); return o; };
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)).setPosition(...P), t = (q: THREE.BufferGeometry) => { q.applyMatrix4(m); q.computeBoundingSphere(); return q; }, skin = g(b.skin); skin.userData = { ...b.skin.userData };
  return { skin: t(skin), nails: t(g(b.nails!)), wrist: b.wrist.clone().applyMatrix4(m), back: b.back.clone().transformDirection(m) };
};
export const gripOf = (solids: Solid[], hold: Hold): HandGeo => {
  const u = Math.round((hold.close ?? 1) * 16) / 16, id = JSON.stringify([solids, { ...hold, close: 0 }]), key = id + u, hit = cache.get(key); if (hit) return hit;
  if (hold.side === "L") { const o = mirrored(gripOf(solids.map(flipS), { ...hold, side: "R", close: u, from: flipV(hold.from), thumb: flipV(hold.thumb), at: hold.at && flipV(hold.at), pinch: hold.pinch && flipV(hold.pinch) })); cache.set(key, o); return o; }
  if (hold.pinch) { const o = pinchOf(solids, hold); cache.set(key, o); return o; }
  const s = solved.get(id) ?? solve(solids, hold); solved.set(id, s);
  const e = s.toObj.elements, all = fieldOf(solids), f = (q: V) => all([e[0] * q[0] + e[4] * q[1] + e[8] * q[2] + e[12], e[1] * q[0] + e[5] * q[1] + e[9] * q[2] + e[13], e[2] * q[0] + e[6] * q[1] + e[10] * q[2] + e[14]]);
  const lift = (1 - u) * LIFT, parts: THREE.BufferGeometry[] = PADS.map(([c, a, r]) => pad(c, a, r)), nails: THREE.BufferGeometry[] = [];
  const fs = s.fingers.map((c) => flesh(open(c, u, 0), u < 1 ? (q) => f(add(q, [0, 0, lift])) : f, false, (() => { const o = open(c, u, 0), a = o.p[2], b = o.p[3], d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); return cross([1, 0, 0], d); })()));
  s.wide ??= wideOf(s, f); const tc = open(s.thumb, u, 1, s.wide), td = unit([tc.p[4][0] - tc.p[3][0], tc.p[4][1] - tc.p[3][1], tc.p[4][2] - tc.p[3][2]]), eps = 0.001, tp = tc.p[4], away = unit([f(add(tp, [eps, 0, 0])) - f(add(tp, [-eps, 0, 0])), f(add(tp, [0, eps, 0])) - f(add(tp, [0, -eps, 0])), f(add(tp, [0, 0, eps])) - f(add(tp, [0, 0, -eps]))]);
  fs.push(flesh(tc, u < 1 ? (q) => f(add(q, [0, 0, lift])) : f, true, Math.abs(dot(away, td)) > 0.95 ? [0, 0, 1] : away)); fs.forEach((q) => { parts.push(q.skin); nails.push(q.nail); });
  parts.push(pad([-0.022, -0.036, 0.0172], [0.0195, 0.03, 0.0142], [0, 0, 24]));                                                    // the ball of the thumb
  const m = s.toObj.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, lift)), out: HandGeo = { skin: join(parts).applyMatrix4(m), nails: join(nails).applyMatrix4(m), wrist: new THREE.Vector3(0.002, -0.09, 0.0205).applyMatrix4(m), back: new THREE.Vector3(0.05, -1, 0.14).normalize().transformDirection(m) };
  out.skin.computeBoundingSphere(); out.skin.userData.air = /* index, middle, ring, little, thumb: metres to the thing (the thumb: or to the fingers it lies on) */ fs.map((q, k) => { const a = q.skin.attributes.position; let w = 9; for (let i = 0; i < a.count; i++) { const p: V = [a.getX(i), a.getY(i), a.getZ(i)]; w = Math.min(w, f(p), k === 4 ? chainField(s.fingers)(p) : 9); } return w; }); cache.set(key, out); return out;
};
/** what a scene needs to draw the object from the same description */
export const solidGeo = (s: Solid): { geo: THREE.BufferGeometry; m: THREE.Matrix4 } => ({ m: matOf(s), geo: "box" in s ? new THREE.BoxGeometry(...(s.box.map((q) => 2 * q) as V)) : "ball" in s ? new THREE.SphereGeometry(s.ball, 40, 28) : "ring" in s ? new THREE.TorusGeometry(s.ring[0], s.ring[1], 20, 48) : new THREE.CylinderGeometry(s.cyl[2] ?? s.cyl[0], s.cyl[0], 2 * s.cyl[1], 40) });
