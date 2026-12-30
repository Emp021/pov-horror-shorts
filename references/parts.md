# Every part of this skill, and when it is used

<!-- written by `python plan/parts.py page` from plan/parts.json, do not edit -->
Before a video is built, the agent goes through this whole list (`python plan/parts.py review KEY`) and decides on every line; the tools refuse to build and to render until that is done and
the parts it chose are really found in the scenes. 20 parts are compulsory for every video, 31 as soon as the story has the thing they are for, 4 work by themselves.

## The whole story (asked once per story: `review STORY`)
| Part | Use it | How |
|---|---|---|
| **Start from what the viewers did** (`viewer-numbers`) | **always** | `python plan/viewers.py`; write which finding this story follows or tests (a first story: "no numbers yet") · [production.md](production.md) |
| **A new monster and new places** (`new-monster`) | **always** | write the monster (build, face, the one wrong thing) and the places; only sounds, hands, objects and scare moves come from the library · [story.md](story.md) |
| **One share moment in every part** (`share-moments`) | **always** | story/STORY.share.json; `python plan/share.py STORY` says ok · [story.md](story.md) |
| **Two suspects, one liar** (`liar`) | when somebody advises or warns the viewer | the ugly one says only true things, the kind one lies; a fair clue in the first 20 s · [story.md](story.md) |
| **Two real endings, A and B** (`real-endings`) | when the last choice really splits the story | both finished before the last shared part goes out; the comments decide which comes first · [story.md](story.md) |
| **The 16:9 film, never black between the parts** (`film`) | **always** | `film: { end }` in every part, `pov.py film STORY EP1 EP2 ...` · [production.md](production.md) |
| **Cinema captions with the speaker's name** (`film-captions`) | **always** | story/STORY.captions.json · [production.md](production.md) |
| **The whole story as one vertical Short** (`whole-short`) | **always** | `plan/full_short.py`, its own opening, `plan/full_check.py` · [production.md](production.md) |
| **A staged thumbnail and the tall cover** (`thumbnail`) | **always** | `plan/thumbs.py A B`, `--final`; `plan/cover.py`; a face that looks into the lens, one colour, three words · [production.md](production.md) |
| **Every file through `deliver`: headphone notice, dark scenes that survive YouTube** (`deliver`) | **always** | `pov.py deliver IN OUT`, once, for every Short, the whole Short and the film · [production.md](production.md) |
| **YouTube Studio filled in and read back in one go** (`upload`) | when the user ordered the upload | `plan/studio_upload.py` + `.js`, story/uploads.json · [upload.md](upload.md) |

## The part's script
| Part | Use it | How |
|---|---|---|
| **The story's own review is finished first** (`story-review`) | **always** | `pov.py review STORY`, then `parts.py set EP use story-review "story STORY"` · [story.md](story.md) |
| **Three openings side by side, one picked** (`three-openings`) | **always** | five first lines with hook-writer, three into story/openings/EP.json; `plan/openings.py EP`, `... pick B "why"` · [story.md](story.md) |
| **A stranger understands it by second 5** (`works-alone`) | when it is part 2 or later | a setup of 3-5 s from real moments of the part before · [story.md](story.md) |
| **Two answers that split the room, with their own sound** (`choice`) | when the part ends on a question | `choice: {...}` in the episode, `x.choice()` or boom, clock and silence in mix.py · [story.md](story.md) |
| **The viewer speaks: a question, a doubt, a "no no no", a scream** (`viewer-speaks`) | **always** | lines with who: "you" · [story.md](story.md) |

## The viewer's body
| Part | Use it | How |
|---|---|---|
| **A head that stops, looks and recoils** (`head`) | **always** | `headCam(keys, t)` · [first-person.md](first-person.md) |
| **Tested hands: phone, lever, bolt, button, flat palm, rod** (`hands`) | when the viewer touches or holds anything | `openByLever`, `pushFlat`, `turnBolt`, `pokeButton`, `holdPhone`, `holdRod` · [first-person.md](first-person.md) |
| **The hand finds its own grip** (`own-grip`) | when the viewer holds a thing that has no ready grip | describe it in src/pov/objects.ts, `gripOf(t.solids, {...})`, `plan/grip_test.mjs NAME` · [first-person.md](first-person.md) |
| **Every held or touched thing is on the hands' check list** (`obstacles`) | when hands are in the picture | `obstaclesAt` in rig.ts · [first-person.md](first-person.md) |
| **The phone: typing dots, calls, old messages, reading time** (`phone`) | when a message, a call or a screen tells something | `<Phone chat={CHAT} />`; a message stays 0.6 s + a quarter second a word · [first-person.md](first-person.md) |
| **The flashlight in the hand** (`torch`) | when the viewer walks in the dark with a light | `holdRod` with `<Flashlight on={1} back />` · [first-person.md](first-person.md) |
| **Peephole and title overlays** (`peephole`) | when somebody looks through a peephole or a title is shown | `<Peephole>`, `<Title>` in `over` · [engine.md](engine.md) |

