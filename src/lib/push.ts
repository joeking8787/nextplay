// Reminders on this phone: asks permission, and tells the sender the week's times and nothing else.
// Off until he turns them on. With no `reminders.senderUrl` in content/config.json, nothing here runs.
import { config } from '../content/load.ts';
import { db } from './db.ts';
import type { ReminderPlan } from './reminders.ts';
import { loadSettings, saveSetting, type Settings } from './settings.ts';

const sender = config.reminders.senderUrl;

export const remindersExist = !!sender;

/** On an iPhone this is only true once the app is opened from its Home Screen icon. */
export const canRemind = (): boolean =>
  remindersExist &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

/** Offer them on Today until he answers once, either way. */
export const shouldOfferReminders = (s: Settings): boolean =>
  canRemind() && Notification.permission === 'default' && !s.remindersAsked;

/** The only settings that leave the phone. Built field by field, so nothing else can slip in. */
export function planFor(s: Settings, timezone: string): ReminderPlan {
  return {
    timezone,
    ...(s.inspireTime ? { inspireTime: s.inspireTime } : {}),
    preseasonStart: s.preseasonStart,
    gradingStart: s.gradingStart,
    sessions: s.sessions.map(({ id, kind, day, time }) => ({
      id,
      kind,
      day,
      ...(time ? { time } : {}),
    })),
    defaultTipoff: s.defaultTipoff,
    postGameUnlockHours: s.postGameUnlockHours,
    huddleDay: s.huddleDay,
    huddleFrom: s.huddleFrom,
  };
}

const post = async (path: string, body: string): Promise<void> => {
  const res = await fetch(`${sender}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true, // he may be closing the app
  });
  if (!res.ok) throw new Error(`Sender: ${res.status}`);
};

const push = async (): Promise<PushManager | undefined> =>
  canRemind() ? (await navigator.serviceWorker.getRegistration())?.pushManager : undefined;

async function subscribe(manager: PushManager): Promise<PushSubscription> {
  const old = await manager.getSubscription();
  if (old) return old;
  const res = await fetch(`${sender}/key`);
  if (!res.ok) throw new Error(`Sender: ${res.status}`);
  const { key } = (await res.json()) as { key: string };
  return manager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}

async function send(sub: PushSubscription): Promise<void> {
  const plan = planFor(await loadSettings(), Intl.DateTimeFormat().resolvedOptions().timeZone);
  const body = JSON.stringify({ subscription: sub.toJSON(), plan });
  if ((await db.settings.get('remindersSent'))?.value === body) return;
  await post('/subscribe', body);
  await saveSetting('remindersSent', body);
}

export const remindersAreOn = async (): Promise<boolean> =>
  canRemind() &&
  Notification.permission === 'granted' &&
  !!(await db.settings.get('remindersSent'));

/** Call it from a tap: phones only ask then. False if he said no. */
export async function turnOnReminders(): Promise<boolean> {
  if ((await Notification.requestPermission()) !== 'granted') return false;
  const manager = await push();
  if (!manager) throw new Error('No service worker');
  await db.settings.delete('remindersSent');
  await send(await subscribe(manager));
  return true;
}

/** Works offline too: the phone stops listening, and the sender drops it at its next try. */
export async function turnOffReminders(): Promise<void> {
  await db.settings.delete('remindersSent');
  const sub = await (await push())?.getSubscription();
  if (!sub) return;
  await post('/unsubscribe', JSON.stringify({ endpoint: sub.endpoint })).catch(() => undefined);
  await sub.unsubscribe();
}

/** If they are on, sends the week again when it has changed. Offline, the next open tries again. */
export async function syncReminders(): Promise<void> {
  if (!(await remindersAreOn())) return;
  const manager = await push();
  if (manager) await send(await subscribe(manager));
}
