// Where the viewer's head and hands are at time t. Pure: Episode.tsx draws it, plan/hands_check.mjs measures it.
import type { Cam } from "../../engine/core/shadows";
import { holdPhone, openByLever } from "../../pov/acts";
import { ease, footfallsOf, headCam } from "../../pov/fp";
import type { HeadKey } from "../../pov/fp";
import { PHONE_BOX } from "../../pov/hands";
import type { Obstacle, Viewer } from "../../pov/types";
import { hallObstacles, leverMatrix } from "../../sets/apartment/door";
import { T } from "./timing";

export { T };
const B = T.bend, o = T.open;
/** he stops to answer, then goes to the door; steps back as it opens; looks up for a face; looks down at the phone; recoils */
const HEAD: HeadKey[] = [
  { t: 0, x: 0.05, z: -0.7, pitch: -2, yaw: 0 }, { t: 1.35, x: 0.03, z: -1.0, pitch: -1, yaw: -1 }, { t: 1.75, x: 0.03, z: -1.0, pitch: -1, yaw: 0 },
  { t: o - 0.35, x: 0.12, z: -3.18, pitch: -15, yaw: 6 }, { t: o + 0.05, x: 0.12, z: -3.18, pitch: -14, yaw: 6 },
  { t: T.opened, x: 0.06, z: -2.62, pitch: 2, yaw: 0 }, { t: o + 2.25, x: 0.05, z: -2.62, pitch: 12, yaw: 0 }, { t: T.buzz - 0.05, x: 0.05, z: -2.62, pitch: 11, yaw: 0 }, { t: T.up + 0.5, x: 0.04, z: -2.6, pitch: -5, yaw: 0 },
  { t: B + 0.7, x: 0.04, z: -2.6, pitch: -4, yaw: 0 }, { t: B + 1.5, x: 0.0, z: -2.3, pitch: -2, yaw: 1 }, { t: T.lunge, x: 0.0, z: -2.34, pitch: -2, yaw: 1 }, { t: T.lunge + 0.3, x: 0.1, z: -2.3, pitch: 3, yaw: 6, roll: -5 }, { t: T.end, x: 0.1, z: -2.3, pitch: 3, yaw: 6, roll: -5 },
];
const fear = (t: number) => ease(t, o + 0.95, o + 2.55) * 0.5 + ease(t, B + 0.4, B + 1.2) * 0.5;
export const camAt = (t: number): Cam => headCam(HEAD, t, { fear });
export const phoneAt = (t: number) => holdPhone(camAt(t), t, T.up, T.down, [T.buzz, T.buzz + 0.28, T.msg, T.msg + 0.28]);
export const viewerAt = (t: number): Viewer => ({ right: openByLever(camAt(t), t, leverMatrix(t, T), T.reach, T.open), left: phoneAt(t).arm });
export const obstaclesAt = (t: number): Obstacle[] => {
  const P = PHONE_BOX;
  return [...hallObstacles(t, T), { name: "phone", m: phoneAt(t).m, lo: [-P.w / 2, -P.h / 2, -P.d / 2], hi: [P.w / 2, P.h / 2, P.d / 2], skip: "right" }];
};
export const footfalls = () => footfallsOf(HEAD, T.lunge);
