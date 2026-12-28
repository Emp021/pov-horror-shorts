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

- `<View>` draws one scene through one lens with a mood (lights, fog, grade, ink, bloom, blur). The kit's `episode.tsx` calls it.
- A mood is made by `mk({...})` (`core/moods.ts`). For horror start from `HALL` in `src/pov/moods.ts`.
- Ink: `userData={{ outline: false }}` or `ink={false}` takes a mesh out of the outlines (screens, glows, stains).
- `userData={{ solid: "name" }}` names a moving thing for the collision check.
- Two faces in the same place flicker: keep 1 cm between walls, 3-4 mm between a decal and its wall. Let walls reach 10 cm below the floor, or light leaks through the seam.
- Point lights shine through walls: limit `distance`. A light that must stop at a wall is a `spotLight` with `castShadow`.
- `raw` in a rig = a recorded pose (`char/motion.ts`); everything else of a rig still lies over it.
- `core/blurProbe.tsx`, `core/contact.ts`, `core/sameplace.ts` measure the scene for the tools in `plan/`; an episode never calls them.
- Keep the number of lights constant: fade the intensity, do not mount and unmount.
