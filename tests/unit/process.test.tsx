// Process over outcomes: My Job / Not My Job, Court | Desk, the 2-minute stop, science notes.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../src/App';
import { config, moments, phase1 } from '../../src/content/load';
import { Config, Moments } from '../../src/content/schema';
import { resetApp } from '../../src/lib/backup';
import { db } from '../../src/lib/db';
import { listEntries } from '../../src/lib/journal';
import { saveReflect } from '../../src/lib/routines';
import { saveSetting } from '../../src/lib/settings';

/** The new content fields are optional in the schema; these tests need the real ones. */
function must<T>(v: T | undefined): T {
  if (v === undefined) throw new Error('missing content');
  return v;
}
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const { court, desk } = must(config.resetCue.contexts);
const stop = must(moments.reflect.stoppingPoint);
const cues = must(moments.processCues);
const notes = must(config.scienceNotes);
const button = (name: string) => screen.getByRole('button', { name });

beforeEach(async () => {
  await resetApp();
  await saveSetting('onboarded', true);
});

describe('content', () => {
  it('the new blocks are optional, and strict', () => {
    const c = { ...config, scienceNotes: undefined };
    const m = { ...moments, processCues: undefined };
    expect(Config.safeParse(c).success).toBe(true);
    expect(Moments.safeParse(m).success).toBe(true);
    const note = notes[0];
    expect(Config.safeParse({ ...c, scienceNotes: [{ ...note, url: 'x' }] }).success).toBe(false);
    expect(Config.safeParse({ ...c, scienceNotes: [note, note] }).success).toBe(false);
  });

  it('six science notes of two or three sentences, with no links', () => {
    expect(notes).toHaveLength(6);
    for (const { id, body } of notes) {
      const n = body.replace('et al.', 'et al').match(/[.!?]"?(?= |$)/g)?.length;
      expect(body, id).not.toMatch(/https?:|www\./);
      expect(n, id).toBeGreaterThanOrEqual(2);
      expect(n, id).toBeLessThanOrEqual(3);
    }
  });

  it('Slipped step points at a verse the book already has', () => {
    const ref = config.playCards.find((p) => p.id === 'slipped-step')?.verseRef;
    expect(JSON.stringify(phase1)).toContain(`"ref":"${ref}"`);
  });
});

describe('Lock in', () => {
  it('a test shows the school anchor, not my job, the desk reset and the new play card', async () => {
    open('/lockin/test');
    expect(await screen.findByText(cues.schoolAnchor)).toBeInTheDocument();
    expect(screen.getByText(/^Not my job: Quiz total/)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(desk.steps[0]))).toBeInTheDocument();
    fireEvent.click(button('Swap'));
    expect(screen.getByText('SLIPPED STEP')).toBeInTheDocument();
  });

  it('practice shows the court anchor and reset', async () => {
    open('/lockin/practice');
    expect(await screen.findByText(cues.courtAnchor)).toBeInTheDocument();
    expect(screen.getByText(/^Not my job: Rim bounce/)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(court.steps[0]))).toBeInTheDocument();
  });
});

describe('Court | Desk', () => {
  it('the reset rep starts on Court, and Desk swaps the picture and the step', async () => {
    open('/day/1/reset');
    expect(await screen.findByText(court.scenario)).toBeInTheDocument();
    fireEvent.click(button(desk.label));
    expect(screen.getByText(desk.scenario)).toBeInTheDocument();
    expect(screen.getByText(desk.steps[0])).toBeInTheDocument();
  });

  it('the drill moves to another process cue after each rep', async () => {
    open('/stones/drill');
    const [first, second] = cues.rotating;
    expect(await screen.findByText(must(first))).toBeInTheDocument();
    fireEvent.click(button('Rep done'));
    expect(await screen.findByText(must(second))).toBeInTheDocument();
  });

  it('SOS writes nothing when he switches, and forgets the choice', async () => {
    const tables = async () => JSON.stringify(await Promise.all(db.tables.map((t) => t.toArray())));
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const page = open('/sos');
    await screen.findByText(court.steps[0]);
    const before = await tables();
    fireEvent.click(button(desk.label));
    fireEvent.click(button('Next'));
    expect(screen.getByText(desk.steps[1])).toBeInTheDocument();
    expect(await tables()).toBe(before);
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
    page.unmount();
    open('/sos');
    expect(await screen.findByText(court.steps[0])).toBeInTheDocument();
    for (const f of ['pages/Sos.tsx', 'lib/cues.ts', 'components/CueToggle.tsx'])
      expect(readFileSync(resolve('src', f), 'utf8'), f).not.toMatch(
        /from '.*(\/db|totals|journal)'|localStorage/,
      );
  });
});

describe('2-minute stop', () => {
  it('saves only the lines he wrote; only the best rep is a Lion & bear', async () => {
    await saveReflect({ date: '2027-03-02', kind: 'practice', bestRep: ' ', freeData: '' });
    expect(await listEntries()).toEqual([]);

    open('/reflect/practice');
    const write = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    await screen.findByText(stop.note);
    write(stop.controlledLabel, 'Box-out');
    write(stop.dataLabel, 'Rushed release');
    fireEvent.click(button(must(stop.truthChips[0])));
    fireEvent.click(button('Done. Next play.'));
    await waitFor(async () => expect(await db.journal.count()).toBe(3));
    const saved = (await db.journal.toArray()).map((e) => [e.type, e.text, e.lionBear]);
    expect(saved).toEqual([
      ['reflect', 'Box-out', true],
      ['reflect', 'Free data: Rushed release', false],
      ['reflect', `Truth: ${stop.truthChips[0]}`, false],
    ]);
  });
});
