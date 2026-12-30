# What is new in 1.10, 1.9, 1.8, 1.7, 1.6 and 1.5.0

Every picture and clip here comes from finished work made with this skill. GIFs have no sound: click one to play the clip.

![A living face, the headphone notice, a hand that found its own grip, the library](img/hero.jpg)

| | Before | Now |
|---|---|---|
| Sound | left and right | [a place in the room, for headphones](#3d-sound-for-headphones) |
| The monster's face | one still painting | [speaks, looks, twitches](#faces-that-live) |
| A new object in the hand | every finger placed by hand | [the hand finds its own grip](#hands-that-find-their-own-grip) |
| A later part | needs part 1 | [works alone](#every-part-works-alone) |
| The whole story | a 16:9 film | [the film and one vertical Short](#the-whole-story-as-one-short) |
| Dark scenes on YouTube | blocks and mud | [more detail left](#dark-scenes) |
| Render time (same 85 exposures, same card) | 85 s | 36 s, no visible difference |

## New in 1.10: hands no longer vanish inside heads
These people have big heads and short arms. "Hands on the head" sent both hands to a place the arms cannot reach, so they ended inside the skull, and no check said a word. Left the old poses, right the same ones now:

![Left two people: the old poses, one hand gone in the hair and the other arm cut off by the face. Right two: repaired, both hands lie on the head](img/poses_before-after.jpg)

`pov.py check` now looks at every person against themselves: hands and arms that disappear, ties and hair under the skin, hats in walls, a hand out of its sleeve. Ten ready-made poses are repaired at the source.

## New in 1.9: the agent looks first
Two faults had passed every measuring check, and the user saw both at first glance. They were made with the same engine in our cartoon Shorts, and staged again here as a test:

![Left: a neck through the chin, a man inside a beanbag, both passed every check. Right: repaired. The side view shows it at once](img/look_first_before-after.jpg)

`pov.py stills EP` now makes one large page per story beat, with a view from the side of everybody who sits, lies or leans. The agent opens each page and writes down what it sees; `render` refuses before that. The scene check
names big things it was told to ignore, a neck bent too far, and signs nobody can read. And `finish` refuses while a spoken line is too soft or cannot be understood. New too: a small example story from script to review
([story/leak.md](../templates/story/leak.md)). The agent still has to look honestly; a tool can only ask for it.

## New in 1.8: every effect is heard
We measured 15 of our own finished parts. Of 267 effects, 6 could not be heard at all: they lay under a voice, the score or a louder effect, and nobody had noticed. Now `pov.py mix` compares every effect with everything else that sounds at that moment, in the range a phone can play.

![Before: 6 effects nobody could hear. Now: every effect is measured, and a part with a lost one cannot be finished](img/heard_before-after.svg)

`pov.py finish` refuses while an effect is never heard, unless you say why it may stay. It changes nothing in the sound, and it does not replace your ears. Guide: [references/sound.md](../references/sound.md).

## New in 1.7: nothing is forgotten
We checked our own finished stories and found ten parts of this skill that none of them had used. Some were newer than the videos, some would have fitted and were forgotten. Now every story and every part starts with a review of all parts (54 since 1.8):
`pov.py review STORY`, then `pov.py review EP`. 19 are compulsory, 31 as soon as the story has the thing they are for, 4 work by themselves: **[the whole list](../references/parts.md)**.

![Before: 10 parts never used. Now: a review of every part before each video, and no render without it](img/parts_before-after.svg)

`stills`, `check`, `render`, `film` and `deliver` refuse until every line is decided and the chosen parts are found in the scenes. Only you can leave a compulsory part out. New too: finished models (a lock, a car, an old clock) in one line, `src/engine/core/glb.tsx`.

## New in 1.6.0: uploading without the waiting
All parts of a story go into one Studio tab; title, description, cover, tags, date and hour are filled in and read back.

![Before: 215 browser actions for five Shorts. Now: one hand-over](img/upload_before-after.svg)

Tested on the real Studio with a private clip (28 December 2026): title, description, cover, tags, settings, date and hour filled in and read back in 13 seconds. Since 30 December 2026 the last click, Schedule, is proven there too, with a whole upload read back right. Several videos in one go have passed on a copy of Studio's form only. **1.6.1 repairs it:** in 1.6.0 the helper stopped at the tags and could not set the date on the real Studio. Guide: [references/upload.md](../references/upload.md).

## 3D sound for headphones
A sound gets a place and stays there when you turn your head. He can walk round behind you while you read a message.

[![A sound walks round the head](img/3d-sound.gif)](https://cdn.jsdelivr.net/gh/Emp021/pov-horror-shorts@71cfd59/docs/clips/3d-sound_use-headphones.mp4)

**[Listen to it, with headphones](https://cdn.jsdelivr.net/gh/Emp021/pov-horror-shorts@71cfd59/docs/clips/3d-sound_use-headphones.mp4)**: left, right, behind, above, and once around you.

Every video says so in its first seconds, over the running story and never on a title card ([clip](https://cdn.jsdelivr.net/gh/Emp021/pov-horror-shorts@71cfd59/docs/clips/headphone-notice.mp4)):

![The headphone notice in a Short and in a film](img/headphone-notice.jpg)

## Faces that live
The mouth follows the voice, the eyes hold you and drop to your phone on "texting?", and a corner of the mouth jerks now and then.

[![Before and after, side by side](img/living-face.gif)](https://cdn.jsdelivr.net/gh/Emp021/pov-horror-shorts@71cfd59/docs/clips/living-face_before-after.mp4)

**[Watch it with sound](https://cdn.jsdelivr.net/gh/Emp021/pov-horror-shorts@71cfd59/docs/clips/living-face_before-after.mp4)**

![Details of the living face](img/living-face_details.jpg)

## Hands that find their own grip
Describe an object with a few simple shapes, and the hand works out how to hold it. A check measures both hands at every stage of closing: never through the object, and touching it when closed.

[![The hand takes eight things](img/grips.gif)](https://cdn.jsdelivr.net/gh/Emp021/pov-horror-shorts@71cfd59/docs/clips/hand-finds-its-grip.mp4)

![Eleven objects, seen from the other side](img/grips.jpg)

## Every part works alone
Most people meet part 4 in the feed without ever having seen part 1. Moments that are already finished go in front, with no new 3D render.

![The first five seconds, before and after](img/works-alone_before-after.jpg)

## The whole story as one Short
Only the frames that carried a tag or a card are drawn again, and the parts run on without black between them.

![Tag and card, before and after](img/whole-short_before-after.jpg)

## Dark scenes
Look at the wallpaper on the left and at the floor. Squeezed the way YouTube does it, 10-20% more contrast is left in dark detail. A modest gain, not a miracle.

![A dark hallway, before and after](img/dark_before-after.jpg)

## The library
Any monster in any room, with any of six scares, in one line of code. For trying out ideas: a new story still gets its own new monster and new places.

![Two rooms, empty and with the stranger](img/library.jpg)

## The tension meter
Marks the seconds where nothing new happens. A hint for where to look, not a verdict.

![A finished part, second by second](img/tension-meter.png)

Everything else is in the [changelog](../CHANGELOG.md).
