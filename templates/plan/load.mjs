// Runs the project's TypeScript in Node: `const m = await load('export * from "./src/..."')`.
import { build } from "esbuild";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { pathToFileURL } from "node:url";
export const load = async (contents) => {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pov-")), "m.mjs");
  await build({ stdin: { contents, resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: out, jsx: "automatic", logLevel: "error", banner: { js: 'import{createRequire}from"module";const require=createRequire(import.meta.url);' } });
  try { return await import(pathToFileURL(out).href); } finally { fs.rmSync(path.dirname(out), { recursive: true, force: true }); }
};
/** how far outside (+) or inside (-) a point p (in the obstacle's own frame) is, metres */
export const distTo = (o, x, y, z) => {
  if (o.r !== undefined) { const q = Math.hypot(x, z) - o.r, h = Math.max(o.y0 - y, y - o.y1); return q > 0 && h > 0 ? Math.hypot(q, h) : Math.max(q, h); }
  const a = Math.max(o.lo[0] - x, x - o.hi[0]), b = Math.max(o.lo[1] - y, y - o.hi[1]), c = Math.max(o.lo[2] - z, z - o.hi[2]), d = Math.max(a, b, c);
  return d > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) : d;
};
