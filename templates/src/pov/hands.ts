// The viewer's hands, built AROUND what they hold: every finger is a tube whose path keeps its own radius away from the
// object's surface, so nothing can pass through. Pure geometry (no React, no DOM): plan/hands_test.mjs measures every grip.
// Grip frames, metres:  phone  = centred on the phone, +x right, +y up, +z out of the screen (left hand)
//                       lever  = the lever's pivot, -x along the lever, +y up, +z away from the door (right hand)
//                       rod    = +y along the rod toward the elbow, +z up, centred in the fist (either hand)
//                       palm   = the middle of the palm ON a flat surface, +y along the fingers, +z away from the surface (right hand)
//                       bolt   = the centre of a deadbolt's thumb turn, +y along the blade, +z toward the viewer (right hand)
// A NEW OBJECT NEEDS ITS OWN GRIP: finger paths at (surface + finger radius), then a case in plan/hands_test.mjs.
import * as THREE from "three";
import { sweep } from "../engine/char/bodyGeo";
import { mergeGeos } from "../engine/char/geometry";

type P = [number, number, number];
const V = (p: P) => new THREE.Vector3(...p);
const D = Math.PI / 180;
export const PHONE_BOX = { w: 0.082 * 1.25, h: 0.17 * 1.25, d: 0.0095 * 1.25 };
export const LEVER_BOX = { x0: -0.1195, x1: 0.0155, h: 0.022, d: 0.018 };
export type HandGeo = { skin: THREE.BufferGeometry; nails: THREE.BufferGeometry | null; /** where the sleeve meets the hand, and the way the forearm leaves */ wrist: THREE.Vector3; back: THREE.Vector3 };

/** a finger: a smooth tube through pts, a little thicker at the knuckles */
export const finger = (pts: P[], r: number, tip = 0.86) => {
  const c = new THREE.CatmullRomCurve3(pts.map(V), false, "centripetal"), n = 30, ps = c.getSpacedPoints(n);
  const axis = new THREE.Vector3();
  for (let i = 1; i < ps.length - 1; i++) axis.add(new THREE.Vector3().crossVectors(ps[i].clone().sub(ps[i - 1]), ps[i + 1].clone().sub(ps[i])));
  if (axis.lengthSq() < 1e-12) axis.set(0, 1, 0);
  return sweep(ps, ps.map((_, i) => { const u = i / n; return r * (1 - (1 - tip) * u * u) * (1 + 0.045 * Math.exp(-(((u - 0.42) / 0.07) ** 2)) + 0.04 * Math.exp(-(((u - 0.7) / 0.06) ** 2))); }), axis.normalize(), 18, 5, 7);
};
/** a rounded, slightly squashed ball: the palm and the pads */
export const pad = (c: P, s: P, rot: P = [0, 0, 0], e = 2.4) => {
  const g = new THREE.SphereGeometry(1, 36, 26), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(Math.pow(Math.abs(v.x) ** e + Math.abs(v.y) ** e + Math.abs(v.z) ** e, -1 / e)); p.setXYZ(i, v.x * s[0], v.y * s[1], v.z * s[2]); }
  g.applyMatrix4(new THREE.Matrix4().compose(V(c), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0] * D, rot[1] * D, rot[2] * D)), new THREE.Vector3(1, 1, 1)));
  g.computeVertexNormals();
  return g;
};
/** a fingernail lying on the tip: at = the tip's centre, dir = the way the finger points, up = the side the nail is on */
export const nail = (at: P, dir: P, up: P, r: number) => {
  const y = V(dir).normalize(), z = V(up).addScaledVector(y, -V(up).dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  const g = new THREE.SphereGeometry(1, 28, 20).scale(r * 0.64, r * 0.78, r * 0.34);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(V(at).addScaledVector(z, r * 0.8).addScaledVector(y, r * 0.02)));
  return g;
};
const strip = (g: THREE.BufferGeometry) => { const o = new THREE.BufferGeometry(); o.setAttribute("position", g.attributes.position); o.setAttribute("normal", g.attributes.normal); o.setAttribute("uv", g.attributes.uv); o.setIndex(g.index); return o; };
export const join = (gs: THREE.BufferGeometry[]) => { const g = mergeGeos(gs.map(strip)); g.computeBoundingSphere(); g.userData.inkThick = 0.0046; return g; };

