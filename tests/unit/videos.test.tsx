import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import phase1Json from '../../content/phase1.json';
import { App } from '../../src/App';
import { phase1 } from '../../src/content/load';
import { Phase1 } from '../../src/content/schema';
import { resetApp } from '../../src/lib/backup';
import { saveSetting } from '../../src/lib/settings';
import { videoWeeks } from '../../src/lib/videos';

const clipDays = phase1.days.flatMap((d) =>
  d.type === 'inspiration' && d.clip ? [{ ...d, clip: d.clip }] : [],
);

async function open() {
  const view = render(
    <MemoryRouter initialEntries={['/videos']}>
      <App />
    </MemoryRouter>,
  );
  await screen.findByRole('heading', { level: 1, name: 'Videos' });
  return view;
}

describe('Videos library', () => {
  beforeEach(async () => {
    await resetApp();
    await saveSetting('phase1Start', '2099-01-01'); // every later day is still locked
  });
  afterEach(() => vi.restoreAllMocks());

  it('lists every clip once, in day order, with the stone as its virtue', () => {
    const all = videoWeeks.flatMap((w) => w.videos);
    expect(all.map((v) => v.day)).toEqual(clipDays.map((d) => d.day));
    expect(all.find((v) => v.day === 1)?.virtue.name).toBe('LOVED');
    expect(all.find((v) => v.day === 3)?.virtue.name).toBe('HUMBLE');
  });

  it('shows caption and virtue, and a play button even while the days are locked', async () => {
    const { container } = await open();
    for (const d of clipDays) {
      const card = within(screen.getByRole('article', { name: d.clipTitle }));
      expect(card.getByText(d.story)).toBeInTheDocument();
      expect(card.getByRole('button', { name: new RegExp('^Play ') })).toBeInTheDocument();
    }
    expect(screen.getByRole('region', { name: 'Chosen' })).toBeInTheDocument();
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('plays one at a time and closes', async () => {
    const { container } = await open();
    const srcs = () => [...container.querySelectorAll('iframe')].map((f) => f.src);
    for (const d of clipDays.slice(0, 2)) {
      const card = within(screen.getByRole('article', { name: d.clipTitle }));
      fireEvent.click(card.getByRole('button', { name: /^Play / }));
      expect(srcs()).toEqual([expect.stringContaining(d.clip.youtubeId)]);
    }
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(srcs()).toEqual([]);
  });

  it('keeps the captions but offers no play button offline', async () => {
    await open();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    act(() => void window.dispatchEvent(new Event('offline')));
    expect(screen.queryByRole('button', { name: /^Play / })).toBeNull();
    // Above the list, and in each clip's own 16:9 box.
    expect(screen.getAllByText(/You're offline/)).toHaveLength(clipDays.length + 1);
    for (const d of clipDays) expect(screen.getByText(d.story)).toBeInTheDocument();
  });

  it('rejects a clip day with neither a stone nor a virtue', () => {
    const raw = structuredClone(phase1Json) as { days: { virtue?: unknown }[] };
    delete raw.days[0]?.virtue;
    expect(Phase1.safeParse(raw).success).toBe(false);
  });
});
