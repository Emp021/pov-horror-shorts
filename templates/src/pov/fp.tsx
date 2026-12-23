// The walking, breathing first-person camera and the viewer's own arms. Everything is a pure function of t.
import React from "react";
import * as THREE from "three";
import { cuffGeo, disposeInked } from "../engine/char/geometry";
import { limbGeo } from "../engine/char/bodyGeo";
import { limbTexture } from "../engine/char/clothes";
import { Inked } from "../engine/char/Inked";
import { charMat, skinMat } from "../engine/char/material";
import type { Held, Sleeve } from "./types";
import type { Cam } from "../engine/core/shadows";
import type { V3 } from "../engine/types";

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D = Math.PI / 180;
export const ease = (t: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * u * (u * (6 * u - 15) + 10); };

/** where the head is and where it looks: yaw + = right, pitch + = up (degrees); roll in degrees */
export type HeadKey = { t: number; x: number; y?: number; z: number; yaw?: number; pitch?: number; roll?: number; fov?: number };
export type HeadOpts = { eye?: number; fov?: number; /** metres per step */ step?: number; /** bob height, m */ bob?: number; /** 0..1 fear: faster breath, a slight tremble */ fear?: (t: number) => number; /** the 16:9 film: the same head, a wider and lower picture */ wide?: boolean };
/** the lens of the 16:9 film: 72 degrees tall on 9:16 becomes 57 tall and 88 wide */
export const wideFov = (fov: number) => (Math.atan(Math.tan((fov * Math.PI) / 360) * 0.745) * 360) / Math.PI;
const at = (keys: HeadKey[], t: number, k: "x" | "y" | "z" | "yaw" | "pitch" | "roll" | "fov", d: number) => {
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1].t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], va = a[k] ?? d, vb = b[k] ?? d;
  return a === b ? va : va + (vb - va) * ease(t, a.t, b.t);
};
/** how far the feet have walked by time t (the bob is tied to distance, so a standing head never bounces) */
export const walked = (keys: HeadKey[], t: number) => {
  let s = 0;
  const n = Math.ceil(t * 30);
  let px = at(keys, 0, "x", 0), pz = at(keys, 0, "z", 0);
  for (let i = 1; i <= n; i++) { const u = Math.min(t, i / 30), x = at(keys, u, "x", 0), z = at(keys, u, "z", 0); s += Math.hypot(x - px, z - pz); px = x; pz = z; }
  return s;
};
export const headCam = (keys: HeadKey[], t: number, o: HeadOpts = {}): Cam => {
  const { eye = 1.52, fov = 72, step = 0.62, bob = 0.026, fear, wide = false } = o;
  const s = walked(keys, t), v = Math.min(1, (s - walked(keys, Math.max(0, t - 0.2))) / 0.16), ph = (s / step) * Math.PI;
  const f = fear?.(t) ?? 0, br = Math.sin(t * (1.9 + 0.0 * f)) * (0.004 + 0.004 * f);
  const yaw = (at(keys, t, "yaw", 0) + 0.5 * Math.sin(t * 0.83) + 0.35 * v * Math.sin(ph) + 0.12 * f * Math.sin(t * 6.1)) * D;
  const pitch = (at(keys, t, "pitch", 0) + 0.4 * Math.sin(t * 1.13 + 1) - 0.5 * v * Math.abs(Math.sin(ph)) + 0.1 * f * Math.sin(t * 7.3)) * D;
  const pos: V3 = [at(keys, t, "x", 0) + 0.014 * v * Math.sin(ph) + 0.006 * Math.sin(t * 0.7), at(keys, t, "y", eye) + br - bob * v * Math.abs(Math.sin(ph)), at(keys, t, "z", 0)];
  const dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  return { pos, look: [pos[0] + dir.x * 2, pos[1] + dir.y * 2, pos[2] + dir.z * 2], fov: wide ? wideFov(at(keys, t, "fov", fov)) : at(keys, t, "fov", fov), roll: at(keys, t, "roll", 0) + 0.6 * v * Math.sin(ph) + 0.35 * Math.sin(t * 0.61) };
};
/** the camera's own frame: right, up, back (three's camera axes) */
export const camFrame = (c: Cam) => {
  const p = V(...c.pos), dir = V(...c.look).sub(p).normalize();
  const m = new THREE.PerspectiveCamera();
  m.position.copy(p);
  m.up.copy(V(0, 1, 0).applyAxisAngle(dir, ((c.roll ?? 0) * Math.PI) / 180));
  m.lookAt(...c.look);
  return { p, q: m.quaternion.clone(), toWorld: (x: number, y: number, z: number) => V(x, y, z).applyQuaternion(m.quaternion).add(p) };
};
const H = 1.7; // the limbs are built in the character family's units (h = 1)
/** the forearm of a held hand: from an elbow that hangs off the lens to the hand's own wrist (world space, metres) */
export const sleeveOf = (cam: Cam, side: "L" | "R", held: Held, elbow: V3 = [0.34, -0.5, 0.02], r = 0.03): Sleeve => {
  const s = side === "R" ? 1 : -1, F = camFrame(cam), k = r / (0.0215 * H);
  const w = held.hand.wrist.clone().applyMatrix4(held.m), back = held.hand.back.clone().transformDirection(held.m);
  const a = F.toWorld(s * 0.24, -0.62, 0.3), b0 = F.toWorld(s * elbow[0], elbow[1], elbow[2]);
  const b = w.clone().addScaledVector(back, 0.2).lerp(b0, 0.62); // leaves the hand the way the wrist points, then swings to the elbow
  const [A, B, C] = [a, b, w].map((p) => p.clone().divideScalar(H));
  const axis = V().crossVectors(B.clone().sub(A), C.clone().sub(B));
  if (axis.lengthSq() < 1e-9) axis.set(1, 0, 0);
  const arm = limbGeo({ a: A, b: B, c: C, axis: axis.normalize() }, "arm", k);
  arm.boundingSphere = null;
  const d = w.clone().sub(b).normalize();
  const cuff = new THREE.Matrix4().compose(w.clone().addScaledVector(d, r * 0.42), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(r * 0.98, r * 0.95, r * 0.98));
  return { arm, cuff };
};
/** one of the viewer's own arms with a hand made for what it holds. No shadow (it would float) */
export const FPHand: React.FC<{ held: Held; sleeve: Sleeve; color: string; cuff: string; skin: string; nail?: string }> = ({ held, sleeve, color, cuff, skin, nail = "#e8c4b4" }) => {
  React.useEffect(() => () => disposeInked(sleeve.arm), [sleeve.arm]);
  const parts = (m: THREE.Matrix4) => { const p = V(), q = new THREE.Quaternion(), s = V(); m.decompose(p, q, s); return { position: p, quaternion: q, scale: s.toArray() as V3 }; };
  return (
    <group userData={{ solid: "fp" }}>
      <group scale={H}><Inked geo={sleeve.arm} mat={charMat(color, { spec: 0.12, map: limbTexture("knit") })} ink={0.0022} under={0.3} cast={false} /></group>
      <Inked geo={cuffGeo()} mat={charMat(cuff, { spec: 0.1 })} ink={0.05} under={0.2} cast={false} {...parts(sleeve.cuff)} />
      <Inked geo={held.hand.skin} mat={skinMat(skin)} ink={0.0014} under={0.2} back={0.004} cast={false} {...parts(held.m)} />
      {held.hand.nails ? <Inked geo={held.hand.nails} mat={charMat(nail, { spec: 0.5, gloss: 0.4 })} ink={0} cast={false} {...parts(held.m)} /> : null}
    </group>
  );
};
/** the moments a foot lands (every `step` metres walked), for the sound */
export const footfallsOf = (keys: HeadKey[], until: number, step = 0.62): number[] => {
  const out: number[] = [];
  for (let t = 0, k = 1; t < until; t += 1 / 120) while (walked(keys, t) >= k * step - 0.02) { out.push(Math.round(t * 1000) / 1000); k++; }
  return out;
};