let phoneHand: HandGeo | null = null;
/** the LEFT hand under a phone: the palm behind it, four fingers coming round the right edge, the thumb up the left edge */
export const phoneGrip = (): HandGeo => {
  if (phoneHand) return phoneHand;
  const X = PHONE_BOX.w / 2, Z = PHONE_BOX.d / 2, r = 0.0088, g = 0.0006; // g: skin never quite touches, so no flicker
  const parts: THREE.BufferGeometry[] = [], nails: THREE.BufferGeometry[] = [];
  [[0.004, 0.0092, 0.0165], [-0.0165, 0.0094, 0.0205], [-0.037, 0.0092, 0.0185], [-0.0565, 0.0082, 0.013]].forEach(([y, k, reach], i) => {
    const R = Math.min(k, r * 1.08), back = -Z - R * 1.05 - g, front = Z + R * 1.05 + g, side = X + R * 1.05 + g, s = 0.006 - i * 0.002; // the fingers fan a little
    parts.push(finger([[-0.022, y - 0.02, back - 0.012], [0.008, y - 0.009, back - 0.004], [0.034, y - 0.002, back - 0.0005], [side - 0.004, y + 0.001, back + 0.001], [side + 0.0022, y + 0.002, 0], [side - 0.003, y + 0.002 + s * 0.3, front - 0.0005], [X - reach * 0.55, y + 0.002 + s * 0.7, front + 0.0012], [X - reach, y + 0.002 + s, front + 0.0004]], R, 0.9));
    nails.push(nail([X - reach - 0.001, y + 0.002 + s, front + 0.0004], [-1, 0.12, 0], [0, 0, 1], R * 0.9));
  });
  // the palm and the heel of the hand, wholly behind the phone
  parts.push(pad([-0.012, -0.045, -Z - 0.0165 - g], [0.04, 0.05, 0.016], [0, 0, 12]));
  parts.push(pad([-0.034, -0.078, -Z - 0.0175 - g], [0.026, 0.04, 0.0168], [0, 0, 20]));
  // the thumb: out past the left edge, then forward and over onto the bezel
  const T = 0.0108, sx = -X - T * 1.06 - g, fz = Z + T * 1.06 + g;
  parts.push(finger([[-0.036, -0.092, -Z - 0.019], [-0.052, -0.076, -Z - 0.0165], [sx - 0.0035, -0.055, -0.0085], [sx - 0.0025, -0.034, 0.004], [sx + 0.0045, -0.016, fz - 0.0005], [sx + 0.013, -0.001, fz + 0.001], [sx + 0.0185, 0.011, fz + 0.0004]], T, 0.9));
  nails.push(nail([sx + 0.0187, 0.0115, fz + 0.0004], [0.42, 1, 0], [0, 0, 1], T * 0.92));
  parts.push(pad([-0.041, -0.114, -Z - 0.0205], [0.0225, 0.042, 0.016], [0, 0, 14]));
  const low = -0.034;
  for (const q of [...parts, ...nails]) q.translate(0, low, 0);
  return (phoneHand = { skin: join(parts), nails: join(nails), wrist: V([-0.05, -0.152 + low, -Z - 0.0215]), back: V([-0.3, -1, 0.02]).normalize() });
};

