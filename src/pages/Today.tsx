import { useState } from 'react';
import { Link, Navigate } from 'react-router';

import { BottomBar, DayDots } from '../components/Chrome';
import { ChosenCard, TruthCard, VerseCard } from '../components/Cards';
import { Icon } from '../components/Icon';
import { Banner, ImageCard, Row } from '../components/Scene';
import { YesterdayPlayCard } from '../components/TodaysPlay';
import ui from '../components/ui.module.css';
import { VideoLinkCard } from '../components/VideoTile';
import { config, moments, phase1, phase2, stones } from '../content/load';
import { buildToday, type MomentCard, type TodayInput } from '../engine/today';
import { db, type RoutineRow } from '../lib/db';
import { formatClock, todayKey } from '../lib/dates';
import { shouldOfferInstall } from '../lib/install';
import { chosenLineFor, dayKeyFor, getDay, shouldShowWelcomeBack } from '../lib/phase1';
import { loadSettings, saveSetting, startPhase1, type Settings } from '../lib/settings';
import { routinesFor } from '../lib/routines';
import {
  huddleTalkedThisWeek,
  restPageFor,
  seasonWeek,
  shortInspireFor,
  type RestPick,
  type ShortInspirePick,
} from '../lib/season';
import { sceneFor, weekBanner, type SceneImage } from '../lib/scenes';
import { getAppState, routineFor } from '../lib/schedule';
import { getMyStones } from '../lib/stones';
import { getTotals, type Totals } from '../lib/totals';
import { formatDay, useAsync } from '../lib/useAsync';
import { sceneForClip } from '../lib/videos';

/** Phase 1 Inspire: a video card for a clip day, an image card for a Hear God Speak day. */
function InspireCard({ n }: { n: number }) {
  const day = getDay(n);
  if (!day) return null;
  if (day.type === 'inspiration')
    return (
      <VideoLinkCard
        to={`/day/${n}`}
        clip={day.clip}
        scene={sceneForClip(n)}
        title={day.clipTitle}
        sub={`Inspire · ${day.title} · ${day.minutes} min`}
      />
    );
  return (
    <InspireImageCard
      to={`/day/${n}`}
      scene={weekBanner(day.theme)}
      kicker="Inspire"
      title={day.title}
      meta={`${day.kicker} · ${day.minutes} min`}
    />
  );
}

function InspireImageCard(p: {
  to: string;
  scene: SceneImage;
  kicker: string;
  title: string;
  meta: string;
}) {
  return (
    <ImageCard scene={p.scene} to={p.to}>
      <span className={ui.kicker}>{p.kicker}</span>
      <span className={ui.title}>{p.title}</span>
      <span className={ui.small}>{p.meta}</span>
    </ImageCard>
  );
}

const DAY_TYPE_LABEL = { training: 'Training day', game: 'Game day', rest: 'Rest day' } as const;

function ShortInspire({ pick }: { pick?: ShortInspirePick }) {
  if (!pick) return null;
  return (
    <section aria-label="Inspire" className={ui.stack}>
      <p className={ui.cardLabel}>Inspire · {phase2.shortInspire.minutes} min</p>
      {pick.kind === 'game' ? (
        <TruthCard sourceId={pick.card.id} {...pick.card} scene={sceneFor('battle')} />
      ) : (
        <>
          <VerseCard
            sourceId={pick.card.sourceId}
            verseRef={pick.card.verseRef}
            text={pick.card.verseText}
          />
          {pick.card.ownWords && <p className={ui.cardText}>{pick.card.ownWords}</p>}
        </>
      )}
    </section>
  );
}

function RestCard({ date, pick }: { date: string; pick?: RestPick }) {
  const title =
    pick?.kind === 'rest' ? pick.day.title : pick?.kind === 'kept' ? phase2.keptRestPage.title : '';
  return (
    <InspireImageCard
      to={`/rest/${date}`}
      scene={sceneFor('truth')}
      kicker={`Inspire · ${phase2.dayTypes.rest.title}`}
      title={title}
      meta={`${phase2.dayTypes.rest.minutes} min`}
    />
  );
}

/** Lock in, Reflect and Huddle are rows in one group; everything else is its own card. */
const isRow = (c: MomentCard) => c.type === 'lockIn' || c.type === 'reflect' || c.type === 'huddle';

