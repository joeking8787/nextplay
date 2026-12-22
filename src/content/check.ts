// Validation used by `npm run content:check` (scripts/content-check.ts) and the unit tests.
import type { z } from 'zod';

import { Config, Moments, Phase1, Phase2, Stones } from './schema.ts';

export interface RawContent {
  config: unknown;
  phase1: unknown;
  phase2: unknown;
  moments: unknown;
  stones: unknown;
}

export interface CheckResult {
  errors: string[];
  warnings: string[];
}

const schemas = {
  config: Config,
  phase1: Phase1,
  phase2: Phase2,
  moments: Moments,
  stones: Stones,
} as const;

interface LooseDay {
  day?: number;
  clip?: { reviewed?: boolean } | null;
  sayIt?: { text?: string; verseRef?: string };
  stoneId?: string | null;
}

// Walk any JSON value and collect every (ref, text) pair: Verse {ref, text} and
// VerseCard {verseRef, verseText}. Chosen-line `refs` and play-card `verseRef`
// without `verseText` are pointers only and are not collected.
function collectPassages(value: unknown, where: string, out: { ref: string; text: string; where: string }[]) {
  if (Array.isArray(value)) {
    value.forEach((v, i) => collectPassages(v, `${where}[${i}]`, out));
    return;
  }
  if (value === null || typeof value !== 'object') return;
  const o = value as Record<string, unknown>;
  if (typeof o.ref === 'string' && typeof o.text === 'string' && 'translation' in o) {
    out.push({ ref: o.ref, text: o.text, where });
  }
  if (typeof o.verseRef === 'string' && typeof o.verseText === 'string') {
    out.push({ ref: o.verseRef, text: o.verseText, where });
  }
  for (const [k, v] of Object.entries(o)) collectPassages(v, `${where}.${k}`, out);
}

function formatIssues(file: string, error: z.ZodError): string[] {
  return error.issues.map((i) => `${file}: ${i.path.join('.') || '(root)'}: ${i.message}`);
}

/** `sceneFiles`: the file names in public/scenes. Left out, the scene file check is skipped. */
export function checkContent(raw: RawContent, sceneFiles?: readonly string[]): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const key of Object.keys(schemas) as (keyof typeof schemas)[]) {
    const result = schemas[key].safeParse(raw[key]);
    if (!result.success) errors.push(...formatIssues(`${key}.json`, result.error));
  }

  const images = (raw.config as { scenes?: { images?: Record<string, { file?: string }> } })?.scenes
    ?.images;
  if (sceneFiles)
    for (const [key, { file }] of Object.entries(images ?? {}))
      if (!file || !sceneFiles.includes(file))
        errors.push(`config.json: scene "${key}": public/scenes/${file} does not exist`);

  // The same reference must have the same text everywhere.
  const passages: { ref: string; text: string; where: string }[] = [];
  for (const key of Object.keys(schemas) as (keyof typeof schemas)[]) {
    collectPassages(raw[key], `${key}.json`, passages);
  }
  const byRef = new Map<string, { text: string; where: string }>();
  for (const p of passages) {
    const first = byRef.get(p.ref);
    if (!first) byRef.set(p.ref, p);
    else if (first.text !== p.text) {
      errors.push(`${p.ref}: text differs between ${first.where} and ${p.where}`);
    }
  }

  const days = (raw.phase1 as { days?: LooseDay[] })?.days ?? [];
  const stoneIds = new Set((raw.stones as { stones?: { id?: string }[] })?.stones?.map((s) => s.id));
  for (const d of days) {
    // A Say it line with a verseRef is Scripture: exact words from that verse in phase1.json.
    const ref = d.sayIt?.verseRef;
    if (ref) {
      const verse = passages.find((p) => p.ref === ref && p.where.startsWith('phase1.json'));
      if (!verse) errors.push(`phase1.json: day ${d.day} sayIt: no verse text for ${ref}`);
      else if (!verse.text.includes(d.sayIt?.text ?? ''))
        errors.push(`phase1.json: day ${d.day} sayIt is not an exact substring of ${ref}`);
    }
    if (d.stoneId && !stoneIds.has(d.stoneId))
      errors.push(`phase1.json: day ${d.day} stoneId "${d.stoneId}" is not in stones.json`);
    // Unreviewed clips render as "Clip coming soon".
    if (d.clip && d.clip.reviewed !== true) warnings.push(`phase1.json: day ${d.day} clip not reviewed`);
  }

  return { errors, warnings };
}
