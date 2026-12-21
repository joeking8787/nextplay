// Validation used by `npm run content:check` (scripts/content-check.ts) and the unit tests.
import type { z } from 'zod';

import { Config, Moments, Phase1, Phase2 } from './schema.ts';

export interface RawContent {
  config: unknown;
  phase1: unknown;
  phase2: unknown;
  moments: unknown;
}

export interface CheckResult {
  errors: string[];
  warnings: string[];
}

const schemas = { config: Config, phase1: Phase1, phase2: Phase2, moments: Moments } as const;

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

export function checkContent(raw: RawContent): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const key of Object.keys(schemas) as (keyof typeof schemas)[]) {
    const result = schemas[key].safeParse(raw[key]);
    if (!result.success) errors.push(...formatIssues(`${key}.json`, result.error));
  }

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

  // Unreviewed clips render as "Clip coming soon".
  const days = (raw.phase1 as { days?: { day?: number; clip?: { reviewed?: boolean } }[] })?.days;
  for (const d of days ?? []) {
    if (d.clip && d.clip.reviewed !== true) warnings.push(`phase1.json: day ${d.day} clip not reviewed`);
  }

  return { errors, warnings };
}
