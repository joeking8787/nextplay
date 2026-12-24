import { Link } from 'react-router';

import { BottomBar, DayDots } from '../components/Chrome';
import { Icon } from '../components/Icon';
import { Hero, ImageCard } from '../components/Scene';
import { StoneIcon } from '../components/Stones';
import ui from '../components/ui.module.css';
import { config, phase1 } from '../content/load';
import type { Day } from '../content/schema';
import { db } from '../lib/db';
import { dayKeyFor, nextInBook } from '../lib/phase1';
import { sceneFor, weekBanner } from '../lib/scenes';
import { getTotals } from '../lib/totals';
import { useAsync } from '../lib/useAsync';
import s from './Days.module.css';

const load = async () => {
  const progress = await db.progress.toArray();
  return {
    read: new Set(progress.map((r) => r.dayKey)),
    next: nextInBook(progress),
    done: (await getTotals()).daysDone,
  };
};

export function Days() {
  const [data] = useAsync(load);
  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <Hero scene={sceneFor('days')} kicker="Days" title={phase1.name} />
        {data && (
          <section className={ui.card} aria-label="Progress">
            <p className={ui.strong}>
              {data.done} of {phase1.lengthDays} done
            </p>
            <DayDots day={data.done} total={phase1.lengthDays} />
            <p className={ui.small}>{config.copy.daysAnyOrder}</p>
            <p className={s.legend}>
              <span>
                <StoneIcon size={16} /> Stone day
              </span>
            </p>
            <p className={ui.small}>Story = Inspired by Others · Verse = Hear God Speak</p>
          </section>
        )}
        {data &&
          phase1.weeks.map((w) => (
            <section key={w.week} aria-label={`Week ${w.week}`} className={s.week}>
              <ImageCard
                scene={weekBanner(w.theme as Day['theme'])}
                size="short"
                className={s.banner}
              >
                <h2 className={ui.heading}>
                  Week {w.week} · {w.title}
                </h2>
                <p className={ui.small}>{w.bigIdea}</p>
              </ImageCard>
              <p className={`${ui.small} ${s.goal}`}>{w.stonesGoal}</p>
              {phase1.days
                .filter((d) => d.week === w.week)
                .map((d) => (
                  <DayRow
                    key={d.day}
                    day={d}
                    read={data.read.has(dayKeyFor(d.day))}
                    next={d.day === data.next}
                  />
                ))}
            </section>
          ))}
      </main>
      <BottomBar />
    </>
  );
}

function DayRow({ day, read, next }: { day: Day; read: boolean; next: boolean }) {
  const cls = [ui.row, read ? s.opened : '', next ? s.today : ''].join(' ');
  return (
    <Link to={`/day/${day.day}`} className={cls}>
      <span className={s.num}>
        <span className={ui.srOnly}>Day </span>
        {day.day}
      </span>
      <span className={ui.rowText}>
        <span className={s.title}>{day.title}</span>
        <span className={s.meta}>
          <span>
            {day.type === 'inspiration' ? 'Story' : 'Verse'} · {day.minutes} min
            {next ? ' · Up next' : read ? ' · Done' : ''}
          </span>
          {day.stoneMoment && (
            <span>
              <StoneIcon size={16} /> Stone day
            </span>
          )}
        </span>
      </span>
      <span className={ui.rowEnd}>
        <Icon name="chevron" size={20} />
      </span>
    </Link>
  );
}
