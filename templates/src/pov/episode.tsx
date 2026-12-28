// Turns one episode's description into its compositions: <id> (stills, preview) and <id>Sub (the final render, with as many
// exposures per frame as the picture moves), vertical 1080x1920; and with `film` also <id>Wide and <id>WideSub, 1920x1080:
// the same staging through its own wider lens, without the part tag, the captions and the A/B card. <id>Clean and <id>CleanSub:
// the vertical picture with its captions, but without the tag and the card, for the whole story as one Short (plan/full_short.py).
import React from "react";
import { Vector3 } from "three";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { planBlur, planTotal, subAt } from "../engine/core/blurPlan";
import { useFonts } from "../engine/core/frame";
import { useModelsReady } from "../engine/core/glb";
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/shadows";
import { View } from "../engine/core/View";
import type { V3 } from "../engine/types";
import { camFrame } from "./fp";
import { Choice, PartTag, Speech } from "./overlay";
import type { Line } from "./overlay";
import type { Viewer } from "./types";

export type Episode = {
  /** the composition's id, e.g. "Maintenance" */
  id: string;
  /** seconds */
  end: number;
  mood: MoodPreset;
  /** wide = the 16:9 film */
  camAt: (t: number, wide?: boolean) => Cam;
  viewerAt: (t: number, wide?: boolean) => Viewer;
  World: React.FC<{ t: number; cam: Cam; wide: boolean }>;
  lines: Line[];
  /** where the captions sit in a Short, 0..1 of the height (0.665) */
  capY?: (t: number) => number;
  /** a caption colour per speaker */
  colors: Record<string, string>;
  /** lines heard through a wall or a phone: italic */
  muffled?: (l: Line) => boolean;
  /** the part tag: only in the opening seconds */
  tag?: { n: number; until: number; /** px from the top */ y?: number };
  choice?: { at: number; secs?: number; ask: string; a: string; b: string };
  /** black before (from the start) and from here on */
  black?: number;
  dark?: (t: number, wide?: boolean) => number;
  /** what the lens is focused on: metres from the lens, and the blur of the rest */
  focus: (t: number, wide?: boolean) => { dist: number; blur: number };
  /** points that move on their own (a door's edge, a face coming in); the viewer's hands are added by themselves */
  movers?: (t: number, wide?: boolean) => V3[];
  /** a different number after every hard cut, so no exposure straddles it */
  shotAt?: (t: number, wide?: boolean) => number;
  /** drawn over the picture, under the captions: a peephole's rim, a title */
  over?: React.FC<{ t: number; wide: boolean }>;
  /** finished models in public/ that the World draws (engine/core/glb.tsx) */
  models?: string[];
  /** also make the 16:9 version; seconds, if it is longer or shorter than the Short */
  film?: { end: number };
};

const NONE: string[] = [];
export const Shot: React.FC<{ e: Episode; t: number; /** the caption clock: the output frame, so text stays sharp */ ct?: number; wide?: boolean; clean?: boolean }> = ({ e, t, ct = t, wide = false, clean = false }) => {
  const fonts = useFonts(), models = useModelsReady(e.models ?? NONE);
  if (!fonts || !models) return null;
  const cam = e.camAt(t, wide), f = e.focus(t, wide), c = e.choice, size = wide ? { width: 1920, height: 1080 } : {}, dark = e.dark?.(ct, wide) ?? 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#04040a" }}>
      <View mood={e.mood} cam={cam} t={t} focus={camFrame(cam).toWorld(0, 0, -f.dist).toArray() as V3} blur={f.blur} sky={false} {...size}><e.World t={t} cam={cam} wide={wide} /></View>
      {dark > 0 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: dark }} /> : null}
      {e.black !== undefined && ct >= e.black ? <AbsoluteFill style={{ backgroundColor: "#000" }} /> : null}
      {e.over ? <e.over t={ct} wide={wide} /> : null}
      {wide ? null : <>
        {e.tag && !clean ? <PartTag n={e.tag.n} t={ct} until={e.tag.until} y={e.tag.y} /> : null}
        <Speech lines={e.lines} t={ct} colors={e.colors} muffled={e.muffled} y={e.capY?.(ct)} />
        {c && !clean && ct < c.at + (c.secs ?? 3) ? <Choice t={ct} at={c.at} secs={c.secs} ask={c.ask} a={c.a} b={c.b} /> : null}
      </>}
    </AbsoluteFill>
  );
};
/** points along each hand and what it holds (up to a phone's top edge, which is still in view when the hand is not): without
 *  them a fast hand leaves see-through copies of itself */
const handPoints = (v: Viewer): V3[] => [v.right, v.left].flatMap((h) => { if (!h) return []; const g = h.held.hand.skin; if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.boundingSphere!.center; return [c.clone(), ...[-0.06, 0.05, 0.1].map((y) => new Vector3(c.x, y, c.z))].map((p) => p.applyMatrix4(h.held.m).toArray() as V3); });
export const framesOf = (e: Episode, wide = false) => Math.round((wide ? e.film?.end ?? e.end : e.end) * 30);
export const blurPlanOf = (e: Episode, wide = false) => planBlur({ frames: framesOf(e, wide), min: 1, max: 20, camAt: (t) => ({ cam: e.camAt(t, wide), shot: e.shotAt?.(t, wide) ?? 0 }), movers: (t) => [...handPoints(e.viewerAt(t, wide)), ...(e.movers?.(t, wide) ?? [])], ...(wide ? { width: 1920, height: 1080 } : {}) });

/** register one episode */
export const EpisodeComps: React.FC<{ e: Episode }> = ({ e }) => <>{[false, ...(e.film ? [true] : [])].map((wide) => <Pair key={String(wide)} e={e} wide={wide} />)}{e.tag || e.choice ? <Pair e={e} wide={false} clean /> : null}</>;
const Pair: React.FC<{ e: Episode; wide: boolean; clean?: boolean }> = ({ e, wide, clean = false }) => {
  const Full = React.useCallback(() => <Shot e={e} t={useCurrentFrame() / 30} wide={wide} clean={clean} />, [e, wide, clean]);
  const Sub = React.useCallback(({ plan }: { plan: number[] }) => { const s = subAt(plan, useCurrentFrame()); return <Shot e={e} t={s.fp / 30} ct={s.n / 30} wide={wide} clean={clean} />; }, [e, wide, clean]);
  const id = e.id + (wide ? "Wide" : clean ? "Clean" : ""), size = wide ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 };
  return (
    <>
      <Composition id={id} component={Full} durationInFrames={framesOf(e, wide)} fps={30} {...size} />
      <Composition id={`${id}Sub`} component={Sub} durationInFrames={100} fps={30} {...size} defaultProps={{ plan: [] as number[] }} calculateMetadata={({ props }) => { const plan = props.plan?.length ? props.plan : blurPlanOf(e, wide); /* a measured plan (plan/blur_auto.mjs) wins */ return { durationInFrames: planTotal(plan), props: { plan } }; }} />
    </>
  );
};
