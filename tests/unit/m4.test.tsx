import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { moments } from '../../src/content/load';
import { db } from '../../src/lib/db';
import { addGiants, getTotals } from '../../src/lib/totals';
import { Rough } from '../../src/pages/Rough';
import { Sos } from '../../src/pages/Sos';

const WRITES = ['add', 'put', 'update', 'delete', 'bulkAdd', 'bulkPut', 'clear'] as const;

function spyAllWrites() {
  return db.tables.flatMap((t) =>
    WRITES.map((m) => vi.spyOn(t as unknown as Record<string, () => unknown>, m)),
  );
}

describe('hard moments write nothing', () => {
  let spies: ReturnType<typeof spyAllWrites>;
  beforeEach(() => {
    spies = spyAllWrites();
  });
  afterEach(() => vi.restoreAllMocks());

  it('SOS makes no IndexedDB write and shows no numbers', async () => {
    const before = await getTotals();
    const { container } = render(
      <MemoryRouter>
        <Sos />
      </MemoryRouter>,
    );
    expect(screen.getByText('Nothing here is saved.')).toBeInTheDocument();
    // The breathing can't be skipped with one tap: Next walks him through the steps first.
    for (let i = 0; i < 2; i++) {
      expect(screen.queryByRole('button', { name: "I'm good. Next play." })).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    }
    fireEvent.click(screen.getByRole('button', { name: "I'm good. Next play." }));
    expect(container.textContent).not.toMatch(/\d/);
    for (const s of spies) expect(s).not.toHaveBeenCalled();
    expect(await getTotals()).toEqual(before);
  });

  it('Rough day shows no numbers and "go find Mum or Dad" writes and sends nothing', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const { container } = render(
      <MemoryRouter>
        <Rough />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getAllByRole('button')[0] as HTMLElement);
    fireEvent.click(screen.getByRole('link', { name: "I'll go find Mum or Dad" }));
    // Verse references and the helpline's phone number are the only digits.
    const { helpline } = moments.roughDay;
    expect(screen.getByRole('link', { name: helpline.label })).toHaveAttribute(
      'href',
      `tel:${helpline.tel}`,
    );
    const text = (container.textContent ?? '')
      .replace(/[A-Za-z ]+\d+:\d+(-\d+)? · BSB/g, '')
      .replace(helpline.label, '');
    expect(text).not.toMatch(/\d/);
    for (const s of spies) expect(s).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('+1 on a play card', () => {
  it('raises Giants faced, and Goliath reps for Goliath, in the shared totals', async () => {
    const t0 = await getTotals();
    await addGiants(1, { goliath: true });
    await addGiants(1);
    const t1 = await getTotals();
    expect(t1.giants).toBe(t0.giants + 2);
    expect(t1.goliath).toBe(t0.goliath + 1);
  });
});
