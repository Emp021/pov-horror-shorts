// "Maintenance": someone knocks; the man at the door is too tall for the doorframe; the landlord texts; he bends down.
import React from "react";
import { Quaternion, Vector3 } from "three";
import type { Rig } from "../../engine/char/body";
import { act, alive } from "../../engine/char/moves";
import { DUCK, LEAN, manLook, STAND, TallMan } from "../../cast/tallman";
import { M } from "../../engine/core/kit";
import type { Cam } from "../../engine/core/shadows";
import { rbox } from "../../engine/props/shared";
import type { V3 } from "../../engine/types";
import type { Episode } from "../../pov/episode";
import { camFrame, ease, FPHand } from "../../pov/fp";
import { lifeOf, mouthAt, twitchAt } from "../../pov/life";
import type { Life } from "../../pov/life";
import { HALL } from "../../pov/moods";
import { Phone } from "../../pov/phone";
import type { Chat } from "../../pov/phone";
import { DOOR, onDoor, openAt, rattleAt, turnAt } from "../../sets/apartment/door";
import { Hall } from "../../sets/apartment/Hall";
import { LIPS } from "./lips";
import { camAt, phoneAt, viewerAt } from "./rig";
import { LINES, T } from "./timing";

/** the corridor's tube: it stutters by itself, and dips as he starts to bend */
const flickAt = (t: number) => 1 - 0.55 * Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 7.1) - 0.62) / 0.38 - 0.6 * ease(t, T.bend + 0.12, T.bend + 0.2) * (1 - ease(t, T.bend + 0.36, T.bend + 0.5));

const MAN_AT: V3 = [0.03, 0, DOOR.z - 0.6];
/** the last beat: he comes at the lens */
const lungeAt = (t: number) => Math.pow(Math.min(1, Math.max(0, (t - T.lunge) / 0.27)), 1.6);
/** what makes him live (src/pov/life.ts): the mouth follows the voice, the eyes hold the viewer and drop to the phone on "texting?", and he twitches
 *  more and more. The head goes along with the voice a little */
const nerveAt = (t: number) => 0.45 + 0.5 * ease(t, T.choice, T.lunge);
const leanRig = (t: number): Rig => { const l = alive(LEAN, t * 0.6), m = mouthAt(LIPS, t).open, w = twitchAt(t, 4, nerveAt(t)), j = t > T.lunge ? 0 : w.u * (w.side ? 1 : -1); return { ...l, head: { ...l.head, nod: (l.head?.nod ?? 0) - 3.5 * m, tilt: (l.head?.tilt ?? 0) + 9 * j, yaw: (l.head?.yaw ?? 0) + 4 * j } }; };
export const manRig = (t: number) => act(t, [[0, alive(STAND, t)], [T.bend, DUCK, 0.8, 0], [T.bend + 0.7, leanRig(t), 0.85, 0.3]]);
const lifeAt = (t: number, at: V3, cam: Cam): Life => {
  if (t > T.lunge) return { open: Math.min(1, 1.6 * lungeAt(t)), wide: 1, look: [0, 0], jerk: [0, 0], squint: [0, 0] };   // the scare itself: nothing but the stare
  const phone = t > T.texting && t < T.texting + 0.9; return lifeOf(t, { lips: LIPS, seed: 4, nerve: nerveAt(t), look: manLook(at, 0, manRig(t), phone ? (camFrame(cam).toWorld(-0.06, -0.55, -0.5).toArray() as V3) : cam.pos) });
};

const CHAT: Chat = { name: "Landlord", clock: "11:42", typing: [T.typing, T.msg], msgs: [{ from: "me", text: "is maintenance coming tonight?", at: -1 }, { from: "them", text: "We don't have a maintenance man.", at: T.msg }] };
const SKIN = "#c79f8c", SLEEVE = "#a9473f", CUFF = "#e6d8b8";

