import { Composition, registerRoot } from "remotion";
import { PropSheet } from "./engine/props/PropSheet";
import { CATALOGUE } from "./engine/props";
import { EPISODES } from "./episodes";
import { EpisodeComps } from "./pov/episode";
import { GRIP_FRAMES, GripSheet, GripTake, TAKE_FRAMES } from "./pov/GripSheet";
import { LibrarySheet, SCARE_SHOW, ScareSheet, SHEET } from "./library/stage";
import { KitSheet, KIT_FRAMES } from "./pov/KitSheet";
registerRoot(() => (
  <>
    {EPISODES.map((e) => <EpisodeComps key={e.id} e={e} />)}
    <Composition id="GripSheet" component={GripSheet} durationInFrames={GRIP_FRAMES} fps={30} width={1080} height={1080} />
    <Composition id="GripTake" component={GripTake} durationInFrames={TAKE_FRAMES} fps={30} width={1080} height={1080} />
    <Composition id="LibrarySheet" component={LibrarySheet} durationInFrames={SHEET.length} fps={30} width={1080} height={1920} />
    <Composition id="ScareSheet" component={ScareSheet} durationInFrames={SCARE_SHOW.length * 5} fps={30} width={1080} height={1920} />
    <Composition id="KitSheet" component={KitSheet} durationInFrames={KIT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PropSheet" component={PropSheet} durationInFrames={CATALOGUE.length} fps={30} width={1080} height={1080} defaultProps={{}} />
  </>
));
