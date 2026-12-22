// Parent car-ride card (SPEC §5). Shows nothing about the athlete's data.
import { Hero, Row } from '../components/Scene';
import ui from '../components/ui.module.css';
import { moments } from '../content/load';
import { todayKey } from '../lib/dates';
import { sceneFor } from '../lib/scenes';
import { huddleQuestion } from '../lib/season';
import { useSettings } from '../lib/useSettings';

const c = moments.carRide;

export function CarRide() {
  const settings = useSettings();
  return (
    <main className={ui.page}>
      <Hero
        scene={sceneFor('carRide')}
        back={{ to: '/settings' }}
        kicker="For parents · after the game"
        title="Car-ride card"
      />
      <section className={ui.card} aria-label="Your first words">
        <h2 className={`${ui.cardLabel} ${ui.warm}`}>Your first words</h2>
        <p className={ui.scripture}>“{c.firstWords}”</p>
      </section>
      <section className={ui.card} aria-label="On the way home">
        <ol className={ui.numbered}>
          {c.steps.map((s, i) => (
            <li key={s}>
              <b aria-hidden="true">{i + 1}</b>
              <div className={ui.stack}>
                {s}
                {i === c.steps.length - 1 &&
                  c.questions.map((q) => (
                    <p key={q} className={ui.quote}>
                      “{q}”
                    </p>
                  ))}
              </div>
            </li>
          ))}
        </ol>
      </section>
      {settings && (
        <div className={ui.group}>
          <Row
            scene={sceneFor('huddle')}
            title="This week's Huddle question"
            sub={`“${huddleQuestion(settings, todayKey())}”`}
            to="/huddle"
          />
        </div>
      )}
      <p className={ui.small}>{c.privacyFooter}</p>
    </main>
  );
}
