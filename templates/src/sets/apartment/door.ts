// The apartment door, in numbers: shared by the set (what is drawn), the hand (what it grips) and the check (what it must not enter).
import * as THREE from "three";
import { leverTurn, move, rot } from "../../pov/acts";
import { ease } from "../../pov/fp";
import { BOLT_BOX, LEVER_BOX } from "../../pov/hands";
import type { Obstacle } from "../../pov/types";

/** metres. The viewer walks toward -z; the door is hinged on the left and opens inward */
export const DOOR = { z: -4, w: 0.92, h: 2.04, hinge: -0.46, handle: 0.835, handleY: 1.02, gap: 0.012 };
export type DoorTimes = { knocks: number[]; open: number; opened: number };
export const openAt = (t: number, T: DoorTimes) => (ease(t, T.open, T.opened) * 86 * Math.PI) / 180;
export const rattleAt = (t: number, T: DoorTimes) => T.knocks.reduce((s, k) => s + (t >= k ? Math.exp(-(t - k) * 26) * Math.sin((t - k) * 95) : 0), 0) * 0.006;
export const turnAt = (t: number, T: DoorTimes) => leverTurn(t, T.open);
/** the door at one moment: open and turn in radians, rattle = a small shake, bolt 0 open .. 1 locked */
export type DoorState = { open: number; turn?: number; rattle?: number; bolt?: number };
export const leafAt = (d: DoorState) => move(DOOR.hinge, 0, DOOR.z + 0.005).multiply(rot(0, -d.open - (d.rattle ?? 0), 0));
export const leverAt = (d: DoorState) => leafAt(d).multiply(move(DOOR.handle, DOOR.handleY, 0.0225 + 0.062)).multiply(rot(0, 0, d.turn ?? 0));
export const BOLT_Y = 1.2;
/** the deadbolt's thumb turn: upright = open, across = locked */
export const boltAt = (d: DoorState) => leafAt(d).multiply(move(DOOR.handle, BOLT_Y, 0.052)).multiply(rot(0, 0, (-(d.bolt ?? 0) * Math.PI) / 2));
/** a palm flat on the leaf: u metres from the hinge, y up; tilt = the fingers' lean (radians) */
export const palmOn = (d: DoorState, u: number, y: number, tilt = 0) => leafAt(d).multiply(move(u, y, 0.0345)).multiply(rot(0, 0, tilt));
const stateOf = (t: number, T: DoorTimes): DoorState => ({ open: openAt(t, T), rattle: rattleAt(t, T), turn: turnAt(t, T) });
export const doorMatrix = (t: number, T: DoorTimes) => leafAt(stateOf(t, T));
export const leverMatrix = (t: number, T: DoorTimes) => leverAt(stateOf(t, T));
/** a point on the door leaf's room side: u metres from the hinge, y up, n metres proud; a = opening angle (radians) */
export const onDoor = (a: number, u: number, y: number, n: number) => new THREE.Vector3(DOOR.hinge + u * Math.cos(a) - n * Math.sin(a), y, DOOR.z + 0.03 + u * Math.sin(a) + n * Math.cos(a));
/** everything of the door and the hallway a hand could enter */
export const doorObstacles = (d: DoorState): Obstacle[] => {
  const D = leafAt(d), I = new THREE.Matrix4(), L = LEVER_BOX, B = BOLT_BOX, z0 = DOOR.z - 0.08, z1 = DOOR.z + 0.1;
  return [
    { name: "door handle", m: leverAt(d), lo: [L.x0, -L.h / 2, -L.d / 2], hi: [L.x1, L.h / 2, L.d / 2] },
    { name: "door", m: D, lo: [0.006, 0, -0.0225], hi: [DOOR.w - 0.006, DOOR.h, 0.0225] },
    ...[0.23, 0.69].flatMap((x) => [[1.5, 0.72], [0.48, 0.62]].map(([y, h]): Obstacle => ({ name: "door panel", m: D, lo: [x - 0.16, y - h / 2 - 0.025, -0.0345], hi: [x + 0.16, y + h / 2 + 0.025, 0.0345] }))),
    { name: "door lock", m: D.clone().multiply(move(DOOR.handle, BOLT_Y, 0.032)).multiply(rot(Math.PI / 2, 0, 0)), r: 0.026, y0: -0.01, y1: 0.01 },
    { name: "thumb turn", m: boltAt(d), lo: [-B.x, -B.y, -B.z], hi: [B.x, B.y, B.z] },
    { name: "door wall", m: I, lo: [0.458, 0, z0], hi: [1.2, 2.6, z1] }, { name: "door wall", m: I, lo: [-1.2, 0, z0], hi: [-0.458, 2.6, z1] },
    { name: "side wall", m: I, lo: [0.81, 0, -4], hi: [1.2, 2.6, 2] }, { name: "side wall", m: I, lo: [-1.2, 0, -4], hi: [-0.81, 2.6, 2] },
  ];
};
export const hallObstacles = (t: number, T: DoorTimes): Obstacle[] => doorObstacles(stateOf(t, T));
/** the bathroom door at the far end of the hall (the viewer turns round to it). Its own frame: the wall at z = 0, the hall on
 *  +z, the bathroom on -z; `BATH.z` is where that wall stands in the world, turned to face the front door */
export const BATH = { z: 2.2, w: 0.8, h: 2.0, hinge: -0.4, handle: 0.72, handleY: 1.02, /** half the room's width */ W: 0.95, /** its depth */ D: 2.55, H: 2.5, mirror: { z: -1.2, y: 1.5, w: 0.86, h: 0.92 }, tub: 1.8 };
/** a point of the bathroom's frame in the world */
export const bathToWorld = (x: number, y: number, z: number): [number, number, number] => [-x, y, BATH.z - z];
export const bathObstacles = (open: number): Obstacle[] => {
  const F = move(0, 0, BATH.z).multiply(rot(0, Math.PI, 0));
  return [
    { name: "bathroom door", m: F.clone().multiply(move(BATH.hinge, 0, -0.02)).multiply(rot(0, open, 0)), lo: [0.004, 0, -0.02], hi: [BATH.w - 0.004, BATH.h, 0.02] },
    { name: "bathroom wall", m: F, lo: [0.4, 0, -0.07], hi: [0.95, 2.6, 0.07] }, { name: "bathroom wall", m: F, lo: [-0.95, 0, -0.07], hi: [-0.4, 2.6, 0.07] },
    { name: "mirror wall", m: F, lo: [BATH.W, 0, -2.6], hi: [1.2, 2.6, -0.07] },
  ];
};
