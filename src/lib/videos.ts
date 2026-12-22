// The Videos library: every clip in content/phase1.json, grouped by week. Pure.
import { phase1, stones } from '../content/load.ts';
import type { Clip, InspirationDay } from '../content/schema.ts';

export interface LibraryVideo {
  day: number;
  clip: Clip;
  title: string;
  caption: string;
  /** What the story is about: the day's stone, or its own `virtue` when it has no stone. */
  virtue: { name: string; line: string };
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
    videos: phase1.days.flatMap((d) =>
      d.week === week && d.type === 'inspiration' && d.clip
        ? [{ day: d.day, clip: d.clip, title: d.clipTitle, caption: d.story, virtue: virtueOf(d) }]
        : [],
    ),
  }))
  .filter((w) => w.videos.length > 0);
