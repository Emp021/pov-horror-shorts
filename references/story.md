# The story

## What the format is (measured on 18 popular POV horror Shorts, 5K-4M views each)
| | |
|---|---|
| Length of a part | 36-100 s. A strong first part is short (35-60 s). 30-40 s a part and 2:30 for the film also works: every second has to carry something |
| Parts | 3-4 of ~90 s, or up to 6-10 of ~75 s |
| Speech | 40-160 words a part, characters only, never a narrator. Long looks with no words are normal |
| Picture | 1-3 cuts at most; 20-70% of the frames nearly still; 1-2 rooms; mean L* 14-19 |
| Views over the parts | each part keeps roughly 30-75% of the one before |
| Full films | on YouTube, a channel's single parts got 2K-30K views while its "all parts" film got millions. One channel, but: always make the film |

## The shape of a part
1. **0-3 s: a whole sentence that carries the premise, over a picture where something is already wrong.** See "The first line" below.
   No introduction. Muted viewers must get it too: the sentence is on the screen from frame 1.
2. **A normal explanation**, said by someone calm. The viewer's character doubts it.
3. **Proof that it is a lie**, on the phone or in the room. The phone is the best teller there is: big, short, dated, trusted.
4. **The thing notices that you know.** It speaks to you, about you.
5. **The choice**: two answers, 2-5 words each, both defensible. Then a last jolt, and black.

Later parts open ON the choice's result within 2 s ("you locked it"), then raise the price. The last part answers the question of part 1
and leaves one thing wrong.

## The first line (write it before the rest of the part)
**If the `hook-writer` skill is installed, use it here** (format: pov): five different openings for each part, checked, one kept. When a part has its
stayed-to-watch number, log it there (`hooks.py add pov <part> ...`). The rules below stay in force either way.

The feed decides in the first second or two. Measured on 14 Shorts of one channel with their real "stayed to watch" (December 2026):

| Opening | Stayed |
|---|---|
| ten narrated Shorts: first word by 0.25 s, 6-9 words in 2 s, a full "if... you" sentence | 74-86% |
| one more like them, with a quiet start | 65% (after 7 h) |
| a slammed door, fingers caught in it, nobody speaks | 71% |
| the monster's face at once, but a slow "Who... are... you..." | 56% |
| silent pictures | 50% |

A bang or a cut in the first second made no difference, and a frightening face alone was not enough. The sample is small, and the narrated Shorts are another kind of video: test it, do not worship it.
- **6-9 words, first word by 0.25 s, said by a character** (never a narrator). It states the rule, the threat or the impossible thing, best with "you" in it: "It only moves when you look away." / "Why are you standing so still?" / "It only sleeps while it plays."
- Not an opening line: "Hello?", "Who is it?", "Going down.", a name, a scream, a slow creature voice (it may come second).
- **The picture does what the line says** (the light goes out: she has moved). Then the story, at once, without a calm shot in between.
- **Every part gets its own**: most viewers of part 3 never saw part 1.
- It must not answer the part's own A/B question. Take a line from later in the part, or from the part before.

## Every part works alone (most viewers of part 3 never saw part 1)
Read each part from 2 on as a stranger. By second 5 they must be able to answer all three; if not, the part needs a setup:
| Question | Weak | Works |
|---|---|---|
| What is after me? | a hand on a shoulder | "Which floor, sir?" at your ear, 2 PERSONS on the panel |
| What is the rule? | "Don't let it stop." (what?) | "Don't let it stop. It only sleeps while it plays." |
| Why do I do what I do next? | "Come in! Please!" (to whom?) | "Give me the phone, son." / "I can only come in... if you ask me." / "Come in! Please!" |

- **The setup is 3-5 s of real moments from the part before**, each with its own line, in the order that makes the next line an ANSWER
  ("Which floor, sir?" -> "Going down."). Never a narrator, never "previously", no text card.
- A message on the phone says in one second what three spoken lines cannot: use the shot where it is already on the screen.
- One idea per shot, at most two shots in front; the caption leaves at the cut (`until`).
- The parts of one story must not all open on the same sentence.
- The end stands alone as well: a scare of its own, and a question a stranger can answer ("Who do you trust? The texts. / The voice.").
- `plan/hook.py` builds it from finished parts without a render: a piece may keep its own voice and caption.

