# Changelog

## 1.10.0
A person can no longer go through themselves without anybody noticing. Picture: [docs/WHATS-NEW.md](docs/WHATS-NEW.md#new-in-110-hands-no-longer-vanish-inside-heads).
- **`core/ownbody.ts`**, part of `pov.py check`: an arm, hand or leg that disappears in the own head, hair, body or other limb; a tie or a strand of hair that dives under the skin; hair or a hat through a wall or another person; a hand that left its sleeve. What only touches is left alone.
- **Ten ready-made poses repaired** (`char/moves.ts`, `char/body.ts`): cower, headInHands, facepalm, think, throw, pickUp, limp, jump, sneak, crawl. A hand sent to a place on the head the arm cannot reach stops on the skin.
- **Gaps in close-ups:** near the lens a part 1 cm beside the thing it belongs to is reported.
- Tested on planted faults, on every ready-made pose with three bodies, and on a finished part (no false alarm). Known limits: wide cloth and a hat that sits wrong are not seen; the viewer's own hands have their own check, as before. No new part has been published with it yet.
- **Updating a project:** copy `templates/src/engine/`, `templates/plan/solid_check.mjs` and `parts.json`. A monster that is meant to bend like that goes into the episode's `touch.json` with a why. The ten poses look a little different; finished parts are left alone.

## 1.9.1
- Only words: the upload helper has passed its first whole upload on the real YouTube Studio, with the Schedule click (form 28 seconds, click 4, every field read back right). Several videos in one go are still tested on a copy of the form only. No tool has changed.

## 1.9.0
The agent looks at its own pictures before you do. Picture: [docs/WHATS-NEW.md](docs/WHATS-NEW.md#new-in-19-the-agent-looks-first).
- **`plan/eyes.py`**, part of `pov.py stills`: one page per story beat, with a side view of everybody who sits, lies or leans, and a written answer to each. `render` refuses while a page is open (`--wide` has its own pages). Without seconds, `stills EP` makes the same beats again; a page that looks the same keeps its answer.
- **Speech is locked like the effects:** `finish` refuses while a line is LOW (under 6 dB over the rest) or LOST (a third of it or more not understood). Meant so: `python plan/heard.py EP ok "<take>" "why"`. An old result no longer speaks for a new mix.
- **The scene check** names big things marked `solid: false` and does not pass with them, reports a neck that comes out through the chin, and signs that are covered or too small. The long check says how far it is.
- **An example story**, small and whole: `templates/story/leak.md` with share moment, captions, three openings and its review.
- `MOVES.lieFront({ look: 1 })`, `reachRigW` (a hand of a lying or falling body); the book stack no longer flickers from far away.
- Known limits: a tool can only ask the agent to look. Hair, cloth and gaps between parts are still found only by eye. Tested on finished parts and planted mistakes; no new part has been published with it yet.
- **Updating a project:** copy `templates/plan/` and `templates/src/engine/`. Parts that are finished are left alone; one in progress needs `pov.py stills EP` and `pov.py mix EP` once more.

## 1.8.0
Every effect is checked: can it be heard? Measured on 15 finished parts with 267 effects: 6 could not be heard in any of their places. Picture: [docs/WHATS-NEW.md](docs/WHATS-NEW.md#new-in-18-every-effect-is-heard).
- **`plan/heard.py`**, runs by itself in `pov.py mix`: every `x.put(...)` that is not speech against everything else at that moment, from 250 Hz up (what a phone plays), named by its recording. Until now only speech was measured by itself, and effects only at the moments named in `watch`.
- **`pov.py finish` refuses** while an effect is never heard. Left on purpose: `python plan/heard.py EP ok "name" "why"`. Lost at single moments = a hint with the second.
- The mix itself is unchanged: two parts mixed with the old and the new code are the same file, byte for byte.
- Known limits: music and speech are not in this list; it cannot tell whether a sound is the right one. Tested on finished parts and planted mistakes; no new part has been published with it yet.
- **Updating a project:** copy `heard.py`, `povmix.py`, `space.py`, `pov.py` and `parts.json` from `templates/plan/`. Parts that are finished are left alone; one in progress needs `pov.py mix EP` once more.

## 1.7.0
Every part of the skill is looked at for every story and every part. A check of three finished stories showed ten parts that none of them had used. Picture: [docs/WHATS-NEW.md](docs/WHATS-NEW.md#new-in-17-nothing-is-forgotten).
- **The parts review** (`plan/parts.py`, `pov.py review STORY` and `review EP`): all 53 parts in `plan/parts.json`, as a page: `references/parts.md`. ALWAYS = compulsory, WHEN = compulsory as soon as it is true for the story, built in = works by itself.
- **Locks:** `stills` refuses while a line is undecided; `check`, `render`, `film` and `deliver` refuse while a chosen part is not found in the scenes. Only the user can leave a compulsory part out (`parts.py waive`).
- **`render` now needs a passed `check`** that is newer than the scenes. Before, the guide only asked for it.
- It asks again when a "no" does not fit the script or the scenes, when one reason was copied for many parts, and when the skill has got a new part since. `parts.py report` shows what nobody has used yet; `parts.py audit` fails when a file of the starter belongs to no part.
- **`src/engine/core/glb.tsx`:** finished models (.glb, for example from Sculta) in one line, named in the episode's `models`.
- Known limits: the tool sees that a part is in the scene code, not whether it is used well. Look at the pictures.
- **Updating a project:** copy `plan/parts.py`, `plan/parts.json`, `plan/pov.py`, `src/engine/core/glb.tsx` and `src/pov/episode.tsx`. Episodes and stories that were finished before need no review: `python plan/parts.py older EP EP2 STORY`.

## 1.6.1
The upload helper works on the real YouTube Studio now. A first test there found two faults that the copy of Studio's form had hidden.
- **Tags:** Studio turns the text into tags only when the field loses the focus; the helper now leaves the field before it checks them. In 1.6.0 it stopped here.
- **Date:** the calendar takes a date only when its little form is submitted, not on Enter. In 1.6.0 the date stayed as it was, and the helper refused to go on.
- Tested on the real Studio with a private clip: everything up to the Schedule button in 13 seconds, read back correctly. The Schedule click and a batch have passed on a copy of Studio's form only.
- To update: replace the skill folder; in a running project copy `templates/plan/studio_upload.js`.

## 1.6.0
Uploading through YouTube Studio without waiting between steps. Picture: [docs/WHATS-NEW.md](docs/WHATS-NEW.md).
- **`plan/studio_upload.py`** checks files, texts and dates and hands the videos to Studio on your own computer: all parts, the whole Short and the film from one list (`story/uploads.json`). It stops on a missing file, a past date, two videos at one time and a video that is already in `story/published.json`.
- **`plan/studio_upload.js`** fills in the form in one tab, goes on as soon as Studio is ready, and reads every field back. It does not press Schedule when something differs.
- Guide: `references/upload.md`. New optional settings in `pov.config.json`: `channel_id`, `publish_time`, `upload_language`, `upload_category`, `upload_ai`. The "AI use" question stays blank unless you have answered it.
- Known limits: Studio in English (US) only; needs an agent that can run JavaScript in your browser. It has passed on a copy of Studio's form (two videos filled in and scheduled in 20 seconds, without the upload itself) and its read-back on the real Studio. A first full upload with it is still to come, so look at the first one before you press Schedule.

## 1.5.0
Ten steps in one: what three finished stories and their first viewers taught. Pictures: [docs/WHATS-NEW.md](docs/WHATS-NEW.md).
- **3D sound for headphones** (`plan/space.py`): a sound gets a place in the room and stays there when the head turns. The example is mixed this way. **`pov.py deliver`** lays a small "Use headphones" line over the opening.
- **Living faces**: the mouth follows the voice (`plan/lips.py`), the eyes hold the viewer, small twitches (`src/pov/life.ts`).
- **Hands find their own grip** on new objects (`src/pov/autogrip.ts`): eleven objects ready, both hands, tested at every stage of closing. New hand-made grip: pushing a button.
- **The whole story as one vertical Short** (`plan/full_short.py`), without tags, cards or black between the parts, and its tall cover (`plan/cover.py`).
- **Dark scenes survive YouTube better** (`plan/dark.py`, part of `deliver`).
- **Half the render time**: `pov.py render` adds up the motion blur on the graphics card (`plan/fast_render.mjs`); `--old` keeps the old way. The blur is also measured, so a forgotten `movers` point no longer leaves copies.
- **New checks**: surfaces that flicker and things that float (`plan/touch_check.mjs`); it found and we fixed two flickering tub surfaces in the bathroom.
- **The library** (`src/library/stage.tsx`, `plan/library.py`): any monster in any room with any of six scares, and a page to browse. Rule: a new story still gets a new monster and new places.
- **The story**: the share moment (`plan/share.py`), three openings side by side (`plan/openings.py`), two real endings after the last choice.
- **Recorded human movement** (`src/engine/char/motion.ts`, `plan/motion.py`): five clips, and a search through 2,435 free recordings.
- **Hints, not verdicts**: a tension meter (`plan/tension.py`), and real viewer numbers side by side (`plan/viewers.py`).
- Mixing again takes seconds (decoded sounds are kept); a sound made for one story is found by all.
- `pov.py new` works from any episode, also from one with a film version.

## 1.4.0
Every part works alone.
- **New rule**: by second 5 a stranger knows what is after them, what the rule is, and why they do the next thing (`references/story.md`, "Every part works alone"). Later parts get a setup of 3-5 s from real moments of the part before, ordered so that the next line is an answer.
- `hook.py`: several lines in front, a line after the cut, a caption that leaves at a cut (`until`), pieces that keep their own voice.

## 1.3.0
A stronger first second, from real "stayed to watch" numbers.
- **New rule: every part opens on a whole spoken sentence**, the premise in 6-9 words, first word by 0.25 s (`references/story.md`, "The first line", with the measurements and their limits).
- **`pov.py opening`** checks the first three seconds of any video: sound, first word, words in 2 s, dead time, brightness, and a sheet to look at.
- **`pov.py hook`** gives a finished Short a new opening from lines and pictures that already exist, without a 3D render.
- The example scene `maintenance` still opens the old way.

## 1.2.1
- New in `references/production.md`: "On the channel" - title and thumbnail as one hook, the order of release, upload defaults, the limit on covers, the safe area of a channel cover.

## 1.2.0
What the first finished film taught (four Shorts and a 16:9 film from one staging, both approved).
- **The film no longer goes black between its parts.** `film.py` cuts each part at its last picture and lets its last sound roll on. `dark`, `shotAt` and `movers` get `wide`, so the film can show what a Short leaves in the dark.
- **Cinema captions for the film**: small, low, `Name: line`, one colour per speaker, burned in from `story/NAME.captions.json`, with lines and sounds the Shorts do not caption. No new render needed.
- **A thumbnail scene** (`thumbs/`, `plan/thumbs.py`): a face at a door's edge, a hand with real knuckles and nails, three words; a sheet at phone size; a JPG under YouTube's limit.
- Water under a door is a puddle with uneven lobes, loose spots and broken reflections (it used to look like a rug).
- New in the guides: small changes without a new render, the last look at the finished file, the channel as a brand, two suspects and one liar, light in the dark.
- The showcase pictures are left out for now.

## 1.1.0
- **16:9 films.** Give an episode `film: { end }` and `camAt(t, wide)`: the same staging gets its own wide lens (`<id>Wide`), without tag, captions and card. `--wide` works on stills, motion, check, preview, render,
  patch and finish; `pov.py film NAME EP1 EP2 ...` joins the parts with the sound running on over the cuts and writes the subtitles.
- **New hands**: a palm on a door (`palmGrip`, `pushFlat`) and a deadbolt being turned (`boltGrip`, `turnBolt`). `holdRod` can move outwards.
- **The phone** can type and send, call and be called, and scroll back to an old message. Long threads slide up, so the newest message stays clear of the fingers.
- **The apartment** has a bathroom at the end of the hall: tub, curtain, wet floor, water under the door, and a mirror that leaves out whatever you choose. The front door has a working bolt, the door across the corridor opens,
  the lamp can go out.
- `povkit.py`: ready-made first-person sounds (`Kit`). Parts of one story can share one sound folder (`sounds.txt`). Another person's footsteps can come from the picture (`rig.heavy`).
- `pov.py motion`: every 6th frame as sheets, the quick look at the movement. A changed mix no longer re-renders the picture.
- Any painted face can ride a character (`FaceMask`); `Peephole` and `Title` overlays.
- **Fixed:** `hands_test.mjs` counted no failures (the counter had slipped into a comment), so a bad grip still said PASSED. All grips pass the working test.

## 1.0.0
First release: the first-person kit (camera, phone, lever and rod grips, hand check), the painted horror face, the apartment, the example scene `maintenance`, the first-person mixer, and one tool (`pov.py`) from stills to the
finished film.
