// A day, one step at a time: the day-page steps here, then the stone moment (if any),
// the reset rep and Done on their own routes. `?step=` keeps his place on a refresh.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';

import { StepHeader } from '../components/Chrome';
import { Banner } from '../components/Scene';
import { TruthCard, VerseCard } from '../components/Cards';
import { StoneSpotlight } from '../components/Stones';
import s from '../components/stones.module.css';
import { TodaysPlayCard } from '../components/TodaysPlay';
import ui from '../components/ui.module.css';
import { VideoTile } from '../components/VideoTile';
import { WriteLineSheet } from '../components/WriteLine';
import { config } from '../content/load';
import type { Day, InspirationDay, ScriptureDay } from '../content/schema';
import { todayKey } from '../lib/dates';
import { saveDayAnswer } from '../lib/journal';
import {
  afterDay,
  countsAsDone,
  dayKeyFor,
  daySteps,
  dayStepTotal,
  getDay,
  lastOpenableDay,
  type DayStep,
} from '../lib/phase1';
import { sceneFor, weekBanner } from '../lib/scenes';
import { sceneForClip } from '../lib/videos';
import { markDayDone } from '../lib/totals';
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
  return day.type === 'inspiration' ? (
    <Inspiration key={n} day={day} />
  ) : (
    <Scripture key={n} day={day} />
  );
}

/** Steps that already show a scene. */
const PICTURED = new Set<DayStep>(['watch', 'truth']);

