// The viewer's own hands and sleeves against everything they could pass through, 60 times a second through a whole episode.
//   node plan/hands_check.mjs <episode folder> [wide]        exit 1 when anything goes deeper than 0.5 mm
// The scene check (solid_check.mjs) treats a hand and what it holds as one thing, so it can never see this.
import { distTo, load } from "./load.mjs";
const ep = process.argv[2]; if (!/^[\w-]+$/.test(ep ?? "")) throw new Error("usage: node plan/hands_check.mjs <episode folder>");
const { rig, THREE, cuffGeo } = await load(`import * as rig from "./src/episodes/${ep}/rig"; export { rig }; export * as THREE from "three"; export { cuffGeo } from "./src/engine/char/geometry";`);
const wide = process.argv[3] === "wide", v = new THREE.Vector3(), H = new THREE.Matrix4().makeScale(1.7, 1.7, 1.7), bad = {}, near = {}; let n = 0, frames = 0;
for (let t = 0; t < rig.T.end; t += 1 / 60) {
  const me = rig.viewerAt(t, wide); if (!me.right && !me.left) continue; frames++;
  const obs = rig.obstaclesAt(t, wide).map((o) => ({ ...o, inv: o.m.clone().invert() }));
  for (const side of ["right", "left"]) {
    const a = me[side]; if (!a) continue;
    for (const [part, g, m] of [["hand", a.held.hand.skin, a.held.m], ["sleeve", a.sleeve.arm, H], ["cuff", cuffGeo(), a.sleeve.cuff]]) for (const o of obs) {
      if (o.skip === side) continue;
      const M = o.inv.clone().multiply(m), p = g.attributes.position, k = `${side} ${part} / ${o.name}`;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(M); n++;
        const d = distTo(o, v.x, v.y, v.z); near[k] = Math.min(near[k] ?? 9, d);
        if (d < -0.0005) { const b = (bad[k] ??= { deep: 0, from: t }); b.to = t; if (-d > b.deep) { b.deep = -d; b.at = t; b.p = v.toArray().map((x) => +x.toFixed(4)); } }
      }
    }
  }
}
console.log(`${ep}${wide ? " (16:9)" : ""}: ${frames} moments, ${(n / 1e6).toFixed(1)} M points measured`);
for (const [k, b] of Object.entries(bad)) console.log(`THROUGH  ${k}: ${(b.deep * 1000).toFixed(1)} mm, ${b.from.toFixed(2)}-${b.to.toFixed(2)} s, worst at ${b.at.toFixed(2)} s, point ${b.p} of the ${k.split(" / ")[1]}`);
for (const [k, d] of Object.entries(near)) if (d < 0.004 && !bad[k]) console.log(`touching ${k}: ${(d * 1000).toFixed(2)} mm`);
console.log(Object.keys(bad).length ? "FAILED" : "PASSED: nothing passes through anything");
process.exit(Object.keys(bad).length ? 1 : 0);
