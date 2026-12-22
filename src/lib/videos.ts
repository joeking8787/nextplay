// The Videos library: every clip in content/phase1.json, grouped by week. Pure.
import { phase1, stones } from '../content/load.ts';
import type { Clip, InspirationDay } from '../content/schema.ts';
import { sceneFor, videoScene, type SceneImage } from './scenes.ts';

export interface LibraryVideo {
  day: number;
  clip: Clip;
  title: string;
  caption: string;
  /** What the story is about: the day's stone, or its own `virtue` when it has no stone. */
  virtue: { name: string; line: string };
  /** False on Day 1, whose virtue is not one of the 12 stones. */
  stone: boolean;
  scene: SceneImage;
}

export interface VideoWeek {
  week: number;
  title: string;
  videos: LibraryVideo[];
}

function virtueOf(d: InspirationDay): LibraryVideo['virtue'] {
  const v = stones.stones.find((s) => s.id === d.stoneId) ?? d.virtue;
  if (!v) throw new Error(`day ${d.day}: no stoneId or virtue`); // the schema rules this out
  return { name: v.name, line: v.line };
}

export const videoWeeks: readonly VideoWeek[] = phase1.weeks
  .map(({ week, title }) => ({
    week,
    title,
    videos: phase1.days
      .filter((d) => d.week === week)
      .flatMap((d) => (d.type === 'inspiration' && d.clip ? [{ ...d, clip: d.clip }] : []))
      .map((d, i) => ({
        day: d.day,
        clip: d.clip,
        title: d.clipTitle,
        caption: d.story,
        virtue: virtueOf(d),
        stone: d.stoneId !== null,
        scene: videoScene(d.theme, i),
      })),
  }))
  .filter((w) => w.videos.length > 0);

/** The same thumbnail for a day's clip on Today, the day page and Videos. */
export function sceneForClip(day: number): SceneImage {
  const video = videoWeeks.flatMap((w) => w.videos).find((v) => v.day === day);
  return video?.scene ?? sceneFor('inspire');
}
