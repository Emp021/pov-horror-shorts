// The motion of an episode at a glance: every Nth frame, small, for one contact sheet. Much faster than a preview video.
//   node plan/motion.mjs --bundle out/bundle --comp MM1 --out out/mm-1/motion [--every 6] [--scale 0.2] [--from 0 --to 300]
import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : process.argv[i + 1]; };
const out = arg("out"), chromiumOptions = { gl: "angle" }; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const browser = await openBrowser("chrome", { chromiumOptions }), common = { serveUrl: path.resolve(arg("bundle", "out/bundle")), puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 240000, inputProps: {} };
const comp = await selectComposition({ ...common, id: arg("comp") }), t0 = Date.now();
const r = await renderFrames({ ...common, composition: comp, imageFormat: "jpeg", jpegQuality: 88, outputDir: out, everyNthFrame: Number(arg("every", "6")), frameRange: [Number(arg("from", "0")), Math.min(comp.durationInFrames - 1, Number(arg("to", "1e9")))], scale: Number(arg("scale", "0.2")), concurrency: 3, muted: true, onStart: () => {}, onFrameUpdate: () => {} });
await browser.close({ silent: true }); console.log(`${r.frameCount} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(0);