const doorHands = new Map<number, HandGeo>();
/** the RIGHT hand on a door lever, seen from its back: close 0 = an open, reaching hand, 1 = fingers hooked over the lever */
export const leverGrip = (close: number): HandGeo => {
  const u = Math.round(Math.min(1, Math.max(0, close)) * 24) / 24;
  const hit = doorHands.get(u);
  if (hit) return hit;
  const parts: THREE.BufferGeometry[] = [], h = LEVER_BOX.h / 2, d = LEVER_BOX.d / 2;
  const mix = (a: P, b: P): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  [[-0.104, 0.0089, 0], [-0.085, 0.0092, 0.004], [-0.0655, 0.009, 0.002], [-0.0475, 0.008, -0.006]].forEach(([x, r, l], i) => {
    const up = h + r * 1.08 + 0.0006, bk = -d - r * 1.08 - 0.0006, fan = (i - 1.5) * 0.0035;
    const open: P[] = [[x, up + 0.006, 0.058], [x, up + 0.014, 0.036], [x + fan * 0.5, up + 0.017, 0.013], [x + fan, up + 0.014, -0.008], [x + fan * 1.6, up + 0.007, -0.026 - l], [x + fan * 2, up - 0.001, -0.039 - l]];
    const shut: P[] = [[x, up + 0.002, 0.052], [x, up + 0.0085, 0.032], [x, up + 0.006, 0.013], [x, up + 0.0032, -0.0035], [x, h + 0.0005, bk - 0.0034], [x, -h + 0.001 - l * 0.5, bk - 0.0004]];
    parts.push(finger(open.map((p, k) => mix(p, shut[k])), r, 0.9));
  });
  // the back of the hand, in front of the lever
  parts.push(pad(mix([-0.076, 0.012, 0.071], [-0.076, 0.004, 0.0655]), [0.041, 0.0165, 0.037], [mix([-14, 0, 0], [-26, 0, 0])[0], 0, 0]));
  parts.push(pad(mix([-0.075, -0.0005, 0.098], [-0.075, -0.0125, 0.09]), [0.032, 0.0165, 0.03], [mix([-16, 0, 0], [-30, 0, 0])[0], 0, 0]));
  // the thumb hangs on the hinge side and closes under the lever
  const T = 0.0102, lo = -h - T * 1.1 - 0.0006;
  const tOpen: P[] = [[-0.098, -0.004, 0.092], [-0.116, -0.006, 0.076], [-0.126, -0.006, 0.056], [-0.129, -0.008, 0.036], [-0.127, -0.011, 0.02]];
  const tShut: P[] = [[-0.098, -0.014, 0.084], [-0.115, -0.018, 0.068], [-0.121, lo - 0.0015, 0.046], [-0.113, lo - 0.002, 0.026], [-0.098, lo - 0.0012, 0.01]];
  parts.push(finger(tOpen.map((p, k) => mix(p, tShut[k])), T, 0.92));
  const o: HandGeo = { skin: join(parts), nails: null, wrist: V(mix([-0.075, -0.008, 0.124], [-0.075, -0.026, 0.113])), back: V([0.12, mix([-0.35, 0, 0], [-0.55, 0, 0])[0], 1]).normalize() };
  doorHands.set(u, o);
  return o;
};

/** the same hand for the other side */
export const mirrored = (h: HandGeo): HandGeo => {
  const flip = (g: THREE.BufferGeometry) => { const o = g.clone(); o.scale(-1, 1, 1); const i = o.index!; for (let k = 0; k < i.count; k += 3) { const a = i.getX(k + 1); i.setX(k + 1, i.getX(k + 2)); i.setX(k + 2, a); } o.userData = { ...g.userData }; o.computeBoundingSphere(); return o; };
  const x = (v: THREE.Vector3) => new THREE.Vector3(-v.x, v.y, v.z);
  return { skin: flip(h.skin), nails: h.nails ? flip(h.nails) : null, wrist: x(h.wrist), back: x(h.back) };
};

const rodHands = new Map<string, HandGeo>();
/** a fist round a rod of radius R (a flashlight, a candle, a bat, a knife's handle): the palm on the outside, the fingers under
 *  and round, the thumb over the top */
