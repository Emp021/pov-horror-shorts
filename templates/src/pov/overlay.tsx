// What sits on top of the picture: whole-phrase captions in the speaker's colour, the part tag, the A/B card.
import React from "react";
export type Line = { who: string; a: number; b: number; words: [string, number][] };
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const out = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const FONT: React.CSSProperties = { fontFamily: "Poppins", fontWeight: 800, letterSpacing: "-0.01em" };

/** the phrase stays up whole; the word being said takes the speaker's colour */
export const Speech: React.FC<{ lines: Line[]; t: number; colors: Record<string, string>; y?: number; muffled?: (l: Line) => boolean }> = ({ lines, t, colors, y = 0.665, muffled }) => {
  const l = lines.find((x) => t >= x.a - 0.06 && t < x.b);
  if (!l) return null;
  let on = 0;
  l.words.forEach((w, i) => { if (t >= w[1] - 0.05) on = i; });
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 1920 * y, transform: "translateY(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 20, ...FONT, fontSize: 74, lineHeight: 1.16, fontStyle: muffled?.(l) ? "italic" : "normal" }}>
      {l.words.map(([w], i) => <span key={i} style={{ color: i <= on ? colors[l.who] : "#ffffff", WebkitTextStroke: "13px #0b0a12", paintOrder: "stroke fill", textShadow: "0 6px 16px rgba(0,0,0,.6)" }}>{w}</span>)}
    </div>
  );
};
export const PartTag: React.FC<{ n: number; t: number; until?: number; y?: number }> = ({ n, t, until = 2.4, y = 300 }) => (t > until ? null : (
  <div style={{ position: "absolute", left: 60, top: y, ...FONT, fontSize: 50, color: "#14121c", background: "#f3c64a", padding: "10px 28px 8px", borderRadius: 14, opacity: 1 - clamp((t - until + 0.25) / 0.25) }}>PART {n}</div>
));
/** two answers and a closing ring; at = when it lands, secs = the countdown */
export const Choice: React.FC<{ t: number; at: number; secs?: number; ask: string; a: string; b: string }> = ({ t, at, secs = 3, ask, a, b }) => {
  const u = t - at;
  if (u < 0) return null;
  const left = Math.max(0, secs - u), n = Math.max(1, Math.ceil(left)), R = 46, C = 2 * Math.PI * R;
  const row = (k: string, s: string, bg: string, d: number) => (
    <div style={{ display: "flex", alignItems: "center", width: 840, height: 128, borderRadius: 34, background: bg, boxShadow: "0 10px 30px rgba(0,0,0,.45), inset 0 0 0 4px rgba(255,255,255,.2)", transform: `translateX(${(1 - out((u - d) / 0.28)) * (k === "A" ? -960 : 960)}px)` }}>
      <span style={{ ...FONT, width: 88, height: 88, marginLeft: 20, borderRadius: 24, background: "#ffffff", color: bg, fontSize: 60, display: "grid", placeItems: "center", lineHeight: 1 }}>{k}</span>
      <span style={{ ...FONT, flex: 1, textAlign: "center", fontSize: 54, color: "#ffffff", paddingRight: 56 }}>{s}</span>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgba(4,4,12,0) 35%, rgba(4,4,12,.72) 70%)", opacity: out(u / 0.3) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div style={{ ...FONT, fontSize: 66, color: "#fff", opacity: out(u / 0.25), WebkitTextStroke: "12px #0b0a12", paintOrder: "stroke fill" }}>{ask}</div>
        {row("A", a, "#1f7a5c", 0.08)}
        {row("B", b, "#b3303f", 0.16)}
        <svg width={120} height={120} style={{ opacity: out((u - 0.2) / 0.25) }}>
          <circle cx={60} cy={60} r={R} fill="rgba(8,8,18,.75)" stroke="rgba(255,255,255,.2)" strokeWidth={9} />
          <circle cx={60} cy={60} r={R} fill="none" stroke="#fff" strokeWidth={9} strokeDasharray={C} strokeDashoffset={C * (1 - left / secs)} transform="rotate(-90 60 60)" />
          <text x={60} y={78} textAnchor="middle" fill="#fff" style={{ ...FONT, fontSize: 52 }}>{n}</text>
        </svg>
      </div>
    </>
  );
};
