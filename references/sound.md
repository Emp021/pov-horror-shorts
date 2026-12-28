# Voices and sound

Half of the fear. Everything can be generated; the ElevenLabs connector is assumed here, any service with word timings works.

## Voices
1. One voice per character, chosen from the voice list by what the person IS, not "creepy". The viewer: young, plain, tired.
2. **One take per character and mood, with directions in brackets**: `[friendly, casual] Building maintenance! [long pause] [relaxed, matter-of-fact] There's a
   leak in your bathroom.` Lines in one take share a voice colour. Two takes for screams and creatures, one is enough elsewhere.
3. The creature is a second voice. `x.creature(v)` drives it and adds two copies a fifth lower, left and right.
4. Save as `audio/<episode>/voice/<take>.mp3`. Write into `timing.ts`: the take, where it starts, its piece of the file, its words. Word onsets come from the service's
   alignment; check them against `pov.py listen` (the first loud moment), because speech recognition alone can be half a second off.
5. Leave air: 0.2-0.4 s between speakers, a full second after a line that should worry us.

## Sound effects
`sounds.json` lists every sound with its prompt. **One sound per prompt**, concrete, with its place: "Metal door lever handle pressed down, latch click, close-mic, crisp".
Then `pov.py listen EP` prints where each one really starts; cut and place by those numbers.

The first-person set (reuse it in every episode): calm breath, panic breath, steps for the floor, cloth, heartbeat, the thing in the hand, the door, a drone, a riser with a
hit, bones, a boom, a clock, the lunge.

## The mix (`plan/povmix.py`; the example: `src/episodes/maintenance/mix.py`)
| Bus | What | Where it sits |
|---|---|---|
| `me` | breath, heart, clothes | dry, in the middle |
| `you` | the viewer's voice | almost dry, warm, slightly compressed |
| `room` | steps, handle, door, phone | a small room, panned to the hand that does it |
| `voice` / `out` | someone here / behind the door | corridor echo; `out` is muffled until the door opens |
| `monster` | the creature, the lunge | close, driven, wide |
| `score` | drone, riser, bones, booms | wide |

Starting levels (peaks): knocks -6, creak -5.5, bones -6, gasp -4.5, handle -7, buzz -7..-9, steps -13 (-9 when stumbling back), cloth -12, breath -17, heart -19 rising to -7,
riser -7, boom -9 then -4, lunge -2.5. Speech by RMS: people -18, creature -16.5, whisper -17.5, scream -14.

- **Steps come from the picture**: `x.steps` holds every footfall.
- **The riser's hit lands on the reveal** (place it at reveal minus the measured time of its peak). Bones follow the bend.
- **The heart is the meter of fear**: `heartbeat(...)` from slow and far to fast and loud. `warm()` it, or a phone plays nothing.
- **The end**: boom with the choice, whooshes left and right with the answers, ticks at 0, 1, 2, 2.5, 2.75 s, 0.2 s of real silence, then everything at once, cut to black with only the
  boom's tail.
- No room tone, hiss or music bed: they read as faults. Tension is a drone that moves.

`mix` then prints: the lead of every line over the rest (6 dB or more), what a phone plays (above 250 Hz; 0-10 under the speech = heard, 15+ = lost), and whether speech recognition
still understands each word, and whether every effect is heard (below). All of them must be clean before you render the sound into the film. You cannot hear it: say so, and ask the user to listen on headphones and on a phone.

### Is every effect heard? (`plan/heard.py`, runs by itself in `mix`)
Every `x.put(...)` that is not speech is compared with everything else at that moment, in the range a phone plays (250 Hz - 10 kHz), and reported by the name of its recording.
- **FAIL never heard**: in none of its places louder than the rest. `pov.py finish` refuses. Raise it, move it into a pause, take a brighter piece, or leave it out of `mix.py`.
- **LOOK hardly heard / lost at 5.4 s**: decide. A quiet step under a voice is fine; a knock that tells the story is not.
- On purpose? `python plan/heard.py EP ok "name" "why"`.
- `watch` stays useful for the moments that carry the story. Music and speech are not in this list. It cannot tell whether a sound is the right one: listen.

## 3D for headphones (`plan/space.py`; the example does it)
A sound gets a PLACE and stays there when the head turns. `pov.py mix` prepares what it needs (once per computer the "pair of ears" out of the render browser, per episode the head's movement).
```python
from space import space3d
class Hall(space3d(Mix)): box = [-0.86, 0.86, 0.0, 2.62, -4.0, 2.2]   # the room's walls x0, x1, y0, y1, z0, z1: their echoes put it outside the head
x = Hall("EP")
with x.at((0.0, 1.45, -4.0)): x.put(...)        # a point of the picture, metres: x right, y up, z back
with x.near((0.13, 0.02, 0.09)): x.creature(v)  # beside the head: right, up, back. At the ear
with x.at(lambda t: (...)): x.put(...)          # a path
```
- **Inside the head, without a place**: my voice, my breath, my heart, the score, the bass. With one: him, the door, the phone, steps, everything in the room.
- **Use what a picture cannot show**: something passes BEHIND the viewer while they read a message; a breath at one ear that stops; a scrape above.
- Paths are slow (a walk round the head takes two seconds) or they are not understood. One such moment a part.
- Two sounds from one point cover each other more than left and right did: run `words` again after moving anything.
- The mix stays right on a phone's speaker, and `mix` still measures that. Whether it feels real only a person with headphones can say: ask the user.
- The video says so: `pov.py deliver` lays "Use headphones, for the best experience, 3D audio" over 0.4-3.8 s.

## In the film
A part ends with a boom into black. The film cuts at the last picture, so the boom and the scream roll on under the next scene: that joins the parts better than any fade. Check that the first words after a cut are still
understood, and that a moment shown only in the film has its own small sounds (`if x.film:` in `mix.py`).

## Ready-made sounds (`plan/povkit.py`)
`from povkit import *`, then `x = Kit("EP")`: `my_steps`, `cloth`, `buzz`, `calm`, `panic`, `gasp`, `heart`, `drone(a, b, times, amounts)`, `violin`, `riser(hit)`, `sting`, `bones`, `boom`, `whoosh`, `drips`, `ringback`, `choice(secs)`,
`far_creature(line)` (a creature behind a door), `giant(x.heavy, level, pan)` (someone else's feet, from `rig.heavy`). The start times inside belong to the first set of recordings: check them with `listen` after making your own.
Parts of one story share one folder: put its name into `src/episodes/EP/sounds.txt`.
- A sound that runs through the whole story and then STOPS is worth more than any scream (a drip that nobody mentions until it is gone).

## Rights
Use a plan that allows commercial use. Keep generated and recorded sounds out of the public project: ship the prompts (`sounds.json`), not the files. Never clone a real person's voice without their consent.