export const rodGrip = (R: number, side: "L" | "R" = "R"): HandGeo => {
  const key = R.toFixed(4) + side, hit = rodHands.get(key);
  if (hit) return hit;
  const parts: THREE.BufferGeometry[] = [], nails: THREE.BufferGeometry[] = [];
  // built as the LEFT hand (y back and z up put +x on the viewer's left); a point at angle a (degrees, 0 = the palm side, 90 = the top) and distance q from the rod's axis, y along the rod
  const at = (a: number, q: number, y: number): P => [Math.cos(a * D) * q, y, Math.sin(a * D) * q];
  const spline = (r: number) => R + r * 1.13 + 0.0008; // a smooth curve cuts its corners a little: stay that much further out
  [[-0.03, 0.0088, 205], [-0.0113, 0.0092, 214], [0.0076, 0.009, 208], [0.0256, 0.0081, 190]].forEach(([y, r, end]) => {
    const q = spline(r), pts: P[] = [at(8, q + 0.012, y + 0.004)];
    for (let k = 0; k <= 8; k++) pts.push(at(-18 - ((end - 18) * k) / 8, q + (k === 0 ? 0.003 : 0), y));
    parts.push(finger(pts, r, 0.9));
    const a = -end * D, tip = at(-end, q, y);
    nails.push(nail(tip, [Math.sin(a), 0, -Math.cos(a)], [Math.cos(a), 0, Math.sin(a)], r * 0.9));
  });
  parts.push(pad([R + 0.0178, 0.004, 0.0015], [0.0158, 0.044, 0.026]));
  parts.push(pad([R + 0.0205, 0.045, -0.001], [0.0165, 0.032, 0.0225]));
  const T = 0.0105, q = spline(T);
  parts.push(finger([at(6, q + 0.012, 0.046), at(24, q + 0.007, 0.03), at(48, q + 0.0025, 0.012), at(72, q, -0.006), at(92, q, -0.021), at(106, q, -0.034)], T, 0.9));
  nails.push(nail(at(106, q, -0.034), [-0.35, -1, 0], at(106, 1, 0), T * 0.92));
  const left: HandGeo = { skin: join(parts), nails: join(nails), wrist: V([R + 0.021, 0.082, -0.003]), back: V([0.18, 1, -0.12]).normalize() };
  const o = side === "L" ? left : mirrored(left);
  rodHands.set(key, o);
  return o;
};

let palmHand: HandGeo | null = null;
/** the RIGHT hand flat on a surface (pushing a door, leaning on a wall), seen from its back */
export const palmGrip = (): HandGeo => {
  if (palmHand) return palmHand;
  const parts: THREE.BufferGeometry[] = [], nails: THREE.BufferGeometry[] = [], g = 0.0006;
  [[-0.031, 0.0089, 0.074, -0.16], [-0.0105, 0.0092, 0.083, -0.04], [0.0105, 0.009, 0.077, 0.07], [0.0305, 0.008, 0.059, 0.2]].forEach(([x, r, len, fan]) => {
    const at = (u: number, z: number): P => [x + fan * u * len, 0.036 + u * len, z], low = r * 1.05 + g;
    parts.push(finger([[x * 0.92, 0.004, 0.021], at(0, 0.0185), at(0.3, 0.0165), at(0.62, 0.0125), at(0.86, low + 0.0006), at(1, low)], r, 0.9));
    nails.push(nail(at(1, low), [fan, 1, 0], [0, 0, 1], r * 0.9));
  });
  parts.push(pad([0, -0.004, 0.0162], [0.0425, 0.046, 0.0155]), pad([0.002, -0.046, 0.0222], [0.034, 0.036, 0.0165], [24, 0, 0]), pad([0.002, -0.07, 0.036], [0.029, 0.03, 0.0165], [42, 0, 0]));
  const T = 0.0105, lo = T * 1.05 + g;
  parts.push(finger([[-0.018, -0.044, 0.0185], [-0.042, -0.03, 0.017], [-0.06, -0.01, 0.0145], [-0.074, 0.012, lo + 0.0006], [-0.083, 0.03, lo]], T, 0.9));
  nails.push(nail([-0.083, 0.03, lo], [-0.45, 1, 0], [0, 0, 1], T * 0.92));
  return (palmHand = { skin: join(parts), nails: join(nails), wrist: V([0.002, -0.088, 0.054]), back: V([0.06, -0.52, 0.85]).normalize() });
};
/** the thumb turn of a deadbolt: half sizes */
export const BOLT_BOX = { x: 0.006, y: 0.02, z: 0.01 };
let boltHand: HandGeo | null = null;
/** the RIGHT hand turning a deadbolt: the blade pinched between the thumb and the side of the index finger */
export const boltGrip = (): HandGeo => {
  if (boltHand) return boltHand;
  const parts: THREE.BufferGeometry[] = [], nails: THREE.BufferGeometry[] = [], g = 0.0008, r = 0.0089, T = 0.0104;
  const ix = BOLT_BOX.x + r * 1.06 + g, tx = -BOLT_BOX.x - T * 1.06 - g;
  parts.push(finger([[0.016, -0.03, 0.064], [0.024, -0.008, 0.06], [0.03, 0.007, 0.044], [0.0245, 0.011, 0.024], [ix + 0.0006, 0.007, 0.008], [ix, 0.002, 0.0005]], r, 0.92));
  parts.push(finger([[0.0, -0.05, 0.056], [-0.016, -0.036, 0.05], [-0.0255, -0.019, 0.036], [-0.0235, -0.006, 0.02], [tx - 0.0004, 0, 0.008], [tx, 0.003, 0.0005]], T, 0.92));
  nails.push(nail([tx, 0.003, 0.0015], [0.1, 0.15, -1], [-1, 0, 0], T * 0.9));
  [[0.033, -0.026, 0.0091], [0.0495, -0.034, 0.0088], [0.0645, -0.044, 0.008]].forEach(([x, y, q]) => parts.push(finger([[x - 0.006, y - 0.016, 0.064], [x + 0.002, y + 0.006, 0.06], [x + 0.004, y + 0.013, 0.043], [x + 0.001, y + 0.004, 0.028], [x - 0.005, y - 0.012, 0.0285], [x - 0.008, y - 0.02, 0.038]], q, 0.94)));
  parts.push(pad([0.03, -0.05, 0.0655], [0.039, 0.034, 0.0165], [24, 0, -14]), pad([0.022, -0.076, 0.081], [0.032, 0.033, 0.0175], [38, 0, -8]));
  return (boltHand = { skin: join(parts), nails: join(nails), wrist: V([0.018, -0.104, 0.104]), back: V([0.1, -0.68, 0.73]).normalize() });
};

