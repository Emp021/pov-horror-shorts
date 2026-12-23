# From stills to the finished file

| Step | Command | Must be true |
|---|---|---|
| Beats | `pov.py stills EP 1.8 3.5 ...` | every story beat, plus the middle of every fast move |
| Checks | `pov.py check EP` | ALL PASSED. Again after ANY change of timing or pose |
| Motion | `pov.py motion EP` | nothing silly between the beats, no prop that pops, no dead stretch |
| Sound | `pov.py mix EP` | no LOW, no LOST, nothing wanted at 15+ |
| Final | `pov.py render EP` (`--gentle` keeps the PC usable) | about 0.7-1 s per exposure on an old GPU, 2.3 exposures a frame: an hour for 75 s |
| Join | `pov.py finish EP` | -14 LUFS, peak <= -1 dBFS in the MP4, only the final cut to black, L* 13-20 |
| Fix | `pov.py patch EP 44-99` then `finish` | only when timing did not change |
| Film | `pov.py film NAME EP1 EP2 ... END` | no black between the parts, every caption readable, both listed below |
| Vertical film | `pov.py join NAME EP1 EP2 ...` | |
| Thumbnail | `plan/thumbs.py A B`, `--final` | reads at 120 px wide |

- **One render on the GPU at a time.** `pov.py` takes the lock; never start a second one by hand.
- The render resumes: finished chunks are kept as long as nothing in `src/` or `public/` changed.
- Run long renders in the background and mix the sound meanwhile: once the timing is fixed, picture and sound do not depend on each other.
- **Look at the finished file, frame by frame, where hands move and where he moves.** `finish` flags odd frames; each needs a look, most are fast moves.
- Motion blur is planned from how far things move on screen (1 exposure when still, up to 20). A thing that moves by itself needs a point in `movers`.

## The film for YouTube (16:9)
1. In `Episode.tsx`: `film: { end: seconds }` (cut 0.3 s after the last jolt; the next part starts at once), `camAt(t, wide)`, `viewerAt(t, wide)`; `World` gets `wide`. The tag, the captions and the A/B card are left out by themselves; `over` can add a
   title in the first seconds.
2. In `mix.py`: `x = Kit("EP", film="film" in sys.argv)`. `pov.py mix` then makes both sounds; `x.choice()` leaves the clock out of the film.
3. A last small episode as the end screen: the question again, then a calm, dark picture for ~10 s with room for YouTube's buttons.
4. `render EP --wide` for each, then `pov.py film STORY EP1 EP2 ... END`: one file, and `STORY_film.srt`. Each part is cut at its last picture and its
   last sound rolls on under the next one. Captions: write `story/STORY.captions.json` and they are burned in like a cinema's (one line, low, 53 px semibold, thin dark outline, `Name: line`, one colour per speaker):
   `{ "font": "Segoe UI Semibold", "size": 53, "who": { "you": { "name": "Sam", "color": "#FFD84D" }, "phone": { "name": "", "color": "#D9DCE3", "sound": "phone ringing" } }, "more": [{ "ep": "ep-1", "who": "you", "a": 17.6, "b": 20, "text": "..." }] }`.
   `more` = spoken lines the Short does not caption. A voice that turns gets its own name and colour. Without the file nothing is burned in. New captions need no new render.
5. Its own thumbnail, staged for the purpose and never a frame of the film: a black void; one face, 60-70% of the height, on the right; ONE glowing colour, as the edge light, the glow behind him and the last word; two or
   three words on the left ("WHO IS THERE?"), 210-280 px high on 1080, white, only the last one in the colour. The words add to the title and do not repeat it. One thing in the picture tells the story (long fingers round a
   door's edge). The face is turned INTO the lens, never past it. Eyes keep their dark hollows and pin pupils: a glow over them kills the stare. Compare at 168 and 120 px wide beside good thumbnails; keep the lower right corner free (the video's length sits there). Make a
   second one with other words for YouTube's A/B test. `thumbs/index.tsx` is such a picture, ready to change; it stays outside `src/`, or every rendered frame counts as old.
6. Look at the FILE before you hand it over: eight frames around every cut (does a hand, a light or a face jump?), one frame per caption, the sound 0.5 s before and after each cut, and no black but the one you wanted
   (`ffmpeg -vf blackdetect`).
Both formats together cost about twice the render time of one.

## Small changes stay small
The user will ask for changes after they have seen the finished film. Almost none needs a new render: captions, cuts, order, sound and loudness come from `mix` and `film` in minutes; a wrong moment is a `patch` of its frames
(60 frames: about 6 minutes). Say so, with the time, before you start. Leave what they liked untouched (compare the files), and test stills in a second bundle (`--bundle out/bundle_test`) while something else renders.

## The channel as a brand
- **One main character through every story**, although nobody ever sees them in it: same hands, sleeves, voice and caption colour. Their face belongs on the logo and the banner only.
- **The logo is a circle of 48 px** next to a comment. One face with big eyes, one threat behind it, warm against sick; no letters. Draw it for the circle, then look at it at 176, 88, 48 and 24 px on black and on white.
- Thumbnails of one series share the layout, the type and the black; the glowing colour may change with the story.
- Keep the brand's own files (the character's face, the logo, the names) in your project, not in a shared copy of this skill.

## On the channel
- **Title and thumbnail are one hook.** The title carries the thumbnail's warning or question ("DON'T OPEN IT." + "If he knocks at 11:42 PM, don't open the door"). A title that only names the story was turned down.
- **Order that works:** part 1 now, one part a day at the same hour, the film the day after the last part. Give dates in the descriptions, never "tomorrow".
- **Look at the upload defaults first.** An older channel adds its old tags and category to every new video.
- **Covers:** a channel without YouTube's verification may set only a few custom thumbnails a day. Schedule the videos first and add the covers afterwards: a refused cover can make the whole save look failed. Verify days before the film.
- **Channel cover** 2560x1440: name and faces inside the middle 1546x423 (all that phones show), the rest of the picture for computers and TVs.

## Every frame is a function of time
Chrome renders in several tabs at once. No `Math.random()`, no clocks, no state that builds up: a value comes from `t`, or two tabs disagree and the video flickers. Seeded noise
(`mulberry`, `hash`) is fine. Dispose of geometry you rebuild each frame.

## Handing over
Tell the user what you could not judge (sound, acting), what is weakest in the picture, and what it cost. Never upload or publish without being asked for that upload.
Cover: the scariest readable face, dark, 0-3 words. Title: the situation, not the monster ("My landlord has never seen this door"). Add the part number to the title, not to the picture.
Mark it as not made for kids.
