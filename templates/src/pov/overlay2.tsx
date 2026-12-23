// Pictures over the picture for the film and for single shots: the peephole, the title, the last question.
import React from "react";
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const FONT: React.CSSProperties = { fontFamily: "Poppins", fontWeight: 800, letterSpacing: "-0.01em" };
/** the inside of a door viewer: a round picture with a soft, coloured rim; r = its radius in px */
export const Peephole: React.FC<{ r: number; on?: number }> = ({ r, on = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity: on, background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0) ${r * 0.6}px, rgba(2,6,6,.4) ${r * 0.82}px, rgba(58,92,84,.5) ${r * 0.93}px, rgba(10,14,16,1) ${r * 0.975}px, rgba(74,62,40,1) ${r * 0.99}px, rgba(34,28,20,1) ${r * 1.03}px, rgba(5,5,8,1) ${r * 1.08}px, #020204 ${r * 1.2}px)` }} />
);
/** a line of big type that comes up and goes */
export const Title: React.FC<{ t: number; from: number; to: number; text: string; small?: string; wide: boolean; y?: number }> = ({ t, from, to, text, small, wide, y = 0.5 }) => {
  if (t < from || t > to) return null;
  const o = clamp((t - from) / 0.5) * clamp((to - t) / 0.45);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `${y * 100}%`, transform: "translateY(-50%)", textAlign: "center", whiteSpace: "pre", opacity: o, ...FONT, color: "#f4efe2", lineHeight: 1.12 }}>
      <div style={{ fontSize: wide ? 104 : 100, WebkitTextStroke: "10px rgba(8,8,14,.85)", paintOrder: "stroke fill", letterSpacing: `${0.02 + 0.012 * (t - from)}em` }}>{text}</div>
      {small ? <div style={{ fontSize: wide ? 40 : 44, fontWeight: 700, color: "#9fd8b8", marginTop: 14 }}>{small}</div> : null}
    </div>
  );
};