let pokeHand: HandGeo | null = null;
/** the RIGHT hand pushing a button with its index finger. Frame: the point the fingertip touches, +z out of the surface, +y up */
export const pokeGrip = (): HandGeo => {
  if (pokeHand) return pokeHand;
  const parts: THREE.BufferGeometry[] = [], nails: THREE.BufferGeometry[] = [], r = 0.0088, tip = r * 0.9 + 0.0009;
  parts.push(finger([[0.006, -0.004, 0.118], [0.004, 0.0075, 0.094], [0.002, 0.0105, 0.066], [0.0008, 0.0085, 0.038], [0, 0.0028, tip + 0.009], [0, 0, tip]], r, 0.9));
  nails.push(nail([0, 0.0006, tip + 0.0012], [0, -0.18, -1], [0, 1, 0], r * 0.92));
  // the other three curl into the palm
  [[0.0245, 0.0092, 0.0], [0.0435, 0.0089, -0.004], [0.061, 0.008, -0.01]].forEach(([x, q, y]) => parts.push(finger([[x, y - 0.004, 0.122], [x, y + 0.008, 0.099], [x, y + 0.006, 0.076], [x - 0.001, y - 0.01, 0.0655], [x - 0.002, y - 0.026, 0.074], [x - 0.003, y - 0.031, 0.09]], q, 0.94)));
  parts.push(pad([0.031, -0.0105, 0.13], [0.0415, 0.0165, 0.036], [10, 0, 0]), pad([0.028, -0.0185, 0.158], [0.032, 0.0165, 0.032], [16, 0, 0]));
  parts.push(finger([[0.004, -0.024, 0.152], [-0.0105, -0.0225, 0.13], [-0.0115, -0.0215, 0.108], [0.001, -0.0235, 0.088], [0.016, -0.0255, 0.077]], 0.0104, 0.92));
  return (pokeHand = { skin: join(parts), nails: join(nails), wrist: V([0.026, -0.027, 0.185]), back: V([0.14, -0.42, 1]).normalize() });
};
