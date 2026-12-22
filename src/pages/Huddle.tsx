// Sunday Huddle (SPEC §5): one question, answered face to face. Stores no answer;
// "We talked" is the only thing saved, and it closes the Huddle for the week.
import { useNavigate } from 'react-router';

import { Icon } from '../components/Icon';
import { Hero } from '../components/Scene';
import ui from '../components/ui.module.css';
import { phase2 } from '../content/load';
import { todayKey } from '../lib/dates';
import { sceneFor } from '../lib/scenes';
import { huddleQuestion, markHuddleTalked } from '../lib/season';
import { useSettings } from '../lib/useSettings';

export function Huddle() {
  const settings = useSettings();
  const navigate = useNavigate();
  if (!settings) return null;
  const date = todayKey();
  return (
    <main className={ui.page}>
      <Hero
        scene={sceneFor('huddle')}
        back={{ to: '/', label: 'Close' }}
        kicker={`${phase2.dayTypes.huddle.title} · ${phase2.dayTypes.huddle.minutes} min`}
        title="One question for the family"
        tall
      />
      <section className={ui.card} aria-label="This week's question">
        <p className={`${ui.cardLabel} ${ui.warm} ${ui.note}`} style={{ alignItems: 'center' }}>
          <Icon name="people" />
          This week's question
        </p>
        <p className={ui.scripture}>{huddleQuestion(settings, date)}</p>
      </section>
      <p className={ui.muted}>Talk it through face to face. Nothing you say is saved.</p>
      <div className={ui.footer}>
        <button
          type="button"
          className={ui.btnPrimary}
          onClick={() => void markHuddleTalked(settings, date).then(() => navigate('/'))}
        >
          We talked
        </button>
      </div>
    </main>
  );
}
