import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { BackButton } from '../components/Chrome';
import { TruthCard, VerseCard } from '../components/Cards';
import { StoneSpotlight } from '../components/Stones';
import s from '../components/stones.module.css';
import { TodaysPlayCard } from '../components/TodaysPlay';
import ui from '../components/ui.module.css';
import { VideoTile } from '../components/VideoTile';
import { config } from '../content/load';
import type {
  Day,
  InspirationDay,
  ScriptureDay,
  VerseCard as VerseCardData,
} from '../content/schema';
import { todayKey } from '../lib/dates';
import { addEntry, saveDayAnswer } from '../lib/journal';
import { afterDay, countsAsDone, dayKeyFor, getDay, lastOpenableDay } from '../lib/phase1';
import { markDayDone } from '../lib/totals';
import { useOnline } from '../lib/useAsync';
import { useSettings } from '../lib/useSettings';

export function DayPage() {
  const n = Number(useParams().n);
  const day = getDay(n);
  const settings = useSettings();
  useEffect(() => {
    if (settings && day && countsAsDone(settings, day.day, todayKey()))
      void markDayDone(dayKeyFor(day.day));
  }, [settings, day]);
  if (!day) return <Navigate to="/days" replace />;
  if (!settings) return null; // never flash a day that is still locked
  if (n > lastOpenableDay(settings, todayKey())) return <Navigate to="/days" replace />;
  return day.type === 'inspiration' ? <Inspiration day={day} /> : <Scripture day={day} />;
}

function Header({ day, pill }: { day: Day; pill?: string }) {
  const devotion = day.type === 'scripture' && day.devotion;
  return (
    <>
      <div className={ui.topBar}>
        <BackButton to="/" />
        {pill && <span className={ui.pill}>{pill}</span>}
      </div>
      <p className={ui.kicker}>
        {day.kicker}
        {devotion ? ' · Devotion' : ''} · Day {day.day} · {day.minutes} min
      </p>
      <h1 className={ui.title}>{day.title}</h1>
    </>
  );
}

/** The end of every day page: stone spotlight, then Today's play. */
function DayEnd({ day }: { day: Day }) {
  return (
    <>
      {day.stoneId && <StoneSpotlight stoneId={day.stoneId} />}
      <TodaysPlayCard day={day} />
    </>
  );
}

function Inspiration({ day }: { day: InspirationDay }) {
  const online = useOnline();
  const [answer, setAnswer] = useState<string>();
  const [sheet, setSheet] = useState(false);
  const pill = !day.clip?.reviewed ? 'Clip coming soon' : !online ? 'Needs internet' : undefined;
  return (
    <main className={ui.page}>
      <Header day={day} pill={pill} />
      <VideoTile clip={day.clip} title={day.clipTitle} />
      <div>
        <p className={ui.cardText} style={{ fontSize: 17, fontWeight: 700 }}>
          {day.clipTitle}
        </p>
        <p className={ui.muted} style={{ color: 'var(--muted-2)' }}>
          {day.story}
        </p>
      </div>
      <section className={ui.card} aria-label="Question">
        <p className={ui.cardText} style={{ fontWeight: 600, fontSize: 15 }}>
          {day.question.prompt}
        </p>
        {day.question.options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={ui.option}
            aria-pressed={answer === o.id}
            onClick={() => setAnswer(o.id)}
          >
            {o.text}
          </button>
        ))}
      </section>
      <TruthCard sourceId={dayKeyFor(day.day)} {...day.truth} />
      <DayEnd day={day} />
      <div className={ui.btnRow}>
        <button type="button" className={ui.btn} onClick={() => setSheet(true)}>
          Write a line
        </button>
        <Link to={afterDay(day)} className={ui.btnPrimary}>
          Next play
        </Link>
      </div>
      {sheet && <WriteLineSheet day={day} onClose={() => setSheet(false)} />}
    </main>
  );
}

