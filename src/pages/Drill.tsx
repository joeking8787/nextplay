import { useCallback, useState } from 'react';

import { BackButton } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { BreathRing, ResetSteps } from '../engine/steps/BreathRing';
import { addReset } from '../lib/totals';
import { useNightBody } from '../lib/useNightBody';

/** Reset drill: unlike SOS, each finished rep counts toward Resets. */
export function Drill() {
  useNightBody();
  const [active, setActive] = useState(0);
  const [reps, setReps] = useState(0);
  const onStep = useCallback((i: number) => setActive(i), []);
  return (
    <div className={ui.night}>
      <main className={ui.page}>
        <div className={ui.topBar}>
          <BackButton to="/stones" />
        </div>
        <p className={ui.kicker}>Stones · drill</p>
        <h1 className={ui.title}>Reset drill</h1>
        <ResetSteps active={active} />
        <BreathRing onStep={onStep} />
        <p
          style={{ margin: 0, textAlign: 'center', color: 'var(--night-muted)' }}
          aria-live="polite"
        >
          {reps > 0 ? `${reps} ${reps === 1 ? 'rep' : 'reps'} this drill` : 'Tap after each rep.'}
        </p>
        <button
          type="button"
          className={ui.btnPrimary}
          onClick={() => void addReset().then(() => setReps((r) => r + 1))}
        >
          Rep done
        </button>
      </main>
    </div>
  );
}
