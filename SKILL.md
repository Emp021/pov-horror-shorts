---
name: pov-horror-shorts
description: Use when making first-person (POV) 3D horror story Shorts or Reels - someone at the door, texts on a phone, rules to survive, a "what would you do?" A/B ending, stories told in parts - or when such a video has hands passing through objects, a face that looks goofy instead of scary, flat sound, or effects lost on a phone speaker. Covers story, scene, voices, sound, checks, render.
---

# POV horror Shorts

Animated horror stories the viewer lives through: the lens is the main character's head, their hands are in the picture, their
breath and voice are in the ears. Vertical, 30-60 s a part, 3-6 parts, each ending on a choice, and the same story whole: one vertical Short and one 16:9 film (2-4 min). Everything is code (Remotion +
three.js) and generated sound; `templates/` is a complete project with one finished scene, `maintenance`, and its small example story from script to review (`story/leak.md`).

**The one principle: the viewer IS the character.** Every decision follows from it. What they hold must be held, what they touch
must sound close, what they fear must come at the lens, and they must speak.

## Every story and every part starts with the parts review (compulsory)
Go through EVERY part of this skill before you build: `python plan/pov.py review STORY`, then `review EP` for each part (the list: [references/parts.md](references/parts.md)). ALWAYS = in every video. WHEN = used as soon as the story
has that thing; if not, write down why. Only the user can leave a compulsory part out. `stills`, `check`, `render`, `film` and `deliver` refuse until every line is decided and the chosen parts are found in the scenes.
Answers, one a line: `python plan/parts.py set EP -` with `use ID "12.4 s: where"` or `no ID "why"`. A new part of the skill gets a line in `plan/parts.json`.

## Start
New machine: [SETUP.md](SETUP.md). New project: `python <this skill>/scripts/new_project.py <folder>`, then in it
`npm install` and `python plan/pov.py setup`. See the finished scene first: `python plan/pov.py stills maintenance 1.8 3.5 8.6 11.8 13 20.35`.

## Order of work (stop for the user's OK at each GATE, unless told to work alone)
1. **Story** for ALL parts, before any scene, each part's **first line** before the rest, with the `hook-writer` skill (POV horror format) if it is installed: [references/story.md](references/story.md).
   With it: what is NEW (monster, places) and what comes from the library, the **share moment** of every part (`python plan/share.py STORY`), three openings side by side (`python plan/openings.py EP`), and whether the last choice gets two real endings. GATE: the user approves the script.
   Then **the parts review** (above): it decides what the story and each part are built with.
2. **Voices**: one take per character and mood; read the word onsets; write `timing.ts`: [references/sound.md](references/sound.md).
3. **Scene**: `pov.py new EP` copies the example under a new name; change `rig.ts` (head, hands), `Episode.tsx` (what is seen), reuse
   `src/sets/apartment`, `src/library/stage.tsx` (rooms, scares) and `src/pov/objects.ts` (things a hand can hold). A speaking face lives: `python plan/lips.py EP`: [references/first-person.md](references/first-person.md), [references/look.md](references/look.md).
4. **Look, you first**: `pov.py stills EP <second of every story beat>` makes one large page per beat, with a view FROM THE SIDE of everybody who sits, lies or leans. Open EVERY page yourself, answer what you SEE
   (`python plan/eyes.py set EP -`), repair every fault; the same with `--wide`. `render` refuses before that. GATE: only then show the user the pictures. A man inside a seat and a neck out through a chin had passed
   every measuring check; the user saw both at first glance.
5. **`pov.py check EP` must say ALL PASSED.** With `--wide` too. Then `pov.py motion EP` and look at every sheet: stills hide popping props and dead stretches. The list "flicker, floating things and signs nobody can read" never fails the check: look at every line of it. LEFT OUT = a big thing marked `solid: false`: the check is blind there, take the mark off.
6. **Sound**, in 3D for headphones (`plan/space.py`): `sounds.json`, `mix.py`, `pov.py mix EP`: every word understood, no LOW line, nothing at 15+ dB, no effect "never heard". `finish` refuses while a line is LOST or LOW or an effect is never heard; meant so: `python plan/heard.py EP ok "<take or effect>" "why"`.
7. **Render**: `pov.py render EP`, `pov.py finish EP`; look at the sheet and at every flagged frame; `python plan/tension.py EP` for a hint where it drags; `pov.py patch` for small fixes:
   [references/production.md](references/production.md). GATE: the user watches it with sound.
