// Reflect (SPEC §7): how did it go → controllable → reps vs target → best rep → breath prayer.
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';

import { BackButton } from '../components/Chrome';
import { Chips, Stepper } from '../components/Form';
import ui from '../components/ui.module.css';
import { moments } from '../content/load';
import { todayKey } from '../lib/dates';
import { saveReflect, targetLine, todaysLockIn } from '../lib/routines';
import { isReflectUnlocked } from '../lib/schedule';
import { useSettings } from '../lib/useSettings';
import { useAsync } from '../lib/useAsync';

const rf = moments.reflect;
const HOW = { Good: 'good', OK: 'ok', 'Rough one': 'rough' } as const;
const DID = { Yes: 'yes', Some: 'some', 'Not today': 'notToday' } as const;

export function Reflect() {
  const kind = useParams().kind as 'practice' | 'game';
  const navigate = useNavigate();
  const date = todayKey();
  const [loaded] = useAsync(async () => ({ row: await todaysLockIn(date) }));
  const lockIn = loaded?.row;
  const settings = useSettings();
  const [did, setDid] = useState<keyof typeof DID>();
  const [how, setHow] = useState<keyof typeof HOW>();
  const [reps, setReps] = useState(0);
  const [best, setBest] = useState('');
  if (kind !== 'practice' && kind !== 'game') return <Navigate to="/" replace />;
  if (kind === 'game') {
    // Game Reflect stays locked until tip-off + 2 h (SPEC §3).
    if (!settings || !loaded) return null;
    if (!isReflectUnlocked(settings, lockIn?.tipoff, date, new Date()))
      return <Navigate to="/" replace />;
  }
  const spec = rf[kind];
  const target = lockIn?.target ?? moments.lockIn.target.default;

  const finish = async () => {
    await saveReflect({
      date,
      kind,
      howDidItGo: how ? HOW[how] : undefined,
      didIt: did ? DID[did] : undefined,
      repsLogged: reps,
      target,
      controllable: lockIn?.controllable,
      bestRep: best,
    });
    navigate('/');
  };

  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton to="/" label="Close" />
      </div>
      <p className={ui.kicker}>
        Reflect · {spec.kicker} · {spec.minutes} min
      </p>
      <h1 className={ui.title}>WHAT I CONTROLLED</h1>

      <section className={ui.card} aria-label="How did it go?">
        <h2 className={ui.cardLabel}>How did it go?</h2>
        <Chips
          label="How did it go?"
          options={rf.howDidItGo as (keyof typeof HOW)[]}
          value={how}
          onChange={(h) => (h === 'Rough one' ? navigate('/rough') : setHow(h))}
        />
      </section>

      <section className={ui.card} aria-label="My controllable">
        <h2 className={ui.cardLabel}>
          My controllable{lockIn?.controllable ? `: ${lockIn.controllable}` : ''}
        </h2>
        <p className={ui.cardText}>Did I do it?</p>
        <Chips
          label="Did I do it?"
          options={rf.didIDoIt as (keyof typeof DID)[]}
          value={did}
          onChange={setDid}
        />
      </section>

      <section className={ui.card} aria-label="Goliath reps">
        <h2 className={ui.cardLabel}>Goliath reps</h2>
        <Stepper
          label="Goliath reps"
          value={reps}
          min={0}
          max={99}
          onChange={setReps}
          aside={<span className={ui.muted}>Target {target}</span>}
        />
        <p className={ui.cardText} aria-live="polite">
          {targetLine(target, reps)}
        </p>
      </section>

      <section className={ui.card} aria-label="One line">
        <h2 className={ui.cardLabel}>One line · best rep</h2>
        <input
          className={ui.input}
          aria-label="Best rep"
          value={best}
          onChange={(e) => setBest(e.target.value)}
        />
        <p className={ui.muted}>Goes in your journal as Lion &amp; bear. Only you can see it.</p>
      </section>

      <section className={ui.truth} aria-label="Breath prayer">
        <p className={ui.truthLine}>
          Breathe in: <em>{rf.breathPrayer.in}</em>
        </p>
        <p className={ui.truthLine}>
          Breathe out: <em>{rf.breathPrayer.out}</em>
        </p>
      </section>

      <button type="button" className={ui.btnPrimary} onClick={() => void finish()}>
        Done. Next play.
      </button>
    </main>
  );
}
