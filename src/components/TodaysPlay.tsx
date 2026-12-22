// Today's play (Say it · Thank · Do it) and the once-a-day Yesterday's play card.
// An invitation, not a task list: no checkbox, no count, and "Not yet" saves nothing.
import { useCallback, useEffect, useRef, useState } from 'react';

import { config } from '../content/load';
import type { Day } from '../content/schema';
import { verseLabel } from '../content/scripture';
import { todayKey } from '../lib/dates';
import { addEntry, getThanks, saveThanks } from '../lib/journal';
import { dayKeyFor, getDay } from '../lib/phase1';
import { saveSetting } from '../lib/settings';
import { Icon } from './Icon';
import s from './stones.module.css';
import ui from './ui.module.css';

const copy = config.copy;

export function DoItLine({ text }: { text: string }) {
  return (
    <p className={s.doIt}>
      <Icon name="basketball" size={24} />
      <span>{text}</span>
    </p>
  );
}

function ThankField({ dayKey }: { dayKey: string }) {
  const [text, setText] = useState('');
  // Typed but not yet saved. Tapping a link on iPhone may not blur the field, so leaving saves too.
  const unsaved = useRef<string>();
  useEffect(() => {
    let live = true;
    void getThanks(dayKey).then((t) => {
      if (live && t && unsaved.current === undefined) setText(t);
    });
    return () => {
      live = false;
    };
  }, [dayKey]);
  const save = useCallback(() => {
    if (unsaved.current === undefined) return;
    void saveThanks(dayKey, todayKey(), unsaved.current);
    unsaved.current = undefined;
  }, [dayKey]);
  useEffect(() => save, [save]);
  return (
    <label className={ui.card}>
      <span className={ui.cardLabel}>{copy.thankLabel}</span>
      <input
        className={ui.input}
        value={text}
        maxLength={60}
        placeholder={copy.thankPlaceholder}
        onChange={(e) => {
          setText(e.target.value);
          unsaved.current = e.target.value;
        }}
        onBlur={save}
      />
    </label>
  );
}

export function TodaysPlayCard({ day }: { day: Day }) {
  const { text, verseRef } = day.sayIt;
  return (
    <section className={s.list} aria-label="Today's play">
      <div className={ui.card}>
        <p className={ui.cardLabel}>{copy.sayItLabel}</p>
        <p className={ui.muted}>{copy.catchLine}</p>
        <p className={`${s.say} ${verseRef ? s.sayVerse : ''}`}>{verseRef ? `“${text}”` : text}</p>
        {verseRef && <p className={ui.refs}>{verseLabel(verseRef)}</p>}
      </div>
      <ThankField dayKey={dayKeyFor(day.day)} />
      <div className={ui.card}>
        <p className={ui.cardLabel}>{copy.doItLabel}</p>
        <DoItLine text={day.doIt} />
      </div>
    </section>
  );
}

/** `n` is yesterday's day number. Showing the card uses up today's turn. */
export function YesterdayPlayCard({ n }: { n: number }) {
  const day = getDay(n);
  const [answer, setAnswer] = useState<'yes' | 'notYet'>();
  useEffect(() => {
    void saveSetting('yesterdayPlayShownFor', todayKey());
  }, []);
  if (!day) return null;
  const didIt = async () => {
    setAnswer('yes');
    await addEntry({
      dayKey: dayKeyFor(n),
      date: todayKey(),
      type: 'play',
      prompt: copy.yesterdayPlayPrompt ?? '',
      text: day.doIt,
      lionBear: false,
    });
  };
  return (
    <section className={ui.card} aria-label="Yesterday's play">
      <p className={ui.cardLabel}>{copy.yesterdayPlayPrompt}</p>
      <DoItLine text={day.doIt} />
      <div aria-live="polite">
        {answer === 'yes' && <p className={ui.cardText}>{copy.yesterdayPlayYes}. Nice.</p>}
        {answer === 'notYet' && <p className={ui.cardText}>{copy.yesterdayPlayNotYetLine}</p>}
      </div>
      {!answer && (
        <div className={ui.btnRow}>
          <button type="button" className={ui.btn} onClick={() => void didIt()}>
            {copy.yesterdayPlayYes}
          </button>
          <button type="button" className={ui.btn} onClick={() => setAnswer('notYet')}>
            {copy.yesterdayPlayNotYet}
          </button>
        </div>
      )}
    </section>
  );
}
