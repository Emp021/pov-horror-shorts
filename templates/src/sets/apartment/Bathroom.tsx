// The bathroom at the far end of the hall, in its own frame (see BATH in door.ts): the viewer comes in along -z. Tiles, a tub
// behind a curtain, a sink, water on the floor. The mirror is a hole in the wall with a mirrored copy of the room behind it:
// whatever is not put into `reflected` has no reflection.
import React from "react";
import * as THREE from "three";
import { boxG, canvasTex, coreMat, cylG, M, sphG, torG } from "../../engine/core/kit";
import { GlowSprite } from "../../engine/mat/glow";
import { toonMaterial } from "../../engine/mat/materials";
import { mulberry } from "../../engine/mat/paint";
import { lathe, rbox } from "../../engine/props/shared";
import type { V3 } from "../../engine/types";
import { BATH } from "./door";
import { Lever, Paper } from "./Hall";

const { W, D, H } = BATH, Z1 = -(D + 0.07), T = 0.15; // T = one wall tile
const tiles = (key: string, cols: string[], grout: string, n = 4) => toonMaterial({ color: "#ffffff", mapping: "uv", bump: 0, map: (() => { const t = canvasTex("bathtile" + key, 1024, 1024, (g, w) => {
  const r = mulberry(5), s = w / n; g.fillStyle = grout; g.fillRect(0, 0, w, w);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const c = cols[(i + j) % cols.length], x = i * s + 5, y = j * s + 5, k = s - 10; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, k, k, 14); g.fill();
    g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "20,40,40"},${0.03 + 0.07 * r()})`; g.fill();
    g.strokeStyle = "rgba(255,255,255,.32)"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(x + 18, y + k * 0.42); g.lineTo(x + 18, y + 18); g.lineTo(x + k * 0.42, y + 18); g.stroke();
    if (r() > 0.72) { g.strokeStyle = "rgba(60,50,40,.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + r() * k, y); g.lineTo(x + r() * k, y + k * 0.5); g.lineTo(x + r() * k, y + k); g.stroke(); }
  }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() });
const WALLT = () => tiles("w", ["#a9c4ba", "#a2beb5", "#b0c9bf"], "#5d736c"), FLOORT = () => tiles("f", ["#d2d6c8", "#33484a"], "#3c4644");
const geos = new Map<string, THREE.BufferGeometry>();
/** a tiled plane whose joints line up with its neighbours: u0, v0 = where it starts, metres */
const Tiled: React.FC<{ w: number; h: number; p: V3; r?: V3; u0?: number; v0?: number; floor?: boolean }> = ({ w, h, p, r, u0 = 0, v0 = 0, floor }) => {
  const s = (floor ? 0.2 : T) * 4, k = [w, h, u0, v0, s].map((x) => x.toFixed(3)).join("|");
  let g = geos.get(k);
  if (!g) { g = new THREE.PlaneGeometry(w, h); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u0 + u.getX(i) * w) / s, (v0 + u.getY(i) * h) / s); geos.set(k, g); }
  return <mesh geometry={g} material={floor ? FLOORT() : WALLT()} position={p} rotation={r} receiveShadow />;
};
const ENAMEL = "#dfe4dc", CHROME = "#9fb0b4", PAINT = "#5f7a72", TILE_H = 1.65;

/** the curtain: 0 = closed, 1 = pushed to the left; the shape of someone behind it is on the cloth */
const Curtain: React.FC<{ open: number; t: number; who: number }> = ({ open, t, who }) => {
  const g = React.useMemo(() => {
    const nx = 150, ny = 14, x0 = -W + 0.03, x1 = W - 0.03 + (-W + 0.42 - (W - 0.03)) * open, amp = 0.014 + 0.04 * open, P = new Float32Array((nx + 1) * (ny + 1) * 3), U = new Float32Array((nx + 1) * (ny + 1) * 2), ix: number[] = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const u = i / nx, v = j / ny, k = j * (nx + 1) + i;
      P[3 * k] = x0 + (x1 - x0) * u + 0.006 * Math.sin(u * 40 + v * 2) * v; P[3 * k + 1] = 1.985 - 1.93 * v; P[3 * k + 2] = amp * (1 + 0.5 * v) * Math.sin(u * 13 * Math.PI * 2 + 0.6 * Math.sin(v * 3)) + 0.012 * v * Math.sin(t * 1.3 + u * 5);
      U[2 * k] = u; U[2 * k + 1] = 1 - v;
      if (i < nx && j < ny) ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2);
    }
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.BufferAttribute(P, 3)); o.setAttribute("uv", new THREE.BufferAttribute(U, 2)); o.setIndex(ix); o.computeVertexNormals(); return o;
  }, [open, open > 0 && open < 1 ? t : Math.round(t * 30)]);
  React.useEffect(() => () => g.dispose(), [g]);
  const map = canvasTex("bathcurtain" + who, 1024, 1024, (c, w, h) => {
    c.fillStyle = "#b9c4ac"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(92,128,120,.5)"; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = (i + 0.5 + (j % 2) * 0.5) / 9, y = (j + 0.5) / 9; if (who && Math.abs(x - 0.66) < 0.15 && y > 0.2) continue; c.beginPath(); c.arc(x * w, y * h, 17, 0, 7); c.fill(); }
    const m = c.createLinearGradient(0, h * 0.72, 0, h); m.addColorStop(0, "rgba(54,62,40,0)"); m.addColorStop(1, "rgba(44,50,34,.85)"); c.fillStyle = m; c.fillRect(0, 0, w, h);
    if (who) { c.filter = "blur(16px)"; c.fillStyle = "rgba(18,26,30,.8)"; c.beginPath(); c.ellipse(w * 0.66, h * 0.32, w * 0.062, h * 0.068, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.56, h); c.quadraticCurveTo(w * 0.54, h * 0.47, w * 0.615, h * 0.405); c.lineTo(w * 0.705, h * 0.405); c.quadraticCurveTo(w * 0.78, h * 0.47, w * 0.76, h); c.fill(); c.filter = "none"; }
  });
  return (
    <group position={[0, 0, -BATH.tub + 0.07]}>
      <mesh geometry={g} material={toonMaterial({ color: "#ffffff", map, mapping: "uv", bump: 0, side: THREE.DoubleSide })} castShadow receiveShadow />
      <M g={cylG(0.012, 0.012, W * 2, 12)} c={CHROME} p={[0, 2.03, 0]} r={[0, 0, Math.PI / 2]} />
      {Array.from({ length: 11 }, (_, i) => <mesh key={i} geometry={torG(0.024, 0.0035)} material={toonMaterial({ color: CHROME })} position={[-W + 0.05 + (W * 2 - 0.1 - (W * 2 - 0.47) * open) * (i / 10), 2.016, 0]} rotation={[0, Math.PI / 2, 0]} userData={{ outline: false }} />)}
    </group>
  );
};
/** the water on the floor: it moves a little and carries the torch's glint */
const wet = new THREE.MeshStandardMaterial({ color: "#0c1d20", roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.5, depthWrite: false });
const WetFloor: React.FC<{ t: number; drops: V3[] }> = ({ t, drops }) => {
  const g = React.useMemo(() => { const o = new THREE.PlaneGeometry(W * 2, BATH.tub - 0.09, 72, 66); o.rotateX(-Math.PI / 2); return o; }, []);
  React.useEffect(() => () => g.dispose(), [g]);
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute, zc = -(BATH.tub + 0.05) / 2;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); let dx = 0.05 * Math.cos(x * 9 + t * 1.6 + Math.sin(z * 5)) + 0.04 * Math.cos(x * 17 - t * 2.1 + z * 6), dz = 0.05 * Math.cos(z * 11 - t * 1.3 + Math.sin(x * 6)) + 0.04 * Math.sin(z * 19 + t * 1.9 + x * 4);
    for (const d of drops) { const ex = x - d[0], ez = z + zc - d[2], q = Math.hypot(ex, ez) + 1e-3, ph = (t % 1.1) / 1.1, a = 0.5 * Math.exp(-(((q - 0.05 - 0.55 * ph) / 0.05) ** 2)) * (1 - ph); dx += (a * ex) / q; dz += (a * ez) / q; }
    n.setXYZ(i, -dx, 1, -dz);
  }
  n.needsUpdate = true;
  return <mesh geometry={g} material={wet} position={[0, 0.006, zc]} userData={{ outline: false, solid: false }} />;
};
/** water that comes out under the door along the floor: k = how far (1 = about 0.75 m), light = the lamp behind the door, 0..1.
 *  It leaves the gap at the gap's own width, then spreads in lobes; the light under the door lies on it in broken, moving bands */
const SEEP = { gap: 0.33, n: 120, spots: [[-0.44, 0.63, 0.034, 0.72], [0.5, 0.52, 0.026, 0.6], [0.33, 0.79, 0.02, 0.86]] as const };
const seepEdge = (a: number, k: number, t: number, grow: number): [number, number] => {
  const s = Math.sin(a), c = Math.cos(a), lobe = 1 + 0.13 * Math.sin(a * 5.2 + 0.5) + 0.07 * Math.sin(a * 11 + 2.1) + 0.012 * Math.sin(t * 2.6 + a * 9);
  const z = 0.72 * k * Math.pow(s, 0.8) * lobe, side = c < 0 ? -1 : 1;
  return [c * (SEEP.gap + 0.5 * k * Math.pow(s, 0.72) * lobe) + side * 0.03 * k * Math.sin(z * 19 + (side < 0 ? 0.4 : 2.6)) * Math.min(1, z / 0.12) + grow * c, z + grow * s];
};
const Seep: React.FC<{ k: number; t: number; light: number }> = ({ k, t, light }) => {
  const g = React.useMemo(() => {
    const flat = (P: number[], ix: number[]) => { const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); o.setIndex(ix); o.computeVertexNormals(); return o; };
    const disc = (P: number[], ix: number[], x: number, z: number, rx: number, rz: number, wob = 0) => { const o = P.length / 3, m = 28; P.push(x, 0, z); for (let i = 0; i <= m; i++) { const a = (i / m) * Math.PI * 2, r = 1 + wob * Math.sin(a * 3 + x * 9); P.push(x + rx * r * Math.cos(a), 0, z + rz * r * Math.sin(a)); if (i < m) ix.push(o, o + 2 + i, o + 1 + i); } };
    const body = (grow: number) => {
      const P: number[] = [0, 0, 0], ix: number[] = [];
      for (let i = 0; i <= SEEP.n; i++) { const a = (i / SEEP.n) * Math.PI, [x, z] = seepEdge(a, k, t, grow * (0.6 + 0.5 * Math.sin(a * 7 + 1))); P.push(x, 0, z); if (i < SEEP.n) ix.push(0, i + 2, i + 1); }
      for (const [x, z, r, from] of SEEP.spots) { const u = Math.min(1, Math.max(0, (k - from) / 0.14)); if (u > 0) disc(P, ix, x, z, r * u + grow * 0.7, r * u * 0.8 + grow * 0.7, 0.12); }
      return flat(P, ix);
    };
    const P: number[] = [], ix: number[] = [], reach = 0.62 * k;
    for (let j = 0; j < 8; j++) { const z = 0.025 + 0.062 * j + 0.004 * Math.sin(t * 2.1 + j * 1.7), left = 1 - z / Math.max(0.03, reach); if (left <= 0.04) break; const w = 0.27 * (1 - 0.075 * j) * Math.min(1, left * 2.2) * (0.8 + 0.2 * Math.sin(t * 1.7 + j * 2.4)); disc(P, ix, 0.035 * Math.sin(j * 2.3 + t * 1.1), z, w, (0.013 - 0.0008 * j) * Math.min(1, left * 3)); }
    return [body(0), body(0.014), flat(P, ix)];
  }, [k, t]);
  React.useEffect(() => () => g.forEach((o) => o.dispose()), [g]);
  const q = Math.round((0.25 + 0.75 * light) * 20) / 20;
  return <group position={[0, 0.006, 0.03]} userData={{ solid: false }}><mesh geometry={g[1]} material={coreMat("#6fa3b4", Math.round(0.34 * q * 100) / 100)} userData={{ outline: false }} /><mesh geometry={g[0]} material={coreMat("#0c1f27", 1)} position={[0, 0.0012, 0]} userData={{ outline: false }} /><mesh geometry={g[2]} material={coreMat("#cfeef2", Math.round(0.62 * q * 100) / 100, 0.6)} position={[0, 0.0024, 0]} userData={{ outline: false }} /></group>;
};
const Room: React.FC<{ curtain: number; t: number; on: number; ghost?: boolean; open: number; turn: number; who: number; level: number }> = ({ curtain, t, on, ghost, open, turn, who, level }) => {
  const zc = (Z1 - 0.07) / 2, dep = -0.07 - Z1, tz = -(BATH.tub + 0.035), tl = -Z1 - BATH.tub - 0.03 /* ends inside the front panel: level with its face the two flickered */, side = W - BATH.w / 2;
  return (
    <group>
      <Tiled floor w={W * 2} h={dep} p={[0, 0, zc]} r={[-Math.PI / 2, 0, 0]} /><M g={boxG(W * 2, 0.08, dep + 0.2)} c="#3a4644" p={[0, -0.045, zc]} cast={false} />
      <M g={boxG(W * 2, 0.1, dep + 0.2)} c="#4a5a56" p={[0, H + 0.05, zc]} />
      <Tiled w={dep} h={TILE_H} p={[-W, TILE_H / 2, zc]} r={[0, Math.PI / 2, 0]} /><M g={boxG(0.1, H + 0.1, dep + 0.2)} c={PAINT} p={[-W - 0.052, H / 2, zc]} /><M g={rbox(0.02, 0.05, dep, 0.006)} c="#3f5a54" p={[-W + 0.008, TILE_H + 0.02, zc]} />
      <Tiled w={W * 2} h={TILE_H} p={[0, TILE_H / 2, Z1]} /><M g={boxG(W * 2, H + 0.1, 0.1)} c={PAINT} p={[0, H / 2, Z1 - 0.052]} /><M g={rbox(W * 2, 0.05, 0.02, 0.006)} c="#3f5a54" p={[0, TILE_H + 0.02, Z1 + 0.008]} />
      {[-1, 1].map((k) => <Tiled key={k} w={side} h={TILE_H} p={[k * (BATH.w / 2 + side / 2), TILE_H / 2, -0.0715]} r={[0, Math.PI, 0]} />)}
      {/* the tub, its water and the leaking tap */}
      <M g={rbox(W * 2 - 0.01, 0.56, 0.07, 0.02)} c={ENAMEL} tex="paint" bump={0} p={[0, 0.28, tz]} /><M g={rbox(W * 2 - 0.01, 0.045, 0.12, 0.02)} c="#eef1ea" p={[0, 0.575, tz]} />
      <M g={rbox(W * 2 - 0.01, 0.055, 0.09, 0.006)} c="#4a5854" p={[0, 0.02, tz + 0.006]} /><M g={rbox(W * 2 - 0.02, 0.56, 0.05, 0.02)} c={ENAMEL} p={[0, 0.28, Z1 + 0.03]} /><M g={boxG(W * 2 - 0.02, 0.08, tl)} c={ENAMEL} p={[0, 0.06, Z1 + tl / 2]} /><M g={boxG(0.05, 0.54, tl)} c={ENAMEL} p={[-W + 0.03, 0.28, Z1 + tl / 2]} /><M g={boxG(0.05, 0.54, tl)} c={ENAMEL} p={[W - 0.03, 0.28, Z1 + tl / 2]} />
      {level > 0.12 ? <mesh geometry={boxG(W * 2 - 0.1, 0.01, tl - 0.08)} material={toonMaterial({ color: "#1f3a38", tex: "none" })} position={[0, level, Z1 + tl / 2]} userData={{ outline: false, solid: false }} receiveShadow /> : null}
      <group position={[-0.42, 0.86, Z1]}><M g={cylG(0.03, 0.034, 0.03, 20)} c={CHROME} tex="metal" p={[0, 0, 0.015]} r={[Math.PI / 2, 0, 0]} /><M g={cylG(0.017, 0.017, 0.16, 16)} c={CHROME} p={[0, 0, 0.1]} r={[Math.PI / 2, 0, 0]} /><M g={cylG(0.019, 0.017, 0.06, 16)} c={CHROME} p={[0, -0.025, 0.18]} />{[-0.12, 0.12].map((x) => <group key={x} position={[x, 0.05, 0]}><M g={cylG(0.016, 0.02, 0.05, 14)} c={CHROME} p={[0, 0, 0.025]} r={[Math.PI / 2, 0, 0]} /><M g={rbox(0.07, 0.016, 0.016, 0.006)} c={x < 0 ? "#b8483c" : "#4a78a8"} p={[0, 0, 0.055]} /></group>)}</group>
      <Curtain open={curtain} t={t} who={who} />
      {/* the sink */}
      <group position={[W - 0.21, 0, BATH.mirror.z]}><M g={rbox(0.4, 0.13, 0.54, 0.05)} c={ENAMEL} tex="paint" bump={0} p={[0, 0.8, 0]} /><mesh geometry={sphG(0.16, 24)} material={toonMaterial({ color: "#7d8f8a" })} position={[-0.02, 0.868, 0]} scale={[0.85, 0.06, 1.15]} /><M g={lathe("bathped", [[0.13, 0], [0.12, 0.04], [0.075, 0.12], [0.07, 0.55], [0.12, 0.74]], 24)} c={ENAMEL} p={[0.02, 0, 0]} /><M g={cylG(0.014, 0.018, 0.13, 14)} c={CHROME} p={[0.15, 0.92, 0]} /><M g={cylG(0.011, 0.011, 0.12, 12)} c={CHROME} p={[0.1, 0.975, 0]} r={[0, 0, Math.PI / 2]} /><M g={cylG(0.022, 0.02, 0.1, 16)} c="#c86a4a" p={[0.13, 0.915, 0.2]} />{[-0.1, 0.12].map((r, i) => <M key={i} g={cylG(0.004, 0.004, 0.16, 6)} c={i ? "#4a78a8" : "#d8c04a"} p={[0.13 + (i - 0.5) * 0.02, 0.98, 0.2]} r={[r, 0, r * 2]} />)}</group>
      {/* the toilet, a towel, a mat */}
      <group position={[-W + 0.3, 0, -1.28]}><M g={rbox(0.17, 0.42, 0.42, 0.03)} c={ENAMEL} p={[-0.2, 0.72, 0]} /><M g={rbox(0.19, 0.04, 0.45, 0.015)} c="#eef1ea" p={[-0.2, 0.945, 0]} /><M g={lathe("bathbowl", [[0.11, 0], [0.1, 0.12], [0.13, 0.26], [0.19, 0.38], [0.19, 0.41]], 26)} c={ENAMEL} p={[0.02, 0, 0]} /><mesh geometry={cylG(0.205, 0.205, 0.035, 30)} material={toonMaterial({ color: "#d3cdb6" })} position={[0.03, 0.43, 0]} scale={[1.1, 1, 0.95]} castShadow receiveShadow /></group>
      <M g={rbox(0.025, 0.55, 0.34, 0.012)} c="#a9473f" tex="fabric" bump={0} p={[-W + 0.05, 1.32, -0.62]} /><M g={cylG(0.01, 0.01, 0.42, 10)} c={CHROME} p={[-W + 0.05, 1.6, -0.62]} r={[Math.PI / 2, 0, 0]} />
      {/* the bulb */}
      <M g={cylG(0.05, 0.06, 0.03, 20)} c="#c9cec6" p={[0, H - 0.015, -0.95]} /><mesh geometry={sphG(0.045, 18)} material={on > 0.02 ? coreMat("#e4f2ff", Math.round((0.2 + 1.5 * on) * 20) / 20) : toonMaterial({ color: "#8a9492" })} position={[0, H - 0.07, -0.95]} userData={{ outline: false }} />
      {on > 0.02 && !ghost ? <><pointLight position={[0, H - 0.25, -0.95]} color="#cfe4ff" intensity={6 * on} distance={5} decay={2} /><GlowSprite p={[0, H - 0.07, -0.9]} size={0.7} color="#cfe4ff" opacity={0.25 * on} /></> : null}
      {/* the door leaf swings into the room; its frame */}
      <group position={[BATH.hinge, 0, -0.02]} rotation={[0, open, 0]} userData={{ solid: ghost ? false : "bathroom door" }}>
        <M g={rbox(BATH.w - 0.01, BATH.h - 0.02, 0.04, 0.006)} c="#b9b29a" tex="paint" bump={0} p={[BATH.w / 2, 0.012 + (BATH.h - 0.02) / 2, 0]} />
        {[1, -1].map((s) => <group key={s}>{[[1.45, 0.72], [0.48, 0.62]].map(([y, h]) => <group key={y} position={[BATH.w / 2 - 0.02, y, s * 0.02]}><M g={rbox(0.5, h, 0.012, 0.005)} c="#8f8972" tex="paint" bump={0} /><M g={rbox(0.44, h - 0.06, 0.024, 0.01)} c="#b9b29a" tex="paint" bump={0} /></group>)}<group position={[BATH.handle, BATH.handleY, s * 0.02]}><Lever turn={turn} back={s < 0} /></group></group>)}
      </group>
    </group>
  );
};
export type BathProps = {
  t: number; /** the door, radians */ open: number; /** its handle, radians */ turn?: number; /** the room's light, 0..1 */ on: number;
  /** 0 closed .. 1 open */ curtain?: number; /** a shape stands behind the curtain */ who?: boolean; /** the water in the tub, metres (0 = empty) */ level?: number;
  /** the light under the closed door: 0..1, and how many people stand in it */ strip?: number; feet?: 0 | 1 | 2; /** 0..1: the shadows in it move about */ stir?: number; /** 0..1: water comes out under the door */ seep?: number; /** where drops land on the wet floor (this frame) */ drops?: V3[];
  /** build the inside at all (false = only the door and its wall) */ inside?: boolean; /** what the mirror shows besides the room, in the MIRRORED frame: x -> 2 * BATH.W - x */ reflected?: React.ReactNode;
};
export const Bathroom: React.FC<BathProps & { children?: React.ReactNode }> = ({ t, open, turn = 0, on, curtain = 0, who, level = 0.42, strip = 0, feet = 0, stir = 0, seep = 0, drops = [], inside = true, reflected, children }) => {
  const m = BATH.mirror, room = { curtain: Math.round(curtain * 200) / 200, t, on, open, turn, who: who ? 1 : 0, level }, z0 = m.z - m.w / 2, z1 = m.z + m.w / 2, y0 = m.y - m.h / 2, y1 = m.y + m.h / 2, hw = 0.86, sd = hw - BATH.w / 2;
  const stripes = feet === 2 ? [[-0.38, 0.1], [-0.2, 0.09], [0.0, 0.12], [0.2, 0.18]] : feet === 1 ? [[-0.38, 0.22], [-0.05, 0.13], [0.2, 0.18]] : [[-0.38, 0.76]];
  return (
    <group position={[0, 0, BATH.z]} rotation={[0, Math.PI, 0]}>
      {/* the wall seen from the hall */}
      {[-1, 1].map((k) => <group key={k}><M g={boxG(sd + 0.12, 2.82, 0.14)} c="#8a4a44" p={[k * (BATH.w / 2 + 0.01 + sd / 2 + 0.05), 1.31, 0]} /><Paper w={sd} h={2.62 - 0.98} p={[k * (BATH.w / 2 + sd / 2), 0.98 + 0.82, 0.0715]} r={[0, 0, 0]} /><M g={rbox(sd, 0.94, 0.02, 0.004)} c="#6a4030" tex="wood" p={[k * (BATH.w / 2 + sd / 2), 0.47, 0.08]} /><M g={rbox(0.09, BATH.h + 0.09, 0.03, 0.008)} c="#d8c4a0" tex="paint" bump={0} p={[k * (BATH.w / 2 + 0.05), (BATH.h + 0.09) / 2, 0.086]} /><M g={rbox(0.014, BATH.h, 0.15, 0.003)} c="#d8c4a0" p={[k * (BATH.w / 2 + 0.006), BATH.h / 2, 0]} /></group>)}
      <M g={boxG(BATH.w + 0.02, 0.74, 0.14)} c="#8a4a44" p={[0, BATH.h + 0.37, 0]} /><Paper w={BATH.w + 0.02} h={0.6} p={[0, BATH.h + 0.32, 0.0715]} r={[0, 0, 0]} /><M g={rbox(BATH.w + 0.24, 0.11, 0.05, 0.01)} c="#d8c4a0" tex="paint" bump={0} p={[0, BATH.h + 0.065, 0.092]} /><M g={rbox(BATH.w + 0.02, 0.014, 0.15, 0.003)} c="#d8c4a0" p={[0, BATH.h - 0.002, 0]} />
      <M g={boxG(BATH.w, 0.02, 0.16)} c="#5a3524" p={[0, -0.006, 0]} cast={false} />
      {seep > 0.01 ? <Seep k={seep} t={t} light={strip} /> : null}
      {strip > 0 ? stripes.map(([x0, w0], i) => [x0 + (i ? 0.055 * stir * Math.sin(t * (7 + 2 * i) + i * 2) : 0), Math.max(0.03, w0 + 0.05 * stir * Math.sin(t * 9 + i * 3))]).map(([x, w], i) => <mesh key={i} geometry={boxG(w, 0.012, 0.012)} material={coreMat("#cfe8ff", Math.round(1.1 * strip * 20) / 20)} position={[x + w / 2, 0.012, 0.026]} userData={{ outline: false }} />) : null}
      {strip > 0 ? <pointLight position={[0, 0.09, 0.2]} color="#bcdcff" intensity={0.5 * strip} distance={1.5} decay={2} /> : null}
      <Room {...room} {...(inside ? {} : { on: 0 })} />
      {inside ? <>
        <WetFloor t={t} drops={drops} />
        {/* the mirror's wall, in four pieces round the glass */}
        {([[Z1, z0, 0, H], [z1, -0.07, 0, H], [z0, z1, 0, y0], [z0, z1, y1, H]] as const).map(([a, b, c, d], i) => { const top = Math.min(d, TILE_H), n = b - a; return <group key={i}>{c < TILE_H ? <Tiled w={n} h={top - c} u0={a - Z1} v0={c} p={[W, (c + top) / 2, (a + b) / 2]} r={[0, -Math.PI / 2, 0]} /> : null}{d > TILE_H ? <mesh geometry={boxG(0.004, d - Math.max(c, TILE_H), n)} material={toonMaterial({ color: PAINT })} position={[W, (d + Math.max(c, TILE_H)) / 2, (a + b) / 2]} receiveShadow /> : null}</group>; })}
        {[[0, m.h / 2 + 0.018, m.w + 0.07, 0.036], [0, -m.h / 2 - 0.018, m.w + 0.07, 0.036], [-m.w / 2 - 0.018, 0, 0.036, m.h], [m.w / 2 + 0.018, 0, 0.036, m.h]].map(([z, y, dz, dy], i) => <M key={i} g={rbox(0.035, dy, dz, 0.008)} c="#8a6a3c" tex="metal" p={[W - 0.012, m.y + y, m.z + z]} />)}
        <mesh position={[W - 0.006, m.y, m.z]} rotation={[0, -Math.PI / 2, 0]} userData={{ outline: false, solid: false }}><planeGeometry args={[m.w, m.h]} /><meshBasicMaterial transparent depthWrite={false} opacity={0.5} map={canvasTex("bathglass", 512, 660, (g, w, h) => { g.clearRect(0, 0, w, h); const k = g.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.8); k.addColorStop(0, "rgba(120,160,160,.05)"); k.addColorStop(1, "rgba(130,170,168,.42)"); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(210,236,236,.10)"; for (const x of [0.1, 0.34]) { g.beginPath(); g.moveTo(w * x, h); g.lineTo(w * (x + 0.36), 0); g.lineTo(w * (x + 0.36 + (x > 0.2 ? 0.05 : 0.14)), 0); g.lineTo(w * (x + (x > 0.2 ? 0.05 : 0.14)), h); g.fill(); } })} /></mesh>
        <group position={[2 * W, 0, 0]} scale={[-1, 1, 1]} userData={{ solid: false }}><Room {...room} ghost /></group>
        {reflected}
      </> : null}
      {children}
    </group>
  );
};
