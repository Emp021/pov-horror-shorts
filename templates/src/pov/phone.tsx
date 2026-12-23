// A phone (no brand) with a live screen: a chat (typing, sending, scrolling back to an old message), a call going out, a call
// coming in. The screen is one canvas per phone, redrawn only when its state changes.
import React from "react";
import * as THREE from "three";
import { M } from "../engine/core/kit";
import { rbox } from "../engine/props/shared";
import { ease } from "./fp";

/** day = a small date line above the message */
export type Msg = { from: "me" | "them"; text: string; at: number; day?: string };
export type Chat = {
  name: string; clock: string; msgs: Msg[]; /** the other side is typing from .. to */ typing?: [number, number];
  /** text waiting in the input field until `at`, when it is sent */
  draft?: { text: string; at: number };
  /** older messages above the thread: the screen scrolls up to them from .. to; the last of them is drawn big */
  old?: { msgs: Msg[]; from: number; to: number };
  /** a call instead of the chat, from `at` to `until` */
  call?: { at: number; until: number; dir: "out" | "in"; name: string; note: string };
};
export const PHONE = { w: 0.082, h: 0.17, d: 0.0095, s: 1.25 };
const NO_INK = { outline: false };
const W = 720, HT = Math.round((W * 0.163) / 0.0755);
const wrap = (g: CanvasRenderingContext2D, s: string, max: number) => {
  const out: string[] = [];
  let l = "";
  for (const w of s.split(" ")) { const n = l ? l + " " + w : w; if (g.measureText(n).width > max && l) { out.push(l); l = w; } else l = n; }
  return l ? [...out, l] : out;
};
/** everything the picture depends on, as one string */
const stateOf = (c: Chat, t: number) => {
  const call = c.call && t >= c.call.at && t < c.call.until ? c.call : null;
  const typ = c.typing && t >= c.typing[0] && t < c.typing[1] ? 1 + (Math.floor((t - c.typing[0]) * 3) % 3) : 0;
  const scroll = c.old ? Math.round(ease(t, c.old.from, c.old.to) * 1000) / 1000 : 0;
  return { call, ring: call ? Math.floor((t - call.at) * 6) % 12 : 0, typ, scroll, n: c.msgs.filter((m) => t >= m.at).length, draft: !!c.draft && t < c.draft.at };
};
const bar = (g: CanvasRenderingContext2D, clock: string) => {
  g.fillStyle = "#e9eefb"; g.font = "700 38px Poppins"; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText(clock, 46, 52);
  g.strokeStyle = "#e9eefb"; g.lineWidth = 4; g.strokeRect(W - 104, 38, 52, 27); g.fillRect(W - 99, 43, 14, 17); g.fillRect(W - 50, 46, 5, 11);
};
const paint = (g: CanvasRenderingContext2D, c: Chat, t: number) => {
  const s = stateOf(c, t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  if (s.call) {
    const inn = s.call.dir === "in", k = g.createLinearGradient(0, 0, 0, HT); k.addColorStop(0, inn ? "#12303a" : "#1b2440"); k.addColorStop(1, "#06080f"); g.fillStyle = k; g.fillRect(0, 0, W, HT);
    bar(g, c.clock); g.textAlign = "center";
    for (let i = 0; i < 3; i++) { const u = ((s.ring + i * 4) % 12) / 12; g.strokeStyle = `rgba(190,215,255,${0.4 * (1 - u)})`; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, 470, 130 + 120 * u, 0, 7); g.stroke(); }
    g.fillStyle = inn ? "#2f6a74" : "#3a4966"; g.beginPath(); g.arc(W / 2, 470, 128, 0, 7); g.fill();
    g.fillStyle = "#e9eefb"; g.font = "800 130px Poppins"; g.fillText(s.call.name[0], W / 2, 480);
    let fs = 88; g.font = `800 ${fs}px Poppins`; while (g.measureText(s.call.name).width > W - 70) { fs -= 3; g.font = `800 ${fs}px Poppins`; }
    g.fillText(s.call.name, W / 2, 740); g.fillStyle = "#a9b8d8"; g.font = "700 50px Poppins"; g.fillText(s.call.note, W / 2, 836);
    for (const [x, col] of inn ? [[W * 0.27, "#d8404a"], [W * 0.73, "#2fae62"]] as const : [[W / 2, "#d8404a"]] as const) { g.fillStyle = col; g.beginPath(); g.arc(x, 1230, 84, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 20; g.lineCap = "round"; g.beginPath(); g.arc(x, 1262, 44, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    g.textAlign = "left";
    return;
  }
  g.fillStyle = "#0b0e16"; g.fillRect(0, 0, W, HT);
  /** draws a run of messages from y down and returns where it ends; the last message from them is the biggest */
  const thread = (ms: Msg[], y0: number, dry = false) => {
    let y = y0;
    ms.forEach((m, k) => {
      if (m.day) { if (!dry) { g.fillStyle = "#7f8aa6"; g.font = "700 40px Poppins"; g.textAlign = "center"; g.fillText(m.day, W / 2, y + 26); g.textAlign = "left"; } y += 74; }
      const last = m.from === "them" && k === ms.length - 1, long = m.text.length > 40, fs = last ? (long ? 74 : 82) : 50, lh = fs * 1.2;
      g.font = `800 ${fs}px Poppins`;
      const ls = wrap(g, m.text, W - 160), w = Math.max(...ls.map((l) => g.measureText(l).width)) + 76, h = ls.length * lh + 46, x = m.from === "me" ? W - 34 - w : 34;
      if (!dry) {
        g.fillStyle = m.from === "me" ? "#2f6fe0" : "#34415f"; g.beginPath(); g.roundRect(x, y, w, h, 44); g.fill();
        g.fillStyle = "#ffffff"; ls.forEach((l, i) => g.fillText(l, x + 38, y + 25 + lh * (i + 0.5)));
      }
      y += h + 30;
    });
    return y;
  };
  g.textBaseline = "middle"; g.textAlign = "left";
  // the thread reads from the top, where no thumb covers it
  const now = c.msgs.slice(0, s.n), end = thread(now, 296, true) + (s.typ ? 140 : 0), top = 296 - Math.max(0, end - 962), off = s.scroll * 1500; // a long thread slides up under the header, so the newest message stays clear of the fingers
  let y = thread(now, top + off);
  if (c.old && s.scroll > 0) thread(c.old.msgs, 296 + off - 1500);
  if (s.typ) { g.fillStyle = "#34415f"; g.beginPath(); g.roundRect(34, y, 210, 110, 52); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = i < s.typ ? "#dfe7fb" : "#66738f"; g.beginPath(); g.arc(89 + i * 50, y + 55, 14, 0, 7); g.fill(); } y += 140; }
  // the header and the input field lie over the thread
  g.fillStyle = "#151b29"; g.fillRect(0, 0, W, 250); bar(g, c.clock);
  g.fillStyle = "#3a4966"; g.beginPath(); g.arc(94, 168, 46, 0, 7); g.fill();
  g.fillStyle = "#e9eefb"; g.font = "800 48px Poppins"; g.textAlign = "center"; g.fillText(c.name[0], 94, 172); g.textAlign = "left";
  g.font = "800 52px Poppins"; g.fillText(c.name, 166, 170);
  if (s.draft) {
    // what is being sent sits big in the field, with the send arrow lit
    g.font = "800 66px Poppins"; const ls = wrap(g, c.draft!.text, W - 230), h = ls.length * 80 + 50, y0 = 420;
    g.fillStyle = "#0b0e16"; g.fillRect(0, y0 - 30, W, HT); g.fillStyle = "#1b2233"; g.beginPath(); g.roundRect(34, y0, W - 68, h, 50); g.fill(); g.strokeStyle = "#2f6fe0"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#ffffff"; ls.forEach((l, i) => g.fillText(l, 76, y0 + 27 + 80 * (i + 0.5)));
    g.fillStyle = "#2f6fe0"; g.beginPath(); g.arc(W - 100, y0 + h - 66, 46, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 11; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(W - 100, y0 + h - 44); g.lineTo(W - 100, y0 + h - 88); g.moveTo(W - 118, y0 + h - 70); g.lineTo(W - 100, y0 + h - 88); g.lineTo(W - 82, y0 + h - 70); g.stroke();
  } else {
    g.fillStyle = "#0b0e16"; g.fillRect(0, HT - 140, W, 140);
    g.fillStyle = "#1b2233"; g.beginPath(); g.roundRect(34, HT - 116, W - 68, 78, 39); g.fill(); g.fillStyle = "#7f8aa6"; g.font = "700 34px Poppins"; g.fillText("Message", 72, HT - 75);
  }
};
/** centred on its body, screen toward +z */
export const Phone: React.FC<{ chat: Chat; t: number; glow?: number }> = ({ chat, t, glow = 0.86 }) => {
  const [scr] = React.useState(() => {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = HT;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return { g: cv.getContext("2d")!, tex, mat: new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), key: "" };
  });
  React.useEffect(() => () => { scr.tex.dispose(); scr.mat.dispose(); }, [scr]);
  const key = JSON.stringify([chat, stateOf(chat, t)]);
  if (scr.key !== key) { paint(scr.g, chat, t); scr.tex.needsUpdate = true; scr.key = key; }
  scr.mat.color.setScalar(glow);
  return (
    <group userData={{ solid: "fp" }} scale={PHONE.s}>
      <M g={rbox(PHONE.w, PHONE.h, PHONE.d, 0.0045)} c="#232734" cast={false} />
      <M g={rbox(0.003, 0.022, 0.004, 0.001)} c="#3a4052" p={[PHONE.w / 2 + 0.0008, 0.034, 0]} cast={false} ink={false} />
      <mesh material={scr.mat} position={[0, 0, PHONE.d / 2 + 0.0006]} userData={NO_INK}><planeGeometry args={[0.0755, 0.163]} /></mesh>
    </group>
  );
};
