// Every thing in src/pov/objects.ts in both hands, at every stage of closing: node plan/grip_test.mjs [name ...]
import { load } from "./load.mjs";
const { gripOf, fieldOf, THINGS } = await load('export * from "./src/pov/autogrip"; export * from "./src/pov/objects";');
const want = process.argv.slice(2); let bad = 0;
for (const [name, t] of Object.entries(THINGS)) { if (want.length && !want.includes(name)) continue;
  const f = fieldOf(t.solids, true), t0 = Date.now(), row = [];
  for (const side of ["R", "L"]) for (const close of side === "R" ? [...Array(17)].map((_, i) => i / 16) : [0, 0.5, 1]) {   // the left hand is the right one in a mirror
    let g; try { g = gripOf(t.solids, { ...t.hold, side, close }); } catch (e) { row.push(`${side} ${e.message}`); bad++; break; }
    const p = g.skin.attributes.position, V = p.count, N = [0, 0, 0, 0, 0]; let w = 9; for (let i = 0; i < V; i++) w = Math.min(w, f([p.getX(i), p.getY(i), p.getZ(i)]));
    const ok = w > -0.0005 && (close < 1 || w < 0.003); if (!ok) bad++; const air = g.skin.userData.air, far = close === 1 && air ? air.map((a, i) => ["index", "middle", "ring", "little", "thumb"][i] + " " + (a * 1000).toFixed(1)).filter((q, i) => air[i] > 0.004) : []; if (far.length && side === "R") row.push("in the air: " + far.join(", ")); if (!ok || (side === "R" && close === 1)) row.push(`${side}${close * 100}% ${ok ? "ok" : w < 0 ? "THROUGH" : "FLOATS"} ${(w * 1000).toFixed(2)} mm`);
  }
  console.log(name.padEnd(9), row.join(" | "), `(${Date.now() - t0} ms)`);
}
console.log(bad ? `FAILED: ${bad}` : "PASSED: every hand holds its thing and none enters it"); process.exit(bad ? 1 : 0);
