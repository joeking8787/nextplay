// Turning reminders on or off, and the morning time. One tap asks the phone for permission.
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Field } from '../components/Form';
import { Hero } from '../components/Scene';
import ui from '../components/ui.module.css';
import { moments } from '../content/load';
import { canRemind, remindersAreOn, turnOffReminders, turnOnReminders } from '../lib/push';
import { sceneFor } from '../lib/scenes';
import { loadSettings, saveSetting } from '../lib/settings';
import { useAsync } from '../lib/useAsync';

const load = async () => ({ settings: await loadSettings(), on: await remindersAreOn() });

export function Reminders() {
  const { page } = moments.reminders;
  const navigate = useNavigate();
  const [data, reload] = useAsync(load);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const toggle = async (on: boolean) => {
    setBusy(true);
    setMsg('');
    try {
      if (on) setMsg((await turnOnReminders()) ? page.turnedOn : page.blocked);
      else {
        await turnOffReminders();
        setMsg(page.turnedOff);
      }
    } catch {
      setMsg(page.failed);
    }
    await saveSetting('remindersAsked', true);
    setBusy(false);
    reload();
  };
  const notNow = async () => {
    await saveSetting('remindersAsked', true);
    navigate('/');
  };

  return (
    <main className={ui.page}>
      <Hero
        scene={sceneFor('athleteSetup')}
        back={{ to: '/' }}
        title={page.title}
        subtitle={page.line}
      />
      {data && !canRemind() && <p className={ui.cardText}>{page.unavailable}</p>}
      {data && canRemind() && (
        <>
          <Field label={page.morningLabel}>
            <input
              type="time"
              className={ui.input}
              defaultValue={data.settings.inspireTime ?? ''}
              onChange={(e) => void saveSetting('inspireTime', e.target.value)}
            />
            <span className={ui.muted}>{page.morningNote}</span>
          </Field>
          <p className={ui.muted}>{page.privacy}</p>
          {msg && (
            <p className={ui.saved} role="status">
              {msg}
            </p>
          )}
          <button
            type="button"
            className={data.on ? ui.btn : ui.btnPrimary}
            disabled={busy}
            onClick={() => void toggle(!data.on)}
          >
            {data.on ? page.turnOff : page.turnOn}
          </button>
          {!data.on && (
            <button type="button" className={ui.btn} onClick={() => void notNow()}>
              {page.notNow}
            </button>
          )}
        </>
      )}
    </main>
  );
}
