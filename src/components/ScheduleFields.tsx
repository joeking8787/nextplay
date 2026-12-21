// Dates and days, shared by Parent setup and Settings. Each change saves at once.
import { isDateKey, type Weekday } from '../lib/dates';
import { saveSetting, type Settings } from '../lib/settings';
import { Chips, Field } from './Form';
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
  const toggleDay = (d: Weekday) => {
    const cur = settings.trainingDays;
    save('trainingDays', cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]);
  };
  return (
    <>
      {date('phase1Start', 'Day 1 of Phase 1')}
      {full && date('preseasonStart', 'Preseason training starts')}
      {full && date('gradingStart', 'Season (grading) starts')}
      {full && (
        <p className={ui.muted}>
          New season? Set new preseason and season dates. His plays, kept cards and totals stay.
        </p>
      )}
      <Field label="Training days">
        <Chips<Weekday>
          label="Training days"
          multi
          options={WEEKDAYS}
          value={settings.trainingDays}
          onChange={toggleDay}
        />
      </Field>
      <Field label="Game day">
        <Chips<Weekday>
          label="Game day"
          options={WEEKDAYS}
          value={settings.gameDay}
          onChange={(d) => save('gameDay', d)}
        />
      </Field>
      {full && (
        <Field label="Usual tip-off">
          <input
            type="time"
            className={ui.input}
            value={settings.defaultTipoff}
            onChange={(e) => e.target.value && save('defaultTipoff', e.target.value)}
          />
        </Field>
      )}
    </>
  );
}
