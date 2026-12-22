import { useNavigate, useParams } from 'react-router';

import { StepHeader } from '../components/Chrome';
import { SceneImg } from '../components/Scene';
import ui from '../components/ui.module.css';
import { config } from '../content/load';
import { BreathRing, StepNames, useBreath } from '../engine/steps/BreathRing';
import { beforeReset, dayStepTotal, getDay } from '../lib/phase1';
import { sceneFor } from '../lib/scenes';
import { addReset } from '../lib/totals';

const { steps } = config.resetCue;

export function ResetRep() {
  const n = Number(useParams().n);
  const day = getDay(n);
  const navigate = useNavigate();
  const [active, setActive] = useBreath(false); // Next moves through the three steps
  const total = day ? dayStepTotal(day) : 6;
  const next = async () => {
    if (active < steps.length - 1) return setActive(active + 1);
    await addReset();
    navigate(`/day/${n}/done`);
  };
  const back = () =>
    active > 0 ? setActive(active - 1) : navigate(day ? beforeReset(day) : `/day/${n}`);
  return (
    <div className={ui.night}>
      <div className={ui.nightScene}>
        <SceneImg scene={sceneFor('resetRep')} decorative />
      </div>
      <main className={ui.page}>
        <StepHeader step={total - 1} total={total}>
          Day {n} · last step
        </StepHeader>
        <h1 className={ui.title}>Ball · Blow · Next</h1>
        <p className={ui.muted}>One reset rep · about 30 seconds</p>
        <StepNames active={active} />
        <BreathRing active={active} />
        <p className={`${ui.strong} ${ui.center}`}>{steps[active]?.chip}</p>
        <p className={`${ui.muted} ${ui.center}`}>Picture it: you just missed an open three…</p>
        <div className={ui.footer}>
          <button type="button" className={`${ui.btn} ${ui.back}`} onClick={back}>
            Back
          </button>
          <button type="button" className={ui.btnPrimary} onClick={() => void next()}>
            Next
          </button>
        </div>
      </main>
    </div>
  );
}
