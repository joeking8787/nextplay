import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';

import { App } from '../../src/App';
import { moments } from '../../src/content/load';
import { resetApp } from '../../src/lib/backup';

test('first open lands on Welcome: Chosen line, then the routine in order, then the reset', async () => {
  await resetApp();
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  );
  const { welcome } = moments;
  expect(await screen.findByRole('heading', { level: 1, name: welcome.title })).toBeVisible();

  const items = screen.getAllByRole('listitem').map((li) => li.textContent ?? '');
  expect(items).toHaveLength(4);
  ['Inspire', 'Lock in', 'You play', 'Reflect'].forEach((name, i) =>
    expect(items[i]).toContain(name),
  );

  // Worth before work: the Chosen line comes before any part of the routine.
  const chosen = screen.getByText(welcome.chosen);
  const list = screen.getByRole('list');
  expect(chosen.compareDocumentPosition(list)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

  expect(screen.getByText('Ball it up · Blow it out · Next')).toBeVisible();
  expect(screen.getByRole('link', { name: welcome.button })).toHaveAttribute(
    'href',
    '/setup/parent',
  );
});
