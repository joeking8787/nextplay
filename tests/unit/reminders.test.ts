import { describe, expect, it, vi } from 'vitest';

import { Sender, localNow, parsePhone, type Store } from '../../sender/core';
import { encrypt, fromBase64Url, toBase64Url } from '../../sender/webpush';
import { config, moments } from '../../src/content/load';
import { planFor } from '../../src/lib/push';
import { remindersOn, type ReminderPlan } from '../../src/lib/reminders';
import { defaultSettings } from '../../src/lib/settings';

const { messages } = moments.reminders;
const plan = (over: Partial<ReminderPlan> = {}): ReminderPlan => ({
  ...planFor(defaultSettings(), 'Australia/Sydney'),
  ...over,
});
const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const on = (date: string, over: Partial<ReminderPlan> = {}) =>
  remindersOn(plan(over), date, config.reminders, messages).map(
    (r) => `${clock(r.minute)} ${r.path.split('?')[0]}`,
  );

describe('remindersOn', () => {
  const tue = { id: 'p', kind: 'practice', day: 'tue', time: '17:00' } as const;

  it('nudges an hour before a practice and when it ends, from preseason only', () => {
    expect(on('2027-02-02', { sessions: [tue] })).toEqual([
      '16:00 /lockin/practice',
      '19:00 /reflect/practice',
    ]);
    expect(on('2027-01-26', { sessions: [tue] })).toEqual([]);
    const [first] = remindersOn(
      plan({ sessions: [tue] }),
      '2027-02-02',
      config.reminders,
      messages,
    );
    expect(first?.title).toMatch(/^Practice at 5:00\spm$/);
  });

  it('a practice with no time gets one morning nudge, at his time if he set one', () => {
    expect(on('2027-02-02')).toEqual(['7:30 /lockin/practice']);
    expect(on('2027-02-02', { inspireTime: '06:45' })).toEqual(['6:45 /lockin/practice']);
  });

  it('moves the Huddle to after a Sunday evening game', () => {
    expect(on('2027-03-07')).toEqual([
      '17:00 /lockin/game',
      '20:00 /reflect/game',
      '20:30 /huddle',
    ]);
    expect(on('2027-01-03')).toEqual(['17:00 /huddle']);
  });

  it('sends the morning one only if he chose a time', () => {
    expect(on('2027-01-04')).toEqual([]);
    expect(on('2027-01-04', { inspireTime: '07:10' })).toEqual(['7:10 /']);
  });

  it('never lands while he is playing, at night, or two at once', () => {
    const sessions = [
      { id: 'a', kind: 'game', day: 'sat', time: '09:00' },
      { id: 'b', kind: 'game', day: 'sat', time: '10:30' },
      { id: 'c', kind: 'practice', day: 'sat', time: '20:00' },
    ] as const;
    // b's nudge (9:30) is during a; a's Reflect (11:00) is during b; c ends after quietFrom.
    expect(on('2027-03-06', { sessions: [...sessions] })).toEqual([
      '8:00 /lockin/game',
      '12:30 /reflect/game',
      '19:00 /lockin/practice',
    ]);
  });

  it('starts from chosen before any task, and never uses guilt', () => {
    for (const m of [
      ...messages.morning,
      messages.practice,
      messages.practiceUntimed,
      messages.game,
    ])
      expect(`${m.title} ${m.body}`).toMatch(/chosen/i);
    expect(JSON.stringify(moments.reminders)).not.toMatch(/miss|forg[eo]t|streak|haven't/i);
  });
});

describe('what leaves the phone', () => {
  it('is the week and nothing else', () => {
    const s = { ...defaultSettings(), athleteName: 'X', parentPinHash: 'h', starredStones: [] };
    expect(Object.keys(planFor(s, 'UTC')).sort()).toEqual(
      [
        'timezone',
        'preseasonStart',
        'gradingStart',
        'sessions',
        'defaultTipoff',
        'postGameUnlockHours',
        'huddleDay',
        'huddleFrom',
      ].sort(),
    );
  });
});

const PHONE = {
  p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
  auth: 'BTBZMqHH6r4Tts7J_aSIgg',
};

describe('encryption', () => {
  it('matches the worked example in RFC 8291', async () => {
    const pub =
      'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8';
    const raw = fromBase64Url(pub);
    const curve = { name: 'ECDH', namedCurve: 'P-256' };
    const jwk = {
      kty: 'EC',
      crv: 'P-256',
      x: toBase64Url(raw.slice(1, 33)),
      y: toBase64Url(raw.slice(33)),
    };
    const d = 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw';
    const body = await encrypt(
      'When I grow up, I want to be a watermelon',
      PHONE,
      {
        publicKey: await crypto.subtle.importKey('raw', raw, curve, true, []),
        privateKey: await crypto.subtle.importKey('jwk', { ...jwk, d }, curve, false, [
          'deriveBits',
        ]),
      },
      fromBase64Url('DGv6ra1nlYgDCS1FRnbzlw'),
    );
    expect(toBase64Url(body)).toBe(
      'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
    );
  });
});

describe('the sender', () => {
  const APP = 'https://example.github.io/nextplay/';
  const endpoint = 'https://web.push.apple.com/abc';
  const phone = (over = {}) => ({
    subscription: { endpoint, keys: PHONE },
    plan: plan({ sessions: [{ id: 'p', kind: 'practice', day: 'tue', time: '17:00' }] }),
    ...over,
  });
  const setup = (status = 201) => {
    const data = new Map<string, unknown>();
    const store: Store = {
      get: async <T>(k: string) => data.get(k) as T | undefined,
      put: async (k, v) => void data.set(k, v),
      delete: async (k) => data.delete(k),
      list: async <T>({ prefix }: { prefix: string }) =>
        new Map([...data].filter(([k]) => k.startsWith(prefix))) as Map<string, T>,
    };
    const http = vi.fn<(url: unknown, init?: RequestInit) => Promise<Response>>(() =>
      Promise.resolve(new Response(null, { status })),
    );
    const sender = new Sender(store, APP, http as unknown as typeof fetch);
    const post = (path: string, body: unknown, origin = 'https://example.github.io') =>
      sender
        .handle(
          new Request(`https://s.dev${path}`, {
            method: 'POST',
            headers: { Origin: origin },
            body: JSON.stringify(body),
          }),
        )
        .then((r) => r.status);
    const phones = () => [...data.keys()].filter((k) => k.startsWith('phone:')).length;
    return { sender, http, post, phones };
  };

  it('sends one message to prove it works, then each reminder once, in his time zone', async () => {
    const { sender, http, post, phones } = setup();
    expect(await post('/subscribe', phone())).toBe(200);
    expect(await post('/subscribe', phone())).toBe(200); // an update is silent
    expect(phones()).toBe(1);
    expect(http).toHaveBeenCalledTimes(1);
    // 4:00 pm on Tuesday 2 Feb in Sydney (UTC+11).
    const due = Date.UTC(2027, 1, 2, 5, 0);
    for (let m = -30; m <= 30; m += 5) await sender.tick(due + m * 60_000);
    expect(http).toHaveBeenCalledTimes(2);
    const [url, init] = http.mock.calls[1] ?? [];
    expect(url).toBe(endpoint);
    expect((init?.headers as Record<string, string>).Authorization).toMatch(/^vapid t=.+, k=B/);
  });

  it('keeps its time across daylight saving', () => {
    expect(localNow('Australia/Sydney', Date.UTC(2027, 3, 3, 5))).toEqual({
      date: '2027-04-03',
      minute: 16 * 60,
    });
    expect(localNow('Australia/Sydney', Date.UTC(2027, 3, 4, 6))).toEqual({
      date: '2027-04-04',
      minute: 16 * 60,
    });
  });

  it('forgets a phone when he turns them off, or when it stops listening', async () => {
    const a = setup();
    await a.post('/subscribe', phone());
    expect(await a.post('/unsubscribe', { endpoint })).toBe(200);
    expect(a.phones()).toBe(0);

    const b = setup();
    await b.post('/subscribe', phone());
    b.http.mockResolvedValue(new Response(null, { status: 410 }));
    await b.sender.tick(Date.UTC(2027, 1, 2, 5, 0));
    expect(b.phones()).toBe(0);
  });

  it('says so when the first message is refused, and stores nothing', async () => {
    const { post, phones } = setup(403);
    expect(await post('/subscribe', phone())).toBe(502);
    expect(phones()).toBe(0);
  });

  it('refuses other sites, other addresses and bad data; drops extra fields', async () => {
    const { post, http } = setup();
    expect(await post('/subscribe', phone(), 'https://evil.example')).toBe(403);
    for (const bad of [
      'http://web.push.apple.com/a',
      'https://localhost/a',
      'https://web.push.apple.com.evil.example/a',
    ])
      expect(
        await post('/subscribe', phone({ subscription: { endpoint: bad, keys: PHONE } })),
      ).toBe(400);
    expect(await post('/subscribe', phone({ plan: { ...plan(), timezone: 'Mars/One' } }))).toBe(
      400,
    );
    expect(await post('/subscribe', phone({ plan: { ...plan(), huddleFrom: '25:00' } }))).toBe(400);
    expect(http).not.toHaveBeenCalled();
    const extra = parsePhone(phone({ plan: { ...plan(), athleteName: 'X' } }));
    expect(JSON.stringify(extra)).not.toContain('athleteName');
  });
});
