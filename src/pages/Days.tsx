import { Link } from 'react-router';

import { BottomBar } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { phase1 } from '../content/load';
import { db } from '../lib/db';
import { todayKey } from '../lib/dates';
import { dayKeyFor, lastOpenableDay } from '../lib/phase1';
import { getAppState } from '../lib/schedule';
import { formatDay, useAsync } from '../lib/useAsync';
import { useSettings } from '../lib/useSettings';
import s from './Days.module.css';

const loadOpened = async () => new Set((await db.progress.toArray()).map((r) => r.dayKey));

export function Days() {
  const settings = useSettings();
  const [opened] = useAsync(loadOpened);
  const today = todayKey();
  const state = settings && getAppState(settings, today);
  const last = settings ? lastOpenableDay(settings, today) : 0;
  const current = state?.state === 'phase1' ? state.dayNumber : undefined;
  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <h1 className={ui.title}>Days</h1>
        <p className={ui.kicker}>
          {phase1.name}
          {current ? ` · Day ${current} of ${phase1.lengthDays}` : ''} · open any day
        </p>
        <p className={ui.muted}>Story = Inspired by Others · Verse = Hear God Speak</p>
        {phase1.weeks.map((w) => (
          <section key={w.week} aria-label={`Week ${w.week}`} className={s.week}>
            <h2 className={s.weekTitle}>
              Week {w.week} · {w.title}
            </h2>
            <p className={ui.muted}>{w.bigIdea}</p>
            <p className={ui.muted} style={{ fontSize: 13 }}>
              {w.stonesGoal}
            </p>
            <div className={s.grid}>
              {phase1.days
                .filter((d) => d.week === w.week)
                .map((d) => {
                  const label = d.type === 'inspiration' ? 'Story' : 'Verse';
                  const cls = [
                    s.tile,
                    opened?.has(dayKeyFor(d.day)) ? s.opened : '',
                    d.day === current ? s.today : '',
                  ].join(' ');
                  const dot = d.stoneMoment && <i className={s.dot} aria-hidden="true" />;
                  const stone = d.stoneMoment ? ' · stones' : '';
                  return d.day <= last ? (
                    <Link
                      key={d.day}
                      to={`/day/${d.day}`}
                      className={cls}
                      aria-label={`Day ${d.day} · ${label}${stone}`}
                    >
                      {dot}
                      <b>{d.day}</b>
                      <span>{label}</span>
                    </Link>
                  ) : (
                    <div
                      key={d.day}
                      className={`${cls} ${s.locked}`}
                      aria-label={`Day ${d.day} · locked${stone}`}
                    >
                      {dot}
                      <b>{d.day}</b>
                      <span aria-hidden="true">🔒</span>
                    </div>
                  );
                })}
            </div>
          </section>
        ))}
        {settings && (
          <p className={ui.muted}>
            Season mode starts {formatDay(settings.gradingStart, { month: 'short' })}. All{' '}
            {phase1.lengthDays} days stay here to revisit.
          </p>
        )}
      </main>
      <BottomBar />
    </>
  );
}
