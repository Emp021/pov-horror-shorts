// Every thing of objects.ts in the viewer's hand, two pictures each: as the viewer sees it, and from the other side. Look here after changing autogrip.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { boxG, M } from "../engine/core/kit";
import { useFonts } from "../engine/core/frame";
import type { Cam } from "../engine/core/shadows";
import { View } from "../engine/core/View";
import { inCam } from "./acts";
import { gripOf, solidGeo } from "./autogrip";
import type { Solid } from "./autogrip";
import { FPHand, sleeveOf } from "./fp";
import { HALL } from "./moods";
import { THINGS } from "./objects";
import type { Thing } from "./objects";

const CAM: Cam = { pos: [0, 1.5, 0], look: [0, 1.5, -2], fov: 40, roll: 0 }, MINE = { color: "#a9473f", cuff: "#e6d8b8", skin: "#c79f8c" };
export const Part: React.FC<{ s: Solid; m: THREE.Matrix4; c: string }> = ({ s, m, c }) => { const g = React.useMemo(() => solidGeo(s), [s]), p = new THREE.Vector3(), q = new THREE.Quaternion(); m.clone().multiply(g.m).decompose(p, q, new THREE.Vector3()); return <group position={p} quaternion={q}><M g={g.geo} c={c} /></group>; };
const LIST = Object.values(THINGS); export const GRIP_FRAMES = LIST.length * 2;
const Held: React.FC<{ t: Thing; back: boolean }> = ({ t, back }) => {
  const m = inCam(CAM, [0, -0.02, -0.5], [0.12, back ? Math.PI * 0.86 : -0.25, 0]), hand = gripOf(t.solids, t.hold);
  return <>{t.solids.map((s, i) => <Part key={i} s={s} m={m} c={t.colors?.[i] ?? "#8a8f98"} />)}<FPHand held={{ m, hand }} sleeve={sleeveOf(CAM, "R", { m, hand })} {...MINE} /></>;
};
export const GripSheet: React.FC = () => {
  const ready = useFonts(), f = useCurrentFrame(); if (!ready) return null;
  return <AbsoluteFill style={{ backgroundColor: "#04040a" }}><View mood={HALL} cam={CAM} t={0} focus={[0, 1.48, -0.5]} blur={0} sky={false} width={1080} height={1080}><M g={boxG(6, 4, 0.1)} c="#7c3f3c" tex="plaster" p={[0, 1.5, -2.6]} cast={false} /><pointLight position={[0.6, 2.0, 0.3]} color="#ffb47a" intensity={6} distance={6} decay={2} /><pointLight position={[-0.6, 1.5, 0.1]} color="#cfe0ff" intensity={1.6} distance={3} decay={2} /><Held t={LIST[Math.floor(f / 2)]} back={f % 2 === 1} /></View></AbsoluteFill>;
};

/** the hand takes one thing after the other: it lands open, closes, lifts */
const SHOW = ["mug", "candle", "bottle", "book", "hammer", "ball", "knife", "key"], EACH = 34; export const TAKE_FRAMES = SHOW.length * EACH;
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const takeAt = (f: number) => { const u = f / EACH; return { come: 1 - sm(u / 0.36), close: sm((u - 0.34) / 0.26), lift: sm((u - 0.62) / 0.3) }; };
export const GripTake: React.FC = () => {
  const ready = useFonts(), n = useCurrentFrame(); if (!ready) return null;
  const t = THINGS[SHOW[Math.floor(n / EACH)]], a = takeAt(n % EACH), m = inCam(CAM, [0, -0.05 + 0.03 * a.lift, -0.5 + 0.02 * a.lift], [0.1 + 0.1 * a.lift, 0.55 - 0.35 * a.lift, 0]), hand = gripOf(t.solids, { ...t.hold, close: a.close }), F = new THREE.Vector3(...t.hold.from).normalize(), B = hand.back;
  const h = m.clone().multiply(new THREE.Matrix4().makeTranslation(...(F.multiplyScalar(0.05 * a.come).addScaledVector(B, 0.12 * a.come * a.come).toArray())));
  return <AbsoluteFill style={{ backgroundColor: "#04040a" }}><View mood={HALL} cam={CAM} t={0} focus={[0, 1.48, -0.5]} blur={0} sky={false} width={1080} height={1080}><M g={boxG(6, 4, 0.1)} c="#7c3f3c" tex="plaster" p={[0, 1.5, -2.6]} cast={false} /><pointLight position={[0.6, 2.0, 0.3]} color="#ffb47a" intensity={6} distance={6} decay={2} /><pointLight position={[-0.6, 1.5, 0.1]} color="#cfe0ff" intensity={1.6} distance={3} decay={2} />{t.solids.map((s, i) => <Part key={i} s={s} m={m} c={t.colors?.[i] ?? "#8a8f98"} />)}<FPHand held={{ m: h, hand }} sleeve={sleeveOf(CAM, "R", { m: h, hand })} {...MINE} /></View></AbsoluteFill>;
};
