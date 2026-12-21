// Rough day (SPEC rule 12): no numbers, nothing saved, nothing sent.
import { useState } from 'react';
import { Link } from 'react-router';

import ui from '../components/ui.module.css';
import { moments } from '../content/load';
import { displayText, verseLabel } from '../content/scripture';
import { todayKey } from '../lib/dates';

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
      <h1 className={ui.title}>Rough day</h1>
      <p className={ui.cardText}>{rough.intro}</p>

      <section className={ui.card} aria-label="Name it">
        <h2 className={ui.cardLabel}>Name it · not saved</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {rough.feelings.map((f) => (
            <button
              key={f}
              type="button"
              className={ui.option}
              aria-pressed={feeling === f}
              onClick={() => setFeeling(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </section>

      <Link to="/sos" className={ui.momentWhite}>
        <span>
          <strong>One long breath</strong>
          <span>Ball it up · Blow it out · Next</span>
        </span>
        <span aria-hidden="true">›</span>
      </Link>

      {truth && (
        <section
          className={ui.card}
          style={{ background: 'var(--surface)' }}
          aria-label="What's still true"
        >
          <h2 className={ui.cardLabel}>What's still true</h2>
          <p className={ui.cardText}>{truth.text}</p>
          <p
            className={ui.cardText}
            style={{ fontStyle: 'italic', fontSize: 14, color: 'var(--muted-2)' }}
          >
            {displayText(truth.verseText, truth.verseExcerpt)}
          </p>
          <p className={ui.refs}>{verseLabel(truth.verseRef)}</p>
        </section>
      )}

      <Link to="/" className={ui.btnPrimary}>
        {rough.talkButton}
      </Link>
      <p className={ui.muted} style={{ textAlign: 'center' }}>
        {rough.talkNote}
      </p>
      <Link to="/" className={ui.btn}>
        {rough.okButton}
      </Link>
    </main>
  );
}
