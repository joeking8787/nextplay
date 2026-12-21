// Parent car-ride card (SPEC §5). Shows nothing about the athlete's data.
import { BackButton } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { moments } from '../content/load';
import { todayKey } from '../lib/dates';
import { huddleQuestion } from '../lib/season';
import { useSettings } from '../lib/useSettings';

const c = moments.carRide;

export function CarRide() {
  const settings = useSettings();
  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton to="/settings" />
      </div>
      <p className={ui.kicker}>For parents · after the game</p>
      <h1 className={ui.title}>Car-ride card</h1>
      <section className={ui.truth} aria-label="Your first words">
        <p className={ui.cardLabel}>Your first words</p>
        <p className={ui.truthLine}>“{c.firstWords}”</p>
      </section>
      <ol className={ui.card} style={{ paddingLeft: 32 }}>
        {c.steps.map((s) => (
          <li key={s} className={ui.cardText}>
            {s}
          </li>
        ))}
      </ol>
      <ul className={ui.card} style={{ paddingLeft: 32 }}>
        {c.questions.map((q) => (
          <li key={q} className={ui.cardText}>
            “{q}”
          </li>
        ))}
      </ul>
      {settings && (
        <section className={ui.card} aria-label="Sunday Huddle question">
          <p className={ui.cardLabel}>This week's Huddle question</p>
          <p className={ui.cardText}>“{huddleQuestion(settings, todayKey())}”</p>
        </section>
      )}
      <p className={ui.muted}>{c.privacyFooter}</p>
    </main>
  );
}
