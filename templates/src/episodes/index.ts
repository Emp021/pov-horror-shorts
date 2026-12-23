// Every episode of the channel. A new one: python plan/pov.py new <name>
import type { Episode } from "../pov/episode";
import { MAINTENANCE } from "./maintenance/Episode";
export const EPISODES: Episode[] = [MAINTENANCE];
