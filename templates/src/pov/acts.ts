// First-person actions, ready to time: open a door by its lever, take out a phone. Each returns the arm (hand + sleeve) for time t.
import * as THREE from "three";
import type { Cam } from "../engine/core/shadows";
import type { V3 } from "../engine/types";
import { camFrame, ease, sleeveOf, V } from "./fp";
import { boltGrip, leverGrip, palmGrip, phoneGrip, pokeGrip, rodGrip } from "./hands";
import type { Arm, Held } from "./types";

export const rot = (x: number, y: number, z: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z));
export const move = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
/** one pose turning into another */
export const blend = (a: THREE.Matrix4, b: THREE.Matrix4, u: number) => {
  const d = [a, b].map((m) => { const p = V(), q = new THREE.Quaternion(), s = V(); m.decompose(p, q, s); return { p, q }; });
  return new THREE.Matrix4().compose(d[0].p.lerp(d[1].p, u), d[0].q.slerp(d[1].q, u), V(1, 1, 1));
};
/** a pose fixed to the lens: p = right, up, back (metres), e = turn (radians) */
export const inCam = (c: Cam, p: V3, e: V3) => { const F = camFrame(c); return new THREE.Matrix4().compose(F.toWorld(...p), F.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...e))), V(1, 1, 1)); };

/** seconds, relative to the moment the door starts to open */
const LEVER = { land: [-0.61, -0.43], close: [-0.43, -0.27], open: [0.43, 0.55], lift: [0.53, 0.65], away: [0.57, 0.75], go: [0.61, 1.05], gone: 0.81 } as const;
/** the lever's turn: pressed 0.2 s before the door moves, sprung back after the hand has left */
export const leverTurn = (t: number, open: number) => 0.62 * ease(t, open - 0.2, open - 0.02) * (1 - ease(t, open + 0.71, open + 0.89));
/** the RIGHT hand opens a door by its lever: it lands open, THEN closes; rides the door; opens fully, THEN lifts off; leaves
 *  toward the viewer and down, never across the swinging door. `lever` = the lever's frame at t (hands.ts), reach = when the arm starts */
export const openByLever = (cam: Cam, t: number, lever: THREE.Matrix4, reach: number, open: number): Arm | null => {
  if (t <= reach - 0.05 || t >= open + LEVER.gone) return null;
  const e = (k: keyof Omit<typeof LEVER, "gone">) => ease(t, open + LEVER[k][0], open + LEVER[k][1]);
  const close = e("close") * (1 - e("open")), land = 1 - e("land"), up = e("lift"), away = e("away"), go = e("go");
  const pre = lever.clone().multiply(move(0.03 * away, 0.035 * land + 0.05 * up - 0.75 * go, 0.015 * land + 0.16 * away + 0.22 * go));
  const held: Held = { m: blend(inCam(cam, [0.36, -0.62, -0.26], [-0.25, 0, 0.1]), pre, ease(t, reach, open - 0.51)), hand: leverGrip(close) };
  return { held, sleeve: sleeveOf(cam, "R", held) };
};

/** how far the phone is up, 0..1 */
export const phoneUp = (t: number, up: number, down: number) => ease(t, up, up + 0.6) * (1 - ease(t, down, down + 0.55));
/** the LEFT hand and its phone as one rigid piece. m = the phone's own frame; buzzes = when it vibrates.
 *  wide = the 16:9 picture: the phone sits left of the middle and a little closer, so what stands behind it stays in view */
export const holdPhone = (cam: Cam, t: number, up: number, down: number, buzzes: number[] = [], o: { wide?: boolean; /** metres right */ x?: number } = {}): { arm: Arm | null; m: THREE.Matrix4; up: number } => {
  const u = phoneUp(t, up, down), bz = buzzes.reduce((s, k) => s + (t >= k && t < k + 0.2 ? 1 : 0), 0) * Math.sin(t * 190) * 0.0008;
  const x = (o.x ?? 0) + (o.wide ? -0.092 : 0.006), y = o.wide ? 0.402 : 0.388, z = o.wide ? 0.066 : 0.042;
  const m = inCam(cam, [x + bz, -0.42 + y * u, -0.3 + z * u], [-0.5 * (1 - u) - 0.06, o.wide ? 0.2 * u : 0, 0]).multiply(rot(0, 0, 0.05));
  const held: Held = { m, hand: phoneGrip() };
  return { arm: u > 0 ? { held, sleeve: sleeveOf(cam, "L", held, [0.24, -0.52, -0.02], 0.0285) } : null, m, up: u };
};
/** the RIGHT palm on a moving surface (a door being pushed): it arrives by `on`, rides `surface`, and leaves from `off`.
 *  surface = the point under the palm at t: +y along the fingers, +z out of the surface */
