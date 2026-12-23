// Many stills from ONE bundle and ONE browser. pov.py calls it:
//   node plan/stills.mjs --bundle out/bundle --no-bundle --jobs jobs.json --out out/x [--scale 0.5] [--tabs 2]
// jobs.json: [{ "id": "S01_0.5", "comp": "Lab", "props": {...}, "frame": 0 }]
// Frames print probes with console.log("INKPROBE " + json); they are saved as <out>/probe.json (core/probe.tsx).
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const arg = (k, d) => {
  const i = process.argv.indexOf("--" + k);
  return i < 0 ? d : process.argv[i + 1];
};
const has = (k) => process.argv.includes("--" + k);
const entry = arg("entry", "src/index.tsx");
const out = arg("out", "out/lab");
const scale = Number(arg("scale", "0.5"));
const tabs = Number(arg("tabs", "2"));
const jobs = JSON.parse(fs.readFileSync(arg("jobs"), "utf8"));
const bundleDir = path.resolve(arg("bundle", "out/bundle_" + path.basename(path.dirname(entry))));
fs.mkdirSync(out, { recursive: true });
const t0 = Date.now();
if (!has("no-bundle")) await bundle({ entryPoint: path.resolve(entry), outDir: bundleDir, publicDir: path.resolve("public"), symlinkPublicDir: false });
const t1 = Date.now();
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions });
const probes = {};
const comps = new Map();
let fail = 0;
const run = async (j) => {
  const key = j.comp + JSON.stringify(j.props ?? {});
  if (!comps.has(key)) comps.set(key, await selectComposition({ serveUrl: bundleDir, id: j.comp, inputProps: j.props ?? {}, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 240000 }));
  try {
    await renderStill({
      composition: comps.get(key), serveUrl: bundleDir, output: path.join(out, j.id + ".png"), inputProps: j.props ?? {}, frame: j.frame ?? 0,
      puppeteerInstance: browser, chromiumOptions, scale: j.scale ?? scale, timeoutInMilliseconds: 240000, overwrite: true,
      onBrowserLog: (l) => {
        if (l.text.startsWith("INKPROBE ")) probes[j.id] = JSON.parse(l.text.slice(9));
        else if (l.type === "error") console.log("[page]", j.id, l.text.slice(0, 400));
      },
    });
    console.log("done", j.id, ((Date.now() - t1) / 1000).toFixed(1));
  } catch (e) {
    fail++;
    console.log("FAILED", j.id, String(e).slice(0, 500));
  }
};
const queue = [...jobs];
await Promise.all(Array.from({ length: tabs }, async () => { while (queue.length) await run(queue.shift()); }));
await browser.close({ silent: true });
if (Object.keys(probes).length) fs.writeFileSync(path.join(out, "probe.json"), JSON.stringify(probes));
console.log(`bundle ${((t1 - t0) / 1000).toFixed(1)} s, ${jobs.length} stills ${((Date.now() - t1) / 1000).toFixed(1)} s, ${fail} failed`);
process.exit(fail ? 1 : 0);
