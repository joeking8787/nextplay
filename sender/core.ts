// The sender: keeps each phone's push address and week, and every 5 minutes sends what is due.
// It holds no name, journal, stones, routine or book, logs nothing, and can't read anything back.
import config from '../content/config.json' with { type: 'json' };
import moments from '../content/moments.json' with { type: 'json' };
import { isDateKey } from '../src/lib/dates.ts';
import { remindersOn, type ReminderPlan } from '../src/lib/reminders.ts';
import {
  createVapidKeys,
  encrypt,
  fromBase64Url,
  toBase64Url,
  vapidHeader,
  type Subscription,
  type VapidKeys,
} from './webpush.ts';

/** The part of Durable Object storage used here. */
export interface Store {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<boolean>;
  list<T>(options: { prefix: string }): Promise<Map<string, T>>;
}
interface Phone {
  subscription: Subscription;
  plan: ReminderPlan;
}

export const TICK_MINUTES = 5;
const MAX_PHONES = 100;
const MAX_BODY = 10_000;
/** A phone that is off gets a reminder up to this late, so it can't land once he's playing. */
const KEEP_SECONDS = 45 * 60;

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
// The phone makers' own push services. Nothing else is ever contacted.
const PUSH_HOST =
  /^([\w-]+\.)*push\.apple\.com$|^fcm\.googleapis\.com$|^updates\.push\.services\.mozilla\.com$|^([\w-]+\.)*notify\.windows\.com$/;

const str = (v: unknown, ok: (s: string) => boolean): string => {
  if (typeof v !== 'string' || v.length > 1000 || !ok(v)) throw new TypeError('Bad request');
  return v;
};
const hhmm = (v: unknown) => str(v, (s) => HHMM.test(s));
const day = (v: unknown) => str(v, (s) => DAYS.includes(s)) as ReminderPlan['huddleDay'];
const rec = (v: unknown): Record<string, unknown> => {
  if (!v || typeof v !== 'object') throw new TypeError('Bad request');
  return v as Record<string, unknown>;
};

function parseEndpoint(v: unknown): string {
  return str(v, (s) => {
    const url = URL.canParse(s) ? new URL(s) : undefined;
    return url?.protocol === 'https:' && !url.port && PUSH_HOST.test(url.hostname);
  });
}

/** Copies the known fields only, so nothing else is ever stored. */
export function parsePhone(body: unknown): Phone {
  const b = rec(body);
  const sub = rec(b.subscription);
  const keys = rec(sub.keys);
  const p = rec(b.plan);
  const bytes = (n: number) => (s: string) => {
    try {
      return fromBase64Url(s).length === n;
    } catch {
      return false;
    }
  };
  if (!Array.isArray(p.sessions) || p.sessions.length > 50) throw new TypeError('Bad request');
  const hours = p.postGameUnlockHours;
  if (typeof hours !== 'number' || !(hours >= 0 && hours <= 24)) throw new TypeError('Bad request');
  return {
    subscription: {
      endpoint: parseEndpoint(sub.endpoint),
      keys: { p256dh: str(keys.p256dh, bytes(65)), auth: str(keys.auth, bytes(16)) },
    },
    plan: {
      timezone: str(p.timezone, (s) => {
        try {
          return !!new Intl.DateTimeFormat('en', { timeZone: s });
        } catch {
          return false;
        }
      }),
      ...(p.inspireTime ? { inspireTime: hhmm(p.inspireTime) } : {}),
      preseasonStart: str(p.preseasonStart, isDateKey),
      gradingStart: str(p.gradingStart, isDateKey),
      sessions: p.sessions.map(rec).map((t) => ({
        id: str(t.id, (s) => s.length <= 60),
        kind: str(t.kind, (s) => s === 'practice' || s === 'game') as 'practice' | 'game',
        day: day(t.day),
        ...(t.time ? { time: hhmm(t.time) } : {}),
      })),
      defaultTipoff: hhmm(p.defaultTipoff),
      postGameUnlockHours: hours,
      huddleDay: day(p.huddleDay),
      huddleFrom: hhmm(p.huddleFrom),
    },
  };
}