function WriteLineSheet({ day, onClose }: { day: InspirationDay; onClose: () => void }) {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const save = async () => {
    if (!text.trim()) return;
    await addEntry({
      dayKey: dayKeyFor(day.day),
      date: todayKey(),
      type: 'inspiration',
      prompt: day.journalPrompt,
      text: text.trim().slice(0, 2000),
      lionBear: false,
    });
    setSaved(true);
  };
  return (
    <div className={ui.sheetBackdrop} onClick={onClose}>
      <div
        className={ui.sheet}
        role="dialog"
        aria-modal="true"
        aria-label="Write a line"
        onClick={(e) => e.stopPropagation()}
      >
        <label htmlFor="line" className={ui.cardText} style={{ fontWeight: 700 }}>
          {day.journalPrompt}
        </label>
        <input
          id="line"
          className={ui.input}
          value={text}
          maxLength={2000}
          autoFocus
          onChange={(e) => {
            setText(e.target.value);
            setSaved(false);
          }}
        />
        {saved && <p className={ui.saved}>{config.copy.journalPrivacy}</p>}
        <div className={ui.btnRow}>
          <button type="button" className={ui.btn} onClick={onClose}>
            Close
          </button>
          <button type="button" className={ui.btnPrimary} onClick={() => void save()}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Scripture({ day }: { day: ScriptureDay }) {
  return (
    <HearGodSpeak
      header={<Header day={day} />}
      sourceId={dayKeyFor(day.day)}
      verseRef={day.verse.ref}
      verseText={day.verse.text}
      plainWords={day.plainWords}
      prompt={day.prompt}
      quickTaps={day.quickTaps}
      journal={{ dayKey: dayKeyFor(day.day), type: 'scripture' }}
      reading={day.reading}
      truth={day.truth}
      prayer={day.prayer}
      end={<DayEnd day={day} />}
      next={afterDay(day)}
    />
  );
}

/** The Hear God Speak template: Phase 1 scripture days and Season rest days (SPEC §7). */
export function HearGodSpeak(p: {
  header: ReactNode;
  sourceId: string;
  verseRef: string;
  verseText: string;
  plainWords?: string;
  prompt: string;
  quickTaps: readonly string[];
  journal: { dayKey: string; type: 'scripture' | 'rest' };
  /** Phase 1 only: devotion reading, second verse, prayer, then spotlight and Today's play. */
  reading?: readonly string[];
  truth?: VerseCardData;
  prayer?: string;
  end?: ReactNode;
  next: string;
}) {
  const [choice, setChoice] = useState<string>();
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const save = async () => {
    if (!choice && !text.trim()) return;
    await saveDayAnswer({
      ...p.journal,
      date: todayKey(),
      prompt: p.prompt,
      choice,
      text: text.trim() ? text.trim().slice(0, 2000) : undefined,
      lionBear: false,
    });
    setSaved(true);
  };
  return (
    <main className={ui.page}>
      {p.header}
      <VerseCard sourceId={p.sourceId} verseRef={p.verseRef} text={p.verseText} />
      {p.plainWords && (
        <p className={ui.muted} style={{ fontSize: 15, color: 'var(--muted-2)' }}>
          <b style={{ color: 'var(--ink)' }}>In plain words:</b> {p.plainWords}
        </p>
      )}
      {p.reading && (
        <section className={s.reading} aria-label="Read it slowly">
          <h2 className={s.sectionLabel}>Read it slowly</h2>
          {p.reading.map((r) => (
            <p key={r}>{r}</p>
          ))}
        </section>
      )}
      {p.truth && <TruthCard sourceId={`${p.sourceId}-truth`} {...p.truth} />}
      <p className={ui.cardText} style={{ fontSize: 17, fontWeight: 700 }}>
        {p.prompt}
      </p>
      {p.quickTaps.map((t) => (
        <button
          key={t}
          type="button"
          className={ui.option}
          aria-pressed={choice === t}
          onClick={() => {
            setChoice(choice === t ? undefined : t);
            setSaved(false);
          }}
        >
          {t}
        </button>
      ))}
      <label htmlFor="own" className={ui.muted}>
        Or say it in your own words
      </label>
      <input
        id="own"
        className={ui.input}
        value={text}
        maxLength={2000}
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
      />
      {p.prayer && (
        <section className={ui.card} aria-label="Pray">
          <h2 className={s.sectionLabel}>Pray</h2>
          <p className={s.prayer}>{p.prayer}</p>
        </section>
      )}
      {p.end}
      {saved && <p className={ui.saved}>{config.copy.journalPrivacy}</p>}
      <div className={ui.btnRow}>
        <button type="button" className={ui.btn} onClick={() => void save()}>
          Save
        </button>
        <Link to={p.next} className={ui.btnPrimary}>
          Next play
        </Link>
      </div>
    </main>
  );
}
