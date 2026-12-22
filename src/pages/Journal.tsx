import { useState } from 'react';
import { Link } from 'react-router';

import { BottomBar } from '../components/Chrome';
import { Chips } from '../components/Form';
import { Icon } from '../components/Icon';
import { Hero } from '../components/Scene';
import { StoneIcon } from '../components/Stones';
import ui from '../components/ui.module.css';
import { WriteLineSheet } from '../components/WriteLine';
import { config, stones } from '../content/load';
import { verseLabel } from '../content/scripture';
import type { JournalRow } from '../lib/db';
import { todayKey } from '../lib/dates';
import { listEntries, listKept } from '../lib/journal';
import { getDay } from '../lib/phase1';
import { sceneFor } from '../lib/scenes';
import { getAppState } from '../lib/schedule';
import { loadSettings } from '../lib/settings';
import { getStonesState, viewOf } from '../lib/stones';
import { formatDay, useAsync } from '../lib/useAsync';

type Filter = 'all' | 'lionBear' | 'kept' | 'stones';
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'lionBear', label: 'Lion & bear' },
  { value: 'kept', label: 'Kept cards' },
  { value: 'stones', label: 'Stones' },
];

function source(e: JournalRow): string {
  const day = /^p1-(\d+)$/.exec(e.dayKey)?.[1];
  const d = day ? `Day ${Number(day)} · ` : '';
  switch (e.type) {
    case 'inspiration':
      return `${d}Write a line`;
    case 'scripture':
    case 'rest':
      return `${d}Hear God Speak`;
    case 'reflect':
      return 'Reflect after training';
    case 'thanks':
    case 'play':
      return `${d}Today's play`;
    case 'stones':
      return 'My Stones';
    default:
      return 'A line';
  }
}

/** Thanks and plays are stored as his plain words; the lead-in is added here. */
function leadIn(e: JournalRow): string {
  if (e.type === 'thanks') return 'Thankful for: ';
  if (e.type === 'play') return "Did yesterday's play: ";
  return '';
}

/** Today's question from the day he's on: Day 1 before the start, none after Day 28. */
function promptFor(dayNumber: number): string | undefined {
  const day = getDay(Math.max(1, dayNumber));
  return day?.type === 'inspiration' ? day.journalPrompt : day?.prompt;
}

const load = async () => ({
  dayNumber: getAppState(await loadSettings(), todayKey()).dayNumber,
  entries: await listEntries(),
  kept: await listKept(),
  stones: await getStonesState(),
});

export function Journal() {
  const [filter, setFilter] = useState<Filter>('all');
  const [data, reload] = useAsync(load);
  const [writing, setWriting] = useState(false);
  const prompt = data && promptFor(data.dayNumber);
  const entries = (data?.entries ?? []).filter(
    (e) => filter === 'all' || (filter === 'stones' ? e.type === 'stones' : e.lionBear),
  );
  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <Hero scene={sceneFor('journal')} title="Journal" subtitle={config.copy.journalHeader} />
        {data && (
          <section className={ui.card} aria-label="My Stones">
            <div className={ui.topBar}>
              <h2 className={ui.cardLabel}>My Stones</h2>
              {data.stones.status === 'draft' && (
                <span className={ui.pill}>{config.copy.draftLabel}</span>
              )}
              {data.stones.mine.length || data.dayNumber >= stones.moments.pick.day ? (
                <Link to="/journal/stones" className={ui.link}>
                  {data.stones.mine.length ? 'Edit' : 'Pick my stones'}
                </Link>
              ) : (
                <Link to="/day/1/stones?look" className={ui.link}>
                  {config.copy.stonesLookAhead}
                </Link>
              )}
            </div>
            {data.stones.mine.length > 0 ? (
              <div className={ui.chips}>
                {data.stones.mine.map(viewOf).map((v) => (
                  <span key={v.id} className={ui.pill}>
                    <StoneIcon his size={16} /> {v.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className={ui.muted}>You'll pick your stones on Day {stones.moments.pick.day}.</p>
            )}
          </section>
        )}
        <Chips label="Filter" options={FILTERS} value={filter} onChange={setFilter} />
        {filter === 'kept'
          ? (data?.kept ?? []).map((k) => (
              <article key={k.id} className={ui.card}>
                {k.ownWords ? (
                  <>
                    <p className={ui.cardLabel}>{config.copy.ownWordsLabel}</p>
                    <p className={ui.cardText}>{k.ownWords}</p>
                  </>
                ) : (
                  <p className={ui.scriptureItalic}>{k.verseText}</p>
                )}
                <p className={ui.refs}>{verseLabel(k.verseRef)}</p>
              </article>
            ))
          : entries.map((e) => (
              <article key={e.id} className={ui.card}>
                <p className={ui.refs}>
                  {formatDay(e.date)} · {source(e)}
                  {e.lionBear ? ' · Lion & bear' : ''}
                </p>
                {e.choice && <p className={ui.cardText}>{e.choice}</p>}
                {e.text && (
                  <p className={ui.cardText}>
                    {leadIn(e)}
                    {e.text}
                  </p>
                )}
              </article>
            ))}
        {data && (filter === 'kept' ? data.kept.length === 0 : entries.length === 0) && (
          <section className={ui.card} aria-label="Nothing here yet">
            <p className={`${ui.strong} ${ui.center}`}>Nothing here yet.</p>
            {filter === 'all' && (
              <button type="button" className={ui.btnPrimary} onClick={() => setWriting(true)}>
                <Icon name="pencil" size={20} />
                Write a line
              </button>
            )}
          </section>
        )}
        {prompt && (
          <section className={ui.soft} aria-label="Today's prompt">
            <h2 className={ui.cardLabel}>Today's prompt</h2>
            <p className={ui.scripture}>{prompt}</p>
          </section>
        )}
      </main>
      <BottomBar />
      {writing && (
        <WriteLineSheet
          dayKey={`free-${todayKey()}`}
          type="free"
          prompt={prompt}
          onClose={() => {
            setWriting(false);
            reload();
          }}
        />
      )}
    </>
  );
}