## The one who comes
| Part | Use it | How |
|---|---|---|
| **A painted horror face, hidden first** (`painted-face`) | when the monster's face is seen | `CreepFace` or a new painted one on `FaceMask`; never the engine's cartoon face · [look.md](look.md) |
| **The face lives: eyes that hold the lens, small twitches** (`living-face`) | when a face looks at the viewer for a second or longer | `lifeOf(t, { look, seed, nerve })` as `life`; a monster whose rule is stillness: say so · [look.md](look.md) |
| **The mouth follows the voice** (`lips`) | when a visible face speaks | `python plan/lips.py EP`, `lips: LIPS` · [look.md](look.md) |
| **A second voice for the creature, red captions** (`second-voice`) | when a character turns into something else | `x.creature(v)` · [sound.md](sound.md) |
| **Hips first, then chest, head and arms** (`body-lag`) | when somebody moves by hand-made poses (bends down, turns, reaches) | the third number of `act(t, keys, 0.6)` · [look.md](look.md) |
| **Real recorded human movement** (`recorded-moves`) | when somebody runs, falls, crawls, limps, staggers, sneaks or sits up | `motionOf(SNEAKY)`; five clips are here, `python plan/motion.py find "crawl\|limp"` has 2,400 more · [look.md](look.md) |
| **Ordinary people with the engine's own faces** (`ordinary-people`) | when an ordinary person is seen | `EMOTIONS`, `faceAt`: so the wrong one stands out · [look.md](look.md) |
| **The way a scare moves** (`scare-move`) | when the part has a scare | one of `SCARES` (stare, lunge, closer, peer, rise, gone) or your own; first look: `python plan/library.py` · [look.md](look.md) |
| **Walk around things, stop at surfaces** (`keep-apart`) | when somebody other than the viewer walks through a furnished place | `walkPath`, `stopAt`, `keepOut` · [engine.md](engine.md) |
| **Bodies, hands and ink of the engine** (`body-look`) | built in |  · [engine.md](engine.md) |

## The place
| Part | Use it | How |
|---|---|---|
| **The ready apartment: hall, front door, corridor, bathroom** (`ready-rooms`) | when the story is in the apartment (only when the user asked for that place again) | src/sets/apartment · [look.md](look.md) |
| **One warm lamp, one sick colour, dark but readable** (`two-lights`) | **always** | `mood` made from `HALL`; `finish` prints L* 13-20 · [look.md](look.md) |
| **The prop library, `Hero...` versions within 4 m** (`props`) | when the place has furniture, a street or nature | src/engine/props · [engine.md](engine.md) |
| **Grass, trees and rocks that move and have shape** (`nature`) | when it is outdoors, or trees are outside a window | `Grass`, `BranchTree`, `Boulder`, `Cliff` · [engine.md](engine.md) |
| **Water that reads as water** (`water`) | when water stands, runs or rises | `River`, `Pool`, `Waterfall` (core/water.tsx); a puddle has uneven lobes and loose spots · [engine.md](engine.md) |
| **Low haze and mist** (`mist`) | when it is a foggy or freezing place, a cellar or a swamp | `<View air>` · [engine.md](engine.md) |
| **A modelled thing, not stacked boxes (Sculta)** (`modelled-machine`) | when a car, machine, appliance or a precise mechanical thing (a lock, a wind-up toy, a control panel) is close to the lens | a one-page Sculta script -> .glb in public/, `<Model file look />` or `useGlb` (core/glb.tsx) · [engine.md](engine.md) |
| **A house with a real opening** (`real-door`) | when somebody comes through the door of a house seen from outside | `doorBox` · [engine.md](engine.md) |
| **Things that switch do not smear** (`stepped`) | when a lamp, number or screen switches | `stepped(t)` · [production.md](production.md) |
| **Painted surfaces, ink, bloom, focus** (`surfaces`) | built in |  · [engine.md](engine.md) |

## Sound
| Part | Use it | How |
|---|---|---|
| **3D sound for headphones** (`sound-3d`) | **always** | `space3d(Mix)` with the room's `box`, `x.at(point)`, `x.near(...)` · [sound.md](sound.md) |
| **One sound the picture cannot show** (`behind-you`) | when something can be near the viewer without being seen | a slow path behind the viewer, a breath at one ear that stops: `with x.at(lambda t: ...)` or `x.near(...)` · [sound.md](sound.md) |
| **The first-person sound set** (`sound-kit`) | when the part has steps, breath, cloth, a heart, a riser, bones or a boom | `Kit` (plan/povkit.py), steps from the picture · [sound.md](sound.md) |
| **Music at chosen moments, real silence between** (`music`) | when the story has a tune of its own (a radio, a toy) or a quiet stretch needs it | cues at the start, the turn and the ending; one melody per story · [sound.md](sound.md) |
| **Every effect is heard, also on a phone** (`effects-heard`) | built in | `pov.py mix` measures it, `finish` refuses on "never heard"; left on purpose: plan/heard.py EP ok · [sound.md](sound.md) |
| **Every word understood, nothing lost on a phone** (`words-heard`) | **always** | `pov.py mix EP`: no LOW, no LOST · [sound.md](sound.md) |

## Checks and render
| Part | Use it | How |
|---|---|---|
| **`pov.py check` says ALL PASSED** (`check`) | **always** | types, grips, the viewer's hands, the scene, flicker and floating things; again after any change · [production.md](production.md) |
| **You look at every page yourself, before the user sees anything** (`own-look`) | **always** | `pov.py stills EP` at every story beat makes one page each, with a side view of everybody who sits or lies; open each, `eyes.py set EP -` · [production.md](production.md) |
| **The movement looked at, every 6th frame** (`motion-sheets`) | **always** | `pov.py motion EP` · [production.md](production.md) |
| **Motion blur measured on every mesh, the fast render** (`measured-blur`) | built in |  · [production.md](production.md) |
| **A whole spoken sentence in the first second** (`first-line`) | **always** | `pov.py opening EP` says ok; 6-9 words, first word by 0.25 s; weak: `pov.py hook EP` · [story.md](story.md) |
| **The tension meter: every slow stretch looked at** (`tension`) | **always** | `python plan/tension.py EP`, then `parts.py set EP use tension "what you changed or why it stays"`; a hint, not a verdict · [production.md](production.md) |
