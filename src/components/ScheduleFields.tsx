// Dates and days, shared by Parent setup and Settings. Each change saves at once.
import { isDateKey, type Weekday } from '../lib/dates';
import type { TeamSession } from '../lib/schedule';
import { addSession, saveSetting, updateSessions, type Settings } from '../lib/settings';
import { Field } from './Form';
import { Icon } from './Icon';
import ui from './ui.module.css';

const WEEKDAYS: { value: Weekday; label: string }[] = [
  { value: 'mon', label: 'Mon' },
  { value: 'tue', label: 'Tue' },
  { value: 'wed', label: 'Wed' },
  { value: 'thu', label: 'Thu' },
  { value: 'fri', label: 'Fri' },
  { value: 'sat', label: 'Sat' },
  { value: 'sun', label: 'Sun' },
];

const LISTS = {
  practice: {
    title: 'Practices each week',
    one: 'Practice',
    time: 'start time',
    add: 'Add a practice',
  },
  game: { title: 'Games each week', one: 'Game', time: 'tip-off', add: 'Add a game' },
} as const;

/** Any number of practices or games, each with its day and an optional time. */
function SessionList({
  kind,
  sessions,
  onSaved,
}: {
  kind: TeamSession['kind'];
  sessions: TeamSession[];
  onSaved: () => void;
}) {
  const copy = LISTS[kind];
  const change = (fn: (all: TeamSession[]) => TeamSession[]) =>
    void updateSessions(fn).then(onSaved);
  const edit = (id: string, patch: Partial<TeamSession>) =>
    change((all) => all.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  return (
    <div role="group" aria-label={copy.title} className={ui.field}>
      <span className={ui.cardLabel}>{copy.title}</span>
      {sessions
        .filter((t) => t.kind === kind)
        .map((t, i) => {
          const name = `${copy.one} ${i + 1}`;
          return (
            <div key={t.id} className={ui.sessionRow}>
              <select
                className={ui.input}
                aria-label={`${name} day`}
                value={t.day}
                onChange={(e) => edit(t.id, { day: e.target.value as Weekday })}
              >
                {WEEKDAYS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
              <input
                type="time"
                className={ui.input}
                aria-label={`${name} ${copy.time} (optional)`}
                value={t.time ?? ''}
                onChange={(e) => edit(t.id, { time: e.target.value || undefined })}
              />
              <button
                type="button"
                className={ui.link}
                aria-label={`Remove ${name.toLowerCase()}`}
                onClick={() => change((all) => all.filter((x) => x.id !== t.id))}
              >
                <Icon name="close" />
              </button>
            </div>
          );
        })}
      <button
        type="button"
        className={ui.link}
        onClick={() => change((all) => addSession(all, kind))}
      >
        <Icon name="plus" size={18} />
        {copy.add}
      </button>
    </div>
  );
}

export function ScheduleFields({
  settings,
  onSaved,
  full = true,
}: {
  settings: Settings;
  onSaved: () => void;
  full?: boolean;
}) {
  const save = <K extends Parameters<typeof saveSetting>[0]>(
    key: K,
    value: Parameters<typeof saveSetting<K>>[1],
  ) => void saveSetting(key, value).then(onSaved);
  const date = (key: 'phase1Start' | 'preseasonStart' | 'gradingStart', label: string) => (
    <Field label={label}>
      <input
        type="date"
        className={ui.input}
        value={settings[key]}
        onChange={(e) => isDateKey(e.target.value) && save(key, e.target.value)}
      />
    </Field>
  );
  return (
    <>
      {full && date('phase1Start', 'Day 1 of Phase 1')}
      {full && date('preseasonStart', 'Preseason training starts')}
      {full && date('gradingStart', 'Season (grading) starts')}
      {full && (
        <p className={ui.muted}>
          New season? Set new preseason and season dates. His plays, kept cards and totals stay.
        </p>
      )}
      <SessionList kind="practice" sessions={settings.sessions} onSaved={onSaved} />
      <SessionList kind="game" sessions={settings.sessions} onSaved={onSaved} />
      {full && (
        <Field label="Usual tip-off">
          <input
            type="time"
            className={ui.input}
            value={settings.defaultTipoff}
            onChange={(e) => e.target.value && save('defaultTipoff', e.target.value)}
          />
          <span className={ui.muted}>Used for any game with no time set.</span>
        </Field>
      )}
    </>
  );
}
