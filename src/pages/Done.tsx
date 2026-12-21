import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';

import ui from '../components/ui.module.css';
import { config, phase1 } from '../content/load';
import { buildToday } from '../engine/today';
import { db } from '../lib/db';
import { todayKey } from '../lib/dates';
import { dayKeyFor, lastOpenableDay } from '../lib/phase1';
import { getAppState } from '../lib/schedule';
import { gatherStone, getTotals, type Totals } from '../lib/totals';
import { useSettings } from '../lib/useSettings';

const MILESTONES = new Set([7, 14, 21, 28]);

export function Done() {
  const n = Number(useParams().n);
  const settings = useSettings();
  const [totals, setTotals] = useState<Totals>();
  const [upNext, setUpNext] = useState(false);

  useEffect(() => {
    if (!settings) return;
    const today = todayKey();
    void (async () => {
      // Gathering is idempotent; a Day 1 preview before the start gathers nothing.
      if (
        getAppState(settings, today).state !== 'before' &&
        n >= 1 &&
        n <= lastOpenableDay(settings, today)
      )
        await gatherStone(dayKeyFor(n));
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
        <ellipse cx="60" cy="52" rx="34" ry="26" fill="var(--sage)" />
        <ellipse cx="50" cy="44" rx="10" ry="5" fill="#fff" opacity=".35" />
      </svg>
      <h1 className={ui.title}>{config.copy.dayDoneTitle}</h1>
      <div className={ui.totals} style={{ width: '100%' }} aria-label="Totals">
        <div className={ui.total}>
          <b>{totals?.stonesGathered ?? 0}</b>
          <span>Stones gathered</span>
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
