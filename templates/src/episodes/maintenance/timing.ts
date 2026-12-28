// Every moment of the episode in one place, in seconds. Picture, captions, sound and checks all read it: move a beat HERE.
// Word onsets come from the voice takes' own alignment (`python plan/pov.py listen <episode>` prints where the sound starts).
import type { Line } from "../../pov/overlay";
export const T = { knocks: [0.3, 0.72, 1.14], reach: 2.85, open: 3.8, opened: 4.9, buzz: 9.05, up: 9.25, typing: 9.5, msg: 10.4, bend: 12.4, down: 13.15, texting: 15.91, choice: 17.1, lunge: 20.1, dark: 20.42, end: 21.0, tag: 3.5 };
/** each voice line: which take (audio/maintenance/voice/<take>.mp3), where it starts in the picture, its piece of the take [from, to],
 *  and its words (`pov.py mix` checks that each one can still be understood in the finished mix; "" = a scream) */
export const VOICE = [
  { take: "you_calm", at: 1.55, src: [0.26, 1.22], text: "Who is it?" },
  { take: "normal", at: 2.7, src: [0.1, 1.5], text: "Building maintenance!" },
  { take: "normal", at: 5.1, src: [2.82, 4.72], text: "There's a leak in your bathroom." },
  { take: "you_calm", at: 7.05, src: [2.42, 4.48], text: "at this hour?" },
  { take: "you_scared", at: 10.55, src: [0.12, 2.6], text: "We don't have a maintenance man?" },
  { take: "monster", at: 13.95, src: [0.28, 5.04], text: "Who are you texting?" },
  { take: "you_scared", at: 17.7, src: [3.8, 6.1], text: "No, no, no, no." },
  { take: "you_scared", at: 20.12, src: [8.22, 9.28], text: "" },
] as const;
export const LINES: Line[] = [
  { who: "you", a: 1.61, b: 2.68, words: [["Who", 1.61], ["is", 1.85], ["it?", 2.09]] },
  { who: "man", a: 2.76, b: 4.2, words: [["Building", 2.76], ["maintenance!", 3.16]] },
  { who: "man", a: 5.16, b: 7.03, words: [["There's", 5.16], ["a", 5.4], ["leak", 5.56], ["in", 5.84], ["your", 5.96], ["bathroom.", 6.12]] },
  { who: "you", a: 7.11, b: 9.2, words: [["Uh...", 7.11], ["at", 7.91], ["this", 8.15], ["hour?", 8.47]] },
  { who: "monster", a: 13.99, b: 17.05, words: [["Who...", 13.99], ["are", 14.87], ["you...", 15.19], ["texting?", 15.91]] },
];