export const pushFlat = (cam: Cam, t: number, surface: THREE.Matrix4, on: number, off: number): Arm | null => {
  if (t <= on - 0.45 || t >= off + 0.5) return null;
  const lift = 1 - ease(t, on - 0.16, on), gone = ease(t, off, off + 0.16), go = ease(t, off + 0.1, off + 0.5);
  const m = blend(inCam(cam, [0.34, -0.6, -0.24], [-0.4, 0, 0.1]), surface.clone().multiply(move(0.02 * go, -0.55 * go, 0.05 * lift + 0.07 * gone + 0.2 * go)), ease(t, on - 0.45, on - 0.06));
  const held: Held = { m, hand: palmGrip() };
  return { held, sleeve: sleeveOf(cam, "R", held) };
};
/** the RIGHT hand turns a deadbolt. bolt = the thumb turn's frame, already turned */
export const turnBolt = (cam: Cam, t: number, bolt: THREE.Matrix4, on: number, off: number): Arm | null => {
  if (t <= on - 0.4 || t >= off + 0.45) return null;
  const a = 1 - ease(t, on - 0.2, on) + ease(t, off, off + 0.15), go = ease(t, off + 0.08, off + 0.45);
  const m = blend(inCam(cam, [0.34, -0.55, -0.24], [-0.3, 0, 0.1]), bolt.clone().multiply(move(0, 0, 0.055 * Math.min(1, a))).premultiply(move(0.03 * go, -0.6 * go, 0.2 * go)), ease(t, on - 0.4, on - 0.1));
  const held: Held = { m, hand: boltGrip() };
  return { held, sleeve: sleeveOf(cam, "R", held) };
};

const ALONG = new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)); // the rod's y runs back to the elbow, its z up
/** a flashlight (or any rod: a candle, a bat) held low in one hand, pointing where the head looks. u 0 = below the frame, 1 = up;
 *  aim = degrees [up, to the side]. m = the rod's frame: the beam leaves along -y */
export const holdRod = (cam: Cam, u: number, side: "L" | "R" = "R", radius = 0.0165, aim: [number, number] = [6, 5], /** metres outwards */ out = 0): { arm: Arm | null; m: THREE.Matrix4 } => {
  const s = side === "R" ? 1 : -1, d = Math.PI / 180;
  const m = inCam(cam, [s * (0.075 + out), -0.5 + 0.35 * u, -0.36], [aim[0] * d - 0.7 * (1 - u), s * aim[1] * d, 0]).multiply(ALONG);
  const held: Held = { m, hand: rodGrip(radius, side) };
  return { arm: u > 0 ? { held, sleeve: sleeveOf(cam, side, held, [0.26, -0.46, 0.06], 0.0295) } : null, m };
};
/** the RIGHT index finger pushes a button again and again. face = the button's face at t (+z out of it, already pushed in), push = 0..1
 *  how hard it is pressed now; the hand arrives by `on`, hovers 2 cm off between pushes, and leaves from `off` toward the viewer and down */
export const pokeButton = (cam: Cam, t: number, face: THREE.Matrix4, push: number, on: number, off: number): Arm | null => {
  if (t <= on - 0.5 || t >= off + 0.45) return null;
  const go = ease(t, off, off + 0.45), m = blend(inCam(cam, [0.3, -0.62, -0.24], [-0.4, 0, 0.1]), face.clone().multiply(move(0.03 * go, -0.5 * go, 0.021 * (1 - push) + 0.2 * go)).multiply(rot(0.42, 0.16, 0)), ease(t, on - 0.5, on - 0.06));
  const held: Held = { m, hand: pokeGrip() };
  return { held, sleeve: sleeveOf(cam, "R", held) };
};
