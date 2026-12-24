import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

vi.mock('../../src/content/load', async (original) => {
  const real = await original<typeof import('../../src/content/load')>();
  const reminders = { ...real.config.reminders, senderUrl: 'https://sender.test' };
  return { ...real, config: { ...real.config, reminders } };
});

import { App } from '../../src/App';
import { moments } from '../../src/content/load';
import { exportData, resetApp } from '../../src/lib/backup';
import { db } from '../../src/lib/db';
import { syncReminders } from '../../src/lib/push';
import { saveSetting } from '../../src/lib/settings';

const { page, rowTitle } = moments.reminders;
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const button = (name: string) => screen.findByRole('button', { name });

let sub: object | null;
let answer: NotificationPermission;
const http = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const sent = (path: string) => http.mock.calls.filter(([url]) => url.endsWith(path));

beforeEach(async () => {
  await resetApp();
  await saveSetting('onboarded', true);
  await saveSetting('athleteName', 'Private Name');
  sub = null;
  answer = 'granted';
  http.mockReset().mockImplementation(async () => Response.json({ key: 'k' }));
  vi.stubGlobal('fetch', http);
  const notification = {
    permission: 'default' as NotificationPermission,
    requestPermission: async () => (notification.permission = answer),
  };
  vi.stubGlobal('Notification', notification);
  vi.stubGlobal('PushManager', vi.fn());
  const pushManager = {
    getSubscription: async () => sub,
    subscribe: async () =>
      (sub = {
        endpoint: 'https://web.push.apple.com/a',
        toJSON: () => ({ endpoint: 'https://web.push.apple.com/a', keys: {} }),
        unsubscribe: async () => !(sub = null),
      }),
  };
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { getRegistration: async () => ({ pushManager }) },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

it('contacts nobody until he turns them on; then sends the week, and only changes after that', async () => {
  const today = open('/');
  expect(await screen.findByText(rowTitle)).toBeInTheDocument();
  expect(http).not.toHaveBeenCalled();
  today.unmount();

  open('/reminders');
  fireEvent.click(await button(page.turnOn));
  expect(await screen.findByText(page.turnedOn)).toBeInTheDocument();
  expect(sent('/subscribe')).toHaveLength(1);
  expect(String(sent('/subscribe')[0]?.[1]?.body)).not.toContain('Private Name');

  await syncReminders();
  expect(sent('/subscribe')).toHaveLength(1);
  await saveSetting('huddleFrom', '18:00');
  await syncReminders();
  expect(sent('/subscribe')).toHaveLength(2);
  expect(JSON.stringify(await exportData())).not.toContain('web.push.apple.com');

  fireEvent.click(await button(page.turnOff));
  expect(await screen.findByText(page.turnedOff)).toBeInTheDocument();
  expect(sent('/unsubscribe')).toHaveLength(1);
  expect(sub).toBeNull();
  await syncReminders();
  expect(sent('/subscribe')).toHaveLength(2);
});

it('a no is a no: nothing is sent, and Today stops asking', async () => {
  answer = 'denied';
  const first = open('/reminders');
  fireEvent.click(await button(page.turnOn));
  expect(await screen.findByText(page.blocked)).toBeInTheDocument();
  expect(http).not.toHaveBeenCalled();
  await waitFor(async () => expect((await db.settings.get('remindersAsked'))?.value).toBe(true));
  first.unmount();
  open('/');
  await screen.findByText('Your book');
  expect(screen.queryByText(rowTitle)).toBeNull();
});

it('says so when the sender cannot be reached, and stays off', async () => {
  http.mockRejectedValue(new TypeError('offline'));
  open('/reminders');
  fireEvent.click(await button(page.turnOn));
  expect(await screen.findByText(page.failed)).toBeInTheDocument();
  expect(await button(page.turnOn)).toBeEnabled();
});