function Moment({
  card,
  routines,
  date,
  season,
}: {
  card: MomentCard;
  routines: RoutineRow[];
  date: string;
  season?: SeasonExtras;
}) {
  switch (card.type) {
    case 'countdown':
      return (
        <section className={ui.stack}>
          <p className={ui.muted}>Here's a look at Day 1 while you wait.</p>
          <InspireCard n={1} />
        </section>
      );
    case 'inspire':
      if (card.variant === 'phase1Day') return <InspireCard n={card.dayNumber} />;
      if (card.variant === 'short') return <ShortInspire pick={season?.short} />;
      if (card.variant === 'restScripture') return <RestCard date={date} pick={season?.rest} />;
      return (
        <InspireImageCard
          to="/days"
          scene={sceneFor('days')}
          kicker="Inspire"
          title="Open any day"
          meta="All 28 days stay in Days"
        />
      );
    case 'lockIn':
    case 'reflect': {
      const lockIn = card.type === 'lockIn';
      const done = !!routineFor(routines, card.type, card.kind, card.sessionId);
      const locked = card.type === 'reflect' && !card.unlocked;
      const spec = lockIn ? moments.lockIn[card.kind] : moments.reflect[card.kind];
      const when =
        locked && card.unlocksAt
          ? `Opens at ${formatClock(card.unlocksAt)}`
          : `${spec.kicker} · ${spec.minutes} min`;
      return (
        <Row
          scene={sceneFor(card.type)}
          title={lockIn ? 'Lock in' : 'Reflect'}
          sub={card.label ? `${card.label} · ${when}` : when}
          to={
            done
              ? undefined
              : `/${lockIn ? 'lockin' : 'reflect'}/${card.kind}?session=${encodeURIComponent(card.sessionId)}`
          }
          end={done ? 'done' : locked ? 'lock' : 'chevron'}
          endLabel={locked && !done ? 'Still locked' : undefined}
        />
      );
    }
    case 'yesterdayPlay':
      return <YesterdayPlayCard n={card.dayNumber} />;
    case 'stoneCheck':
      return (
        <div className={ui.group}>
          <Row
            scene={sceneFor('stones')}
            title="Stone check"
            sub={stones.moments.seasonCheck.prompt}
            to="/journal/stones?check"
            onClick={() => void saveSetting('seasonStoneCheckMonth', date.slice(0, 7))}
          />
        </div>
      );
    case 'huddle':
      return (
        <Row
          scene={sceneFor('huddle')}
          title="Tonight · Sunday Huddle"
          sub="One question for the family, face to face"
          to="/huddle"
        />
      );
    default:
      return null;
  }
}

interface SeasonExtras {
  short?: ShortInspirePick;
  rest?: RestPick;
}

async function loadExtras(
  date: string,
): Promise<{ totals: Totals; routines: RoutineRow[]; season?: SeasonExtras }> {
  const totals = await getTotals();
  const routines = await routinesFor(date);
  const settings = await loadSettings();
  const plan = buildToday({ settings, now: new Date() });
  if (plan.state !== 'phase2') return { totals, routines };
  // Only advance the rotation the moment shown today uses.
  const season: SeasonExtras =
    plan.dayType === 'rest'
      ? { rest: await restPageFor(date) }
      : { short: await shortInspireFor(date) };
  return { totals, routines, season };
}

/** Reads settings, decides Welcome back once, and records today's open. */
interface TodayState {
  settings: Settings;
  welcomeBack: boolean;
  /** What buildToday needs from storage. */
  inputs?: Omit<TodayInput, 'settings' | 'now'>;
}
async function loadToday(date: string): Promise<TodayState> {
  const saved = await loadSettings();
  if (!saved.onboarded) return { settings: saved, welcomeBack: false };
  await startPhase1(date);
  const settings = await loadSettings();
  const welcomeBack = shouldShowWelcomeBack(
    settings.lastOpenedDate,
    settings.welcomeBackShownFor,
    date,
  );
  if (welcomeBack) await saveSetting('welcomeBackShownFor', date);
  await saveSetting('lastOpenedDate', date);
  const routines = await routinesFor(date);
  const huddleTalked = await huddleTalkedThisWeek(settings, date);
  const { dayNumber } = getAppState(settings, date);
  const yesterdayPlay =
    settings.yesterdayPlayShownFor !== date && !!(await db.progress.get(dayKeyFor(dayNumber - 1)));
  const stoneCheckDue =
    settings.seasonStoneCheckMonth !== date.slice(0, 7) && (await getMyStones()).length > 0;
  return {
    settings,
    welcomeBack,
    inputs: { routines, huddleTalked, yesterdayPlay, stoneCheckDue },
  };
}

