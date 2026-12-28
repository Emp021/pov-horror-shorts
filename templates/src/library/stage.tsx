// THE HORROR LIBRARY: any room, any monster, any scare, put together in one line. Every measure comes from the finished stories.
//   <Stage room="bathroom" who="tallman" spot="near" t={t} />                                    he stands at the lens in the bathroom
//   <Stage room="hallway" who="tallman" spot="far" scare={{ name: "closer", at: 2 }} t={t} />    every time the light dies he is nearer
// Every new story brings its own NEW monster and NEW places: add them here when the story is finished. Old ones come back only for a sequel.
// A room gives the lens, the light and the places where a face can be; a monster gives its poses; a scare moves it and the light. A story's own
// Episode.tsx may start from <Stage> and replace piece by piece. Look at all of it: composition LibrarySheet; plan/library.py makes the page to browse.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FOLD, MAN, TALL, TallMan } from "../cast/tallman";
import type { Build } from "../engine/char/family";
import { buildOf } from "../engine/char/family";
import { headCenter, skeletonOf } from "../engine/char/body";
import type { Rig } from "../engine/char/body";
import { layoutOf } from "../engine/char/skeleton";
import { useFonts } from "../engine/core/frame";
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/shadows";
import { View } from "../engine/core/View";
import type { V3 } from "../engine/types";
import type { Life } from "../pov/life";
import { HALL } from "../pov/moods";
import { Bathroom } from "../sets/apartment/Bathroom";
import { Hall } from "../sets/apartment/Hall";

const PI = Math.PI, cl = (x: number) => Math.min(1, Math.max(0, x)), sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
export type Spot = "far" | "near";
export type Room = { label: string; mood: MoodPreset; cam: Cam; /** where the middle of a face goes; far = the feet stand on the floor there */ far: V3; near: V3; /** the way a monster faces */ yaw: number; /** the light on the face */ glow: string; k: number; View: React.FC<{ t: number; lamp: number }> };
export const ROOMS = {
  hallway: { label: "Hallway, the front door open", mood: HALL, cam: { pos: [0, 1.512, -2.3], look: [0.02, 1.46, -4.3], fov: 66 }, far: [0.05, 1.6, -4.75], near: [0.04, 1.5, -3.35], yaw: 0, glow: "#ffb47a", k: 0.55, View: ({ lamp }) => <Hall open={1.75} turn={0} rattle={0} flick={lamp} lamp={0.7 * lamp} feet={false} /> },
  bathroom: { label: "Bathroom", mood: HALL, cam: { pos: [0.016, 1.514, 1.985], look: [-0.02, 1.38, 3.97], fov: 66 }, far: [0.0, 1.5, 3.75], near: [0.0, 1.48, 2.95], yaw: PI, glow: "#ffe6c0", k: 0.42, View: ({ t, lamp }) => <><Hall open={0} turn={0} rattle={0} flick={1} bolt={1} lamp={0.2} feet={false} /><Bathroom t={t} open={1.9} on={0.62 * lamp} curtain={1} /></> },
} satisfies Record<string, Room>;
export type RoomName = keyof typeof ROOMS;

type Draw = { at: V3; yaw: number; rig: Rig; t: number; /** 0 = still pretends .. 1 = shows what it is */ evil: number; life?: Life };
export type Monster = { label: string; height: number; build?: Partial<Build>; /** waiting, standing before you, coming for you */ calm: Rig; near: Rig; grab: Rig; El: React.FC<Draw>; note?: string };
export const MONSTERS = {
  tallman: { label: "The Maintenance Man", height: TALL, build: MAN.build, calm: FOLD, near: { ...FOLD, head: { nod: 0, tilt: 16, level: 1 } }, grab: { ...FOLD, head: { nod: -6, tilt: 10, level: 1 } }, El: ({ at, yaw, rig, t, evil, life }) => <TallMan at={at} yaw={yaw} rig={rig} grin={evil} t={t} life={life} /> },
} satisfies Record<string, Monster>;
export type MonsterName = keyof typeof MONSTERS;
/** the feet that put the middle of its head at `head`; floor = the feet stay on the floor, whatever height that gives the head */
export const standAt = (m: Monster, head: V3, yaw: number, rig: Rig, floor = false): V3 => { const l = layoutOf(buildOf(m.build)), h = headCenter(skeletonOf({ rig }, l), l), c = Math.cos(yaw), n = Math.sin(yaw), H = m.height; return [head[0] - H * (h.x * c + h.z * n), floor ? 0 : head[1] - H * h.y, head[2] - H * (h.z * c - h.x * n)]; };

