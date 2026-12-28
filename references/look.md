# The look: dark, clear, wrong

## Light (`src/pov/moods.ts`, HALL)
- **Two colours.** One warm lamp on the viewer's side (orange, 5 units, 5 m), one sick colour on the other (a green tube, a blue street). The threat stands
  in the second and leans into the first.
- Ambient almost nothing, the sun off or at a third, vignette 0.6, exposure so that the finished file has mean L* 13-20 (`finish` prints it). Measure the
  FILE: a still can look right while the video plays darker.
- The far light casts shadows (one spot with a shadow map is enough): his shadow enters the room before he does.
- Light tells the time: a flicker as he starts to move (one dip, 0.3 s), the phone's glow on the face, the lamp dying at the end.
- A strip of light under a closed door with two feet in it: the cheapest scare there is.

## Composition for 9:16
- The doorframe is a picture frame: use it to cut heads off. A person of 2.8 m behind a 2.04 m door has no face until they bend.
- Faces between 15% and 60% of the height; captions at 66%; the choice from 59% down, never over eyes or teeth.
- Something in the near corner (sleeve, phone, door edge) keeps it first person.

## The people (`src/engine/char`, `src/pov/creepface.tsx`)
- `Character3D` for bodies: height, `build` (thin limbs 0.72, long arms 1.16, small head 0.62, long neck 1.7 = wrong without a reason), an ordinary work outfit.
- Poses are rigs (`moves.ts`: `act`, `alive`): name the pelvis, spine, head and where the hands are. Move in stages: stand, duck under the frame, lean in.
- `CreepFace` lies over the head with the same pose, build and seed. Set the base face to closed eyes, flat mouth, no brows. `grin` 0..1 climbs to the ears: raise it slowly while
  nothing else moves.
- **The face lives** (`src/pov/life.ts`; the example does it): `python plan/lips.py EP` measures jaw and lips from the voice takes into `lips.ts`; `lifeOf(t, { lips, look, seed, nerve })` gives the mouth, the eyes and small twitches;
  pass it as `life`. `look` = `gazeOf(...)`: the eyes hold the lens, and drop to the phone on "who are you texting?". `nerve` 0..1 = how often it twitches: let it grow. Let the head follow the voice by 3-4 degrees.
  In the scare itself everything stops but the stare. A monster whose rule is stillness does not twitch while it is watched. Without `life` the face is the still painting.
- It does not blink. The body breathes, slowly.
- **Recorded human movement** for a run, a fall, a stagger: `const slip = motionOf(FACEFALL)`, `rig: slip(t - T0, { speed: 1.1 })` (`src/engine/char/motion.ts`). Ready clips: sneaky, startled, situp, drunk, facefall. More:
  `python plan/motion.py find "crawl|limp"`, `get`, `make`, then `node plan/motion_check.mjs`. A real walk under a wrong body is the uncanny part; no finished story has used it yet, so show the user stills first.
- Hold the final pose. Micro sway only. Then the lunge: 0.6 m in 0.27 s, accelerating, and black before it arrives.
- An ordinary person (a mother, a neighbour) uses the engine's own faces (`emotions.ts`), so the wrong one stands out.

## Places (`src/sets`)
Build one place well and stay in it: the apartment (hall, door, corridor) is ready; add a room to it rather than a new building. Dress with the library
(`src/engine/props`, composition `PropSheet`). Real sizes. Flat colours at arm's length: wood-grain and relief scribble in close-ups, so near surfaces use `tex="paint" bump={0}`.

## The library (`src/library/stage.tsx`)
`<Stage room="hallway" who="tallman" spot="far" scare={{ name: "closer", at: 2 }} t={t} />` puts any monster into any room with any scare. A room gives the lens, the light and the two places for a face; a monster gives three poses; a scare moves
it and the light. Good for a first look at an idea, and a start for an episode's `World`. `python plan/library.py --stills` draws all of it and makes a page to browse, sounds included.

## In the dark
Black is not dark. When the light dies, leave a cold trace on the face (intensity ~0.13 at arm's length), let the torch sputter once or twice (never faster than three flashes a second), then turn the head to what comes next.
YouTube squeezes near-black into blocks. `pov.py deliver` answers that at the very end (almost-black to black, the tones above it a little up); do not brighten the scene for it. Faint bands on a dark ceiling stay.

## Captions and cards (`overlay.tsx`)
One phrase at a time, whole, the spoken words turning to the speaker's colour. Colours: the viewer light blue, a person orange, a creature red. Heard through a door or a phone = italic.
A line that is already readable on the phone gets no caption; nor do gasps and screams.