export function Today() {
  const date = todayKey();
  const [state] = useAsync(() => loadToday(date));
  const [extras] = useAsync(() => loadExtras(date));
  const [dismissed, setDismissed] = useState(false);
  if (state && !state.settings.onboarded)
    return <Navigate to={shouldOfferInstall(state.settings) ? '/install' : '/welcome'} replace />;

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
              inputs={state.inputs}
              totals={extras?.totals}
              routines={extras?.routines ?? []}
              season={extras?.season}
            />
          ))}
      </main>
      <BottomBar />
    </>
  );
}

function TodayBody({
  settings,
  inputs,
  totals,
  routines,
  season,
}: {
  settings: Settings;
  inputs: TodayState['inputs'];
  totals?: Totals;
  routines: RoutineRow[];
  season?: SeasonExtras;
}) {
  const plan = buildToday({ settings, now: new Date(), ...inputs });
  const inSeason = plan.state === 'phase2';
  const chosen = chosenLineFor(settings, plan.date);
  const week = phase1.weeks.find((w) => w.week === Math.ceil(plan.dayNumber / 7));
  const [chosenCard, ...rest] = plan.cards;
  const cards = rest.filter((c) => !isRow(c));
  const rows = rest.filter(isRow);
  const moment = (card: MomentCard) => (
    <Moment
      key={'sessionId' in card ? `${card.type}-${card.sessionId}` : card.type}
      card={card}
      routines={routines}
      date={plan.date}
      season={season}
    />
  );
  const { daysUntilStart } = getAppState(settings, plan.date);
  const [rough = '', routine] = (config.copy.roughDayLink ?? '').split(/(?<=\?) /);
  return (
    <>
      <header className={ui.today}>
        <div>
          <p className={ui.date}>
            {formatDay(plan.date)}
            {plan.state === 'phase1' && week ? ` · Week ${week.week}: ${week.title}` : ''}
            {inSeason
              ? ` · ${DAY_TYPE_LABEL[plan.dayType]} · Season week ${seasonWeek(settings, plan.date)}`
              : ''}
          </p>
          <p className={ui.title}>{settings.athleteName ? `Hey ${settings.athleteName}` : 'Hey'}</p>
        </div>
        <Link to="/settings" className={`${ui.round} ${ui.gear}`} aria-label="Settings (parents)">
          <Icon name="gear" />
        </Link>
      </header>
      {chosenCard && <ChosenCard text={chosen.text} refs={chosen.refs} />}
      {cards.filter((c) => c.type === 'yesterdayPlay').map(moment)}
      <section className={ui.stack}>
        <div className={ui.headingRow}>
          <h2 className={ui.heading}>Today</h2>
          {plan.state === 'phase1' && (
            <p className={ui.small}>
              Day {plan.dayNumber} of {phase1.lengthDays}
            </p>
          )}
          {plan.state === 'before' && (
            <p className={ui.small}>
              Day 1 starts in {daysUntilStart} {daysUntilStart === 1 ? 'day' : 'days'}
            </p>
          )}
        </div>
        {plan.state === 'phase1' && <DayDots day={plan.dayNumber} total={phase1.lengthDays} />}
        {cards.filter((c) => c.type !== 'yesterdayPlay').map(moment)}
      </section>
      {rows.length > 0 && <div className={ui.group}>{rows.map(moment)}</div>}
      {shouldOfferInstall(settings) && (
        <div className={ui.group}>
          <Row
            scene={sceneFor('install')}
            title={moments.install.rowTitle}
            sub={moments.install.rowSub}
            to="/install"
          />
        </div>
      )}
      <div className={ui.totals} aria-label="Totals">
        {!inSeason && (
          <div className={ui.total}>
            <b>{totals?.daysDone ?? 0}</b>
            <span>Days done</span>
          </div>
        )}
        <div className={ui.total}>
          <b>{totals?.giants ?? 0}</b>
          <span>Giants faced</span>
        </div>
        {inSeason && (
          <div className={ui.total}>
            <b>{totals?.goliath ?? 0}</b>
            <span>Goliath reps</span>
          </div>
        )}
      </div>
      <div className={ui.group}>
        <Row scene={sceneFor('rough')} title={rough} sub={routine} to="/rough" />
        <Row
          scene={sceneFor('test')}
          title="Big test coming up?"
          sub="Lock in for it."
          to="/lockin/test"
        />
      </div>
    </>
  );
}

function WelcomeBack({ settings, onDone }: { settings: Settings; onDone: () => void }) {
  const plan = buildToday({ settings, now: new Date() });
  const wb = moments.welcomeBack;
  const n = plan.state === 'phase1' ? plan.dayNumber : undefined;
  return (
    <section aria-label="Welcome back" className={ui.stack}>
      <Banner scene={sceneFor('welcomeBack')} />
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
