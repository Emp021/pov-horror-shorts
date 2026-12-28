# Setup (once per computer, about 20 minutes)

## 1. Tools
| | Version | Check |
|---|---|---|
| Node.js | 20 or newer | `node --version` |
| Python | 3.10 or newer | `python --version` |
| ffmpeg and ffprobe | any build from 2024 on | `ffmpeg -version` |
| A graphics card with WebGL 2 | any | tested with 16 GB of memory |

Tested on Windows 10. macOS and Linux should work (the tool is Python and Node), but are not tested.

Python packages, from this skill's folder:
```
python -m pip install -r requirements.txt
```
ffmpeg must have the `zscale` filter (`ffmpeg -filters` lists it; the "full" builds do), `pov.py deliver` needs it.
`faster-whisper` downloads its speech model (~500 MB) the first time `mix` checks the words.

If `python` opens the Microsoft Store on Windows: Settings > Apps > Advanced app settings > App execution aliases > turn off python.exe.

## 2. A project
```
python scripts/new_project.py ../my-horror-channel
cd ../my-horror-channel
npm install
python plan/pov.py setup
```
`setup` writes `pov.config.json` (your tool paths; git ignores it) and lists anything missing. Every line must say ok.

## 3. See it work
```
python plan/pov.py kit
python plan/pov.py stills maintenance 1.8 3.5 8.6 11.8 13 20.35
python plan/pov.py check maintenance
```
The first render downloads Remotion's own browser (~130 MB). Open `out/kit/sheet.png` and `out/maintenance/stills/sheet.png`; `check` must end with ALL PASSED.

## 4. Voices and sounds
The skill expects a voice service with word timings and sound effects. It was made with **ElevenLabs** (connect it in Claude as a connector or plugin; sign in there, never paste a key into the chat). Use a paid plan if you earn
money with the videos: the free one has no commercial licence.

To hear the example scene, make the sounds listed in `src/episodes/maintenance/sounds.json`, save them as `audio/maintenance/voice/<name>.mp3` and `audio/maintenance/sfx/<name>.mp3`, run
`python plan/pov.py listen maintenance`, and move the start times in `timing.ts` and `mix.py` to where your files really start. Then:
```
python plan/pov.py mix maintenance
python plan/lips.py maintenance
python plan/pov.py render maintenance
python plan/pov.py finish maintenance
python plan/pov.py deliver out/maintenance/maintenance.mp4 out/maintenance/maintenance_upload.mp4
```
`lips.py` measures the mouth from YOUR voice files.

## 5. Modelled things: Sculta
Needed as soon as a story shows a car, a machine or a mechanical thing (a lock, an old clock) close to the lens. A separate free 3D modeller (GPL-3.0-or-later, github.com/wrong-nebula/sculta), in a folder of its own; the finished `.glb` is all a render needs:
```
npm install --prefix ~/tools/sculta sculta-3d@0.4.7
node ~/tools/sculta/node_modules/sculta-3d/bin/sculta.mjs eval --strict --scene --out lock.glb lock.sculta
```

## 6. Uploading (optional)
With an agent that can run JavaScript in your browser (Claude in Chrome), `plan/studio_upload.py` fills in YouTube Studio for you. Put `"channel_id": "UC..."` and
`"publish_time": "17:00 +00:00"` (your usual hour and the zone of your computer) into `pov.config.json` and follow [references/upload.md](references/upload.md).

## 7. When it does not work
| Problem | Fix |
|---|---|
| a render stops or hangs | run it again: finished chunks are kept, a hung one is stopped and tried again |
| the computer crawls while rendering | `render EP --gentle` |
| black patches in single frames | two renders shared the graphics card: never start one outside `pov.py`; `patch` those frames |
| "missing sound" | the file name must match `sounds.json` exactly |
| `npm install` complains about versions | use Node 20 or newer, and keep `package-lock.json` |
