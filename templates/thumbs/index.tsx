// The film's thumbnail: a black void, one face looking INTO the lens, one glowing colour, three words. Not a frame of the film.
// It lives outside src/ on purpose: a change here never makes rendered frames count as old. Render: python plan/thumbs.py A B
// Change MAN (or put your own character into `el`), the words and the colour; look at the small copies in the sheet.
import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import * as THREE from "three";
import { headCenter, skeletonOf } from "../src/engine/char/body";
import type { Rig } from "../src/engine/char/body";
import { buildOf, HEAD_BOT, HEAD_HW, HEAD_ROLL } from "../src/engine/char/family";
import { layoutOf } from "../src/engine/char/skeleton";
import { useFonts } from "../src/engine/core/frame";
import { boxG, coreMat, M } from "../src/engine/core/kit";
import { Inked } from "../src/engine/char/Inked";
import { charMat, skinMat } from "../src/engine/char/material";
import type { MoodPreset } from "../src/engine/core/moods";
import type { Cam } from "../src/engine/core/shadows";
import { View } from "../src/engine/core/View";
import { GlowSprite } from "../src/engine/mat/glow";
import type { V3 } from "../src/engine/types";
import { Character3D } from "../src/engine/char/Character3D";
import type { CharacterSpec } from "../src/engine/char/Character3D";
import { CreepFace } from "../src/pov/creepface";
import { finger, join, pad } from "../src/pov/hands";
import { HALL } from "../src/pov/moods";

const D = Math.PI / 180, SKIN = "#c4c6b0", TALL = 2.86;
/** the example's man; keep build, seed and skin the same here, in his body and in his painted face */
const MAN: CharacterSpec = { height: TALL, build: { headScale: 0.62, torso: "block", torsoWidth: 0.74, torsoDepth: 0.8, torsoHeight: 0.96, limb: 0.72, armLength: 1.16, hand: 0.95, neck: 1.7 }, look: { skin: SKIN, outfit: "shirt", colors: { top: "#6d879c", inner: "#d8d4c4", bottom: "#5d7488", shoes: "#2b2d35", accent: "#d0a044" }, hair: "none", hat: "cap", hatColor: "#3f566c", face: { nose: "hook", lines: true, blush: 0, eyeColor: "#1c1a20" }, seed: 9 } };
const TallMan: React.FC<{ at: V3; yaw: number; rig: Rig; grin: number; t: number }> = ({ at, yaw, rig, grin, t }) => <><Character3D {...MAN} name="man" position={at} yaw={yaw} t={t} pose={{ rig }} face={{ eyes: "closed", mouth: "flat", brows: "none", blink: false }} /><CreepFace position={at} yaw={yaw} height={TALL} build={MAN.build} pose={{ rig }} seed={9} skin={SKIN} grin={grin} t={t} /></>;
const VOID = (edge: string, k: number, dir: V3): MoodPreset => ({ ...HALL, fog: { color: "#000004", density: 0.02 }, sky: { ...HALL.sky, top: "#000004", mid: "#020208", bottom: "#04040c" },
  lights: { ...HALL.lights, hemi: { sky: "#2a3050", ground: "#05050a", intensity: 0.2 }, key: { ...HALL.lights.key, color: "#8090d0", intensity: 0.1 }, rim: { ...HALL.lights.rim, color: edge, intensity: k, dir }, fill: { ...HALL.lights.fill, color: edge, intensity: k * 0.3, dir: [-dir[0], dir[1], dir[2]] } },
  toon: { ...HALL.toon, rimColor: edge, rimAmt: 0.9 }, camFill: { ...HALL.camFill, intensity: 0.05 }, castLight: { rim: { color: edge, intensity: 0 }, fill: { color: "#ffffff", intensity: 0 } },
  post: { ...HALL.post, bloom: { ...HALL.post.bloom, strength: 0.75, tint: edge }, vignette: { amount: 0.35, softness: 0.8, color: "#000003" }, grade: { ...HALL.post.grade, exposure: 1.08, contrast: 1.2, saturation: 1.25, shadowTint: "#0a0c24" } } });
