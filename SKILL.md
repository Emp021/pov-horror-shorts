---
name: pov-horror-shorts
description: Use when making first-person (POV) 3D horror story Shorts or Reels - someone at the door, texts on a phone, rules to survive, a "what would you do?" A/B ending, stories told in parts - or when such a video has hands passing through objects, a face that looks goofy instead of scary, flat sound, or effects lost on a phone speaker. Covers story, scene, voices, sound, checks, render.
---

# POV horror Shorts

Animated horror stories the viewer lives through: the lens is the main character's head, their hands are in the picture, their
breath and voice are in the ears. Vertical, 30-60 s a part, 3-6 parts, each ending on a choice, and the same story as one 16:9 film (2-4 min). Everything is code (Remotion +
three.js) and generated sound; `templates/` is a complete project with one finished scene, `maintenance`.

**The one principle: the viewer IS the character.** Every decision follows from it. What they hold must be held, what they touch
must sound close, what they fear must come at the lens, and they must speak.

## Start
New machine: [SETUP.md](SETUP.md). New project: `python <this skill>/scripts/new_project.py <folder>`, then in it
`npm install` and `python plan/pov.py setup`. See the finished scene first: `python plan/pov.py stills maintenance 1.8 3.5 8.6 11.8 13 20.35`.

## Order of work (stop for the user's OK at each GATE, unless told to work alone)
1. **Story** for ALL parts, before any scene: [references/story.md](references/story.md). GATE: the user approves the script.
2. **Voices**: one take per character and mood; read the word onsets; write `timing.ts`: [references/sound.md](references/sound.md).
3. **Scene**: `pov.py new EP` copies the example under a new name; change `rig.ts` (head, hands), `Episode.tsx` (what is seen), reuse
   `src/sets/apartment`: [references/first-person.md](references/first-person.md), [references/look.md](references/look.md).
4. **Look**: `pov.py stills` at every story beat; open the sheet AND the single pictures at full size; the same with `--wide`. GATE: show the sheet.
5. **`pov.py check EP` must say ALL PASSED.** With `--wide` too. Then `pov.py motion EP` and look at every sheet: stills hide popping props and dead stretches.
6. **Sound**: `sounds.json`, `mix.py`, `pov.py mix EP`: every word understood, no LOW line, nothing at 15+ dB.
7. **Render**: `pov.py render EP`, `pov.py finish EP`; look at the sheet and at every flagged frame; `pov.py patch` for small fixes:
   [references/production.md](references/production.md). GATE: the user watches it with sound.
8. **The 16:9 film**, from the same staging: `render EP --wide` for each part, then `pov.py film STORY EP1 EP2 ...` (no black between the parts, sound running on, movie captions with the speaker's name). Vertical only? `pov.py join`. Publish the film too:
   [references/production.md](references/production.md).
9. **The thumbnail**: `python plan/thumbs.py A B`, then `--final`. For the film it decides the click: give it as much care as a scene.

## Rules (each one was a rejected render)
| Rule | Why, and how |
|---|---|
| **Nothing passes through the viewer's hands.** Every held object has its own grip in `src/pov/hands.ts`: finger paths at surface + finger radius. | In first person it is the first thing people see. The scene check counts a hand and what it holds as ONE thing and cannot see it: only `hands_check.mjs` does. List every new object in the episode's `obstaclesAt`. |
| **A hand lands open, then closes; opens, then lifts.** It leaves toward the viewer, never across a moving door. | Closing on the way down drives the thumb through the handle. `openByLever` does it right. |
| **The viewer speaks.** At least: a question, a doubt, the message read under their breath, a "no no no", a scream. | Breathing alone was heard as "he has no voice". |
| **A character who turns gets a second voice.** Ordinary while ordinary, a creature once it shows itself; its captions turn red. | One creepy voice from the start gives the twist away. |
| **Horror faces are painted** (`CreepFace`): lidless stare, pin pupils, too many teeth. Never the engine's cartoon face. | The stock face reads as goofy. |
| **Hide, then show.** The face stays out of the picture (doorframe, phone, dark) until the text has made the viewer afraid of it. | It is the whole scare. |
| **The part tag shows for the first 3-5 s only.** | It covers the picture and dates the shot. |
| **The ending has its own sound**: a boom as the choice lands, a clock that speeds up, a held breath of silence, then the lunge and the cut to black. | A silent card kills the tension. |
| **Sound is where the viewer is**: my body dry and close, the room around me, him in the corridor's echo, muffled until the door opens. | A flat mix of effects "feels off". |
| **Check sound above 250 Hz** (the mixer prints it) and in the finished MP4. | A phone cannot play a sub boom; AAC lifts peaks over 0 dB. |
| **The film never goes black between or inside its parts**; only a Short ends in black. A line spoken in the dark gets a picture in the wide version (`dark: (t, wide) => ...`): a face in a dying light, a turn to the door. | "The screen goes black and then the next scene comes: annoying." |
| **The film's captions are a cinema's**: small, low, `Name: line`, one colour per speaker; a voice that turns changes name and colour. The Shorts keep their big word-by-word captions. | A long film is watched, not skimmed. |
| **A thumbnail face looks INTO the lens.** One face, one glowing colour, three words on black. | Busy pictures and faces that look past you were turned down. |
| **Dark, but readable**: mean L* 13-20, one warm lamp, one sick colour outside. | Brighter is not scary; darker is a black phone. |
| **Text never covers a face or the message.** Fingers stay under the message; faces sit above the captions. | |
| **No stretch longer than ~3 s where only the sound tells the story.** Give it something to see: water under the door, a light that pulses with the ringing, shadows that move. | Nine seconds of a closed door is where people swipe. |
| **Own characters, own stories.** References are for measuring only. | Someone's hooded stranger is their channel. |

## When something is wrong
| You see | Do |
|---|---|
| hands_check: THROUGH ... at t | look at that second at full size; move the finger path or the timing, never shrink the check |
| see-through copies of a moving thing | it has no blur mover: add its point to `movers` in `Episode.tsx` (hands are added by themselves) |
| a one-frame pop at a focus change | glide the focus in 1/m, as `focus` in the example does |
| a line is LOST in `mix` | `step_back(a, b, -9)` under whispers, raise the line; a riser is the usual culprit |
| a new sound sits wrong | `pov.py listen EP`: place it by its measured start, not by the file's start |
| a face burns out under a torch | lower the light with the distance squared (or more), and start it behind the torch (`Flashlight back`) |
| a twist that is not understood | show the normal thing and the wrong thing in ONE frame (him in the tub, the same tub empty in the mirror), and let the viewer's character name it in two words |
| a jump at a cut in the film (a hand that was gone is back) | in the Short the black hid it: change the first frames of the next part for `wide` only, and `patch` those |
| water, smoke or cloth reads as a rug or a slab | break the outline into uneven lobes, start it as wide as its source, add a few loose spots, and let the light lie on it in short moving bands |
| an animation looks silly in the middle (a squat, a wave) | hide it behind the phone, or cover it with the light's flicker |

## Files
`templates/plan/pov.py` (every step; run it without arguments for the list) · `templates/src/pov/` the first-person kit · `src/sets/` reusable places ·
`src/episodes/` one folder per part · `thumbs/` the film's thumbnail · `src/engine/` characters, props, materials, light: [references/engine.md](references/engine.md).
