import { Composition, registerRoot } from "remotion";
import { PropSheet } from "./engine/props/PropSheet";
import { CATALOGUE } from "./engine/props";
import { EPISODES } from "./episodes";
import { EpisodeComps } from "./pov/episode";
import { KitSheet, KIT_FRAMES } from "./pov/KitSheet";
registerRoot(() => (
  <>
    {EPISODES.map((e) => <EpisodeComps key={e.id} e={e} />)}
    <Composition id="KitSheet" component={KitSheet} durationInFrames={KIT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PropSheet" component={PropSheet} durationInFrames={CATALOGUE.length} fps={30} width={1080} height={1080} defaultProps={{}} />
  </>
));
