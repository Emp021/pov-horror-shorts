// Where the viewer's head is and where it looks, 60 times a second -> audio/<episode>/head.json  [x, y, z, yaw, pitch] (metres, radians; yaw + = to the right)
import fs from "node:fs"; import { load } from "./load.mjs";
const ep = process.argv[2], { rig, timing } = await load(`import * as rig from "./src/episodes/${ep}/rig"; import * as timing from "./src/episodes/${ep}/timing"; export { rig, timing };`);
const r = (x) => Math.round(x * 1e4) / 1e4, out = [];
for (let i = 0; i <= Math.ceil((timing.T.end + 0.6) * 60); i++) { const c = rig.camAt(i / 60), d = c.look.map((q, k) => q - c.pos[k]), n = Math.hypot(...d); out.push([...c.pos, Math.atan2(d[0], -d[2]), Math.asin(d[1] / n)].map(r)); }
fs.mkdirSync(`audio/${ep}`, { recursive: true }); fs.writeFileSync(`audio/${ep}/head.json`, JSON.stringify({ fps: 60, head: out })); console.log(`${ep}: ${out.length} heads`);