const World: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const F = camFrame(cam), phone = phoneAt(t), me = viewerAt(t), L = lungeAt(t);
  const at: V3 = [MAN_AT[0] + 0.07 * L, MAN_AT[1] + 0.03 * L, MAN_AT[2] + 0.62 * L];
  const pp = new Vector3(), pq = new Quaternion();
  phone.m.decompose(pp, pq, new Vector3());
  const u = ease(t, T.bend + 0.5, T.bend + 1.4), grin = 0.7 * ease(t, T.choice - 0.35, T.choice + 0.35) + 0.3 * L;
  return (
    <>
      <Hall open={openAt(t, T)} turn={turnAt(t, T)} rattle={rattleAt(t, T)} flick={flickAt(t)} />
      {t > T.open - 0.15 ? <TallMan at={at} rig={manRig(t)} grin={grin} t={t} life={lifeAt(t, at, cam)} /> : null}
      <group position={[0.52, 0, DOOR.z - 0.75]} rotation={[0, 0.3, 0]}><M g={rbox(0.44, 0.2, 0.22, 0.015)} c="#a8332c" tex="metal" p={[0, 0.1, 0]} /><M g={rbox(0.45, 0.05, 0.23, 0.015)} c="#8a2a26" p={[0, 0.215, 0]} /><M g={rbox(0.2, 0.02, 0.025, 0.008)} c="#2a2a30" p={[0, 0.29, 0]} />{[-0.09, 0.09].map((x) => <M key={x} g={rbox(0.018, 0.06, 0.022, 0.005)} c="#2a2a30" p={[x, 0.262, 0]} />)}</group>
      {/* light on the face that leans in: the hall lamp's warmth from below left, and the phone's blue */}
      <pointLight position={[-0.42, 1.25, -2.75]} color="#ffb47a" intensity={0.5 * u * (1 - 0.55 * L)} distance={2.2} decay={2} />
      <pointLight position={F.toWorld(0, -0.05, -0.4).toArray()} color="#9cc4ff" intensity={0.16 * phone.up + 0.1 * u * (1 - 0.85 * L)} distance={2.4} decay={2} />
      <pointLight position={F.toWorld(-0.35, 0.25, 0.1).toArray()} color="#ffc08a" intensity={0.12 * (1 - 0.85 * L)} distance={1.5} decay={2} />
      {me.right ? <FPHand {...me.right} color={SLEEVE} cuff={CUFF} skin={SKIN} /> : null}
      {me.left ? <><group position={pp} quaternion={pq}><Phone chat={CHAT} t={t} /></group><FPHand {...me.left} color={SLEEVE} cuff={CUFF} skin={SKIN} /></> : null}
    </>
  );
};
export const MAINTENANCE: Episode = {
  id: "Maintenance",
  end: T.end,
  mood: HALL,
  camAt,
  viewerAt,
  World,
  lines: LINES,
  colors: { you: "#7fd4ff", man: "#ffb03a", monster: "#ff4a3d" },
  muffled: (l) => l.who === "man" && l.a < T.open,
  tag: { n: 1, until: T.tag, y: 380 }, // below the headphone notice (plan/headphones.py)
  choice: { at: T.choice, ask: "What do you do?", a: "Lock it. Call 911.", b: "Let him in." },
  black: T.dark,
  // a real focus pull: the distance glides (in 1/m, like a lens) between the doorway and the phone
  focus: (t) => { const u = phoneAt(t).up; return { dist: 1 / (u / 0.45 + (1 - u) / Math.abs(camAt(t).pos[2] - DOOR.z)), blur: 0.8 + u }; },
  movers: (t) => [onDoor(openAt(t, T), 0.9, 1.1, 0).toArray() as V3, [0, 1.6, -3.1 + 0.62 * lungeAt(t)], [0, 2.4 - 0.75 * ease(t, T.bend, T.bend + 1.4), -4.3 + 1.1 * ease(t, T.bend + 0.4, T.bend + 1.5)]],
};
