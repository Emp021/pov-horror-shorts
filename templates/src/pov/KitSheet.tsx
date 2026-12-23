// The kit on its own: every grip and the scary face, one per frame, in the hallway's light. Look here after changing a hand.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Character3D } from "../engine/char/Character3D";
import { boxG, cylG, M } from "../engine/core/kit";
import { useFonts } from "../engine/core/frame";
import type { Cam } from "../engine/core/shadows";
import { View } from "../engine/core/View";
import type { V3 } from "../engine/types";
import { holdRod, inCam } from "./acts";
import { CreepFace } from "./creepface";
import { Flashlight } from "./flashlight";
import { FPHand, sleeveOf } from "./fp";
import { LEVER_BOX, leverGrip, phoneGrip } from "./hands";
import { HALL } from "./moods";
import { Phone } from "./phone";
import type { Arm, Held } from "./types";

const CAM: Cam = { pos: [0, 1.5, 0], look: [0, 1.5, -2], fov: 72, roll: 0 };
const At: React.FC<{ m: THREE.Matrix4; children: React.ReactNode }> = ({ m, children }) => { const p = new THREE.Vector3(), q = new THREE.Quaternion(); m.decompose(p, q, new THREE.Vector3()); return <group position={p} quaternion={q}>{children}</group>; };
const arm = (side: "L" | "R", held: Held): Arm => ({ held, sleeve: sleeveOf(CAM, side, held) });
const MINE = { color: "#a9473f", cuff: "#e6d8b8", skin: "#c79f8c" };
const L = LEVER_BOX;
const lever = (close: number) => { const m = inCam(CAM, [0.06, -0.12, -0.55], [0, 0, 0]); return <><At m={m}><M g={boxG(L.x1 - L.x0, L.h, L.d)} c="#d0a044" p={[(L.x0 + L.x1) / 2, 0, 0]} /></At><FPHand {...arm("R", { m, hand: leverGrip(close) })} {...MINE} /></>; };
const rod = (side: "L" | "R") => { const h = holdRod(CAM, 1, side); return <><At m={h.m}><Flashlight on={1} /></At>{h.arm ? <FPHand {...h.arm} {...MINE} /> : null}</>; };
const face = (grin: number) => { const p: V3 = [0, 0.02, -0.95], build = { headScale: 0.95 }; return <><Character3D position={p} height={1.7} build={build} look={{ skin: "#c4c6b0", hair: "none", hat: "cap", hatColor: "#3f566c", seed: 9 }} face={{ eyes: "closed", mouth: "flat", brows: "none", blink: false }} pose={{}} t={0} /><CreepFace position={p} height={1.7} build={build} pose={{}} seed={9} skin="#c4c6b0" grin={grin} t={0} /></>; };
const SHOTS: (() => React.ReactElement)[] = [
  () => { const m = inCam(CAM, [0, -0.03, -0.26], [-0.06, 0, 0.05]); return <><At m={m}><Phone t={1} chat={{ name: "Mum", clock: "2:14", msgs: [{ from: "me", text: "are you home?", at: 0 }, { from: "them", text: "Don't turn around.", at: 0 }] }} /></At><FPHand {...arm("L", { m, hand: phoneGrip() })} {...MINE} /></>; },
  () => lever(0), () => lever(1), () => rod("R"), () => rod("L"), () => face(0), () => face(1),
];
export const KIT_FRAMES = SHOTS.length;
export const KitSheet: React.FC = () => {
  const ready = useFonts(), f = useCurrentFrame();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#04040a" }}>
      <View mood={HALL} cam={CAM} t={0} focus={[0, 1.4, -0.6]} blur={0} sky={false}>
        <M g={boxG(6, 4, 0.1)} c="#7c3f3c" tex="plaster" p={[0, 1.5, -2.6]} cast={false} /><M g={cylG(3, 3, 0.05, 40)} c="#5a3524" tex="planks" p={[0, 0, -1]} cast={false} />
        <pointLight position={[0.6, 2.0, 0.3]} color="#ffb47a" intensity={5} distance={6} decay={2} /><pointLight position={[-0.7, 1.4, -0.2]} color="#9cc4ff" intensity={0.9} distance={3} decay={2} />
        {SHOTS[f]?.()}
      </View>
    </AbsoluteFill>
  );
};
