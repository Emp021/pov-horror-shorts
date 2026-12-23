# Changelog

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
