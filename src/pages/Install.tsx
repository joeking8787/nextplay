// First open in a phone browser: put the app on the Home Screen before any setup. On iPhone the
// Home Screen app has its own storage, so anything set up in Safari first would be left behind.
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { Icon } from '../components/Icon';
import { Hero } from '../components/Scene';
import ui from '../components/ui.module.css';
import { moments } from '../content/load';
import { installPlatform, isInstalled, promptInstall, useInstallPrompt } from '../lib/install';
import { sceneFor } from '../lib/scenes';
import { loadSettings, saveSetting } from '../lib/settings';
import { useAsync } from '../lib/useAsync';
import css from './Install.module.css';

export function Install() {
  const { install } = moments;
  const navigate = useNavigate();
  const [settings] = useAsync(loadSettings);
  const canPrompt = useInstallPrompt();
  const [added, setAdded] = useState(false);
  const [copied, setCopied] = useState(false);
  const platform = installPlatform();
  if (isInstalled()) return <Navigate to="/" replace />;

  const add = async () => {
    if (!(await promptInstall())) return;
    await saveSetting('installAsked', true);
    setAdded(true);
  };
  const skip = async () => {
    await saveSetting('installAsked', true);
    navigate('/', { replace: true }); // Today sends him on to Welcome if he isn't set up
  };
  const copy = () =>
    navigator.clipboard.writeText(window.location.href.split('#')[0] ?? '').then(
      () => setCopied(true),
      () => setCopied(false),
    );

  return (
    <main className={ui.page}>
      <Hero
        scene={sceneFor('install')}
        title={added ? install.addedTitle : install.title}
        subtitle={added ? install.addedLine : install.line}
      />
      {!added && !canPrompt && (
        <ol className={css.steps}>
          {install.steps[platform].map((step) => (
            <li key={step.title} className={css.step}>
              <div className={ui.rowText}>
                <p className={ui.strong}>{step.title}</p>
                <p className={ui.muted}>{step.line}</p>
              </div>
              {step.icon && (
                <span className={css.look}>
                  <Icon name={step.icon} size={26} />
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
      {platform === 'ios' && settings?.onboarded && (
        <section className={ui.card} aria-labelledby="backup">
          <h2 id="backup" className={ui.heading}>
            {install.backupTitle}
          </h2>
          <p className={ui.cardText}>{install.backupLine}</p>
        </section>
      )}
      {platform === 'inApp' && (
        <button type="button" className={ui.btnPrimary} onClick={() => void copy()}>
          {copied ? install.copied : install.copyLink}
        </button>
      )}
      {/* Pinned only for the install button, so it never covers the steps. */}
      <div className={`${canPrompt || added ? ui.footer : ''} ${css.actions}`}>
        {canPrompt && !added && (
          <button type="button" className={ui.btnPrimary} onClick={() => void add()}>
            {install.add}
          </button>
        )}
        <button type="button" className={ui.btn} onClick={() => void skip()}>
          {added ? install.stay : install.notNow}
        </button>
      </div>
    </main>
  );
}