/** The phone's own calendar date and minute of the day. */
export function localNow(timeZone: string, time: number): { date: string; minute: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(time);
  const v = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    date: `${v('year')}-${v('month')}-${v('day')}`,
    minute: Number(v('hour')) * 60 + Number(v('minute')),
  };
}

export class Sender {
  constructor(
    private store: Store,
    private appUrl: string,
    private http: typeof fetch = (input, init) => fetch(input, init),
    private now: () => number = Date.now,
  ) {}

  /** Our signing key, made once here. It never leaves the sender. */
  private async keys(): Promise<VapidKeys> {
    const saved = await this.store.get<VapidKeys>('vapid');
    if (saved) return saved;
    const made = await createVapidKeys();
    await this.store.put('vapid', made);
    return made;
  }

  private async id(endpoint: string): Promise<string> {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
    return `phone:${toBase64Url(new Uint8Array(hash))}`;
  }

  /** False if the push service refused it. A phone that has stopped listening is forgotten. */
  private async push(
    { endpoint, keys }: Subscription,
    message: { title: string; body: string },
    path: string,
  ): Promise<boolean> {
    // Declarative web push: iPhones on iOS 18.4+ show it as is; public/push.js reads the rest.
    const payload = JSON.stringify({
      web_push: 8030,
      notification: {
        title: message.title,
        body: message.body,
        navigate: `${this.appUrl}#${path}`,
      },
    });
    const res = await this.http(endpoint, {
      method: 'POST',
      redirect: 'manual',
      headers: {
        Authorization: await vapidHeader(endpoint, await this.keys(), this.appUrl, this.now()),
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: String(KEEP_SECONDS),
        Urgency: 'high',
      },
      body: await encrypt(payload, keys),
    });
    if (res.status === 404 || res.status === 410) await this.store.delete(await this.id(endpoint));
    return res.ok;
  }

  /** Sends every reminder due since the last tick. */
  async tick(time: number): Promise<void> {
    const phones = await this.store.list<Phone>({ prefix: 'phone:' });
    await Promise.allSettled(
      [...phones.values()].map(async ({ subscription, plan }) => {
        const { date, minute } = localNow(plan.timezone, time);
        for (const r of remindersOn(plan, date, config.reminders, moments.reminders.messages))
          if (r.minute <= minute && r.minute > minute - TICK_MINUTES)
            await this.push(subscription, r, r.path);
      }),
    );
  }

  async handle(req: Request): Promise<Response> {
    const origin = new URL(this.appUrl).origin;
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
      'Cache-Control': 'no-store',
    };
    const reply = (status: number, body: object = {}) => Response.json(body, { status, headers });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const { pathname } = new URL(req.url);
    if (req.method === 'GET' && pathname === '/key')
      return reply(200, { key: (await this.keys()).publicKey });
    if (req.method !== 'POST') return reply(404);
    if (req.headers.get('Origin') !== origin) return reply(403);

    const raw = await req.text();
    if (raw.length > MAX_BODY) return reply(413);
    try {
      const body: unknown = JSON.parse(raw);
      if (pathname === '/unsubscribe') {
        await this.store.delete(await this.id(parseEndpoint(rec(body).endpoint)));
        return reply(200);
      }
      if (pathname !== '/subscribe') return reply(404);
      const phone = parsePhone(body);
      const id = await this.id(phone.subscription.endpoint);
      const phones = await this.store.list<Phone>({ prefix: 'phone:' });
      if (!phones.has(id)) {
        if (phones.size >= MAX_PHONES) return reply(503);
        // The first message proves it works, before he is told it does.
        if (!(await this.push(phone.subscription, moments.reminders.welcome, '/')))
          return reply(502);
      }
      await this.store.put(id, phone);
      return reply(200);
    } catch (e) {
      if (e instanceof TypeError || e instanceof SyntaxError) return reply(400);
      throw e;
    }
  }
}
