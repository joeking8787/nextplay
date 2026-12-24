import { beforeEach, describe, expect, it } from 'vitest';

import { buildToday } from '../../src/engine/today';
import { exportData, importData, resetApp } from '../../src/lib/backup';
import { db } from '../../src/lib/db';
import { listEntries } from '../../src/lib/journal';
import { hashPin } from '../../src/lib/pin';
import { routinesFor, saveLockIn, saveReflect, targetLine } from '../../src/lib/routines';
import { defaultSettings, loadSettings, saveSetting } from '../../src/lib/settings';
import { getTotals } from '../../src/lib/totals';

const at = (d: string, h = 9) => new Date(`${d}T${String(h).padStart(2, '0')}:00:00`);
const kinds = (d: string, s = { ...defaultSettings(), phase1Start: '2027-01-31' }) =>
  buildToday({ settings: s, now: at(d) }).cards.map((c) => c.type);

describe('M5 Lock in and Reflect', () => {
  beforeEach(() => resetApp());

  it('shows Lock in and Reflect on Tue/Thu/Sat from 2 Feb 2027, not before 1 Feb', () => {
    expect(kinds('2027-01-31')).not.toContain('lockIn');
    expect(kinds('2027-02-01')).not.toContain('lockIn'); // Monday
    expect(kinds('2027-02-02')).toEqual(['chosen', 'inspire', 'lockIn', 'reflect']);
    expect(kinds('2027-02-03')).not.toContain('reflect');
    expect(kinds('2027-02-04')).toContain('lockIn');
    expect(kinds('2027-02-06')).toContain('reflect');
  });

  it('training days changed in settings change Today at once', async () => {
    await saveSetting('trainingDays', ['wed']);
    const s = await loadSettings();
    expect(kinds('2027-02-02', s)).not.toContain('lockIn');
    expect(kinds('2027-02-03', s)).toContain('lockIn');
  });

  it('target line never says missed', () => {
    expect(targetLine(3, 1)).toBe("Target 3 · you logged 1. That's still a rep.");
    expect(targetLine(3, 4)).toBe('Target 3 · you logged 4');
    for (let n = 0; n < 8; n++) expect(targetLine(3, n)).not.toMatch(/miss/i);
  });

  it('Reflect logs reps as Giants and Goliath reps and keeps the best rep as Lion & bear', async () => {
    await saveLockIn({ date: '2027-02-02', kind: 'practice', target: 3 });
    await saveReflect({
      date: '2027-02-02',
      kind: 'practice',
      repsLogged: 2,
      target: 3,
      bestRep: 'Boxed out',
    });
    const t = await getTotals();
    expect(t).toMatchObject({ giants: 2, goliath: 2, resets: 1 });
    const [e] = await listEntries();
    expect(e).toMatchObject({ type: 'reflect', lionBear: true, text: 'Boxed out' });
    expect(await routinesFor('2027-02-03')).toEqual([]);
  });

  it('Export → Reset app → Import restores data and never exports the PIN', async () => {
    await saveSetting('parentPinHash', await hashPin('1234'));
    await saveReflect({
      date: '2027-02-02',
      kind: 'practice',
      repsLogged: 3,
      target: 3,
      bestRep: 'x',
    });
    await db.plays.add({
      name: 'Mine',
      if: 'a',
      say: 'b',
      do: [],
      countsAs: 'giant',
      createdAt: 'z',
    });
    await db.keptCards.add({
      sourceId: 's',
      verseRef: 'r',
      translation: 'BSB',
      verseText: 't',
      keptAt: 'z',
    });
    const backup = await exportData();
    expect(JSON.stringify(backup)).not.toContain('parentPinHash');
    await resetApp();
    expect((await getTotals()).giants).toBe(0);
    await importData(JSON.parse(JSON.stringify(backup)));
    expect((await getTotals()).giants).toBe(3);
    expect(await db.plays.count()).toBe(1);
    expect(await db.keptCards.count()).toBe(1);
    expect((await listEntries()).length).toBe(1);
  });
});
