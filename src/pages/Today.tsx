import { useState } from 'react';
import { Link, Navigate } from 'react-router';

import { BottomBar } from '../components/Chrome';
import { ChosenCard } from '../components/Cards';
import ui from '../components/ui.module.css';
import { config, moments, phase1 } from '../content/load';
import { buildToday, type MomentCard } from '../engine/today';
import { db, type RoutineRow } from '../lib/db';
import { todayKey } from '../lib/dates';
import { chosenLineFor, getDay, shouldShowWelcomeBack } from '../lib/phase1';
import { loadSettings, saveSetting, type Settings } from '../lib/settings';
import { todaysLockIn } from '../lib/routines';
import { getTotals, type Totals } from '../lib/totals';
import { formatDay, useAsync } from '../lib/useAsync';

function InspireCard({ n }: { n: number }) {
  const day = getDay(n);
  if (!day) return null;
  return (
    <Link to={`/day/${n}`} className={ui.momentPrimary}>
      <span className={ui.cardLabel}>
        Inspire · Day {n} of {phase1.lengthDays}
      </span>
      <span className={ui.momentTitle}>{day.title}</span>
      <span className={ui.momentMeta}>
        {day.kicker} · {day.minutes} min
      </span>
    </Link>
  );
}

function Moment({ card, routines }: { card: MomentCard; routines: RoutineRow[] }) {
  switch (card.type) {
    case 'countdown':
      return (
        <section className={ui.card}>
          <p className={ui.cardLabel}>
            Day 1 starts in {card.daysUntilStart} {card.daysUntilStart === 1 ? 'day' : 'days'}
          </p>
          <p className={ui.cardText}>Here's a look at Day 1 while you wait.</p>
          <InspireCard n={1} />
        </section>
      );
    case 'inspire':
      if (card.variant === 'phase1Day') return <InspireCard n={card.dayNumber} />;
      return (
        <Link to="/days" className={ui.momentPrimary}>
          <span className={ui.cardLabel}>Inspire</span>
          <span className={ui.momentTitle}>Open any day</span>
          <span className={ui.momentMeta}>All 28 days stay in Days</span>
        </Link>
      );
    case 'lockIn':
    case 'reflect': {
      const done = routines.some((r) => r.moment === card.type);
      const title = card.type === 'lockIn' ? 'Lock in' : 'Reflect';
      const when = card.type === 'lockIn' ? 'Before' : 'After';
      const what = card.kind === 'game' ? 'the game' : 'training';
      const locked = card.type === 'reflect' && !card.unlocked;
      const context = locked
        ? `Opens at ${card.unlocksAt?.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })}`
        : `${when} ${what}`;
      const body = (
        <>
          <span>
            <strong>{title}</strong>
            <span>{context}</span>
          </span>
          {done ? <span className={ui.doneTick}>✓ done</span> : <span aria-hidden="true">›</span>}
        </>
      );
      if (locked || done) return <div className={ui.momentWhite}>{body}</div>;
      return (
        <Link
          to={`/${card.type === 'lockIn' ? 'lockin' : 'reflect'}/${card.kind}`}
          className={ui.momentWhite}
        >
          {body}
        </Link>
      );
    }
    case 'huddle':
      return (
        <Link to="/huddle" className={ui.momentWhite}>
          <span>
            <strong>Tonight · Sunday Huddle</strong>
            <span>One question for the family, face to face</span>
          </span>
          <span aria-hidden="true">›</span>
        </Link>
      );
    default:
      return null;
  }
}

async function loadExtras(date: string): Promise<{ totals: Totals; routines: RoutineRow[] }> {
  return {
    totals: await getTotals(),
    routines: await db.routines.where('date').equals(date).toArray(),
  };
}

/** Reads settings, decides Welcome back once, and records today's open. */
async function loadToday(
  date: string,
): Promise<{ settings: Settings; welcomeBack: boolean; tipoff?: string }> {
  const settings = await loadSettings();
  if (!settings.onboarded) return { settings, welcomeBack: false };
  const welcomeBack = shouldShowWelcomeBack(
    settings.lastOpenedDate,
    settings.welcomeBackShownFor,
    date,
  );
  if (welcomeBack) await saveSetting('welcomeBackShownFor', date);
  await saveSetting('lastOpenedDate', date);
  const tipoff = (await todaysLockIn(date))?.tipoff;
  return { settings, welcomeBack, tipoff };
}

export function Today() {
  const date = todayKey();
  const [state] = useAsync(() => loadToday(date));
  const [extras] = useAsync(() => loadExtras(date));
  const [dismissed, setDismissed] = useState(false);
  if (state && !state.settings.onboarded) return <Navigate to="/welcome" replace />;

  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <h1 className={ui.srOnly}>Today</h1>
        {state &&
          (state.welcomeBack && !dismissed ? (
            <WelcomeBack settings={state.settings} onDone={() => setDismissed(true)} />
          ) : (
            <TodayBody
              settings={state.settings}
              tipoff={state.tipoff}
              totals={extras?.totals}
              routines={extras?.routines ?? []}
            />
          ))}
      </main>
      <BottomBar resetNow />
    </>
  );
}

function TodayBody({
  settings,
  tipoff,
  totals,
  routines,
}: {
  settings: Settings;
  tipoff?: string;
  totals?: Totals;
  routines: RoutineRow[];
}) {
  const plan = buildToday({ settings, now: new Date(), tipoff });
  const chosen = chosenLineFor(settings, plan.date);
  const week = phase1.weeks.find((w) => w.week === Math.ceil(plan.dayNumber / 7));
  return (
    <>
      <p className={ui.kicker}>
        {formatDay(plan.date)}
        {plan.state === 'phase1' && week ? ` · Week ${week.week}: ${week.title}` : ''}
      </p>
      <p className={ui.title} style={{ fontSize: 32 }}>
        {settings.athleteName ? `Hey ${settings.athleteName}` : 'Hey'}
      </p>
      {plan.cards.map((card, i) =>
        card.type === 'chosen' ? (
          <ChosenCard key={i} text={chosen.text} refs={chosen.refs} />
        ) : (
          <Moment key={i} card={card} routines={routines} />
        ),
      )}
      <div className={ui.totals} aria-label="Totals">
        <div className={ui.total}>
          <b>{totals?.stonesGathered ?? 0}</b>
          <span>Stones gathered</span>
        </div>
        <div className={ui.total}>
          <b>{totals?.giants ?? 0}</b>
          <span>Giants faced</span>
        </div>
      </div>
      <Link to="/rough" className={ui.link}>
        {config.copy.roughDayLink}
      </Link>
      <Link to="/lockin/test" className={ui.link}>
        Big test coming up? Lock in for it.
      </Link>
      <Link to="/settings" className={ui.link}>
        Settings (parents)
      </Link>
    </>
  );
}

function WelcomeBack({ settings, onDone }: { settings: Settings; onDone: () => void }) {
  const plan = buildToday({ settings, now: new Date() });
  const wb = moments.welcomeBack;
  const n = plan.state === 'phase1' ? plan.dayNumber : undefined;
  return (
    <section
      aria-label="Welcome back"
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      <h2 className={ui.title}>{wb.title}</h2>
      {n !== undefined && <p className={ui.cardText}>{wb.body.replace('{day}', String(n))}</p>}
      {n !== undefined && <InspireCard n={n} />}
      <p className={ui.muted}>{wb.footer}</p>
      <button type="button" className={ui.btnPrimary} onClick={onDone}>
        Let's go
      </button>
    </section>
  );
}
