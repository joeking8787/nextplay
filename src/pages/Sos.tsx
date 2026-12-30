// SOS reset (SPEC rule 11): no logging, no counting, no storage. Do not import lib/db here.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { BackButton } from '../components/Chrome';
import { CueToggle } from '../components/CueToggle';
import { SceneImg } from '../components/Scene';
import ui from '../components/ui.module.css';
import { config, moments } from '../content/load';
import { BreathRing, StepNames, useBreath } from '../engine/steps/BreathRing';
import { resetCueFor, type Cue } from '../lib/cues';
import { sceneFor } from '../lib/scenes';

const { steps } = config.resetCue;

export function Sos() {
  const navigate = useNavigate();
  // His taps on Next play the reset once; left open after that, it loops (SPEC §5).
  const [played, setPlayed] = useState(false);
  const [active, setActive] = useBreath(played);
  const [cue, setCue] = useState<Cue>('court'); // on this screen only, never saved
  const sos = moments.sos;
  const line =
    cue === 'court' && steps[active]?.id === 'blow' ? sos.line : resetCueFor(cue).chips[active];
  const next = () => {
    setActive(active + 1);
    if (active + 1 === steps.length - 1) setPlayed(true);
  };
  return (
    <div className={ui.night}>
      <div className={ui.nightScene}>
        <SceneImg scene={sceneFor('sos')} decorative />
      </div>
      <main className={ui.page}>
        <div className={ui.topBar}>
          <BackButton label="Close" icon="close" to={window.history.length > 1 ? undefined : '/'} />
          <h1 className={ui.kicker}>Reset</h1>
          <span style={{ width: 'var(--np-tap)' }} />
        </div>
        <StepNames active={active} />
        <BreathRing active={active} />
        <p className={`${ui.strong} ${ui.center}`}>{line}</p>
        <CueToggle cue={cue} onChange={setCue} />
        <p className={`${ui.small} ${ui.center}`}>{sos.footer}</p>
        <div className={`${ui.footer} ${ui.footerStack}`}>
          {played ? (
            <button
              type="button"
              className={ui.btnPrimary}
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            >
              {sos.exits.good}
            </button>
          ) : (
            <button type="button" className={ui.btnPrimary} onClick={next}>
              Next
            </button>
          )}
          <Link to="/rough" className={ui.btn}>
            {sos.exits.rough}
          </Link>
        </div>
      </main>
    </div>
  );
}
