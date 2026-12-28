// Every grip against the object it was made for, at every stage of closing. Fast: run it after touching src/pov/hands.ts.
import { distTo, load } from "./load.mjs";
const { phoneGrip, leverGrip, rodGrip, palmGrip, boltGrip, pokeGrip, PHONE_BOX: P, LEVER_BOX: L, BOLT_BOX: B } = await load('export * from "./src/pov/hands";');
const phone = { lo: [-P.w / 2, -P.h / 2, -P.d / 2], hi: [P.w / 2, P.h / 2, P.d / 2] }, lever = { lo: [L.x0, -L.h / 2, -L.d / 2], hi: [L.x1, L.h / 2, L.d / 2] };
const wall = { lo: [-1, -1, -0.1], hi: [1, 1, 0] }, bolt = { lo: [-B.x, -B.y, -B.z], hi: [B.x, B.y, B.z] };
const cases = [["phone", phoneGrip(), phone], ["palm on a door", palmGrip(), wall], ["deadbolt", boltGrip(), bolt], ["button", pokeGrip(), wall], ...[0, 0.25, 0.5, 0.75, 1].map((c) => [`lever, closed ${c * 100}%`, leverGrip(c), lever]), ...[0.012, 0.0165, 0.022, 0.03].flatMap((r) => ["R", "L"].map((s) => [`rod ${r * 2000} mm ${s}`, rodGrip(r, s), { r, y0: -0.3, y1: 0.3 }]))];
let bad = 0;
for (const [name, h, o] of cases) {
  const p = h.skin.attributes.position; let w = 9;
  for (let i = 0; i < p.count; i++) w = Math.min(w, distTo(o, p.getX(i), p.getY(i), p.getZ(i)));
  const ok = w > -0.0005 && (w < 0.003 || name === "lever, closed 0%"); if (!ok) bad++; // (an open hand has not landed yet)
  console.log(`${ok ? "ok  " : w < 0 ? "THROUGH" : "FLOATS "} ${name}: ${(w * 1000).toFixed(2)} mm`);
}
console.log(bad ? `FAILED: ${bad} grips` : "PASSED: every grip touches its object and none enters it");
process.exit(bad ? 1 : 0);
