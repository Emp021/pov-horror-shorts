// The apartment at night: almost no ambient, one warm lamp inside, a sick green tube outside the door.
import { mk, MOODS } from "../engine/core/moods";
import type { MoodPreset } from "../engine/core/moods";
const base = mk({
  note: "POV hallway at night", hemi: ["#6a6488", "#2a1a1e", 0.42], key: ["#7f92d8", 0.35, [0.25, 0.7, 0.65]], rim: ["#8fb0c8", 0.35, [-0.5, 0.4, -0.75]],
  fill: ["#5a64b0", 0.16, [-0.6, 0.3, 0.6]], prac: ["#ffb060", 4, "#ffe0a8"], fog: ["#070812", 0.05], sky: { ...MOODS.night.sky, top: "#03040c", mid: "#070b1a", bottom: "#0c1226", moonOn: 0, clouds: 0, stars: 0 },
  toon: { shadowTint: [0.92, 0.88, 1.08], hiTint: [1.06, 1.0, 0.9], rimColor: "#9fc4c0", bump: 1 },
  grade: { exposure: 0.95, contrast: 1.2, saturation: 1.12, shadowTint: "#14183a", highlightTint: "#ffd8a8", gain: "#ffffff", lift: "#0a0812", glowKeep: 1, violet: 0.5 }, bloomTint: "#d8ffd8", ink: "#08070e",
  camFill: ["#aab4e0", 0.1], cast: { rim: ["#a8ffd0", 1.2], fill: ["#ffc890", 0.8] },
});
// indoors the key light barely reaches anything: a small shadow map is enough for it (the corridor spot has its own)
export const HALL: MoodPreset = { ...base, lights: { ...base.lights, key: { ...base.lights.key, mapSize: 1024 } }, post: { ...base.post, vignette: { amount: 0.62, softness: 0.72, color: "#03030a" } } };
