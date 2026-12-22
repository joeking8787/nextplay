import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';

import { DoItLine } from '../components/TodaysPlay';
import ui from '../components/ui.module.css';
import { config, phase1 } from '../content/load';
import { buildToday } from '../engine/today';
import { db } from '../lib/db';
import { todayKey } from '../lib/dates';
import { countsAsDone, dayKeyFor, getDay } from '../lib/phase1';
import { markDayDone, getTotals, type Totals } from '../lib/totals';
import { useSettings } from '../lib/useSettings';

const MILESTONES = new Set([7, 14, 21, 28]);

export function Done() {
  const n = Number(useParams().n);
  const settings = useSettings();
  const [totals, setTotals] = useState<Totals>();
  const [upNext, setUpNext] = useState(false);
  const day = getDay(n);
  const week = phase1.weeks.find((w) => w.week === day?.week);

  useEffect(() => {
    if (!settings) return;
    const today = todayKey();
    void (async () => {
      // The day page already marks it; this is idempotent.
      if (countsAsDone(settings, n, today)) await markDayDone(dayKeyFor(n));
      setTotals(await getTotals());
      const plan = buildToday({ settings, now: new Date() });
      const lockedIn = await db.routines
        .where('date')
        .equals(today)
        .filter((r) => r.moment === 'lockIn')
        .count();
      setUpNext(plan.cards.some((c) => c.type === 'lockIn') && lockedIn === 0);
    })();
  }, [settings, n]);

  return (
    <main className={ui.page} style={{ textAlign: 'center', alignItems: 'center' }}>
      <p className={ui.kicker}>
        Day {n} of {phase1.lengthDays}
      </p>
      <svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
        {MILESTONES.has(n) && (
          <circle cx="60" cy="50" r="46" fill="none" stroke="var(--celebrate)" strokeWidth="4" />
        )}
        <circle cx="60" cy="50" r="34" fill="var(--sage)" />
        <path
          d="M45 51l11 11 20-23"
          fill="none"
          stroke="#fff"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h1 className={ui.title}>{config.copy.dayDoneTitle}</h1>
      {day && (
        <section
          className={ui.card}
          style={{ width: '100%', textAlign: 'left' }}
          aria-label="Today's play"
        >
          <p className={ui.cardLabel}>{config.copy.todaysPlayTitle}</p>
          <DoItLine text={day.doIt} />
        </section>
      )}
      {week && (
        <p className={ui.muted} style={{ fontSize: 13 }}>
          {week.stonesGoal}
        </p>
      )}
      <div className={ui.totals} style={{ width: '100%' }} aria-label="Totals">
        <div className={ui.total}>
          <b>{totals?.daysDone ?? 0}</b>
          <span>Days done</span>
        </div>
        <div className={ui.total}>
          <b>{totals?.giants ?? 0}</b>
          <span>Giants faced</span>
        </div>
      </div>
      <p className={ui.cardText}>{config.copy.dayDoneLine}</p>
      {upNext && (
        <Link
          to="/lockin/practice"
          className={ui.momentWhite}
          style={{ width: '100%', textAlign: 'left' }}
        >
          <span>
            <strong>Up next · Lock in</strong>
            <span>Before training</span>
          </span>
          <span aria-hidden="true">›</span>
        </Link>
      )}
      <Link to="/" className={ui.btnPrimary} style={{ width: '100%' }}>
        Back to Today
      </Link>
    </main>
  );
}
