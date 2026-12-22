// Rough day (SPEC rule 12): no numbers, nothing saved, nothing sent.
import { useState } from 'react';
import { Link } from 'react-router';

import { Icon } from '../components/Icon';
import { Hero, Row } from '../components/Scene';
import ui from '../components/ui.module.css';
import { config, moments } from '../content/load';
import { displayText, verseLabel } from '../content/scripture';
import { todayKey } from '../lib/dates';
import { sceneFor } from '../lib/scenes';

const rough = moments.roughDay;

function truthForToday() {
  const cards = rough.truthCards;
  const seed = todayKey()
    .split('-')
    .reduce((a, p) => a + Number(p), 0);
  return cards[seed % cards.length] ?? cards[0];
}

export function Rough() {
  const [feeling, setFeeling] = useState<string>();
  const truth = truthForToday();
  return (
    <main className={ui.page}>
      <Hero scene={sceneFor('rough')} back={{ to: '/' }} title="Rough day" subtitle={rough.intro} />

      <section className={ui.card} aria-label="Name it">
        <h2 className={ui.cardLabel}>Name it · not saved</h2>
        <div className={ui.chips}>
          {rough.feelings.map((f) => (
            <button
              key={f}
              type="button"
              className={ui.chip}
              aria-pressed={feeling === f}
              onClick={() => setFeeling(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </section>

      <div className={ui.group}>
        <Row scene={sceneFor('sos')} title="One long breath" sub={config.resetCue.name} to="/sos" />
      </div>

      {truth && (
        <section className={ui.soft} aria-label="What's still true">
          <h2 className={ui.cardLabel}>What's still true</h2>
          <p className={ui.strong}>{truth.text}</p>
          <p className={ui.scriptureItalic}>{displayText(truth.verseText, truth.verseExcerpt)}</p>
          <p className={ui.refs}>{verseLabel(truth.verseRef)}</p>
        </section>
      )}

      <Link to="/" className={ui.btnPrimary}>
        {rough.talkButton}
      </Link>
      <p className={`${ui.small} ${ui.center}`}>{rough.talkNote}</p>
      <Link to="/" className={ui.btn}>
        {rough.okButton}
      </Link>
      <p className={ui.muted}>
        {rough.helpline.before}{' '}
        <a href={`tel:${rough.helpline.tel}`} className={ui.link}>
          <Icon name="phone" size={18} />
          {rough.helpline.label}
        </a>
        . {rough.helpline.after}
      </p>
    </main>
  );
}
