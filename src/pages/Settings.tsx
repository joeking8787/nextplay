// Parent Settings behind the PIN (SPEC §5, §6). Never shows his journal, moods or routines.
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Field } from '../components/Form';
import { Hero, Row } from '../components/Scene';
import { ScheduleFields } from '../components/ScheduleFields';
import ui from '../components/ui.module.css';
import { config, moments } from '../content/load';
import { exportData, importData, resetApp } from '../lib/backup';
import { todayKey } from '../lib/dates';
import { canInstall } from '../lib/install';
import { remindersExist, turnOffReminders } from '../lib/push';
import { hashPin, isPin } from '../lib/pin';
import { sceneFor } from '../lib/scenes';
import { loadSettings, saveSetting } from '../lib/settings';
import { useAsync } from '../lib/useAsync';
import pkg from '../../package.json';

function PinGate({ hash, onOpen }: { hash: string; onOpen: () => void }) {
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);
  const check = async () => {
    if ((await hashPin(pin)) === hash) onOpen();
    else setWrong(true);
  };
  return (
    <>
      <Field label="Parent PIN">
        <input
          className={ui.input}
          inputMode="numeric"
          type="password"
          maxLength={4}
          value={pin}
          onChange={(e) => {
            setWrong(false);
            setPin(e.target.value.replace(/\D/g, ''));
          }}
        />
      </Field>
      {wrong && <p className={ui.muted}>That PIN doesn't match. Try again.</p>}
      <button type="button" className={ui.btnPrimary} onClick={() => void check()}>
        Open settings
      </button>
    </>
  );
}

export function Settings() {
  const navigate = useNavigate();
  const [settings, reload] = useAsync(loadSettings);
  const [open, setOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [msg, setMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(0);

  const download = async () => {
    const blob = new Blob([JSON.stringify(await exportData(), null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `nextplay-backup-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg('Backup saved.');
  };
  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      await importData(JSON.parse(await file.text()));
      setMsg('Backup restored.');
      reload();
    } catch {
      setMsg('That file is not a Next Play backup.');
    }
  };

  const locked = settings?.parentPinHash && !open;
  return (
    <main className={ui.page}>
      <Hero scene={sceneFor('settings')} back={{ to: '/' }} kicker="For parents" title="Settings" />
      <p className={ui.muted}>{config.copy.settingsPrivacy}</p>
      {settings && locked && (
        <PinGate hash={settings.parentPinHash ?? ''} onOpen={() => setOpen(true)} />
      )}
      {settings && !locked && (
        <>
          <ScheduleFields settings={settings} onSaved={reload} />
          <div className={ui.group}>
            <Row
              scene={sceneFor('carRide')}
              title="Car-ride card"
              sub="What to say after a game"
              to="/settings/car-ride"
            />
            <Row
              scene={sceneFor('huddle')}
              title="Sunday Huddle"
              sub="One question for the family"
              to="/huddle"
            />
            {remindersExist && (
              <Row
                scene={sceneFor('lockIn')}
                title={moments.reminders.page.title}
                sub={moments.reminders.settingsSub}
                to="/reminders"
              />
            )}
            {canInstall() && (
              <Row
                scene={sceneFor('install')}
                title={moments.install.rowTitle}
                sub={moments.install.rowSub}
                to="/install"
              />
            )}
          </div>

          <section className={ui.card} aria-label="Parent PIN">
            <Field label={settings.parentPinHash ? 'Change PIN' : 'Set a PIN'}>
              <input
                className={ui.input}
                inputMode="numeric"
                type="password"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              />
            </Field>
            <button
              type="button"
              className={ui.btn}
              disabled={!isPin(newPin)}
              onClick={() =>
                void hashPin(newPin)
                  .then((h) => saveSetting('parentPinHash', h))
                  .then(() => {
                    setNewPin('');
                    setMsg('PIN saved.');
                    reload();
                  })
              }
            >
              Save PIN
            </button>
            <p className={ui.muted}>The PIN is a convenience lock, not security.</p>
          </section>

          <section className={ui.card} aria-label="Backup">
            <p className={ui.cardLabel}>Backup</p>
            <button type="button" className={ui.btn} onClick={() => void download()}>
              Export
            </button>
            <label className={ui.btn}>
              Import
              <input
                type="file"
                accept="application/json,.json"
                className={ui.srOnly}
                onChange={(e) => void upload(e.target.files?.[0])}
              />
            </label>
            <p className={ui.muted}>The backup leaves out the PIN.</p>
          </section>

          {msg && (
            <p className={ui.saved} role="status">
              {msg}
            </p>
          )}

          <section className={ui.card} aria-label="About">
            <p className={ui.cardLabel}>About</p>
            <p className={ui.cardText}>
              {config.appName} {pkg.version} · content {config.contentVersion}
            </p>
            <p className={ui.muted}>{config.scripture.attribution}</p>
          </section>

          <section
            className={ui.stack}
            aria-label="Reset app"
            style={{ marginTop: 'var(--np-space-10)' }}
          >
            <p className={ui.cardLabel}>Reset app</p>
            <button
              type="button"
              className={ui.btn}
              onClick={() => {
                if (confirmReset < 1) return setConfirmReset(1);
                void turnOffReminders()
                  .catch(() => undefined)
                  .then(() => resetApp())
                  .then(() => navigate('/welcome', { replace: true }));
              }}
            >
              {confirmReset ? 'Tap again to erase everything on this phone' : 'Reset app'}
            </button>
            {confirmReset > 0 && (
              <button type="button" className={ui.link} onClick={() => setConfirmReset(0)}>
                Cancel
              </button>
            )}
          </section>
        </>
      )}
    </main>
  );
}
