# First person: the head, the hands, what they hold

## The head (`src/pov/fp.tsx`, headCam)
A list of keys: `{ t, x, z, pitch, yaw, roll, fov }`, metres and degrees (pitch + = up, yaw + = right; the viewer looks along -z). Between keys it
eases. Bob is tied to distance walked (a standing head never bounces); breath and a tremble come from `fear` (0..1). Defaults: eye 1.52 m,
fov 72 (vertical, on 9:16 = 44 degrees wide), a step every 0.62 m.
- **People stop to talk, look, then act.** Give the head a reason for every key: a sound, a line, the phone.
- Walk at 1.1-1.3 m/s. Turn no faster than ~120 degrees/s, or it smears.
- Looking up slowly for a face that is not there is worth two seconds.
- Recoil when it comes close: 0.3 m back in 0.8 s.
- The camera never enters a wall or the door's swing (0.92 m round the hinge).

## The hands (`hands.ts`, `acts.ts`)
A hand is geometry made AROUND an object, in the object's own frame, so it can be proved right:
| Grip | Frame | Use |
|---|---|---|
| `phoneGrip()` | centre of the phone, +z out of the screen | left hand; the grip sits low, under the message |
| `leverGrip(close)` | the lever's pivot, -x along it, +z off the door | right hand; 0 open .. 1 hooked over |
| `rodGrip(radius, side)` | y along the rod to the elbow, +z up | flashlight, candle, bat, a knife's handle, either hand |
| `palmGrip()` | the middle of the palm on a surface, +y the fingers, +z off the surface | right hand: pushing a door, leaning on a wall |
| `boltGrip()` | the thumb turn's centre, +y along its blade | right hand: turning a deadbolt |
| `pokeGrip()` | the point the fingertip touches, +z out of the surface | right index finger: a button, a bell |
| `gripOf(solids, hold)` | the object's own | anything else: finds the grip by itself, either hand, at every stage of closing |

Timed actions: `openByLever(cam, t, leverMatrix, reach, open)`, `pushFlat(cam, t, surface, on, off)`, `turnBolt(cam, t, bolt, on, off)`, `pokeButton(cam, t, face, push, on, off)`, `holdPhone(cam, t, up, down, buzzes)`, `holdRod(cam, u, side, radius, aim)`
with `<Flashlight on={1} />`. Each returns `{ held, sleeve }` for `<FPHand>`. `mirrored(hand)` gives the other side.

### A new object: let the hand find its own grip (`src/pov/autogrip.ts`)
1. Describe it once in `src/pov/objects.ts`: `solids` (boxes, cylinders, balls, rings; metres, y up) and `hold`: `from` = the side the palm comes from, `thumb` = where the thumb points, `at` = where on the object; `pinch` for thin
   things (a key, a photo). A blade is `ghost`: drawn, never held. Eleven are ready: mug, glass, bottle, candle, knife, hammer, book, photo, key, ball, doorknob.
2. `node plan/grip_test.mjs NAME` measures both hands at every stage of closing: never through it, and in contact when closed.
3. Look at it from both sides: composition `GripSheet` (two pictures each). The numbers do not see an ugly hand.
4. In the episode: `gripOf(t.solids, { ...t.hold, close })`, `close` 0 open .. 1 holding; draw the object from the same solids or a nicer model of the same size, and list it in `obstaclesAt`.

### By hand, when it must look a certain way
1. Write its size once, as a box or a cylinder, and draw it from the same numbers.
2. Write the grip: each finger is `finger(points, radius)`; every point lies at **surface + radius x 1.05** (+ 0.6 mm), and corners get
   one extra point outside, because a smooth curve cuts corners. Palm and pads (`pad`) lie wholly on one side. Finger radius 8-9.5 mm, thumb 10-11.
3. Show nails only on tips that face the lens.
4. Add a case to `plan/hands_test.mjs`: 0-3 mm away = holding it. Less = through it, more = floating.
5. Look at it: `pov.py kit` (add a picture to `KitSheet.tsx`).
6. Put the object into the episode's `obstaclesAt`, with `skip` only for the other hand if they never meet.

### The checks, and why more than one
- `hands_check.mjs`: every point of both hands, sleeves and cuffs against every obstacle, 60 times a second. The scene check cannot do this: it
  treats everything the viewer owns as one thing.
- `solid_check.mjs`: everyone and everything else against each other, on the drawn scene. Since 1.10 also a person against themselves (a hand that
  disappears in the own head or body), a tie or strand of hair under the skin, hair or a hat through a wall, a hand out of its sleeve. A contact that is meant goes into the episode's
  `touch.json` with a reason.
- `touch_check.mjs` (part of `check`): surfaces in one place (they flicker), and things that should touch but float. It only reports; some reports are wrong, so look (`plan/touch_look.py`).
Fix the pose or the timing. Never loosen a tolerance to pass.

## Things on the phone (`phone.tsx`)
`Chat = { name, clock, msgs: [{ from, text, at }], typing: [from, to] }`. The newest message from them is drawn big; the thread reads from the top so
no thumb covers it. Typing dots for ~1 s before a message are free suspense. `draft` = text waiting to be sent, `call` = a call going out or coming in, `old` = scroll back to a dated message. Hold a message 0.6 s + a quarter second per word, at least 1.5 s, and then let something happen. No real app or brand.

## The 16:9 lens
The film is the same head through a wider, lower picture: `headCam(keys, t, { wide })` turns 72 degrees tall into 57 tall, 88 wide. `holdPhone(..., { wide })` puts the phone left of the middle, so what stands behind it stays in view.
Copy the head's keys and change only what the lower picture cuts off: look less far up, stand 0.5 m further back from someone tall, look lower at a light under a door. `hands_check.mjs EP wide` measures these hands too.

## What stays out
Feet and body are not drawn: keep pitch above about -40 degrees, or build them. No shadow comes from the viewer's arms (it would float).
