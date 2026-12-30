// Reflect (SPEC §7): how did it go → controllable → reps vs target → 2-minute stop (best rep,
// free data, a truth) → breath prayer.
import { useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';

import { Chips, Stepper } from '../components/Form';
import { Icon } from '../components/Icon';
import { Hero, Row } from '../components/Scene';
import { ScienceNote } from '../components/ScienceNote';
import ui from '../components/ui.module.css';
import { moments } from '../content/load';
import { formatClock, todayKey } from '../lib/dates';
import { saveReflect, targetLine, todaysLockIn } from '../lib/routines';
import { sceneFor } from '../lib/scenes';
import { isReflectUnlocked, reflectUnlocksAt } from '../lib/schedule';
import { useSettings } from '../lib/useSettings';
import { useAsync } from '../lib/useAsync';

const rf = moments.reflect;
const stop = rf.stoppingPoint;
const HOW = { Good: 'good', OK: 'ok' } as const;
type How = keyof typeof HOW | 'Rough one';
const DID = { Yes: 'yes', Some: 'some', 'Not today': 'notToday' } as const;

export function Reflect() {
  const kind = useParams().kind as 'practice' | 'game';
  const sessionId = useSearchParams()[0].get('session') ?? undefined;
  const navigate = useNavigate();
  const date = todayKey();
  const [loaded] = useAsync(async () => ({ row: await todaysLockIn(date, kind, sessionId) }));
  const lockIn = loaded?.row;
  const settings = useSettings();
  const [did, setDid] = useState<keyof typeof DID>();
  const [how, setHow] = useState<How>();
  const [reps, setReps] = useState(0);
  const [best, setBest] = useState('');
  const [freeData, setFreeData] = useState('');
  const [truth, setTruth] = useState('');
  if (kind !== 'practice' && kind !== 'game') return <Navigate to="/" replace />;
  // Game Reflect stays locked until tip-off + 2 h (SPEC §3): he can see it, not fill it in.
  if (kind === 'game' && (!settings || !loaded)) return null;
  const tipoff = lockIn?.tipoff ?? settings?.sessions.find((t) => t.id === sessionId)?.time;
  const opensAt =
    kind === 'game' && settings && !isReflectUnlocked(settings, tipoff, date, new Date())
      ? reflectUnlocksAt(settings, tipoff, date)
      : undefined;
  const spec = rf[kind];
  const target = lockIn?.target ?? moments.lockIn.target.default;

  const finish = async () => {
    await saveReflect({
      date,
      kind,
      sessionId,
      // A rough one opens the rough day routine and is never written down (rule 12).
      howDidItGo: how && how !== 'Rough one' ? HOW[how] : undefined,
      didIt: did ? DID[did] : undefined,
      repsLogged: reps,
      target,
      controllable: lockIn?.controllable,
      bestRep: best,
      freeData,
      unchangedTruth: truth,
    });
    navigate('/');
  };

  return (
    <main className={ui.page}>
      <Hero
        scene={sceneFor('reflect')}
        back={{ to: '/', label: 'Close' }}
        kicker={`Reflect · ${spec.kicker} · ${spec.minutes} min`}
        title="WHAT I CONTROLLED"
      />
      {opensAt && (
        <div className={`${ui.soft} ${ui.note}`} style={{ flexDirection: 'row' }}>
          <Icon name="lock" />
          <p className={ui.cardText}>{rf.lockedNote.replace('{time}', formatClock(opensAt))}</p>
        </div>
      )}
      <fieldset className={ui.fieldset} disabled={!!opensAt}>
        <section className={ui.card} aria-label="How did it go?">
          <h2 className={ui.cardLabel}>How did it go?</h2>
          <Chips
            label="How did it go?"
            options={rf.howDidItGo as How[]}
            value={how}
            onChange={setHow}
          />
        </section>

        {how === 'Rough one' && (
          <div className={ui.group}>
            <Row
              scene={sceneFor('rough')}
              title="Rough day"
              sub={moments.roughDay.intro}
              to="/rough"
            />
          </div>
        )}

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
          <Stepper label="Goliath reps" value={reps} min={0} max={99} onChange={setReps} />
          <p className={`${ui.cardText} ${ui.center}`} aria-live="polite">
            {targetLine(target, reps)}
          </p>
        </section>

        <section className={ui.card} aria-label={stop?.title ?? 'One line'}>
          <h2 className={ui.cardLabel}>{stop?.title ?? 'One line · best rep'}</h2>
          {stop && <p className={ui.muted}>{stop.note}</p>}
          {stop && <p className={ui.cardText}>{stop.controlledLabel}</p>}
          <input
            className={ui.input}
            aria-label={stop?.controlledLabel ?? 'Best rep'}
            value={best}
            onChange={(e) => setBest(e.target.value)}
          />
          <p className={ui.muted}>Goes in your journal as Lion &amp; bear. Only you can see it.</p>
          {stop && (
            <>
              <p className={ui.cardText}>{stop.dataLabel}</p>
              <input
                className={ui.input}
                aria-label={stop.dataLabel}
                placeholder={stop.dataPlaceholder}
                value={freeData}
                onChange={(e) => setFreeData(e.target.value)}
              />
              <p className={ui.cardText}>{stop.truthLabel}</p>
              <Chips
                label={stop.truthLabel}
                options={stop.truthChips}
                value={truth}
                onChange={(t) => setTruth(t === truth ? '' : t)}
              />
              <input
                className={ui.input}
                aria-label={`${stop.truthLabel}, my own words`}
                placeholder="Or my own words"
                value={truth}
                onChange={(e) => setTruth(e.target.value)}
              />
            </>
          )}
          <ScienceNote ids={['moser-signal', 'stopping-point']} />
        </section>

        <section className={ui.soft} aria-label="Breath prayer">
          <p className={ui.scripture}>
            Breathe in: <em>{rf.breathPrayer.in}</em>
          </p>
          <p className={ui.scripture}>
            Breathe out: <em>{rf.breathPrayer.out}</em>
          </p>
        </section>
      </fieldset>

      <div className={ui.footer}>
        <button
          type="button"
          className={ui.btnPrimary}
          disabled={!!opensAt}
          onClick={() => void finish()}
        >
          Done. Next play.
        </button>
      </div>
    </main>
  );
}
