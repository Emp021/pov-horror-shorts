# pov-horror-shorts

A skill for Claude Code (and any agent that reads `SKILL.md`) that makes **first-person 3D horror story Shorts**: someone knocks, your own hand opens
the door, a text arrives, and the thing in front of you bends down to look at you. Then: *what do you do, A or B?*

Everything is code and generated sound: Remotion + three.js for the picture, an AI voice service for the characters. No Blender, no game engine, no stock footage.

![What is new in 1.5.0](docs/img/hero.jpg)

[![The mouth follows the voice, the eyes follow you](docs/img/living-face.gif)](https://cdn.jsdelivr.net/gh/Emp021/pov-horror-shorts@71cfd59/docs/clips/living-face_before-after.mp4)

**New in 1.10: hands no longer vanish inside heads.** The check now looks at a person against themselves, and ten ready-made poses are repaired. [Picture](docs/WHATS-NEW.md#new-in-110-hands-no-longer-vanish-inside-heads)

**New in 1.9: the agent looks first.** A man sat inside his seat and a neck came out through a chin; every check had said 0, and the user saw it at once. Now every story beat is one large page with a view from the side of everybody who sits or lies, and nothing is rendered, or shown to you, before each page has a written answer. A line nobody can understand stops the part as well. [Before and after](docs/WHATS-NEW.md#new-in-19-the-agent-looks-first).

**New in 1.8: every effect is heard.** The mixer measures every sound effect against everything else, in the range a phone can play, and a part with a lost effect cannot be finished. [Before and after](docs/WHATS-NEW.md#new-in-18-every-effect-is-heard).

**New in 1.7: nothing is forgotten any more.** Before a story or a part is built, the agent goes through **[every part of this skill](references/parts.md)** and decides on each; the tools refuse to build and to render until that is done and the chosen
parts are really found in the scenes. [Why](docs/WHATS-NEW.md#new-in-17-nothing-is-forgotten).

**New in 1.6 (repaired in 1.6.1):** the agent fills in YouTube Studio in one go, for all parts of a story, and reads it back. Only when you order it. [How](references/upload.md).

**New in 1.5.0:** 3D sound for headphones, faces that live, hands that find their own grip, half the render time, and more. **[See every change, before and after](docs/WHATS-NEW.md)**.

## What it can do
- **A real first-person body.** A walking, breathing camera; hands built around what they hold (a phone, a door lever, a flashlight, a bat), checked 60 times a second so that **nothing ever passes
  through them**.
- **A phone that tells the story**: a live chat with typing dots, buzzes and big readable messages.
- **Faces that are actually scary**, on characters that can stand, duck, lean in and lunge. The mouth follows the voice, the eyes follow you.
- **Several voices**: you, the stranger, and what the stranger turns into, each with its own captions.
- **3D sound for headphones**: he walks round behind you, and the sound stays in its place when you turn your head.
- **Sound from where you stand**: your breath and heart up close, him in the corridor's echo, muffled until the door opens. A mixer that tells you whether a phone speaker will play it and
  whether every word is still understood.
- **Stories in parts** with an A/B choice and a countdown, and one command that joins the parts into a full film.
- **Three formats from one staging**: the vertical parts, the whole story as one Short, and a 16:9 film with its own wide camera, end screen, cinema captions (`Name: line`, one colour per
  speaker) and no black between the parts.
- **A thumbnail made like a scene**: a face at the edge of a door, long fingers, three words, checked at the size a phone shows it.
- **One tool for every step**: stills, checks, preview, sound, render with motion blur, patching, finishing.

## Install
1. Copy this folder to `.claude/skills/pov-horror-shorts/` in your project (or `~/.claude/skills/` for all projects). Other agents: put it where yours looks for skills.
2. Follow [SETUP.md](SETUP.md) once (Node.js, Python, ffmpeg).
3. Ask: *"Use pov-horror-shorts. Write a 4-part story about a lift that stops at a floor that does not exist. Show me the script first."*

## What is inside
| | |
|---|---|
| `SKILL.md` | the order of work, the rules, what to do when something looks wrong |
| `references/` | [every part and when it is used](references/parts.md), story, first person, look, sound, production, engine |
| `templates/` | a complete project: engine, first-person kit, an apartment, and the finished scene `maintenance` to copy from |
| `scripts/new_project.py` | starts a project |
| `docs/` | what is new, with pictures and clips |

The scene's voices and sounds are not included (they belong to whoever makes them): `templates/src/episodes/maintenance/sounds.json` has every prompt, so you can make your own in a few minutes.

## Honest notes
- It renders on your own computer: about half an hour for a 75-second part on an old graphics card, much less on a new one.
- The AI that uses this skill cannot hear. It measures the sound well, but you must listen before you publish.
- The rules come from measuring popular POV horror Shorts and from renders that were rejected. They are a starting point for your taste, not a promise of views.

## Licence
MIT for this skill's own files ([LICENSE](LICENSE)). **Remotion is not MIT:** free for individuals and companies of up to 3 people, otherwise it needs a company licence (remotion.dev/license). Poppins is under the
SIL OFL 1.1. Third-party code: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