/** what a scare does at u seconds after it starts: k 0..1 = how far it has come from its spot to the lens, side/rise = metres off its place, lamp = the light, evil = the face */
export type Beat = { k: number; side: number; rise: number; lamp: number; evil: number; grab: boolean; gone?: boolean };
const still: Beat = { k: 0, side: 0, rise: 0, lamp: 1, evil: 0.4, grab: false };
export const SCARES: Record<string, { label: string; seconds: number; f: (u: number) => Beat }> = {
  stare: { label: "Stands and looks at you; the smile grows", seconds: 3, f: (u) => ({ ...still, evil: sm(u / 2.6) }) },
  lunge: { label: "Comes at the lens in a quarter of a second", seconds: 1, f: (u) => ({ ...still, k: u < 0.35 ? 0 : cl((u - 0.35) / 0.27) ** 1.6, evil: u < 0.35 ? 0.5 : 1, grab: u > 0.35 }) },
  closer: { label: "The light dies; each time it is nearer", seconds: 3.6, f: (u) => { const n = Math.floor(u / 1.1), d = u - n * 1.1, dark = n > 0 && d < 0.24; return { ...still, k: Math.min(3, n) * 0.27, lamp: dark ? 0 : 1, evil: 0.25 + 0.25 * Math.min(3, n), grab: n >= 3 }; } },
  peer: { label: "Slides in from the side and stops", seconds: 2, f: (u) => ({ ...still, side: 0.75 * (1 - sm(u / 1.1)), evil: 0.3 + 0.7 * sm((u - 1.1) / 0.5) }) },
  rise: { label: "Comes up from below, eyes first", seconds: 2, f: (u) => ({ ...still, rise: -0.7 * (1 - sm(u / 1.5)), evil: 0.7 }) },
  gone: { label: "The light blinks, and nobody is there", seconds: 1.6, f: (u) => ({ ...still, lamp: u > 0.7 && u < 0.92 ? 0 : 1, gone: u > 0.8 }) },
};
export type StageProps = { room: RoomName; who?: MonsterName; spot?: Spot; t: number; evil?: number; scare?: { name: keyof typeof SCARES; at: number }; life?: Life; cam?: Cam; children?: React.ReactNode };
/** the 3D part: put it inside a <View> (an episode's World), or use <StageView> */
export const Stage: React.FC<StageProps> = ({ room, who, spot = "near", t, evil, scare, life, cam, children }) => {
  const R: Room = ROOMS[room], M: Monster | null = who ? MONSTERS[who] : null, b = scare && t >= scare.at ? SCARES[scare.name].f(t - scare.at) : { ...still, evil: evil ?? (spot === "far" ? 0 : 0.6) }, C = cam ?? R.cam, P = R[spot], lens = C.pos, c = Math.cos(R.yaw), n = Math.sin(R.yaw);
  const head: V3 = [0, 1, 2].map((i) => P[i] + (lens[i] + [0.3 * n, 0, 0.3 * c][i] * -1 - P[i]) * b.k * (i === 1 ? 1 : 0.86)) as V3; head[0] += b.side * c; head[2] -= b.side * n; head[1] += b.rise;
  const rig = M ? (b.grab ? M.grab : spot === "far" && b.k < 0.1 ? M.calm : M.near) : null, onFloor = spot === "far" && b.k < 0.1 && b.rise === 0, e = evil ?? b.evil, at = M && rig ? standAt(M, head, R.yaw, rig, onFloor) : null, El = M?.El, V = R.View, y = onFloor && M && rig ? M.height * headCenter(skeletonOf({ rig }, layoutOf(buildOf(M.build))), layoutOf(buildOf(M.build))).y : head[1];
  return <><V t={t} lamp={b.lamp} />{El && at && rig && !b.gone ? <><El at={at} yaw={R.yaw} rig={rig} t={t} evil={e} life={life} /><pointLight position={[head[0] + 0.55 * n - 0.12 * c, y - 0.24, head[2] + 0.55 * c + 0.12 * n]} color={R.glow} intensity={R.k * b.lamp * (1 - 0.55 * b.k)} distance={2.3} decay={2} /></> : null}{children}</>;
};
export const StageView: React.FC<StageProps & { width?: number; height?: number }> = ({ width = 1080, height = 1920, ...o }) => { const R: Room = ROOMS[o.room], C = o.cam ?? R.cam, P = R[o.spot ?? "near"], d = Math.hypot(P[0] - C.pos[0], P[1] - C.pos[1], P[2] - C.pos[2]); return <View mood={R.mood} cam={C} t={o.t} focus={o.who ? [P[0], P[1], P[2]] : C.look} blur={d < 1 ? 0.5 : 0.3} sky={false} width={width} height={height}><Stage {...o} /></View>; };

const RL = Object.keys(ROOMS) as RoomName[], ML = Object.keys(MONSTERS) as MonsterName[];
/** every room empty, then every monster in every room */
export const SHEET: { room: RoomName; who?: MonsterName; spot: Spot }[] = [...RL.map((room) => ({ room, spot: "near" as const })), ...ML.flatMap((who) => RL.map((room) => ({ room, who, spot: "near" as const }))), ...ML.map((who, i) => ({ room: RL[i % RL.length], who, spot: "far" as const }))];
export const LibrarySheet: React.FC = () => { const ready = useFonts(), s = SHEET[useCurrentFrame()]; return ready && s ? <AbsoluteFill style={{ backgroundColor: "#04040a" }}><StageView {...s} t={2} /></AbsoluteFill> : null; };
/** the six scares, five moments of each */
const MOMENTS: Record<string, number[]> = { stare: [0, 0.8, 1.4, 2, 2.8], lunge: [0.1, 0.42, 0.5, 0.56, 0.63], closer: [0.5, 1.2, 1.8, 2.8, 3.5], peer: [0.15, 0.45, 0.7, 1, 1.7], rise: [0.1, 0.5, 0.8, 1.1, 1.6], gone: [0.2, 0.6, 0.8, 1, 1.5] };
export const SCARE_SHOW: { name: keyof typeof SCARES; room: RoomName; who: MonsterName; spot: Spot; u: number[] }[] = Object.entries(MOMENTS).map(([name, u], i) => ({ name, u, room: RL[i % RL.length], who: ML[i % ML.length], spot: name === "peer" || name === "rise" ? "near" : "far" }));
export const ScareSheet: React.FC = () => { const ready = useFonts(), f = useCurrentFrame(), s = SCARE_SHOW[Math.floor(f / 5)]; return ready && s ? <AbsoluteFill style={{ backgroundColor: "#04040a" }}><StageView room={s.room} who={s.who} spot={s.spot} scare={{ name: s.name, at: 0 }} t={s.u[f % 5]} /></AbsoluteFill> : null; };
