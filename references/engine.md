# The engine in short (`templates/src/engine`)

Toon-shaded three.js in React Three Fiber, inked in post. You rarely change it; you use:

| Need | Use |
|---|---|
| a box, cylinder, sphere with a painted surface | `M` with `boxG`, `cylG`, `sphG`, `rbox`, `lathe` (`core/kit.tsx`, `props/shared.tsx`); `tex` = plaster, planks, wood, brick, fabric, metal, concrete, paint... |
| a glowing thing | `coreMat(colour, strength)` (above ~1.1 it blooms), `GlowSprite` |
| a sign, a door number | `Label` |
| a picture, wallpaper, a screen | `canvasTex` + `toonMaterial({ map, mapping: "uv" })` |
| furniture, street, nature, farm | `props/index.tsx`; see them all: composition `PropSheet`. `Hero...` versions within 4 m of the lens |
| a person | `Character3D` (`char/`): `height`, `build`, `look`, `pose`, `face`; moves in `moves.ts`, feelings in `emotions.ts` |
| a doorway in a wall | three boxes round the hole, or `doorBox` |
| water, mist | `core/water.tsx`, `<View air>` |
| a car, a machine, a lock, an old clock close to the lens | a modelled `.glb` in `public/`, named in the episode's `models: [...]`: `<Model file="lock/lock.glb" look={{ body: { c: "#8a8f98", tex: "metal" } }} />` or `useGlb` (`core/glb.tsx`), see below |

- **Modelled things (Sculta).** Stacked boxes look wrong at arm's length, and in first person everything is at arm's length. [Sculta](https://github.com/wrong-nebula/sculta) turns a one-page text script into a `.glb` in about a second.
  It is a separate tool under GPL-3.0-or-later: install it yourself (SETUP.md), never copy its code into a project. One named part per material; metres, x forward, y side, z up; version 0.4.7 has no `fillet2d` (use `bevel(vertical, r)`).
  Keep every model and its script for the next story. For a thing in the hand, give the grip the same sizes (`src/pov/objects.ts`). Not for bodies, faces or cloth.
- **Somebody else walks through the room:** `walkPath`, `stopAt`, `keepOut` (`core/keepApart.ts`) lead them round the furniture and stop a hand at a surface.
- **Hips first:** the third number of `act(t, keys, 0.6)` lets chest, head and arms follow the hips. Leave it out only for a creature that should move as one stiff piece.
- `<View>` draws one scene through one lens with a mood (lights, fog, grade, ink, bloom, blur). The kit's `episode.tsx` calls it.
- A mood is made by `mk({...})` (`core/moods.ts`). For horror start from `HALL` in `src/pov/moods.ts`.
- Ink: `userData={{ outline: false }}` or `ink={false}` takes a mesh out of the outlines (screens, glows, stains).
- `userData={{ solid: "name" }}` names a moving thing for the collision check.
- Two faces in the same place flicker: keep 1 cm between walls, 3-4 mm between a decal and its wall. Let walls reach 10 cm below the floor, or light leaks through the seam.
- Point lights shine through walls: limit `distance`. A light that must stop at a wall is a `spotLight` with `castShadow`.
- `raw` in a rig = a recorded pose (`char/motion.ts`); everything else of a rig still lies over it.
- `core/blurProbe.tsx`, `core/contact.ts`, `core/sameplace.ts` measure the scene for the tools in `plan/`; an episode never calls them.
- Keep the number of lights constant: fade the intensity, do not mount and unmount.
