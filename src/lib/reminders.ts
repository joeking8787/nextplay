// Which reminders a date has, and when. Pure, and shared with the sender (sender/), which runs it
// on the times the phone gave it. It knows the week, never his name, stones, journal or book.
import { formatClock, atLocalTime, parseHHMM, weekday, type DateKey } from './dates.ts';
import { sessionsOn, type ScheduleSettings, type TeamSession } from './schedule.ts';

/** Everything the sender is told. */
export interface ReminderPlan extends ScheduleSettings {
  timezone: string;
  /** When he wants his morning reminder, HH:MM. None without it. */
  inspireTime?: string;
}

export interface ReminderTiming {
  beforeMinutes: number;
  practiceMinutes: number;
  /** For a practice with no start time, if he set no morning time. */
  untimedAt: string;
  quietFrom: string;
  quietUntil: string;
}

type Message = { title: string; body: string };
export interface ReminderCopy {
  morning: Message[];
  practice: Message;
  practiceUntimed: Message;
  game: Message;
  reflect: Message;
  huddle: Message;
}

export interface Reminder extends Message {
  /** Minutes after local midnight. */
  minute: number;
  /** App route it opens. */
  path: string;
}

export function remindersOn(
  plan: ReminderPlan,
  date: DateKey,
  timing: ReminderTiming,
  copy: ReminderCopy,
): Reminder[] {
  const sessions = sessionsOn(plan, date);
  const timed = sessions
    .map((t) => ({ t, time: t.time ?? (t.kind === 'game' ? plan.defaultTipoff : undefined) }))
    .filter((x): x is { t: TeamSession; time: string } => x.time !== undefined)
    .map(({ t, time }) => {
      const start = parseHHMM(time);
      const length = t.kind === 'game' ? plan.postGameUnlockHours * 60 : timing.practiceMinutes;
      return { t, start, end: start + length };
    });
  const out: Reminder[] = [];
  const add = (minute: number, path: string, m: Message, time = '') =>
    out.push({ minute, path, title: m.title.replace('{time}', time), body: m.body });
  const link = (moment: string, t: TeamSession) =>
    `/${moment}/${t.kind}?session=${encodeURIComponent(t.id)}`;

  for (const { t, start } of timed)
    add(
      start - timing.beforeMinutes,
      link('lockin', t),
      copy[t.kind],
      formatClock(atLocalTime(date, start)),
    );

  const untimed = sessions.find((t) => t.kind === 'practice' && !t.time);
  const morning = copy.morning[Number(date.slice(8)) % copy.morning.length];
  if (untimed)
    add(
      parseHHMM(plan.inspireTime ?? timing.untimedAt),
      link('lockin', untimed),
      copy.practiceUntimed,
    );
  else if (plan.inspireTime && morning) add(parseHHMM(plan.inspireTime), '/', morning);

  for (const { t, end } of timed) add(end, link('reflect', t), copy.reflect);

  if (weekday(date) === plan.huddleDay) {
    // Not on top of a game: half an hour after the last one that would get in the way.
    const from = parseHHMM(plan.huddleFrom);
    const minute = timed
      .sort((a, b) => a.start - b.start)
      .reduce((m, s) => (m >= s.start - timing.beforeMinutes && m <= s.end ? s.end + 30 : m), from);
    add(minute, '/huddle', copy.huddle);
  }

  // Never while he's playing (rule 16), never at night, and one at a time.
  const awake = (m: number) => m >= parseHHMM(timing.quietUntil) && m < parseHHMM(timing.quietFrom);
  return out
    .filter((r) => awake(r.minute) && !timed.some((s) => r.minute >= s.start && r.minute < s.end))
    .filter((r, i, all) => all.findIndex((x) => x.minute === r.minute) === i)
    .sort((a, b) => a.minute - b.minute);
}
