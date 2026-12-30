// What to do at each reset step, on court or silently at a desk. Read-only: SOS uses this too,
// so nothing here may touch storage.
import { config, moments } from '../content/load';

export type Cue = 'court' | 'desk';

export function resetCueFor(cue: Cue): { scenario?: string; chips: string[] } {
  const { contexts, steps } = config.resetCue;
  const c = contexts?.[cue];
  return { scenario: c?.scenario, chips: c?.steps ?? steps.map((s) => s.chip) };
}

/** A short process cue, moving on by one each time `n` does. */
export function processCue(n: number): string | undefined {
  const cues = moments.processCues?.rotating ?? [];
  return cues[n % cues.length];
}
