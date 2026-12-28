// A painted face laid over a Character3D head: sunken stare, pin pupils and a smile with too many teeth. It rides the same
// skeleton (same pose, build, seed), so it stays on the head through every move.
import React from "react";
import * as THREE from "three";
import { layoutOf } from "../engine/char/skeleton";
import { skeletonOf } from "../engine/char/body";
import type { RigPose } from "../engine/char/body";
import { buildOf, FACE_SPAN, HEAD_BOT, HEAD_HW, HEAD_ROLL } from "../engine/char/family";
import type { Build } from "../engine/char/family";
import { headGeo } from "../engine/char/geometry";
import { charMat } from "../engine/char/material";
import { mulberry } from "../engine/mat/paint";
import type { V3 } from "../engine/types";
import type { Life } from "./life";

const D = Math.PI / 180, S = 1024;
const geos = new Map<number, THREE.BufferGeometry>();
/** the front of the head, a hair proud of it, mapped straight on */
const maskGeo = (seed: number) => {
  let g = geos.get(seed);
  if (g) return g;
  g = headGeo(seed).clone();
  const p = g.attributes.position, uv = new Float32Array(p.count * 2), idx = g.index!, keep: number[] = [];
  for (let i = 0; i < p.count; i++) { uv[2 * i] = (p.getX(i) / HEAD_HW / FACE_SPAN + 1) / 2; uv[2 * i + 1] = (p.getY(i) / HEAD_HW / FACE_SPAN + 1) / 2; }
  for (let i = 0; i < idx.count; i += 3) { const t = [0, 1, 2].map((k) => idx.getX(i + k)); if (t.every((k) => p.getZ(k) > 0.1 * HEAD_HW)) keep.push(...t); }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(keep); g.boundingSphere = null; g.boundingBox = null;
  geos.set(seed, g);
  return g;
};
const texs = new Map<string, THREE.CanvasTexture>();
/** living faces are painted anew for every new look: only the latest are kept */
export const LIVE = 36;
export const keepLast = (m: Map<string, THREE.CanvasTexture>, key: string) => { const t = m.get(key); if (t) { m.delete(key); m.set(key, t); } const old = [...m.keys()].filter((k) => k.includes("~")); old.slice(0, Math.max(0, old.length - LIVE)).forEach((k) => { m.get(k)!.dispose(); m.delete(k); }); return t; };
const st = (x: number, n: number) => Math.round(x * n) / n;
export const lifeKey = (l?: Life) => (l ? `~${[st(l.open, 14), st(l.wide, 5), ...l.look.map((x) => st(x, 14)), ...l.jerk.map((x) => st(x, 5)), ...l.squint.map((x) => st(x, 5))].join(",")}` : "");
export const lifeSteps = (l?: Life): Life => (l ? { open: st(l.open, 14), wide: st(l.wide, 5), look: [st(l.look[0], 14), st(l.look[1], 14)], jerk: [st(l.jerk[0], 5), st(l.jerk[1], 5)], squint: [st(l.squint[0], 5), st(l.squint[1], 5)] } : { open: 0, wide: 1, look: [0, 0], jerk: [0, 0], squint: [0, 0] });
/** grin 0..1: the corners climb toward the ears. life = the mouth speaks, the eyes look, the face twitches (without it: the still face) */
const faceTex = (skin: string, grin: number, life?: Life) => {
  const q = Math.round(Math.min(1, Math.max(0, grin)) * 12) / 12, key = skin + q + lifeKey(life), F = lifeSteps(life), J = F.open;
  const hit = keepLast(texs, key);
  if (hit) return hit;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d")!, X = (x: number) => S / 2 + (x * S) / 2 / FACE_SPAN, L = (x: number) => (x * S) / 2 / FACE_SPAN, r = mulberry(7);
  g.fillStyle = skin; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? "rgba(90,96,80,.05)" : "rgba(255,250,230,.05)"; g.beginPath(); g.ellipse(r() * S, r() * S, 20 + r() * 60, 12 + r() * 40, r() * 3, 0, 7); g.fill(); }
  // hollow cheeks and temples
  for (const k of [-1, 1]) { const c = g.createRadialGradient(X(k * 0.86), X(0.2), 0, X(k * 0.86), X(0.2), L(0.42)); c.addColorStop(0, "rgba(40,34,52,.62)"); c.addColorStop(1, "rgba(40,34,52,0)"); g.fillStyle = c; g.fillRect(0, 0, S, S); }
  // the brim's shade falls over the brow
  const b = g.createLinearGradient(0, X(-0.62), 0, X(0.0)); b.addColorStop(0, "rgba(14,10,24,.95)"); b.addColorStop(0.55, "rgba(14,10,24,.62)"); b.addColorStop(1, "rgba(14,10,24,0)"); g.fillStyle = b; g.fillRect(0, 0, S, X(0.0));
  for (const k of [-1, 1]) {
    const x = k * 0.37, y = -0.1;
    g.save(); g.translate(X(x), X(y)); g.scale(1, 1.08);
    const c = g.createRadialGradient(0, 0, L(0.1), 0, 0, L(0.33)); c.addColorStop(0, "rgba(18,8,22,1)"); c.addColorStop(0.5, "rgba(30,14,30,.9)"); c.addColorStop(1, "rgba(50,28,44,0)"); g.fillStyle = c; g.beginPath(); g.arc(0, 0, L(0.33), 0, 7); g.fill(); g.restore();
    // a round, lidless eye: thin red rim, a pin of a pupil
    g.fillStyle = "#6a2a2c"; g.beginPath(); g.arc(X(x), X(y), L(0.142), 0, 7); g.fill(); g.fillStyle = "#d2f6fb"; g.beginPath(); g.arc(X(x), X(y), L(0.126), 0, 7); g.fill();
    g.strokeStyle = "rgba(150,50,50,.35)"; g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const a = i * 0.7 + k, q0 = L(0.122), q1 = L(0.07 + 0.02 * r()); g.beginPath(); g.moveTo(X(x) + Math.cos(a) * q0, X(y) + Math.sin(a) * q0); g.lineTo(X(x) + Math.cos(a + 0.2) * q1, X(y) + Math.sin(a + 0.2) * q1); g.stroke(); }
    g.fillStyle = "#0a080e"; g.beginPath(); g.arc(X(x - k * 0.012 + 0.075 * F.look[0]), X(y + 0.01 + 0.07 * F.look[1]), L(0.03), 0, 7); g.fill();
    if (F.squint[k < 0 ? 0 : 1]) { const u = F.squint[k < 0 ? 0 : 1]; g.save(); g.beginPath(); g.arc(X(x), X(y), L(0.15), 0, 7); g.clip(); g.fillStyle = skin; g.strokeStyle = "#1c0e1a"; g.lineWidth = 8; for (const w of [1, -1]) { g.beginPath(); g.ellipse(X(x), X(y + w * (0.29 - 0.085 * u)), L(0.26), L(0.15), 0, 0, 7); g.fill(); g.stroke(); } g.fillStyle = "rgba(40,18,36,.2)"; g.fillRect(X(x - 0.15), X(y - 0.15), L(0.3), L(0.3)); g.restore(); g.strokeStyle = "#1c0e1a"; g.lineWidth = 6; g.beginPath(); g.arc(X(x), X(y), L(0.146), 0, 7); g.stroke(); }
    g.strokeStyle = "rgba(24,14,26,.75)"; g.lineCap = "round"; [[0.24, 7], [0.31, 5]].forEach(([q2, w]) => { g.lineWidth = w; g.beginPath(); g.arc(X(x), X(y), L(q2), 0.5, 2.5); g.stroke(); });
  }
  g.strokeStyle = "#1c1422"; g.lineWidth = 9; g.beginPath(); g.moveTo(X(-0.05), X(-0.02)); g.quadraticCurveTo(X(-0.07), X(0.18), X(-0.11), X(0.25)); g.quadraticCurveTo(X(-0.02), X(0.33), X(0.08), X(0.26)); g.stroke();
  g.fillStyle = "#1c1422"; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(X(k * 0.055 - 0.01), X(0.268), L(0.024), L(0.014), k * 0.4, 0, 7); g.fill(); }
  // the smile
  const cx = (0.7 + 0.13 * q) * (1 - 0.2 * J * (1 - F.wide)), cy = 0.27 - 0.13 * q + 0.07 * J, top = 0.53 - 0.045 * J, bot = Math.min(1.0, 0.9 + 0.07 * q + 0.1 * J), gap = 0.15 * J, [jl, jr] = F.jerk.map((u) => 0.17 * u), cxl = cx + 0.4 * jl, cxr = cx + 0.4 * jr, cyl = cy - jl, cyr = cy - jr;
  const lips = () => { g.beginPath(); g.moveTo(X(-cxl), X(cyl)); g.bezierCurveTo(X(-cxl * 0.62), X(top + 0.02), X(-cx * 0.3), X(top), X(0), X(top)); g.bezierCurveTo(X(cx * 0.3), X(top), X(cxr * 0.62), X(top + 0.02), X(cxr), X(cyr)); g.bezierCurveTo(X(cxr * 0.82), X(bot * 0.86), X(cx * 0.42), X(bot), X(0), X(bot)); g.bezierCurveTo(X(-cx * 0.42), X(bot), X(-cxl * 0.82), X(bot * 0.86), X(-cxl), X(cyl)); g.closePath(); };
  lips(); g.fillStyle = "#1a0810"; g.fill();
  g.save(); lips(); g.clip();
  const mid = (x: number) => (top + bot) / 2 - (((top + bot) / 2 - cy) * x * x) / (cx * cx), N = 19;
  g.fillStyle = "#5a1c26"; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = -cx + (2 * cx * i) / 40; g.lineTo(X(x), X(mid(x) - 0.24)); } for (let i = 40; i >= 0; i--) { const x = -cx + (2 * cx * i) / 40; g.lineTo(X(x), X(mid(x) + 0.26)); } g.fill();
  if (gap > 0) { const d = (e: number) => gap * (1 - 0.75 * e * e); g.fillStyle = "#12040a"; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = -cx + (2 * cx * i) / 40; g.lineTo(X(x), X(mid(x) - d(x / cx) * 0.45)); } for (let i = 40; i >= 0; i--) { const x = -cx + (2 * cx * i) / 40; g.lineTo(X(x), X(mid(x) + d(x / cx) * 0.75)); } g.fill(); g.fillStyle = "rgba(122,34,46,.85)"; g.beginPath(); g.ellipse(X(0), X(mid(0) + gap * 0.72), L(0.3 * cx), L(gap * 0.42), 0, 0, 7); g.fill(); }
  for (const up of [1, -1]) for (let i = 0; i < N; i++) {
    const x0 = -cx + (2 * cx * (i + (up > 0 ? 0 : 0.5))) / N, w = (2 * cx) / N, xm = x0 + w / 2, h = (up > 0 ? 0.16 : 0.13) * (1 - 0.35 * Math.abs(xm / cx)) * (0.9 + 0.2 * r()), m = mid(xm) + up * -0.008 - up * gap * (up > 0 ? 0.45 : 0.75) * (1 - 0.75 * (xm / cx) ** 2);
    g.fillStyle = ["#e6dfc0", "#dcd3ae", "#efe9d0"][Math.floor(r() * 3)]; g.strokeStyle = "#2a1218"; g.lineWidth = 5;
    g.beginPath(); g.roundRect(X(x0) + 1, up > 0 ? X(m - h) : X(m), L(w) - 2, L(h), [L(w) * 0.32]); g.fill(); g.stroke();
  }
  const sh = g.createLinearGradient(0, X(top - 0.06), 0, X(top + 0.12)); sh.addColorStop(0, "rgba(16,4,12,.75)"); sh.addColorStop(1, "rgba(16,4,12,0)"); g.fillStyle = sh; g.fillRect(0, 0, S, X(top + 0.12));
  for (const k of [-1, 1]) { const c = g.createRadialGradient(X(k * cx), X(cy + 0.08), 0, X(k * cx), X(cy + 0.08), L(0.26)); c.addColorStop(0, "rgba(16,4,12,.9)"); c.addColorStop(1, "rgba(16,4,12,0)"); g.fillStyle = c; g.fillRect(0, 0, S, S); }
  g.restore();
  lips(); g.strokeStyle = "#1a0e18"; g.lineWidth = 10; g.stroke();
  // skin pushed up by the smile
  g.lineCap = "round"; for (const k of [-1, 1]) [[0.07, 0.24, 9], [0.15, 0.17, 6]].forEach(([o, l, w]) => { const ax = k < 0 ? cxl : cxr, ay = k < 0 ? cyl : cyr; g.lineWidth = w; g.strokeStyle = "rgba(28,16,28,.8)"; g.beginPath(); g.moveTo(X(k * (ax + o * 0.5)), X(ay - l * 0.7)); g.quadraticCurveTo(X(k * (ax + o)), X(ay + 0.02), X(k * (ax + o * 0.3)), X(ay + l)); g.stroke(); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texs.set(key, t);
  return t;
};
const strHash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
const NOINK = { outline: false, solid: "skip" };
type Mask = { position: V3; yaw?: number; height: number; build?: Partial<Build>; pose: RigPose; seed: number; t: number };
/** any painted face on a Character3D's head: same position, yaw, height, build, pose and seed as the body under it. A texture is
 *  drawn with `faceXY` (x and y from -1 to 1 = the head's half width, y down) */
export const FaceMask: React.FC<Mask & { map: THREE.Texture; spec?: number }> = ({ position, yaw = 0, height, build, pose, seed, t, map, spec = 0.12 }) => {
  const l = layoutOf(buildOf(build)), sk = skeletonOf(pose, l), hs = buildOf(build).headScale;
  const rs = strHash(String(seed) + "roll") * 2 - 1, roll = Math.sign(rs || 1) * (HEAD_ROLL[0] + (HEAD_ROLL[1] - HEAD_ROLL[0]) * Math.abs(rs));
  return (
    <group position={position} rotation={[0, yaw, 0]} scale={height}>
      <group position={sk.headP} quaternion={sk.headQ}><group position={[0, Math.sin(t * 1.7 + seed) * 0.0012, 0]} rotation={[0, sk.head.yaw * D, 0]}><group rotation={[sk.head.nod * D, 0, -(sk.head.tilt + roll) * D]}><group position={[0, HEAD_BOT * HEAD_HW * hs, 0]} scale={hs}>
        <mesh geometry={maskGeo(seed)} material={charMat("#ffffff", { map, spec, gloss: 0.1, rim: 0.25 })} scale={1.012} receiveShadow userData={NOINK} />
      </group></group></group></group>
    </group>
  );
};
/** where the eyes must turn to look at a point of the world: -1..1 right and down, as you see the face. Same props as the face */
export const gazeOf = (o: { position: V3; yaw?: number; height: number; build?: Partial<Build>; pose: RigPose; seed: number }, target: V3): [number, number] => {
  const l = layoutOf(buildOf(o.build)), sk = skeletonOf(o.pose, l), hs = buildOf(o.build).headScale, rs = strHash(String(o.seed) + "roll") * 2 - 1, roll = Math.sign(rs || 1) * (HEAD_ROLL[0] + (HEAD_ROLL[1] - HEAD_ROLL[0]) * Math.abs(rs));
  const E = (x: number, y: number, z: number) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z)), T = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z), H = o.height;
  const p = sk.headP as THREE.Vector3, hp: V3 = [p.x, p.y, p.z];
  const m = T(...o.position).multiply(E(0, o.yaw ?? 0, 0)).multiply(new THREE.Matrix4().makeScale(H, H, H)).multiply(T(...hp)).multiply(new THREE.Matrix4().makeRotationFromQuaternion(sk.headQ as THREE.Quaternion)).multiply(E(0, sk.head.yaw * D, 0)).multiply(E(sk.head.nod * D, 0, -(sk.head.tilt + roll) * D)).multiply(T(0, HEAD_BOT * HEAD_HW * hs, 0));
  const v = new THREE.Vector3(...target).applyMatrix4(m.invert()), a = (x: number) => Math.min(1, Math.max(-1, x / 0.6)); return [a(Math.atan2(v.x, Math.max(0.01, v.z))), a(Math.atan2(-v.y, Math.hypot(v.x, v.z)))];
};
export const FACE_PX = S;
export const faceXY = (x: number) => S / 2 + (x * S) / 2 / FACE_SPAN;
export const CreepFace: React.FC<Mask & { skin: string; grin?: number; life?: Life }> = ({ skin, grin = 0, life, ...o }) => <FaceMask {...o} map={faceTex(skin, grin, life)} />;