/** where his feet must be so that his head is at `head` */
const under = (head: V3, yaw: number, rig: Rig, H: number, build: typeof MAN.build): V3 => {
  const l = layoutOf(buildOf(build)), h = headCenter(skeletonOf({ rig }, l), l), c = Math.cos(yaw), n = Math.sin(yaw);
  return [head[0] - H * (h.x * c + h.z * n), head[1] - H * h.y, head[2] - H * (h.z * c - h.x * n)];
};
const strHash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
/** a soft light in each of his eyes (same head frame as the painted face) */
const Eyes: React.FC<{ at: V3; yaw: number; rig: Rig; color: string; k: number }> = ({ at, yaw, rig, color, k }) => {
  const b = buildOf(MAN.build), sk = skeletonOf({ rig }, layoutOf(b)), rs = strHash("9roll") * 2 - 1, roll = Math.sign(rs || 1) * (HEAD_ROLL[0] + (HEAD_ROLL[1] - HEAD_ROLL[0]) * Math.abs(rs)), hs = b.headScale;
  return <group position={at} rotation={[0, yaw, 0]} scale={TALL}><group position={sk.headP} quaternion={sk.headQ}><group rotation={[0, sk.head.yaw * D, 0]}><group rotation={[sk.head.nod * D, 0, -(sk.head.tilt + roll) * D]}><group position={[0, HEAD_BOT * HEAD_HW * hs, 0]} scale={hs}>
    {[-1, 1].map((s) => <GlowSprite key={s} p={[s * 0.37 * HEAD_HW, 0.1 * HEAD_HW, HEAD_HW * 1.15]} size={0.3} color={color} opacity={k} depthTest={false} />)}
  </group></group></group></group></group>;
};
type Row = [string, string];
const Words: React.FC<{ rows: Row[]; size: number; x?: number; y: number }> = ({ rows, size, x = 84, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 1300, fontFamily: "Poppins", fontWeight: 800, fontSize: size, lineHeight: 0.94, letterSpacing: -size * 0.03, whiteSpace: "pre" }}>{rows.map(([t, c]) => <div key={t} style={{ color: c, textShadow: c === "#ffffff" ? "0 8px 30px rgba(0,0,0,0.9)" : `0 0 ${size * 0.28}px ${c}aa, 0 8px 30px rgba(0,0,0,0.9)` }}>{t}</div>)}</div>
);
const W = "#ffffff", GREEN = "#2dff8f", RED = "#ff2b36";
const CAM: Cam = { pos: [0, 0, 1.9], look: [0, 0, 0], fov: 31, roll: 0 };
type Look = { edge: string; words: React.ReactElement; el: React.ReactElement; focus: V3; dir?: V3 };
/** his hand round the door's edge, made for this picture: long bones, knuckles, creases, real nails. Edge at x = 0, near face z = half */
const Claw: React.FC<{ p: V3; half: number }> = ({ p, half }) => {
  const g = React.useMemo(() => {
    const skin: THREE.BufferGeometry[] = [], nails: THREE.BufferGeometry[] = [], creases: THREE.BufferGeometry[] = [];
    // y at the edge, length, height of the middle joint, of the last joint, of the tip
    ([[0.08, 0.93, 0.034, 0.03, 0.012], [0.027, 1.1, 0.014, 0.002, -0.02], [-0.027, 1.02, -0.006, -0.026, -0.05], [-0.078, 0.8, -0.022, -0.046, -0.068]] as const).forEach(([y, L, m, d, tipY], k) => {
      const r = k === 3 ? 0.0148 : 0.0172, q = r * 1.05, F = half + q, a = -0.012, mid: V3 = [a - 0.09 * L, y + m, F + 0.024], last: V3 = [a - 0.15 * L, y + d, F + 0.012], tip: V3 = [a - 0.187 * L, y + tipY, F + 0.001];
      skin.push(finger([[-0.06, y, -F - 0.04], [-0.014, y, -F - 0.008], [q + 0.006, y, -half * 0.4], [q + 0.002, y + 0.002, half * 0.9], [a, y + 0.006, F + 0.014], mid, last, tip], r, 0.72));
      skin.push(pad([a - 0.002, y + 0.006, F + 0.013], [r * 1.22, r * 1.2, r * 1.14]), pad(mid, [r * 1.18, r * 1.17, r * 1.16]), pad(last, [r * 1.0, r * 1.0, r * 0.98]));
      const dir: V3 = [tip[0] - last[0], tip[1] - last[1], 0], n = Math.hypot(dir[0], dir[1]), ux = dir[0] / n, uy = dir[1] / n, rot = (Math.atan2(uy, ux) * 180) / Math.PI;
      nails.push(pad([tip[0] - ux * r * 0.05, tip[1] - uy * r * 0.05, tip[2] + r * 0.62], [r * 0.98, r * 0.5, r * 0.26], [0, 0, rot], 2.6));
      ([[mid, 1.16, m], [last, 0.99, d - m]] as const).forEach(([c, z, slope], i) => [-0.3, 0.12].forEach((o) => creases.push(pad([c[0] + o * r, c[1] + o * r * 0.2, c[2] + r * z * 0.985], [r * 0.055, r * (0.52 - 0.12 * i), r * 0.05], [0, 0, 8 + slope * 200]))));
    });
    return { skin: join(skin), nails: join(nails), creases: join(creases) };
  }, [half]);
  return <group position={p}><Inked geo={g.skin} mat={skinMat(SKIN)} ink={0.0034} under={0.25} cast={false} /><Inked geo={g.nails} mat={charMat("#8a7f55", { spec: 0.5, gloss: 0.5 })} ink={0.0014} cast={false} /><mesh geometry={g.creases} material={coreMat("#4a3a34", 1)} userData={{ outline: false }} /></group>;
};
type DoorOpt = { x?: number; hx?: number; hy?: number; dz?: number; tilt?: number; nod?: number; size?: number; y?: number; front?: number; eyes?: number; fy?: number; /** where his face points; about -0.23 = straight into the lens */ yaw?: number };
/** he looks round the edge of a door; the words lie on the door */
const door = (edge: string, warm: string, rows: Row[], o: DoorOpt = {}): Look => {
  const X = o.x ?? 0.15, Z = 0.42, HX = o.hx ?? 0.4, yaw = o.yaw ?? -0.1;
  const rig: Rig = { pelvis: { p: [0, -0.2, 0], pitch: 34 }, spine: { pitch: 44 }, head: { nod: o.nod ?? -9, tilt: o.tilt ?? -13, level: 1 }, armL: { p: [0.2, -0.95, 0.06] }, armR: { p: [0.2, -0.95, 0.06] } };
  const at = under([HX, o.hy ?? -0.02, o.dz ?? 0.26], yaw, rig, TALL, MAN.build);
  return { edge, focus: [HX, 0, 0.45], words: <Words rows={rows} size={o.size ?? 214} y={o.y ?? 214} x={76} />,
    el: <><TallMan at={at} yaw={yaw} rig={rig} grin={1} t={1} />{(o.eyes ?? 0.16) > 0 ? <Eyes at={at} yaw={yaw} rig={rig} color="#fff1c0" k={o.eyes ?? 0.16} /> : null}
      <M g={boxG(2, 3, 0.045)} c="#111b22" tex="paint" bump={0} p={[X - 1, 0, Z]} /><M g={boxG(0.007, 3, 0.046)} c={edge} bump={0} p={[X + 0.0015, 0, Z - 0.0005]} cast={false} />
      <Claw p={[X + 0.004, o.fy ?? -0.225, Z]} half={0.0225} />
      <pointLight position={[0.32, -0.22, 1.35]} color={warm} intensity={o.front ?? 1.7} distance={3.2} decay={2} /><pointLight position={[0.62, 0.35, 0.95]} color={warm} intensity={0.35} distance={2} decay={2} />
      <GlowSprite p={[0.55, 0.05, -1.2]} size={3.6} color={edge} opacity={0.34} /></> };
};
const LOOKS: Record<string, Look> = {
  A: door(RED, "#ffe0c0", [["WHO", W], ["IS", W], ["THERE?", RED]], { eyes: 0, size: 214, y: 214, front: 1.4, tilt: 14, hx: 0.385, dz: 0.3, x: 0.16 }),
  B: door(GREEN, "#ffe6c8", [["DON'T", W], ["LOOK", W], ["OUT.", GREEN]], { eyes: 0, size: 276, y: 130, front: 1.5, tilt: 14, hx: 0.385, dz: 0.3, x: 0.16 }),
};
const Thumb: React.FC<{ id: string }> = ({ id }) => {
  const ready = useFonts(), v = LOOKS[id];
  if (!ready) return <AbsoluteFill style={{ background: "#000" }} />;
  return <AbsoluteFill style={{ background: "#000" }}><View mood={VOID(v.edge, 6, v.dir ?? [-0.55, 0.5, -0.75])} cam={CAM} t={0.3} focus={v.focus} blur={0.8} sky={false} width={1920} height={1080}>{v.el}</View>{v.words}</AbsoluteFill>;
};
registerRoot(() => <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ id: "A" }} />);
