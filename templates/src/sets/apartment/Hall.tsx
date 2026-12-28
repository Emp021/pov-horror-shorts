// The hallway of a small apartment and the corridor behind its door. The viewer walks toward -z; the door is at z = DOOR.z.
import React from "react";
import * as THREE from "three";
import { boxG, canvasTex, coreMat, cylG, Label, M, sphG } from "../../engine/core/kit";
import { toonMaterial } from "../../engine/mat/materials";
import { GlowSprite } from "../../engine/mat/glow";
import { lathe, rbox } from "../../engine/props/shared";
import type { V3 } from "../../engine/types";
import { BATH, DOOR } from "./door";

const HW = 0.86, HH = 2.62, WALL = "#8a4a44", WOOD = "#5a3524", TRIM = "#d8c4a0", LEAF = "#3f8c88", BRASS = "#d0a044";
const paper = () => toonMaterial({ color: "#ffffff", mapping: "uv", bump: 0, map: (() => { const t = canvasTex("povpaper", 512, 512, (g, w, h) => {
  g.fillStyle = WALL; g.fillRect(0, 0, w, h);
  g.fillStyle = "#7c3f3c"; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, h);
  g.strokeStyle = "#a8685a"; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); }
  g.fillStyle = "#c08a68"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 32, y = j * 128 + (i % 2 ? 64 : 0) + 32; g.beginPath(); for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; g.ellipse(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 10, 5.5, a, 0, 7); } g.fill(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() });
const planeUV = (key: string, w: number, h: number) => { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * w) / 0.62, (u.getY(i) * h) / 0.62); return g; };
const papers = new Map<string, THREE.BufferGeometry>();
export const Paper: React.FC<{ w: number; h: number; p: V3; r: V3 }> = ({ w, h, p, r }) => { const k = `${w}|${h}`; if (!papers.has(k)) papers.set(k, planeUV(k, w, h)); return <mesh geometry={papers.get(k)} material={paper()} position={p} rotation={r} receiveShadow />; };

const Picture: React.FC<{ p: V3; yaw: number; w: number; h: number; kind: number }> = ({ p, yaw, w, h, kind }) => {
  const tex = canvasTex(`povpic${kind}`, 384, Math.round((384 * h) / w), (g, W, H) => {
    const pal = [["#2c3c66", "#e8c878", "#1c2844", "#3f5a80"], ["#c87850", "#f4d8a0", "#5a3040", "#8a4a48"], ["#5a7a6a", "#e8e0c0", "#2c4440", "#7a9a80"]][kind];
    g.fillStyle = pal[0]; g.fillRect(0, 0, W, H); g.fillStyle = pal[1]; g.beginPath(); g.arc(W * 0.66, H * 0.3, W * 0.13, 0, 7); g.fill();
    [[0.62, pal[3]], [0.76, pal[2]]].forEach(([b, c], i) => { g.fillStyle = c as string; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, H * ((b as number) - 0.09 * Math.sin(x / (46 - i * 14) + i * 2 + kind))); g.lineTo(W, H); g.fill(); });
  });
  return <group position={p} rotation={[0, yaw, 0]}><M g={rbox(w + 0.07, h + 0.07, 0.03, 0.008)} c={WOOD} tex="wood" p={[0, 0, 0.015]} /><mesh material={toonMaterial({ color: "#ffffff", map: tex, mapping: "uv", bump: 0 })} position={[0, 0, 0.032]} receiveShadow><planeGeometry args={[w, h]} /></mesh></group>;
};

