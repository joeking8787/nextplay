// Bundled, validated content. No runtime fetch: the JSON is part of the precached JS.
import configJson from '../../content/config.json';
import momentsJson from '../../content/moments.json';
import phase1Json from '../../content/phase1.json';
import phase2Json from '../../content/phase2.json';
import stonesJson from '../../content/stones.json';
import { Config, Moments, Phase1, Phase2, Stones } from './schema.ts';

export const config: Config = Config.parse(configJson);
export const phase1: Phase1 = Phase1.parse(phase1Json);
export const phase2: Phase2 = Phase2.parse(phase2Json);
export const stones: Stones = Stones.parse(stonesJson);
export const moments: Moments = Moments.parse(momentsJson);
