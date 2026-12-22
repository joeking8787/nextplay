// Local scene images: which one goes where comes from `scenes` in content/config.json.
import { config } from '../content/load.ts';
import type { Day, SceneKey, SceneScreen } from '../content/schema.ts';

export interface SceneImage {
  src: string;
  alt: string;
  position: string;
}

const { images, screens, weeks, videoPositions } = config.scenes;

const image = (key: SceneKey): SceneImage => {
  const { file, alt, position } = images[key];
  return { src: `scenes/${file}`, alt, position };
};

export const sceneFor = (screen: SceneScreen): SceneImage => image(screens[screen]);
export const weekBanner = (theme: Day['theme']): SceneImage => image(weeks[theme].banner);

/** A clip's thumbnail: its week's scenes in turn, framed differently from its neighbours. */
export function videoScene(theme: Day['theme'], index: number): SceneImage {
  const keys = weeks[theme].videos;
  const key = keys[index % keys.length] ?? screens.inspire;
  const position = videoPositions[index % videoPositions.length];
  return { ...image(key), ...(position && { position }) };
}