/** Header, the current step, and Back · Next fixed at the bottom. */
function DaySteps({ day, render }: { day: Day; render: (step: DayStep) => ReactNode }) {
  const [params, setParams] = useSearchParams();
  const steps = daySteps(day);
  const asked = Math.trunc(Number(params.get('step'))) || 1;
  const at = Math.min(Math.max(asked, 1), steps.length);
  const step = steps[at - 1] ?? 'play';
  const main = useRef<HTMLElement>(null);
  const shown = useRef(at);
  useEffect(() => {
    if (shown.current === at) return;
    shown.current = at;
    document.documentElement.scrollTop = 0;
    main.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [at]);
  const go = (to: number) => setParams({ step: String(to) }, { replace: true });
  const devotion = day.type === 'scripture' && day.devotion;
  return (
    <main className={ui.page} ref={main}>
      <StepHeader step={at} total={dayStepTotal(day)}>
        {day.kicker}
        {devotion ? ' · Devotion' : ''} · Day {day.day} · {day.minutes} min
      </StepHeader>
      {!PICTURED.has(step) && (
        <Banner scene={step === 'play' ? sceneFor('play') : weekBanner(day.theme)} />
      )}
      {render(step)}
      <div className={ui.footer}>
        {at > 1 && (
          <button type="button" className={`${ui.btn} ${ui.back}`} onClick={() => go(at - 1)}>
            Back
          </button>
        )}
        {at < steps.length ? (
          <button type="button" className={ui.btnPrimary} onClick={() => go(at + 1)}>
            Next
          </button>
        ) : (
          <Link to={afterDay(day)} className={ui.btnPrimary}>
            Next play
          </Link>
        )}
      </div>
    </main>
  );
}

function Title({ children, prompt = false }: { children: ReactNode; prompt?: boolean }) {
  return (
    <h1 className={prompt ? ui.prompt : ui.title} tabIndex={-1}>
      {children}
    </h1>
  );
}

/** The last day-page step: stone spotlight, then Today's play. */
function PlayStep({ day }: { day: Day }) {
  return (
    <>
      <Title>{config.copy.todaysPlayTitle}</Title>
      {day.stoneId && <StoneSpotlight stoneId={day.stoneId} />}
      <TodaysPlayCard day={day} />
    </>
  );
}

/** One line after a pick: no red, no score, nothing saved. */
function feedback({ options, answer }: InspirationDay['question'], picked: string): string {
  const text = options.find((o) => o.id === answer)?.text ?? '';
  const line = picked === answer ? config.copy.questionYes : config.copy.questionOther;
  return (line ?? '').replace('{answer}', text);
}

function Inspiration({ day }: { day: InspirationDay }) {
  const [answer, setAnswer] = useState<string>();
  const [sheet, setSheet] = useState(false);
  const steps: Partial<Record<DayStep, () => ReactNode>> = {
    watch: () => (
      <>
        <Title>{day.title}</Title>
        <VideoTile clip={day.clip} title={day.clipTitle} scene={sceneForClip(day.day)} />
        <h2 className={ui.strong}>{day.clipTitle}</h2>
        <p className={ui.cardText}>{day.story}</p>
      </>
    ),
    question: () => (
      <>
        <p className={ui.kicker}>Question</p>
        <Title prompt>{day.question.prompt}</Title>
        <div className={ui.stack} role="group" aria-label={day.question.prompt}>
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
        </div>
        <div aria-live="polite">
          {answer && (
            <div className={ui.soft}>
              <p className={ui.cardText}>{feedback(day.question, answer)}</p>
            </div>
          )}
        </div>
      </>
    ),
    truth: () => (
      <>
        <Title>Truth</Title>
        <TruthCard sourceId={dayKeyFor(day.day)} {...day.truth} />
        <button type="button" className={ui.btn} onClick={() => setSheet(true)}>
          Write a line
        </button>
      </>
    ),
    play: () => <PlayStep day={day} />,
  };
  return (
    <>
      <DaySteps day={day} render={(step) => steps[step]?.()} />
      {sheet && (
        <WriteLineSheet
          dayKey={dayKeyFor(day.day)}
          type="inspiration"
          prompt={day.journalPrompt}
          onClose={() => setSheet(false)}
        />
      )}
    </>
  );
}

function Scripture({ day }: { day: ScriptureDay }) {
  const answer = useAnswer({
    dayKey: dayKeyFor(day.day),
    type: 'scripture',
    prompt: day.prompt,
  });
  const truth = day.truth && <TruthCard sourceId={`${dayKeyFor(day.day)}-truth`} {...day.truth} />;
  const steps: Partial<Record<DayStep, () => ReactNode>> = {
    verse: () => (
      <>
        <Title>{day.title}</Title>
        <VerseCard sourceId={dayKeyFor(day.day)} verseRef={day.verse.ref} text={day.verse.text} />
        <PlainWords text={day.plainWords} />
      </>
    ),
    reading: () => (
      <>
        <Title>Read it slowly</Title>
        <section className={s.reading} aria-label="Read it slowly">
          {day.reading?.map((r) => (
            <p key={r}>{r}</p>
          ))}
        </section>
        {truth}
      </>
    ),
    truth: () => (
      <>
        <Title>Truth</Title>
        {truth}
      </>
    ),
    answer: () => (
      <>
        <Title prompt>{day.prompt}</Title>
        <AnswerFields quickTaps={day.quickTaps} answer={answer} />
        {day.prayer && (
          <section className={ui.soft} aria-label="Pray">
            <h2 className={ui.cardLabel}>Pray</h2>
            <p className={s.prayer}>{day.prayer}</p>
          </section>
        )}
      </>
    ),
    play: () => <PlayStep day={day} />,
  };
  return <DaySteps day={day} render={(step) => steps[step]?.()} />;
}

export function PlainWords({ text }: { text: string }) {
  return (
    <p className={ui.cardText}>
      <b>In plain words:</b> {text}
    </p>
  );
}

/** His answer to a Hear God Speak page: a quick tap, his own words, or both. */
export function useAnswer(journal: { dayKey: string; type: 'scripture' | 'rest'; prompt: string }) {
  const [choice, setChoice] = useState<string>();
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  return {
    choice,
    text,
    saved,
    choose: (t: string) => {
      setChoice(choice === t ? undefined : t);
      setSaved(false);
    },
    write: (t: string) => {
      setText(t);
      setSaved(false);
    },
    save: async () => {
      if (!choice && !text.trim()) return;
      await saveDayAnswer({
        ...journal,
        date: todayKey(),
        choice,
        text: text.trim() ? text.trim().slice(0, 2000) : undefined,
        lionBear: false,
      });
      setSaved(true);
    },
  };
}

export function AnswerFields({
  quickTaps,
  answer,
}: {
  quickTaps: readonly string[];
  answer: ReturnType<typeof useAnswer>;
}) {
  return (
    <>
      <div className={ui.stack} role="group" aria-label="Quick taps">
        {quickTaps.map((t) => (
          <button
            key={t}
            type="button"
            className={ui.option}
            aria-pressed={answer.choice === t}
            onClick={() => answer.choose(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <label className={ui.field}>
        <span className={ui.muted}>Or say it in your own words</span>
        <input
          className={ui.input}
          value={answer.text}
          maxLength={2000}
          onChange={(e) => answer.write(e.target.value)}
        />
      </label>
      <button type="button" className={ui.btn} onClick={() => void answer.save()}>
        Save
      </button>
      <div aria-live="polite">
        {answer.saved && <p className={ui.saved}>{config.copy.journalPrivacy}</p>}
      </div>
    </>
  );
}