export const Lever: React.FC<{ turn: number; back?: boolean }> = ({ turn, back }) => (
  <group rotation={[0, back ? Math.PI : 0, 0]}>
    <M g={cylG(0.03, 0.032, 0.012, 24)} c={BRASS} tex="metal" p={[0, 0, 0.006]} r={[Math.PI / 2, 0, 0]} />
    <M g={cylG(0.011, 0.011, 0.055, 14)} c={BRASS} p={[0, 0, 0.034]} r={[Math.PI / 2, 0, 0]} />
    <group position={[0, 0, 0.062]} rotation={[0, 0, (back ? -1 : 1) * turn]}><M g={rbox(0.135, 0.022, 0.018, 0.008)} c={BRASS} tex="metal" p={[(back ? 1 : -1) * 0.052, 0, 0]} /></group>
  </group>
);
export const Door: React.FC<{ a: number; turn: number; rattle: number; bolt: number }> = ({ a, turn, rattle, bolt }) => (
  <group position={[DOOR.hinge, 0, DOOR.z + 0.005]} rotation={[0, -a - rattle, 0]} userData={{ solid: "door" }}>
    <M g={rbox(DOOR.w - 0.012, DOOR.h - DOOR.gap - 0.01, 0.045, 0.006)} c={LEAF} tex="paint" bump={0} p={[DOOR.w / 2, DOOR.gap + (DOOR.h - DOOR.gap) / 2, 0]} />
    {[1, -1].map((s) => <group key={s}>{[[0.23, 1.5, 0.27, 0.72], [0.69, 1.5, 0.27, 0.72], [0.23, 0.48, 0.27, 0.62], [0.69, 0.48, 0.27, 0.62]].map(([x, y, w, h], i) => <group key={i} position={[x, y, s * 0.0225]}><M g={rbox(w + 0.05, h + 0.05, 0.012, 0.005)} c="#2f6c6c" tex="paint" bump={0} /><M g={rbox(w, h, 0.024, 0.01)} c={LEAF} tex="paint" bump={0} /></group>)}</group>)}
    <group position={[DOOR.handle, DOOR.handleY, 0.0225]}><Lever turn={turn} /></group><group position={[DOOR.handle, DOOR.handleY, -0.0225]}><Lever turn={turn} back /></group>
    <M g={cylG(0.024, 0.026, 0.02, 20)} c={BRASS} tex="metal" p={[DOOR.handle, 1.2, 0.032]} r={[Math.PI / 2, 0, 0]} /><M g={rbox(0.012, 0.04, 0.02, 0.004)} c={BRASS} p={[DOOR.handle, 1.2, 0.052]} r={[0, 0, (-bolt * Math.PI) / 2]} />
    <M g={cylG(0.016, 0.018, 0.012, 18)} c={BRASS} p={[DOOR.w / 2, 1.56, 0.03]} r={[Math.PI / 2, 0, 0]} /><mesh geometry={cylG(0.008, 0.008, 0.004, 12)} material={coreMat("#b8ffd0", 0.9)} position={[DOOR.w / 2, 1.56, 0.0375]} rotation={[Math.PI / 2, 0, 0]} userData={{ outline: false }} />
  </group>
);

/** open, turn, rattle, bolt = the front door; flick = the corridor's tube; lamp 0..1 = the hall's own light (0 = the power is out);
 *  feet = someone stands outside; c6 = how far the door across the corridor is open (radians) */
