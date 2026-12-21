// Sunday Huddle (SPEC §5): one question, answered face to face. Stores no answer;
// "We talked" is the only thing saved, and it closes the Huddle for the week.
import { useNavigate } from 'react-router';

import { BackButton } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { phase2 } from '../content/load';
import { todayKey } from '../lib/dates';
import { huddleQuestion, markHuddleTalked } from '../lib/season';
import { useSettings } from '../lib/useSettings';

export function Huddle() {
  const settings = useSettings();
  const navigate = useNavigate();
  if (!settings) return null;
  const date = todayKey();
  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton to="/" label="Close" />
      </div>
      <p className={ui.kicker}>
        {phase2.dayTypes.huddle.title} · {phase2.dayTypes.huddle.minutes} min
      </p>
      <h1 className={ui.title}>One question for the family</h1>
      <section className={ui.truth} aria-label="This week's question">
        <p className={ui.truthLine}>{huddleQuestion(settings, date)}</p>
      </section>
      <p className={ui.muted}>Talk it through face to face. Nothing you say is saved.</p>
      <button
        type="button"
        className={ui.btnPrimary}
        onClick={() => void markHuddleTalked(settings, date).then(() => navigate('/'))}
      >
        We talked
      </button>
    </main>
  );
}
