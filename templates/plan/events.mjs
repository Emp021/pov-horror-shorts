// What the sound needs from the picture: T, the voice lines, the captions and every footfall -> audio/<episode>/events.json
import fs from "node:fs"; import { load } from "./load.mjs";
const ep = process.argv[2]; if (!/^[\w-]+$/.test(ep ?? "")) throw new Error("usage: node plan/events.mjs <episode folder>");
const { rig, timing } = await load(`import * as rig from "./src/episodes/${ep}/rig"; import * as timing from "./src/episodes/${ep}/timing"; export { rig, timing };`);
fs.mkdirSync(`audio/${ep}`, { recursive: true });
const steps = rig.footfalls?.() ?? [], heavy = rig.heavy?.() ?? [];
fs.writeFileSync(`audio/${ep}/events.json`, JSON.stringify({ T: timing.T, VOICE: timing.VOICE, LINES: timing.LINES, steps, heavy }, null, 1));
console.log(`${ep}: ${timing.VOICE.length} voice lines, footfalls at ${steps.join(" ")}`);
