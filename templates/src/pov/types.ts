// What an episode gives the kit. `rig.ts` of an episode is PURE (no React, no DOM at import): the scene draws it and
// `plan/hands_check.mjs` measures it, so what is tested is what is rendered.
import type * as THREE from "three";
import type { Cam } from "../engine/core/shadows";
import type { V3 } from "../engine/types";
import type { HandGeo } from "./hands";

/** a hand and where it is (its grip frame -> world) */
export type Held = { m: THREE.Matrix4; hand: HandGeo };
export type Sleeve = { arm: THREE.BufferGeometry; cuff: THREE.Matrix4 };
export type Arm = { held: Held; sleeve: Sleeve };
/** the viewer's own arms at one moment; null = not in the picture */
export type Viewer = { right: Arm | null; left: Arm | null };
/** something solid the viewer's hands must never enter: a box (lo..hi) or an upright cylinder (r, y0..y1) in its own frame `m`.
 *  skip: "right" / "left" = that hand is not tested against it */
export type Obstacle = { name: string; m: THREE.Matrix4 } & ({ lo: V3; hi: V3 } | { r: number; y0: number; y1: number }) & { skip?: "right" | "left" };
/** what `src/episodes/<name>/rig.ts` must export */
export type EpisodeRig = { T: { end: number }; camAt: (t: number) => Cam; viewerAt: (t: number) => Viewer; obstaclesAt: (t: number) => Obstacle[]; footfalls?: () => number[] };
