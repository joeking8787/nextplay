import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { checkContent, type RawContent } from '../../src/content/check';
import { config, moments, phase1, phase2 } from '../../src/content/load';

const read = (name: string) =>
  JSON.parse(readFileSync(resolve(process.cwd(), 'content', `${name}.json`), 'utf8'));
const fresh = (): RawContent => ({
  config: read('config'),
  phase1: read('phase1'),
  phase2: read('phase2'),
  moments: read('moments'),
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

describe('content:check', () => {
  it('passes on the shipped content', () => {
    expect(checkContent(fresh()).errors).toEqual([]);
  });

  it('loads typed content', () => {
    expect(phase1.days).toHaveLength(phase1.lengthDays);
    expect(phase2.restDays.length).toBeGreaterThanOrEqual(7);
    expect(moments.chosenLines.length).toBeGreaterThan(0);
    expect(config.scripture.translation).toBe('BSB');
  });

  it('fails on an empty verse', () => {
    const c = fresh();
    const day = (c.phase1 as Any).days.find((d: Any) => d.type === 'scripture');
    day.verse.text = '';
    expect(checkContent(c).errors.join('\n')).toMatch(/verse text is empty/);
  });

  it('fails on an empty verse on a card', () => {
    const c = fresh();
    (c.moments as Any).roughDay.truthCards[0].verseText = '  ';
    expect(checkContent(c).errors.join('\n')).toMatch(/verse text is empty/);
  });

  it('fails on a translation other than BSB', () => {
    const c = fresh();
    (c.phase2 as Any).restDays[0].verse.translation = 'NIV';
    expect(checkContent(c).errors.join('\n')).toMatch(/restDays\.0\.verse\.translation/);
  });

  it('fails on an excerpt that is not an exact substring', () => {
    const c = fresh();
    const card = (c.phase2 as Any).gameDayCards[0];
    card.verseExcerpt = card.verseExcerpt.replace('’', "'"); // straight quote: not exact
    expect(checkContent(c).errors.join('\n')).toMatch(/exact substring/);
  });

  it('fails when the same reference has two different texts', () => {
    const c = fresh();
    const card = (c.moments as Any).lockIn.battleCard;
    const ref = card.verseRef;
    const other = (c.phase2 as Any).gameDayCards.find((g: Any) => g.verseRef === ref);
    expect(other).toBeDefined(); // the shipped content repeats this reference
    other.verseText = `${other.verseText} `;
    other.verseExcerpt = undefined;
    expect(checkContent(c).errors.join('\n')).toMatch(new RegExp(`${ref}: text differs`));
  });

  it('fails on a missing day', () => {
    const c = fresh();
    (c.phase1 as Any).days.pop();
    expect(checkContent(c).errors.join('\n')).toMatch(/missing day 28/);
  });

  it('fails when odd/even day types are out of pattern', () => {
    const c = fresh();
    const [d1, d2] = (c.phase1 as Any).days;
    [d1.day, d2.day] = [d2.day, d1.day];
    expect(checkContent(c).errors.join('\n')).toMatch(/day 2 must be scripture/);
  });

  it('fails on a duplicate day', () => {
    const c = fresh();
    (c.phase1 as Any).days[2].day = 1;
    expect(checkContent(c).errors.join('\n')).toMatch(/duplicate day 1/);
  });

  it('warns about unreviewed clips', () => {
    const c = fresh();
    (c.phase1 as Any).days[0].clip.reviewed = false;
    expect(checkContent(c).warnings.join('\n')).toMatch(/day 1 clip not reviewed/);
  });
});
