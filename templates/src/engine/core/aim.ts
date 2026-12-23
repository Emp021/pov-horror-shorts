import type { V3 } from "../types";
import type { Cam } from "./shadows";
/** a lens at `from` that puts `subject` at `face` of the frame height from the top */
export const aim = (from: V3, subject: V3, fov: number, face = 0.4): Cam => {
  const d = Math.hypot(subject[0] - from[0], subject[1] - from[1], subject[2] - from[2]);
  const drop = Math.tan(((0.5 - face) * fov * Math.PI) / 180) * d;
  return { pos: from, look: [subject[0], subject[1] - drop, subject[2]], fov, roll: 0 };
};