export const Hall: React.FC<{ open: number; turn: number; rattle: number; flick: number; bolt?: number; lamp?: number; feet?: boolean; c6?: number }> = ({ open, turn, rattle, flick, bolt = 0, lamp = 1, feet = true, c6 = 0 }) => {
  const lampQ = Math.round(lamp * 20) / 20;
  const L = BATH.z - DOOR.z - 0.07, zc = DOOR.z + 0.07 + L / 2, side = (HW * 2 - DOOR.w - 0.02) / 2;
  const spot = React.useMemo(() => new THREE.Object3D(), []);
  spot.position.set(0.05, 0.35, -2.4); spot.updateMatrixWorld();
  const closed = Math.max(0, 1 - open * 6);
  return (
    <group>
      {/* the apartment side */}
      <M g={boxG(HW * 2 + 0.4, 0.1, L)} c="#7a4a2c" tex="planks" p={[0, -0.05, zc]} cast={false} />
      <M g={rbox(0.86, 0.014, 3.1, 0.006)} c="#2c4a5c" tex="fabric" bump={0} p={[0, 0.007, -1.75]} cast={false} /><M g={rbox(0.7, 0.016, 2.94, 0.006)} c="#7a3440" tex="fabric" bump={0} p={[0, 0.0085, -1.75]} cast={false} /><M g={rbox(0.6, 0.018, 2.84, 0.006)} c="#355868" tex="fabric" bump={0} p={[0, 0.0095, -1.75]} cast={false} />
      <M g={boxG(HW * 2 + 0.4, 0.1, L)} c="#6a5a58" tex="plaster" bump={0} p={[0, HH + 0.05, zc]} />
      {[-1, 1].map((k) => <group key={k}>
        <M g={boxG(0.12, HH + 0.2, L)} c={WALL} p={[k * (HW + 0.062), HH / 2 - 0.1, zc]} /><Paper w={L} h={HH - 0.98} p={[k * HW, 0.98 + (HH - 0.98) / 2, zc]} r={[0, -k * Math.PI / 2, 0]} />
        <M g={rbox(0.024, 0.94, L, 0.004)} c="#6a4030" tex="wood" p={[k * (HW - 0.012), 0.47, zc]} /><M g={rbox(0.05, 0.05, L, 0.01)} c={WOOD} tex="wood" p={[k * (HW - 0.022), 0.965, zc]} /><M g={rbox(0.036, 0.14, L, 0.008)} c={WOOD} tex="wood" p={[k * (HW - 0.018), 0.07, zc]} />
        {Array.from({ length: 9 }, (_, i) => <M key={i} g={rbox(0.02, 0.6, 0.5, 0.008)} c="#7a4c38" tex="wood" p={[k * (HW - 0.03), 0.52, DOOR.z + 0.45 + i * 0.68]} />)}
      </group>)}
      {/* the wall with the door in it */}
      {[-1, 1].map((k) => <group key={k}><M g={boxG(side + 0.1, HH + 0.2, 0.14)} c={WALL} tex="plaster" bump={0} p={[k * (DOOR.w / 2 + 0.01 + side / 2 + 0.05), HH / 2 - 0.1, DOOR.z]} /><Paper w={side} h={HH - 0.98} p={[k * (DOOR.w / 2 + 0.01 + side / 2), 0.98 + (HH - 0.98) / 2, DOOR.z + 0.0715]} r={[0, 0, 0]} />
        <M g={rbox(0.1, DOOR.h + 0.09, 0.03, 0.008)} c={TRIM} tex="paint" bump={0} p={[k * (DOOR.w / 2 + 0.058), (DOOR.h + 0.09) / 2, DOOR.z + 0.086]} /><M g={rbox(0.03, DOOR.h, 0.05, 0.005)} c={TRIM} p={[k * (DOOR.w / 2 + 0.006), DOOR.h / 2, DOOR.z - 0.048]} /><M g={rbox(0.014, DOOR.h, 0.168, 0.003)} c={TRIM} p={[k * (DOOR.w / 2 + 0.006), DOOR.h / 2, DOOR.z + 0.004]} /></group>)}
      <M g={boxG(DOOR.w + 0.02, HH - DOOR.h, 0.14)} c={WALL} tex="plaster" bump={0} p={[0, (HH + DOOR.h) / 2, DOOR.z]} /><Paper w={DOOR.w + 0.02} h={HH - DOOR.h - 0.06} p={[0, (HH + DOOR.h + 0.06) / 2, DOOR.z + 0.0715]} r={[0, 0, 0]} />
      <M g={rbox(DOOR.w + 0.02, 0.014, 0.168, 0.003)} c={TRIM} p={[0, DOOR.h - 0.002, DOOR.z + 0.004]} /><M g={rbox(DOOR.w + 0.28, 0.12, 0.05, 0.01)} c={TRIM} tex="paint" bump={0} p={[0, DOOR.h + 0.07, DOOR.z + 0.092]} />
      <Door a={open} turn={turn} rattle={rattle} bolt={bolt} />
      {/* light under the closed door, with two feet standing in it */}
      {closed > 0 ? (feet ? [[-0.44, 0.24], [-0.06, 0.16], [0.24, 0.2]] : [[-0.44, 0.88]]).map(([x, w], i) => <mesh key={i} geometry={boxG(w, 0.009, 0.012)} material={coreMat("#a8f0c0", 0.95 * closed * flick)} position={[x + w / 2, 0.0065, DOOR.z + 0.034]} userData={{ outline: false }} />) : null}
      {/* right wall: a narrow console with a lamp and a bowl; a coat on hooks; pictures */}
      <group position={[HW - 0.15, 0, -1.55]}><M g={rbox(0.25, 0.035, 0.78, 0.01)} c={WOOD} tex="wood" p={[0, 0.8, 0]} /><M g={rbox(0.22, 0.12, 0.7, 0.008)} c="#6a4030" tex="wood" p={[0, 0.725, 0]} /><M g={sphG(0.014, 12)} c={BRASS} p={[-0.118, 0.725, 0]} />{[-0.33, 0.33].map((z) => [-0.09, 0.09].map((x) => <M key={`${z}${x}`} g={cylG(0.016, 0.012, 0.67, 10)} c={WOOD} p={[x, 0.335, z]} />))}
        <M g={lathe("povlamp", [[0.001, 0], [0.07, 0.005], [0.075, 0.02], [0.03, 0.05], [0.055, 0.12], [0.06, 0.16], [0.02, 0.22], [0.012, 0.3]], 24)} c="#3f7a78" p={[0, 0.818, 0.12]} /><M g={cylG(0.07, 0.115, 0.16, 26, true)} c="#ffdca0" e="#ff9c3c" ei={1.15 * lampQ} side={THREE.DoubleSide} p={[0, 1.17, 0.12]} />
        <M g={lathe("povbowl", [[0.001, 0], [0.04, 0.004], [0.085, 0.04], [0.08, 0.042], [0.036, 0.012], [0.001, 0.01]], 24)} c="#c8b48a" p={[0, 0.818, -0.2]} /></group>
      <GlowSprite p={[HW - 0.16, 1.17, -1.43]} size={0.9} color="#ff9a48" opacity={0.2 * lamp} />
      <pointLight position={[HW - 0.3, 1.36, -1.43]} color="#ff9c4a" intensity={5.2 * lamp} distance={5.4} decay={2} />
      <Picture p={[-HW, 1.6, -1.35]} yaw={Math.PI / 2} w={0.42} h={0.54} kind={0} /><Picture p={[-HW, 1.68, -2.15]} yaw={Math.PI / 2} w={0.34} h={0.34} kind={1} /><Picture p={[HW, 1.72, -2.45]} yaw={-Math.PI / 2} w={0.36} h={0.46} kind={2} />
      <group position={[0.62, 0, -3.62]}><M g={cylG(0.1, 0.085, 0.46, 24, true)} c="#8a6a3c" tex="weave" side={THREE.DoubleSide} p={[0, 0.23, 0]} /><M g={cylG(0.012, 0.012, 0.7, 10)} c="#2a2430" p={[0.02, 0.42, 0]} r={[0, 0, -0.09]} /><M g={cylG(0.045, 0.012, 0.44, 12)} c="#a83a3a" tex="fabric" p={[0.02, 0.4, 0]} r={[0, 0, -0.09]} /></group>
      {[[0.55, -3.05, 0.12], [0.7, -3.03, -0.06]].map(([x, z, r], i) => <group key={i} position={[x, 0, z]} rotation={[0, r - Math.PI / 2, 0]}><M g={rbox(0.095, 0.03, 0.27, 0.012)} c="#e4dcc8" p={[0, 0.015, 0]} /><M g={rbox(0.09, 0.075, 0.2, 0.034)} c="#b8493c" tex="fabric" p={[0, 0.06, -0.03]} /><M g={rbox(0.082, 0.045, 0.1, 0.022)} c="#b8493c" p={[0, 0.047, 0.085]} /></group>)}
      {/* the corridor outside */}
      <M g={boxG(7, 0.1, 2.7)} c="#5a6a62" tex="concrete" p={[0, -0.05, DOOR.z - 1.42]} cast={false} />
      <M g={boxG(7, 3.4, 0.12)} c="#5f7f70" tex="plaster" bump={0} p={[0, 1.7, DOOR.z - 2.45]} cast={false} /><M g={rbox(7, 1.15, 0.03, 0.005)} c="#34544c" tex="paint" p={[0, 0.575, DOOR.z - 2.38]} cast={false} /><M g={rbox(7, 0.04, 0.04, 0.008)} c="#223a36" p={[0, 1.17, DOOR.z - 2.37]} cast={false} />
      <M g={boxG(7, 0.1, 2.7)} c="#4a5a54" p={[0, 3.45, DOOR.z - 1.42]} cast={false} />
      <group position={[-0.72, 0, DOOR.z - 2.36]}>{c6 ? <>
          {[-1, 1].map((k) => <M key={k} g={rbox(0.07, 2.14, 0.05, 0.01)} c="#2a443e" p={[k * 0.465, 1.07, 0]} />)}<M g={rbox(1.0, 0.12, 0.05, 0.01)} c="#2a443e" p={[0, 2.08, 0]} />
          <mesh geometry={boxG(0.86, 2.02, 0.004)} material={coreMat("#020306", 1)} position={[0, 1.01, 0.002]} userData={{ outline: false }} />
          <group position={[-0.43, 0, 0.03]} rotation={[0, -c6, 0]} userData={{ solid: "door 6C" }}><M g={rbox(0.86, 2.02, 0.045, 0.01)} c="#6a3c34" tex="wood" p={[0.43, 1.01, 0]} /><Label text="6C" p={[0.43, 1.62, 0.025]} w={0.2} h={0.12} fg="#e8d090" bg="#2a2024" /></group>
          <M g={rbox(0.7, 0.006, 0.5, 0.003)} c="#16302e" p={[0.02, 0.004, 0.3]} cast={false} ink={false} />
        </> : <><M g={rbox(1.0, 2.14, 0.05, 0.01)} c="#2a443e" p={[0, 1.07, 0]} /><M g={rbox(0.86, 2.02, 0.06, 0.01)} c="#6a3c34" tex="wood" p={[0, 1.01, 0.012]} /><Label text="6C" p={[0, 1.62, 0.046]} w={0.2} h={0.12} fg="#e8d090" bg="#2a2024" /></>}</group>
      <group position={[0.35, 3.3, DOOR.z - 1.75]}><M g={rbox(1.3, 0.07, 0.2, 0.02)} c="#9aa8a0" cast={false} /><mesh geometry={rbox(1.2, 0.04, 0.09, 0.015)} material={coreMat("#c8ffd8", 0.35 + 1.5 * flick)} position={[0, -0.05, 0]} userData={{ outline: false }} /></group>
      <primitive object={spot} />
      <spotLight position={[0.42, 3.12, DOOR.z - 1.95]} target={spot} angle={0.95} penumbra={0.35} color="#a4f4c0" intensity={30 * flick} distance={9} decay={2} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-camera-near={0.1} shadow-camera-far={9} />
      <pointLight position={[-0.3, 2.5, DOOR.z - 1.5]} color="#8ae0b0" intensity={2.6 * flick} distance={2.3} decay={2} />
    </group>
  );
};
