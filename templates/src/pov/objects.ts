// Things a hand can hold, each described once: the hand, the check and the picture all read this. Metres; y = up when it stands.
import type { Hold, Solid } from "./autogrip";
export type Thing = { solids: Solid[]; hold: Hold; colors?: string[] };
export const THINGS: Record<string, Thing> = {
  mug: { solids: [{ cyl: [0.038, 0.046] }, { ring: [0.024, 0.0055], at: [-0.056, 0, 0] }], hold: { from: [1, 0, 0], thumb: [0, 1, 0], at: [0, -0.016, 0] }, colors: ["#7a8fa6", "#7a8fa6"] },
  glass: { solids: [{ cyl: [0.029, 0.06, 0.034] }], hold: { from: [1, 0, 0], thumb: [0, 1, 0] }, colors: ["#9fc4c9"] },
  bottle: { solids: [{ cyl: [0.034, 0.075] }, { cyl: [0.034, 0.02, 0.013], at: [0, 0.095, 0] }, { cyl: [0.013, 0.025], at: [0, 0.14, 0] }], hold: { from: [1, 0, 0], thumb: [0, 1, 0], at: [0, 0.01, 0] }, colors: ["#3f6b4a", "#3f6b4a", "#caa24a"] },
  candle: { solids: [{ cyl: [0.0125, 0.075, 0.011] }], hold: { from: [1, 0, 0], thumb: [0, 1, 0], at: [0, -0.02, 0] }, colors: ["#e8dcb8"] },
  knife: { solids: [{ box: [0.0125, 0.058, 0.0085] }, { box: [0.016, 0.004, 0.012], at: [0, 0.061, 0] }, { box: [0.015, 0.085, 0.0012], at: [0, 0.15, 0], ghost: true }], hold: { from: [1, 0, 0], thumb: [0, 1, 0], at: [0, -0.004, 0] }, colors: ["#4a2f24", "#8d9098", "#c9ced6"] },
  hammer: { solids: [{ cyl: [0.015, 0.14, 0.013] }, { box: [0.05, 0.014, 0.014], at: [0, 0.15, 0] }], hold: { from: [1, 0, 0], thumb: [0, 1, 0], at: [0, -0.07, 0] }, colors: ["#a8743f", "#6b7078"] },
  book: { solids: [{ box: [0.07, 0.1, 0.012] }], hold: { from: [0, 0, -1], thumb: [1, 0, 0], at: [0.02, -0.045, 0] }, colors: ["#7a2f35"] },
  photo: { solids: [{ box: [0.05, 0.065, 0.0006] }], hold: { from: [0.35, -0.9, 0.25], thumb: [0, 0, 1], pinch: [0.03, -0.055, 0] }, colors: ["#e9e2cf"] },
  key: { solids: [{ box: [0.011, 0.012, 0.0013] }, { box: [0.0035, 0.018, 0.0011], at: [0, 0.03, 0] }], hold: { from: [0, -1, 0.15], thumb: [0, 0, 1], pinch: [0, -0.004, 0] }, colors: ["#c9a24a", "#c9a24a"] },
  ball: { solids: [{ ball: 0.034 }], hold: { from: [1, 0, 0.2], thumb: [0, 1, 0] }, colors: ["#b8433c"] },
  doorknob: { solids: [{ ball: 0.027 }, { cyl: [0.011, 0.025], at: [0, 0, -0.045], rot: [90, 0, 0] }], hold: { from: [0, 0, 1], thumb: [-1, 0.35, 0] }, colors: ["#caa24a", "#8a6d33"] },
};
