// SOS reset (SPEC rule 11): no logging, no counting, no storage. Do not import lib/db here.
import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import ui from '../components/ui.module.css';
import { moments } from '../content/load';
import { BreathRing } from '../engine/steps/BreathRing';
import { useNightBody } from '../lib/useNightBody';

export function Sos() {
  useNightBody();
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const onStep = useCallback((i: number) => setActive(i), []);
  const sos = moments.sos;
  return (
    <div className={ui.night}>
      <main className={ui.page}>
        <h1 className={ui.kicker}>Reset</h1>
        <ol className={ui.steps} style={{ flexDirection: 'row' }}>
          {sos.steps.map((s, i) => (
            <li
              key={s}
              className={`${ui.step} ${i === active ? ui.stepActive : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              {s}
            </li>
          ))}
        </ol>
        <BreathRing onStep={onStep} />
        <p style={{ margin: 0, textAlign: 'center' }}>{sos.line}</p>
        <p
          className={ui.kicker}
          style={{ textAlign: 'center', textTransform: 'none', letterSpacing: 0 }}
        >
          {sos.footer}
        </p>
        <button
          type="button"
          className={ui.btnPrimary}
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
        >
          {sos.exits.good}
        </button>
        <Link
          to="/rough"
          className={ui.btn}
          style={{
            background: 'transparent',
            color: 'var(--night-text)',
            borderColor: 'var(--night-line)',
          }}
        >
          {sos.exits.rough}
        </Link>
      </main>
    </div>
  );
}