## Three openings, one kept (before the voices)
The whole form once, small: `story/leak.md` with its share moment, captions, openings and review (the example's own story).

Write three different first lines for a part (a rule, a fact, something it knows about you, too late, a request, a message), stage each roughly, put them into `story/openings/EP.json` and look at them side by side:
`python plan/openings.py EP`, then `python plan/openings.py EP pick B "why"`. There is no score: 18 signs of the first three seconds were measured against real numbers, and none was good enough to choose alone. The best lead: something visibly odd in the first picture.

## The share moment (one per part, settled with the script)
One place in every part that somebody sends to ONE person. Write it into `story/STORY.share.json` and run `python plan/share.py STORY`; repair every NO first.
| Kind | The viewer types |
|---|---|
| `you` | "you would let him in": exactly what that friend would do |
| `twist` | "wait for the end, he was right" |
| `rule` | a rule to scare somebody with tonight |
| `us` | two people, two answers |

It hangs on a line in the last third, and nothing after it explains it. If the message fits every video on earth, there is no share moment yet. Not the same kind in every part. Never ask for it in the video.

## Choices that count (optional: two real endings)
Usually A and B change nothing. For a story worth it, only the LAST choice splits it:
- Parts 1-3 are shared; then **Ending A and Ending B**, ~35 s each, both finished before part 3 goes out. That is one more part to stage, not a second story.
- Part 3 asks for A or B in the comments. The winner goes out first, the other a day later. A tie or no votes: the user decides.
- One story then gives 5 part Shorts, one whole-story Short (with the winning ending) and one film with both endings, one after the other.
- Each ending must be the honest price of its answer; neither is the "right" one.

## What is new, what is reused
Say it with the script. New in every story: the monster (its build, its face, the one thing that is wrong with it) and the places. From the library: sounds, hands, objects, the phone, light, and the way a scare moves
(`SCARES` in `src/library/stage.tsx`: stare, lunge, closer, peer, rise, gone). Add the new ones to the library when the story is finished.

## Rules that make people comment
- **Two suspects, one liar.** The ugly one says only true things, the kind one lies: every part can then ask "who do you trust?", and the film is worth a second look.
- **The film ends on the same question** as an end screen; the answer stays open.
- **The two answers must split the room.** "Lock it / Let him in" is easy to answer; "Trust the phone / Trust the voice" starts fights. Aim for
  the second kind from part 2 on. Say out loud what each answer costs; if nobody would pick B, change B.
- **Leave a gap for a joke.** The top comments are always a "C:". Never offer three.
- **One rule the viewer can remember** ("it only comes in if it sees you") and break. One, not five.
- **Clues are fair.** Something in the first 20 s that the final part explains (too tall; no feet under the door; it never blinks).
- Pick the next part's branch from the comments when you can; write both openings.

## Write it like this (one table per part; GATE: the user approves all parts together)
| s | what the viewer sees and does | who says what | on the phone / signs | what we hear |
|---|---|---|---|---|
| 0.1 | the hallway, light under the door, two feet in it | YOU (whisper): Nobody has lived up here for years. | | three heavy knocks |
| 2.4 | stops walking | HIM: Building maintenance! | | own steps, breath |

Then list: characters (voice, build, what is wrong with them), places (reuse!), objects in the hands (each needs a grip), the scare of
each part in one sentence, both answers and why someone would pick each.

## Speech
- Spoken lines are 2-8 words. ~2.3 words a second, plus the silence after.
- The viewer's character: short, dry, human. They notice what we notice. No "What is happening?!".
- The threat is polite. "There's a leak in your bathroom." beats any growl. It says something true and small about you ("Who are you texting?").
- A message on the phone: at most ~8 words, no emoji unless the emoji IS the clue.

## Keep it safe to publish
Own ideas and characters; no real brands, people or places; no gore, no harm to children shown, no self-harm. Fear comes from what is not
shown. Say it is animation in the description.
