import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { BackButton } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { BreathRing, ResetSteps } from '../engine/steps/BreathRing';
import { addReset } from '../lib/totals';

export function ResetRep() {
  const n = Number(useParams().n);
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const onStep = useCallback((i: number) => setActive(i), []);
  useEffect(() => {
    document.body.style.background = 'var(--night-bg)';
    return () => {
      document.body.style.background = '';
    };
  }, []);
  const finish = async () => {
    await addReset();
    navigate(`/day/${n}/done`);
  };
  return (
    <div className={ui.night}>
      <main className={ui.page}>
        <div className={ui.topBar}>
          <BackButton />
        </div>
        <p className={ui.kicker}>Day {n} · last step</p>
        <h1 className={ui.title}>Ball · Blow · Next</h1>
        <p className={ui.kicker} style={{ textTransform: 'none', letterSpacing: 0 }}>
          One reset rep · about 30 seconds
        </p>
        <ResetSteps active={active} />
        <BreathRing onStep={onStep} />
        <p style={{ margin: 0, color: 'var(--night-muted)' }}>
          Picture it: you just missed an open three…
        </p>
        <button type="button" className={ui.btnPrimary} onClick={() => void finish()}>
          Next
        </button>
      </main>
    </div>
  );
}
