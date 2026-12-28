# From stills to the finished file

| Step | Command | Must be true |
|---|---|---|
| Beats | `pov.py stills EP 1.8 3.5 ...` | every story beat, plus the middle of every fast move |
| **Parts review** | `pov.py review STORY`, `review EP` | every line decided before the first scene ([parts.md](parts.md)); `check` finds the chosen parts in the scenes |
| Checks | `pov.py check EP` | ALL PASSED. Again after ANY change of timing or pose; `render` refuses without it |
| Motion | `pov.py motion EP` | nothing silly between the beats, no prop that pops, no dead stretch |
| Sound | `pov.py mix EP` | no LOW, no LOST, nothing wanted at 15+ |
| Final | `pov.py render EP` (`--gentle` keeps the PC usable) | about 0.4 s per exposure on an old GPU: half an hour for 75 s. `--old` = by screenshots, twice as long |
| Opening | `pov.py opening EP` | ok, and the sheet looked at: it cannot see a dull picture |
| Join | `pov.py finish EP` | -14 LUFS, peak <= -1 dBFS in the MP4, only the final cut to black, L* 13-20 |
| Fix | `pov.py patch EP 44-99` then `finish` | only when timing did not change |
| Pace | `python plan/tension.py EP` | every marked stretch looked at; a hint, never a verdict |
| Film | `pov.py film NAME EP1 EP2 ... END` | no black between the parts, every caption readable, both listed below |
| Vertical film | `pov.py join NAME EP1 EP2 ...` | |
| Whole Short | `plan/full_short.py clean`, `join`, then `plan/hook.py NAME`, `plan/full_check.py NAME` | no tag, no card before the last one, no black between the parts |
| Thumbnail | `plan/thumbs.py A B`, `--final` | reads at 120 px wide |
| **Deliver** | `pov.py deliver IN OUT` | once per file, the last encode; the notice lies on no face, tag or caption |

- **One render on the GPU at a time.** `pov.py` takes the lock; never start a second one by hand.
- **The fast render** adds the exposures up on the graphics card and photographs text only when it changes; the picture is the same (checked: no visible pixel differs from the screenshot route). It stops by itself at an overlay it cannot copy exactly. A new kind of overlay: once with `FAST_PROOF=1`.
- The render resumes: finished chunks are kept as long as nothing in `src/` or `public/` changed.
- Run long renders in the background and mix the sound meanwhile: once the timing is fixed, picture and sound do not depend on each other.
- **Look at the finished file, frame by frame, where hands move and where he moves.** `finish` flags odd frames; each needs a look, most are fast moves.
- Motion blur is planned from how far things move on screen (1 exposure when still, up to 20). A thing that moves by itself needs a point in `movers`; before a render `plan/blur_auto.mjs` also measures what
  really moves and raises the plan where something fast was forgotten. It sees movement only: what switches (a counter, a lamp) needs `stepped(t)`.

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

## The whole story as one vertical Short
Out on the same day as the film, a few hours later. From finished parts; only the frames that carried a tag or a card are drawn again.
1. `python plan/full_short.py plan EP1 EP2 ...` lists them, `clean EP1 EP2 ...` renders them (`<id>Clean`), `join NAME EP1 EP2 ...` cuts each part at its last picture and lets its sound roll on. It needs `out/EP/silent.mp4` and the film's sound (`film` in the episode).
2. Its opening: `story/hooks/NAME.json`, then `python plan/hook.py NAME`. Another one than part 1's.
3. `python plan/full_check.py NAME`: sheets of the whole, of every join, of the opening and the end, and the black gaps (only the last one may be there). `plan/full_seams.py` compares the pictures at the splices.
4. The cover: `python plan/cover.py`, from the film's thumbnail.

## The last step: deliver
`pov.py deliver IN OUT` for every Short, the whole Short and the film; it refuses a file that has been through already. In one encode:
- **The notice**: a headphone sign and two short lines at 14% of the height (top left in 16:9), 0.4-3.8 s, fading in and out over the running story. Something in its way: `--y 0.2`. A mix that is not 3D: `--flat`.
- **The dark curve** (`plan/dark.py`): brightness only. Squeezed the way YouTube does it, 10-20% more contrast is left in dark detail and fewer blocks turn to mud (22 -> 13%, 8 -> 3%, 13 -> 11%, 12 -> 10% in four scenes). A modest gain, not a miracle. What did not help: grain, a cleaner master alone, a still paper texture.
Compare later renders with `out/EP/EP.mp4`, never with a delivered file: its tones are different on purpose.

## The tension meter
`python plan/tension.py EP` scores a finished video second by second (sound, movement, something new) and marks slow stretches. It finds planted boring seconds within half a second, and in twelve finished parts it pointed at held phone messages, A/B cards and long stares.
It knows rules, not viewers: a quiet look can be the best second of the film. It cannot judge an opening (`pov.py opening` does) and says nothing about narrated videos.

## What the viewers did
`python plan/viewers.py` prints views, stayed-to-watch, watched and shares per part from tables you export from YouTube Studio (folder in `pov.config.json`, ids in `story/published.json`; both stay on your computer). Under 500 views it says nothing yet. Compare parts with the part before, not with another channel.

## A stronger opening without a render
`pov.py hook EP` puts a line and pictures that already exist in front of a finished Short; about a minute a part. Best is still to stage the first line in the scene itself.
1. Write `story/hooks/EP.json` (the recipe is at the top of `plan/hook.py`): a voice file with its word times, one to three pieces of finished parts, 1.5-2.5 s in all.
2. If the story's own first seconds are strong and only silent, make them the piece and `start` where it ends: the line then lies over them and nothing is cut.
3. `pov.py hook EP --quick`, then `python plan/opening.py out/EP/hook/quick.mp4`, and LOOK at the sheet. The numbers do not see: an old caption or the A/B card in a piece (move `a`, `b`), the part tag (zoom past it), a dark first frame, a caption on a mouth (`y`).
4. A first word that the check does not hear is too soft: `"duck": -15`, `"db": 2`, or begin with another sentence.
5. Without `--quick`: `out/EP/EP_hook.mp4`. The film keeps its own opening.

## Small changes stay small
The user will ask for changes after they have seen the finished film. Almost none needs a new render: captions, cuts, order, sound and loudness come from `mix` and `film` in minutes; a wrong moment is a `patch` of its frames
(60 frames: about 6 minutes). Say so, with the time, before you start. Leave what they liked untouched (compare the files), and test stills in a second bundle (`--bundle out/bundle_test`) while something else renders.

Two versions of one film: `python plan/sheet.py same NEW.mp4 OLD.mp4 out.jpg` lists every stretch that differs and draws the worst places. It finds a card or a changed shot; something as small as the part tag escapes it.

## The channel as a brand
- **One main character through every story**, although nobody ever sees them in it: same hands, sleeves, voice and caption colour. Their face belongs on the logo and the banner only.
- **The logo is a circle of 48 px** next to a comment. One face with big eyes, one threat behind it, warm against sick; no letters. Draw it for the circle, then look at it at 176, 88, 48 and 24 px on black and on white.
- Thumbnails of one series share the layout, the type and the black; the glowing colour may change with the story.
- Keep the brand's own files (the character's face, the logo, the names) in your project, not in a shared copy of this skill.

## On the channel
- **Uploading all parts at once:** [upload.md](upload.md). Keep the texts in `story/uploads.json` (key, `video`, `cover`, `title`, `text`, `tags`, `day`), with the DELIVERED files, never `out/EP/EP.mp4`.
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
