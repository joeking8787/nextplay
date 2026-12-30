import { useState } from 'react';

import { BackButton } from '../components/Chrome';
import { CueToggle } from '../components/CueToggle';
import { SceneImg } from '../components/Scene';
import { ScienceNote } from '../components/ScienceNote';
import ui from '../components/ui.module.css';
import { BreathRing, ResetSteps, useBreath } from '../engine/steps/BreathRing';
import { processCue, resetCueFor, type Cue } from '../lib/cues';
import { sceneFor } from '../lib/scenes';
import { addReset } from '../lib/totals';

/** Reset drill: unlike SOS, each finished rep counts toward Resets. */
export function Drill() {
  const [active] = useBreath(true);
  const [cue, setCue] = useState<Cue>('court'); // never saved
  const [reps, setReps] = useState(0);
  return (
    <div className={ui.night}>
      <div className={ui.nightScene}>
        <SceneImg scene={sceneFor('drill')} decorative />
      </div>
      <main className={ui.page}>
        <div className={ui.topBar}>
          <BackButton to="/stones" />
        </div>
        <p className={ui.kicker}>Stones · drill</p>
        <h1 className={ui.title}>Reset drill</h1>
        <CueToggle cue={cue} onChange={setCue} />
        <ResetSteps active={active} chips={resetCueFor(cue).chips} />
        <BreathRing active={active} />
        <p className={`${ui.muted} ${ui.center}`} aria-live="polite">
          {reps > 0 ? `${reps} ${reps === 1 ? 'rep' : 'reps'} this drill` : 'Tap after each rep.'}
        </p>
        <p className={`${ui.muted} ${ui.center}`}>{processCue(reps)}</p>
        <ScienceNote ids={['physiological-sigh', 'self-distancing', 'neuroplasticity']} />
        <div className={ui.footer}>
          <button
            type="button"
            className={ui.btnPrimary}
            onClick={() => void addReset().then(() => setReps((r) => r + 1))}
          >
            Rep done
          </button>
        </div>
      </main>
    </div>
  );
}
