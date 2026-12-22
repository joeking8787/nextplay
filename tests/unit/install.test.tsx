import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../src/App';
import { moments } from '../../src/content/load';
import { resetApp } from '../../src/lib/backup';
import { detectPlatform } from '../../src/lib/install';
import { loadSettings, saveSetting } from '../../src/lib/settings';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const ANDROID =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

const { install, welcome } = moments;
const phone = (ua: string) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ua);
const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const h1 = (name: string) => screen.findByRole('heading', { level: 1, name });
const offerPrompt = (outcome: 'accepted' | 'dismissed') => {
  const prompt = vi.fn(() => Promise.resolve());
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt,
    userChoice: Promise.resolve({ outcome }),
  });
  act(() => void window.dispatchEvent(event));
  return prompt;
};

beforeEach(() => resetApp());
afterEach(() => {
  window.dispatchEvent(new Event('appinstalled'));
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('detectPlatform', () => {
  it.each([
    ['iPhone Safari', IPHONE, 5, 'ios'],
    ['iPad, which calls itself a Mac', MAC, 5, 'ios'],
    ['Mac', MAC, 0, 'desktop'],
    ['Android Chrome', ANDROID, 5, 'android'],
    [
      'Instagram on iPhone',
      IPHONE.replace(/ Version.*/, ' Mobile/15E148 Instagram 390'),
      5,
      'inApp',
    ],
    ['an Android web view', ANDROID.replace('; K)', '; K; wv)'), 5, 'inApp'],
  ])('%s', (_, ua, touch, want) => expect(detectPlatform(ua, touch)).toBe(want));
});

describe('first open', () => {
  it('iPhone: steps before setup; Not now goes to Welcome and is final', async () => {
    phone(IPHONE);
    const { unmount } = open();
    await h1(install.title);
    expect(screen.getAllByRole('listitem')).toHaveLength(install.steps.ios.length);
    expect(screen.queryByText(install.backupTitle)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: install.notNow }));
    await h1(welcome.title);
    unmount();
    open();
    await h1(welcome.title);
  });

  it('from the Home Screen icon or on a computer: straight to Welcome', async () => {
    const { unmount } = open();
    await h1(welcome.title);
    unmount();
    phone(IPHONE);
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('standalone') }));
    open();
    await h1(welcome.title);
  });

  it('Android: the button opens the phone’s own prompt', async () => {
    phone(ANDROID);
    open();
    await h1(install.title);
    const prompt = offerPrompt('accepted');
    expect(screen.queryByRole('list')).toBeNull();
    fireEvent.click(await screen.findByRole('button', { name: install.add }));
    await h1(install.addedTitle);
    expect(prompt).toHaveBeenCalledOnce();
    expect((await loadSettings()).installAsked).toBe(true);
  });

  it('Android: closing the prompt falls back to the steps', async () => {
    phone(ANDROID);
    open();
    await h1(install.title);
    offerPrompt('dismissed');
    fireEvent.click(await screen.findByRole('button', { name: install.add }));
    await waitFor(() =>
      expect(screen.getAllByRole('listitem')).toHaveLength(install.steps.android.length),
    );
  });
});

it('already set up in Safari: one row on Today, a backup note, and gone after Not now', async () => {
  phone(IPHONE);
  await saveSetting('onboarded', true);
  open();
  fireEvent.click(await screen.findByRole('link', { name: new RegExp(install.rowTitle) }));
  expect(await screen.findByText(install.backupTitle)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: install.notNow }));
  await h1('Today');
  await screen.findByText('Rough day?', { exact: false });
  expect(screen.queryByText(install.rowTitle)).toBeNull();
});
