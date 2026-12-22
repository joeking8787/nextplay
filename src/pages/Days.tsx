import { Link } from 'react-router';

import { BottomBar, DayDots } from '../components/Chrome';
import { Icon } from '../components/Icon';
import { Hero, ImageCard } from '../components/Scene';
import { StoneIcon } from '../components/Stones';
import ui from '../components/ui.module.css';
import { config, phase1 } from '../content/load';
import type { Day } from '../content/schema';
import { db } from '../lib/db';
import { todayKey } from '../lib/dates';
import { dateOfDay, dayKeyFor, lastOpenableDay } from '../lib/phase1';
import { sceneFor, weekBanner } from '../lib/scenes';
import { getAppState } from '../lib/schedule';
import { getTotals } from '../lib/totals';
import { formatDay, useAsync } from '../lib/useAsync';
import { useSettings } from '../lib/useSettings';
import s from './Days.module.css';

const load = async () => ({
  opened: new Set((await db.progress.toArray()).map((r) => r.dayKey)),
  done: (await getTotals()).daysDone,
});

export function Days() {
  const settings = useSettings();
  const [data] = useAsync(load);
  const today = todayKey();
  const state = settings && getAppState(settings, today);
  const last = settings ? lastOpenableDay(settings, today) : 0;
  const current = state?.state === 'phase1' ? state.dayNumber : undefined;
  // The day that opens next: Day 1 before the start, else tomorrow's.
  const nextDay = state?.state === 'before' ? 1 : last + 1;
  const reached =
    state?.state === 'before' ? 0 : Math.min(state?.dayNumber ?? 0, phase1.lengthDays);
  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <Hero scene={sceneFor('days')} kicker="Days" title={phase1.name} />
        {settings && (
          <section className={ui.card} aria-label="Progress">
            <div className={ui.headingRow}>
              <p className={ui.strong}>
                {current ? `Day ${current} of ${phase1.lengthDays}` : `${phase1.lengthDays} days`}
              </p>
              <p className={ui.small}>{data?.done ?? 0} done</p>
            </div>
            <DayDots day={reached} total={phase1.lengthDays} />
            <p className={ui.small}>
              {nextDay <= phase1.lengthDays
                ? (config.copy.daysNextOpen ?? '')
                    .replace('{day}', String(nextDay))
                    .replace('{date}', formatDay(dateOfDay(settings, nextDay)))
                : config.copy.daysAllOpen}
            </p>
            <p className={s.legend}>
              <span>
                <StoneIcon size={16} /> Stone day
              </span>
              <span>
                <Icon name="lock" size={16} /> Opens later
              </span>
            </p>
            <p className={ui.small}>Story = Inspired by Others · Verse = Hear God Speak</p>
          </section>
        )}
        {settings &&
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
                    open={d.day <= last}
                    opened={!!data?.opened.has(dayKeyFor(d.day))}
                    today={d.day === current}
                  />
                ))}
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

function DayRow({
  day,
  open,
  opened,
  today,
}: {
  day: Day;
  open: boolean;
  opened: boolean;
  today: boolean;
}) {
  const cls = [ui.row, opened ? s.opened : '', today ? s.today : '', open ? '' : s.locked].join(
    ' ',
  );
  const body = (
    <>
      <span className={s.num}>
        <span className={ui.srOnly}>Day </span>
        {day.day}
      </span>
      <span className={ui.rowText}>
        <span className={s.title}>{day.title}</span>
        <span className={s.meta}>
          <span>
            {day.type === 'inspiration' ? 'Story' : 'Verse'} · {day.minutes} min
            {today ? ' · Today' : ''}
          </span>
          {day.stoneMoment && (
            <span>
              <StoneIcon size={16} /> Stone day
            </span>
          )}
        </span>
      </span>
      <span className={ui.rowEnd}>
        <Icon name={open ? 'chevron' : 'lock'} size={20} />
        {!open && <span className={ui.srOnly}>Opens later</span>}
      </span>
    </>
  );
  return open ? (
    <Link to={`/day/${day.day}`} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
