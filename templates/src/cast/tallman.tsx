// The example's stranger: 2.86 m, a cap, a kind voice, and his poses. A new story gets a NEW one: copy this file, change the build, the clothes, the
// face and what is wrong with him. Then add him to src/library/stage.tsx.
import React from "react";
import { Character3D } from "../engine/char/Character3D";
import type { CharacterSpec } from "../engine/char/Character3D";
import type { Rig, RigBlend } from "../engine/char/body";
import type { V3 } from "../engine/types";
import { CreepFace, gazeOf } from "../pov/creepface";
import type { Life } from "../pov/life";

export const TALL = 2.86, SKIN = "#c4c6b0";
export const MAN: CharacterSpec = {
  height: TALL,
  build: { headScale: 0.62, torso: "block", torsoWidth: 0.74, torsoDepth: 0.8, torsoHeight: 0.96, limb: 0.72, armLength: 1.16, hand: 0.95, neck: 1.7 },
  look: { skin: SKIN, outfit: "shirt", colors: { top: "#6d879c", inner: "#d8d4c4", bottom: "#5d7488", shoes: "#2b2d35", accent: "#d0a044" }, hair: "none", hat: "cap", hatColor: "#3f566c", face: { nose: "hook", lines: true, blush: 0, eyeColor: "#1c1a20" }, seed: 9 },
};
/** a hand that takes hold of a doorframe at (x, y), metres in his own frame; z = how far ahead of his feet the frame is */
export const jamb = (x: number, y: number, z = 0.72): Rig["armL"] => ({ at: [x / TALL, y / TALL, z / TALL], palm: [1, 0, 0.1], fingers: [-0.05, 0.45, 1], pole: [-0.5, -1, -0.1], shape: "open" });
export const STAND: Rig = { head: { nod: 4 }, armL: { p: [0.28, -0.96, 0.06] }, armR: { p: [0.28, -0.96, 0.06] } };
export const DUCK: Rig = { pelvis: { p: [0, -0.52, -0.3], pitch: 12 }, spine: { pitch: 26 }, head: { nod: 10, level: 0.9 }, armL: jamb(-0.395, 1.02), armR: jamb(0.368, 0.92) };
export const LEAN: Rig = { pelvis: { p: [0, -0.3, 0.06], pitch: 42 }, spine: { pitch: 50 }, head: { nod: 0, tilt: 20, level: 1 }, armL: jamb(-0.395, 1.02), armR: jamb(0.368, 0.92) };
/** bent under a 2.6 m ceiling, standing: the head hangs forward, level with nobody */
export const FOLD: Rig = { pelvis: { p: [0, -0.1, -0.12], pitch: 24 }, spine: { pitch: 34 }, head: { nod: 6, level: 0.95 }, armL: { in: "body", p: [0.2, -0.9, 0.22] }, armR: { in: "body", p: [0.2, -0.9, 0.22] } };
export const TallMan: React.FC<{ at: V3; yaw?: number; rig: Rig | RigBlend; grin: number; t: number; cap?: boolean; name?: string; /** src/pov/life.ts */ life?: Life }> = ({ at, yaw = 0, rig, grin, t, cap = true, name = "man", life }) => (
  <><Character3D {...MAN} look={cap ? MAN.look : { ...MAN.look, hat: undefined }} name={name} position={at} yaw={yaw} t={t} pose={{ rig }} face={{ eyes: "closed", mouth: "flat", brows: "none", blink: false }} /><CreepFace position={at} yaw={yaw} height={TALL} build={MAN.build} pose={{ rig }} seed={9} skin={SKIN} grin={grin} life={life} t={t} /></>
);
/** his eyes on a point of the world */
export const manLook = (at: V3, yaw: number, rig: Rig | RigBlend, target: V3) => gazeOf({ position: at, yaw, height: TALL, build: MAN.build, pose: { rig }, seed: 9 }, target);
