import { render, screen } from '@testing-library/react';

import { todayKey } from '../../src/lib/dates';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '../../src/App';
import { routeStubs } from '../../src/routes';
import { headingFor } from '../headings';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const samplePath = (path: string) =>
  path
    .replace(':n', '1')
    .replace(':date', todayKey())
    .replace(':kind', 'practice')
    .replace('stone/:id', 'stone/brave')
    .replace(':id', 'goliath');

describe('routes', () => {
  it('stubs every route in SPEC §6', () => {
    expect(routeStubs.map((r) => r.path)).toEqual([
      '/install',
      '/welcome',
      '/setup/parent',
      '/setup/athlete',
      '/',
      '/day/:n',
      '/day/:n/stones',
      '/day/:n/reset',
      '/day/:n/done',
      '/rest/:date',
      '/lockin/:kind',
      '/reflect/:kind',
      '/sos',
      '/rough',
      '/huddle',
      '/days',
      '/videos',
      '/stones',
      '/stones/drill',
      '/stones/play/:id',
      '/stones/stone/:id',
      '/journal',
      '/journal/stones',
      '/settings',
      '/reminders',
      '/settings/car-ride',
    ]);
  });

  it.each(routeStubs)('renders $path', async ({ path, screen: name }) => {
    renderAt(samplePath(path));
    // findBy fails if it never shows. "/" may already have moved on to Install by the next line,
    // so don't also ask that the heading is still on the page.
    expect(
      await screen.findByRole('heading', { level: 1, name: headingFor(path, name) }),
    ).toBeTruthy();
  });

  it('redirects /reset to SOS', () => {
    renderAt('/reset');
    expect(screen.getByRole('heading', { level: 1, name: 'Reset' })).toBeInTheDocument();
  });

  it('sends unknown routes to Today', () => {
    renderAt('/nope/not-here');
    expect(screen.getByRole('heading', { level: 1, name: 'Today' })).toBeInTheDocument();
  });
});
