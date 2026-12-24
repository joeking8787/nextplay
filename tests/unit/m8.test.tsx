// M8 dark redesign: the parts of the 10 review fixes that a unit test can hold on to.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../src/App';
import { checkContent, type RawContent } from '../../src/content/check';
import { moments, phase1, stones } from '../../src/content/load';
import { Clip } from '../../src/content/schema';
import { resetApp } from '../../src/lib/backup';
import { db } from '../../src/lib/db';
import { saveLockIn } from '../../src/lib/routines';
import { saveSetting } from '../../src/lib/settings';
import { getTotals } from '../../src/lib/totals';
import { clipLength } from '../../src/lib/video';

const root = process.cwd();
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const h1 = (name: string) => screen.findByRole('heading', { level: 1, name });
const at = (y: number, m: number, d: number, h = 9) => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(y, m - 1, d, h));
};

beforeEach(async () => {
  await resetApp();
  await saveSetting('onboarded', true);
  await saveSetting('phase1Start', '2027-01-31');
});
afterEach(() => vi.useRealTimers());

describe('tokens', () => {
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
      f.isDirectory() ? files(resolve(dir, f.name)) : [resolve(dir, f.name)],
    );
  const source = files(resolve(root, 'src'))
    .filter((f) => /\.(css|tsx?)$/.test(f))
    .map((f) => [f, readFileSync(f, 'utf8')] as const);
  const tokens = readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf8');

  it('every CSS variable used is a dark token, or set on the page itself', () => {
    for (const [f, text] of source)
      for (const [, name] of text.matchAll(/var\((--[\w-]+)/g))
        expect(name === '--page-top' || tokens.includes(`${name}:`), `${f}: ${name}`).toBe(true);
  });

  it('no hex colour is written outside tokens.css', () => {
    for (const [f, text] of source)
      if (!f.endsWith('tokens.css')) expect(text.match(/#[0-9a-f]{3,8}\b/gi), f).toBeNull();
  });

  it('text pairs are at least 4.5:1 and control edges at least 3:1', () => {
    const hex = (t: string) =>
      new RegExp(`--np-${t}: *#([0-9A-F]{6})`, 'i').exec(tokens)?.[1] ?? '';
    const lum = (t: string) => {
      const [r = 0, g = 0, b = 0] = [0, 2, 4]
        .map((i) => parseInt(hex(t).slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a: string, b: string) => {
      const [hi = 0, lo = 0] = [lum(a), lum(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    const backs = ['bg', 'night', 'surface-1', 'surface-2', 'surface-3', 'accent-soft'];
    for (const text of ['text', 'text-2', 'accent', 'success', 'warm'])
      for (const back of backs)
        expect(ratio(text, back), `${text} on ${back}`).toBeGreaterThanOrEqual(4.5);
    expect(ratio('text-3', 'surface-2')).toBeGreaterThanOrEqual(4.5); // placeholders
    expect(ratio('on-accent', 'accent')).toBeGreaterThanOrEqual(4.5);
    expect(ratio('on-accent', 'accent-pressed')).toBeGreaterThanOrEqual(4.5);
    for (const back of ['bg', 'night', 'surface-1', 'surface-2'])
      expect(ratio('border-strong', back), `edge on ${back}`).toBeGreaterThanOrEqual(3);
  });
});

describe('scenes and clip lengths', () => {
  const raw = (): RawContent =>
    Object.fromEntries(
      ['config', 'phase1', 'phase2', 'moments', 'stones'].map((n) => [
        n,
        JSON.parse(readFileSync(resolve(root, 'content', `${n}.json`), 'utf8')),
      ]),
    ) as unknown as RawContent;

  it('content:check needs a file for every scene', () => {
    const all = readdirSync(resolve(root, 'public/scenes'));
    expect(checkContent(raw(), all).errors).toEqual([]);
    expect(
      checkContent(
        raw(),
        all.filter((f) => f !== 'lake.webp'),
      ).errors,
    ).toEqual(['config.json: scene "lake": public/scenes/lake.webp does not exist']);
  });

  it('formats a length, and has none when it has not been checked', () => {
    const clip = { youtubeId: 'abcdefghijk', sourceTitle: 't', speaker: 's', reviewed: true };
    expect(clipLength(Clip.parse(clip))).toBeUndefined();
    expect(clipLength(Clip.parse({ ...clip, durationSeconds: 125 }))).toBe('2:05');
  });
});

describe('day steps', () => {
  const day = phase1.days[0];
  if (day?.type !== 'inspiration') throw new Error('Day 1 is a clip day');

  it('the question gives one line of feedback after a pick, and saves nothing', async () => {
    open('/day/1?step=2');
    await h1(day.question.prompt);
    expect(screen.queryByText(/^That's it/)).toBeNull();
    const [other, right] = day.question.options;
    fireEvent.click(screen.getByRole('button', { name: other?.text }));
    expect(screen.getByText(new RegExp(`: ${right?.text}`))).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: right?.text }));
    expect(screen.getByText(`That's it. ${right?.text}.`)).toBeInTheDocument();
    expect(await db.journal.count()).toBe(0);
  });

  it('keeps his pick when he goes on and back', async () => {
    open('/day/1?step=2');
    await h1(day.question.prompt);
    const pick = day.question.options[1]?.text ?? '';
    fireEvent.click(screen.getByRole('button', { name: pick }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await h1('Truth');
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('button', { name: pick })).toHaveAttribute('aria-pressed', 'true');
  });

  it('the reset rep takes three taps, and counts once', async () => {
    open('/day/1/reset');
    const ring = () => screen.getByText(/^(BALL IT UP|BLOW IT OUT SLOW|NEXT)$/).textContent;
    const current = () => screen.getByRole('listitem', { current: 'step' }).textContent;
    const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect([ring(), current()]).toEqual(['BALL IT UP', 'Ball it up']);
    next();
    expect([ring(), current()]).toEqual(['BLOW IT OUT SLOW', 'Blow it out']);
    next();
    expect([ring(), current()]).toEqual(['NEXT', 'Next']);
    expect((await getTotals()).resets).toBe(0);
    next();
    await h1("TODAY'S REP DONE");
    expect((await getTotals()).resets).toBe(1);
  });
});

describe('Reflect', () => {
  it('shows its locked note after a game instead of redirecting, and saves nothing', async () => {
    at(2027, 2, 28, 18); // tip-off
    open('/reflect/game');
    await h1('WHAT I CONTROLLED');
    expect(screen.getByText('Opens at 8:00 pm, two hours after tip-off.')).toBeInTheDocument();
    const done = screen.getByRole('button', { name: 'Done. Next play.' });
    expect(done).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Good' })).toBeDisabled();
    fireEvent.click(done);
    expect(await db.routines.count()).toBe(0);
  });

  it('opens two hours after the tip-off he set', async () => {
    await saveLockIn({ date: '2027-02-28', kind: 'game', tipoff: '15:30' });
    at(2027, 2, 28, 18);
    open('/reflect/game');
    await h1('WHAT I CONTROLLED');
    expect(screen.queryByText(/^Opens at/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Done. Next play.' })).toBeEnabled();
  });

  it('Rough one offers the rough day routine, and is never written down', async () => {
    open('/reflect/practice');
    fireEvent.click(await screen.findByRole('button', { name: 'Rough one' }));
    expect(screen.getByRole('link', { name: /^Rough day/ })).toHaveAttribute('href', '/rough');
    fireEvent.click(screen.getByRole('button', { name: 'Done. Next play.' }));
    await waitFor(async () => expect(await db.routines.count()).toBe(1));
    expect((await db.routines.toArray())[0]?.howDidItGo).toBeUndefined();
  });
});

describe('screens', () => {
  it('Days lists every day by title and says when the next one opens', async () => {
    at(2027, 2, 1); // Day 2
    open('/days');
    expect(await screen.findByText('Day 2 of 28')).toBeInTheDocument();
    expect(screen.getByText(/^Day 3 opens Tuesday 2 Feb/)).toBeInTheDocument();
    for (const d of phase1.days) expect(screen.getByText(d.title)).toBeInTheDocument();
    const days = screen.getAllByRole('link').map((a) => a.getAttribute('href') ?? '');
    expect(days.filter((h) => h.startsWith('/day/'))).toEqual(['/day/1', '/day/2']);
  });

  it('Journal says Look ahead until Day 7, then Pick my stones', async () => {
    at(2027, 2, 5); // Day 6
    const before = open('/journal');
    expect(await screen.findByRole('link', { name: 'Look ahead' })).toBeInTheDocument();
    before.unmount();
    at(2027, 2, 6);
    open('/journal');
    expect(await screen.findByRole('link', { name: 'Pick my stones' })).toBeInTheDocument();
  });

  it('Journal saves a line from the empty state and shows it', async () => {
    open('/journal');
    fireEvent.click(await screen.findByRole('button', { name: 'Write a line' }));
    const sheet = within(screen.getByRole('dialog', { name: 'Write a line' }));
    fireEvent.change(sheet.getByRole('textbox'), { target: { value: 'Kept going' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Save' }));
    await sheet.findByText(/Only you can see this/);
    fireEvent.click(sheet.getByRole('button', { name: 'Close' }));
    expect(await screen.findByText('Kept going')).toBeInTheDocument();
  });

  it('Stones shows all 12 stones and one Reset', async () => {
    open('/stones');
    const strip = within(await screen.findByRole('region', { name: 'The 12 stones' }));
    expect(strip.getAllByRole('link')).toHaveLength(stones.stones.length);
    expect(screen.getAllByRole('link', { name: /reset/i })).toHaveLength(1);
  });

  it('the car-ride questions sit inside step 3', async () => {
    open('/settings/car-ride');
    const steps = within(await screen.findByRole('region', { name: 'On the way home' }));
    const last = steps.getAllByRole('listitem').at(-1);
    for (const q of moments.carRide.questions) expect(last).toHaveTextContent(q);
  });
});
