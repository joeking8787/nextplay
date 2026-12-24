import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextPlayDB } from '../../src/lib/db';
import {
  defaultSettings,
  loadSettings,
  addSession,
  mergeSettings,
  updateSessions,
  saveSetting,
} from '../../src/lib/settings';
import * as totals from '../../src/lib/totals';

let db: NextPlayDB;
let n = 0;
beforeEach(async () => {
  db = new NextPlayDB(`test-${n++}`);
  await db.open();
});
afterEach(async () => {
  await db.delete();
});

describe('db', () => {
  it('has every DATA_SCHEMA table', () => {
    expect(db.tables.map((t) => t.name).sort()).toEqual(
      [
        'journal',
        'keptCards',
        'myStones',
        'plays',
        'progress',
        'rotation',
        'routines',
        'settings',
        'totals',
      ].sort(),
    );
    expect(db.verno).toBe(2);
  });
});

describe('settings', () => {
  it('saved values override config defaults', async () => {
    expect(await loadSettings(db)).toMatchObject(defaultSettings());
    await saveSetting('preseasonStart', '2027-01-24', db);
    await saveSetting('trainingDays', ['mon', 'wed'], db);
    const s = await loadSettings(db);
    expect(s.preseasonStart).toBe('2027-01-24');
    expect(s.trainingDays).toEqual(['mon', 'wed']);
    expect(s.gradingStart).toBe('2027-02-28');
  });
  it('ignores null values', () => {
    const s = mergeSettings(defaultSettings(), [{ key: 'gameDay', value: null }]);
    expect(s.sessions).toEqual(defaultSettings().sessions);
  });
  it('builds the week from the days an older version saved', async () => {
    await saveSetting('trainingDays', ['mon', 'wed'], db);
    await saveSetting('gameDay', 'fri', db);
    const week = async () => (await loadSettings(db)).sessions.map((t) => `${t.kind} ${t.day}`);
    expect(await week()).toEqual(['practice mon', 'practice wed', 'game fri']);
    // Quick taps: neither add is lost, and the old days no longer count.
    await Promise.all([
      updateSessions((all) => addSession(all, 'game'), db),
      updateSessions((all) => addSession(all, 'practice'), db),
    ]);
    expect(await week()).toEqual([
      'practice mon',
      'practice wed',
      'game fri',
      'game fri',
      'practice wed',
    ]);
    await updateSessions(() => [], db);
    expect(await week()).toEqual([]);
  });
});

describe('totals', () => {
  it('only go up', async () => {
    await totals.addGiants(3, {}, db);
    await totals.addGiants(2, { goliath: true }, db);
    await totals.addReset(db);
    await totals.markDayDone('p1-01', new Date(), db);
    await totals.markDayDone('p1-01', new Date(), db);
    await totals.markDayDone('p1-02', new Date(), db);
    expect(await totals.getTotals(db)).toEqual({
      giants: 5,
      goliath: 2,
      resets: 1,
      daysDone: 2,
    });
  });
  it('reject zero, negative and fractional counts', async () => {
    for (const bad of [0, -1, 1.5, Number.NaN])
      await expect(totals.addGiants(bad, {}, db)).rejects.toThrow(RangeError);
    expect((await totals.getTotals(db)).giants).toBe(0);
  });
  it('the API exposes no subtract, set or reset path', () => {
    expect(Object.keys(totals).sort()).toEqual([
      'addGiants',
      'addReset',
      'getTotals',
      'markDayDone',
    ]);
  });
});
