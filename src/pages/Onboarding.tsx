// First launch: Welcome → Parent setup (skippable; defaults apply) → Athlete setup → Today.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { Field } from '../components/Form';
import { ScheduleFields } from '../components/ScheduleFields';
import ui from '../components/ui.module.css';
import { config } from '../content/load';
import { hashPin, isPin } from '../lib/pin';
import { loadSettings, saveSetting } from '../lib/settings';
import { useAsync } from '../lib/useAsync';

export function Welcome() {
  return (
    <main className={ui.page}>
      <p className={ui.kicker}>{config.appName}</p>
      <h1 className={ui.title}>Welcome</h1>
      <p className={ui.cardText}>
        A few minutes before and after the hard things: training, games, tests. You're chosen before
        any of it starts.
      </p>
      <section className={ui.card} aria-label="Private by default">
        <p className={ui.cardLabel}>Private by default</p>
        <p className={ui.cardText}>
          Everything stays on this phone. Nobody else can see your journal, moods or answers. Not
          even your parents.
        </p>
      </section>
      <Link to="/setup/parent" className={ui.btnPrimary}>
        Next
      </Link>
    </main>
  );
}

export function ParentSetup() {
  const navigate = useNavigate();
  const [settings, reload] = useAsync(loadSettings);
  const [pin, setPin] = useState('');
  const next = async () => {
    if (isPin(pin)) await saveSetting('parentPinHash', await hashPin(pin));
    navigate('/setup/athlete');
  };
  return (
    <main className={ui.page}>
      <p className={ui.kicker}>For a parent · 1 min</p>
      <h1 className={ui.title}>Parent setup</h1>
      <Field label="Parent PIN (4 digits)">
        <input
          className={ui.input}
          inputMode="numeric"
          type="password"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        />
      </Field>
      <p className={ui.muted}>The PIN is a convenience lock, not security.</p>
      {settings && <ScheduleFields settings={settings} onSaved={reload} full={false} />}
      <button type="button" className={ui.btnPrimary} onClick={() => void next()}>
        Save
      </button>
      <Link to="/setup/athlete" className={ui.btn}>
        Skip. Use the defaults.
      </Link>
    </main>
  );
}

export function AthleteSetup() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const done = async () => {
    if (name.trim()) await saveSetting('athleteName', name.trim());
    if (time) await saveSetting('inspireTime', time);
    await saveSetting('onboarded', true);
    navigate('/', { replace: true });
  };
  return (
    <main className={ui.page}>
      <p className={ui.kicker}>For you</p>
      <h1 className={ui.title}>Athlete setup</h1>
      <Field label="What should the app call you?">
        <input className={ui.input} value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Morning Inspire time">
        <input
          type="time"
          className={ui.input}
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </Field>
      <p className={ui.muted}>{config.copy.reminderNote}</p>
      <button type="button" className={ui.btnPrimary} onClick={() => void done()}>
        Let's go
      </button>
    </main>
  );
}
