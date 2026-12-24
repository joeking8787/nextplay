// First launch: Welcome → Parent setup (skippable; defaults apply) → Athlete setup → Today.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { Field } from '../components/Form';
import { Icon } from '../components/Icon';
import { Hero } from '../components/Scene';
import { ScheduleFields } from '../components/ScheduleFields';
import ui from '../components/ui.module.css';
import { config, moments } from '../content/load';
import { hashPin, isPin } from '../lib/pin';
import { canRemind } from '../lib/push';
import { sceneFor } from '../lib/scenes';
import { loadSettings, saveSetting } from '../lib/settings';
import { useAsync } from '../lib/useAsync';
import css from './Onboarding.module.css';

/** The whole app on one screen: chosen first, then the day's routine around the game, then the reset. */
export function Welcome() {
  const { welcome } = moments;
  return (
    <main className={ui.page}>
      <Hero scene={sceneFor('welcome')} title={welcome.title} subtitle={welcome.purpose} />
      <p className={ui.strong}>{welcome.chosen}</p>
      <section className={ui.stack} aria-labelledby="routine">
        <h2 id="routine" className={ui.heading}>
          {welcome.routineTitle}
        </h2>
        <ol className={css.day}>
          {welcome.routine.map(({ name, when, line }) => (
            <li key={name} className={when ? css.step : css.play}>
              <span className={css.mark}>{!when && <Icon name="basketball" />}</span>
              <div className={css.stepText}>
                <h3 className={css.name}>{name}</h3>
                {when && <p className={css.when}>{when}</p>}
                <p className={ui.muted}>{line}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className={ui.card} aria-labelledby="reset">
        <h2 id="reset" className={ui.heading}>
          {welcome.resetTitle}
        </h2>
        <p className={css.name}>{config.resetCue.name}</p>
        <p className={ui.muted}>{welcome.resetLine}</p>
      </section>
      <p className={css.privacy}>
        <Icon name="lock" />
        <span>{welcome.privacy}</span>
      </p>
      <div className={ui.footer}>
        <Link to="/setup/parent" className={ui.btnPrimary}>
          {welcome.button}
        </Link>
      </div>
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
      <Hero scene={sceneFor('parentSetup')} kicker="For a parent · 1 min" title="Parent setup" />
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
      <Hero scene={sceneFor('athleteSetup')} kicker="For you" title="Athlete setup" />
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
      <p className={ui.muted}>
        {canRemind() ? moments.reminders.setupNote : config.copy.reminderNote}
      </p>
      <button type="button" className={ui.btnPrimary} onClick={() => void done()}>
        Let's go
      </button>
    </main>
  );
}