8. **The 16:9 film**, from the same staging: `render EP --wide` for each part, then `pov.py film STORY EP1 EP2 ...` (no black between the parts, sound running on, movie captions with the speaker's name). Vertical only? `pov.py join`. Publish the film too:
   [references/production.md](references/production.md). The same day the whole story also goes out as ONE vertical Short: `python plan/full_short.py`.
9. **The thumbnail**: `python plan/thumbs.py A B`, then `--final`. For the film it decides the click: give it as much care as a scene. `python plan/cover.py` turns it into the tall cover.
10. **`pov.py deliver IN OUT`, once, the last step for EVERY file before an upload**: the headphone notice, and dark scenes that survive YouTube. Look at the first 4 s: the notice lies on nothing.
11. **The upload, only when the user orders it**: `plan/studio_upload.py` + `.js` fill in YouTube Studio in one go, for one video or all parts, and read it back: [references/upload.md](references/upload.md).

## Rules (each one was a rejected render)
| Rule | Why, and how |
|---|---|
| **Every part opens on a whole spoken sentence**: the premise, 6-9 words, first word by 0.25 s, over the threat. `pov.py opening EP` must say ok. | Parts that opened on a face with three slow words, or with no voice, lost 29-44% at the swipe; the same channel's spoken openings lose 14-26%. |
| **A new story gets a NEW monster and NEW places.** Reuse only sounds, hands, objects, light and the way a scare moves. An old monster returns only when the user asks for a sequel. | The library saves work; it must not make the videos look alike. |
| **Every video is mixed in 3D and says so**: a small "Use headphones" line over the first seconds, never a title card. Only on a mix that IS 3D (`--flat` leaves it out). | Viewers must know it is there; a card in front would cost the first second. |
| **Nothing passes through the viewer's hands.** Every held object has a grip that was tested: `gripOf` finds one for a new object, the hand-made ones are in `src/pov/hands.ts`. | In first person it is the first thing people see. The scene check counts a hand and what it holds as ONE thing and cannot see it: only `hands_check.mjs` does. List every new object in the episode's `obstaclesAt`. |
| **A hand lands open, then closes; opens, then lifts.** It leaves toward the viewer, never across a moving door. | Closing on the way down drives the thumb through the handle. `openByLever` does it right. |
| **The viewer speaks.** At least: a question, a doubt, the message read under their breath, a "no no no", a scream. | Breathing alone was heard as "he has no voice". |
| **A character who turns gets a second voice.** Ordinary while ordinary, a creature once it shows itself; its captions turn red. | One creepy voice from the start gives the twist away. |
| **Horror faces are painted** (`CreepFace`): lidless stare, pin pupils, too many teeth. Never the engine's cartoon face. Its mouth follows the voice, its eyes hold the viewer, it twitches (`life`), and in the scare itself it only stares. | The stock face reads as goofy; a painted face that never moves reads as a mask. |
| **Hide, then show.** The face stays out of the picture (doorframe, phone, dark) until the text has made the viewer afraid of it. | It is the whole scare. |
| **The part tag shows for the first 3-5 s only**, at `y: 380` or lower. | It covers the picture and dates the shot; higher up it meets the headphone notice. |
| **The ending has its own sound**: a boom as the choice lands, a clock that speeds up, a held breath of silence, then the lunge and the cut to black. | A silent card kills the tension. |
| **Sound is where the viewer is**: my body dry and close, the room around me, him in the corridor's echo, muffled until the door opens. | A flat mix of effects "feels off". |
| **Check sound above 250 Hz** (the mixer prints it) and in the finished MP4. | A phone cannot play a sub boom; AAC lifts peaks over 0 dB. |
| **The film never goes black between or inside its parts**; only a Short ends in black. A line spoken in the dark gets a picture in the wide version (`dark: (t, wide) => ...`): a face in a dying light, a turn to the door. | "The screen goes black and then the next scene comes: annoying." |
| **The film's captions are a cinema's**: small, low, `Name: line`, one colour per speaker; a voice that turns changes name and colour. The Shorts keep their big word-by-word captions. | A long film is watched, not skimmed. |
| **A thumbnail face looks INTO the lens.** One face, one glowing colour, three words on black. | Busy pictures and faces that look past you were turned down. |
| **A message on the phone stays up for its reading time** (0.6 s + a quarter second a word, at least 1.5 s), then something happens. | Held messages were the most common slow stretch in twelve finished parts. |
| **Dark, but readable**: mean L* 13-20, one warm lamp, one sick colour outside. | Brighter is not scary; darker is a black phone. |
| **Text never covers a face or the message.** Fingers stay under the message; faces sit above the captions. | |
| **No stretch longer than ~3 s where only the sound tells the story.** Give it something to see: water under the door, a light that pulses with the ringing, shadows that move. | Nine seconds of a closed door is where people swipe. |
| **Own characters, own stories.** References are for measuring only. | Someone's hooded stranger is their channel. |

## When something is wrong
| You see | Do |
|---|---|
| `opening` says WEAK on a part that is already rendered | `pov.py hook EP --quick`: a line and pictures that exist already go in front, no 3D render ([references/production.md](references/production.md)) |
| hands_check: THROUGH ... at t | look at that second at full size; move the finger path or the timing, never shrink the check |
| see-through copies of a moving thing | it has no blur mover: add its point to `movers` in `Episode.tsx` (hands are added by themselves) |
| numbers or a lamp that switch smear into each other | give them `stepped(t)` (`src/engine/core/blurPlan.ts`): the measured blur sees movement, not switching |
| the fast render stops with "cannot" | an overlay uses a filter, clip-path, mask or blend mode over the picture: draw it plainly, or `render EP --old` |
| `check` lists FLICKER or something floating | `python plan/touch_look.py COMP out/EP/touch.json out/look.jpg`; a thing that is meant goes into `touch.json` with `kind` and `why`. In doubt whether the check sees the scene at all: `touch_check.mjs --plant` must find two faults |
| a dark scene turns to mud on YouTube | it missed `pov.py deliver`; more grain or a bigger file does not help |
| the 3D sound sits inside the head | give the mixer the room's walls (`box`); a place in metres of the picture, not left and right |
| a one-frame pop at a focus change | glide the focus in 1/m, as `focus` in the example does |
| `check`: the neck comes out through the chin | lift the chest, never bend only the head: `MOVES.lieFront({ look: 1 })`. A hand of a lying or falling body: `reachRigW` (`src/engine/core/ik.ts`) |
| a line is LOST in `mix` | `step_back(a, b, -9)` under whispers, raise the line; a riser is the usual culprit |
| a new sound sits wrong | `pov.py listen EP`: place it by its measured start, not by the file's start |
| a face burns out under a torch | lower the light with the distance squared (or more), and start it behind the torch (`Flashlight back`) |
| a twist that is not understood | show the normal thing and the wrong thing in ONE frame (him in the tub, the same tub empty in the mirror), and let the viewer's character name it in two words |
| a jump at a cut in the film (a hand that was gone is back) | in the Short the black hid it: change the first frames of the next part for `wide` only, and `patch` those |
| water, smoke or cloth reads as a rug or a slab | break the outline into uneven lobes, start it as wide as its source, add a few loose spots, and let the light lie on it in short moving bands |
| an animation looks silly in the middle (a squat, a wave) | hide it behind the phone, or cover it with the light's flicker |

## Files
`templates/plan/pov.py` (every step; run it without arguments for the list) · `plan/parts.json` every part of the skill · `templates/src/pov/` the first-person kit · `src/sets/` reusable places ·
`src/episodes/` one folder per part · `src/library/` rooms, scares, the page to browse (`python plan/library.py --stills`) · `src/cast/` the characters · `thumbs/` the film's thumbnail · `src/engine/` characters, props, materials, light: [references/engine.md](references/engine.md).
