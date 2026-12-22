import { useState } from 'react';
import { Link } from 'react-router';

import { BottomBar } from '../components/Chrome';
import { StoneIcon } from '../components/Stones';
import ui from '../components/ui.module.css';
import { config, stones } from '../content/load';
import { verseLabel } from '../content/scripture';
import type { JournalRow } from '../lib/db';
import { listEntries, listKept } from '../lib/journal';
import { getStonesState, viewOf } from '../lib/stones';
import { formatDay, useAsync } from '../lib/useAsync';

type Filter = 'all' | 'lionBear' | 'kept' | 'stones';
const FILTERS: [Filter, string][] = [
  ['all', 'All'],
  ['lionBear', 'Lion & bear'],
  ['kept', 'Kept cards'],
  ['stones', 'Stones'],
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

const load = async () => ({
  entries: await listEntries(),
  kept: await listKept(),
  stones: await getStonesState(),
});

export function Journal() {
  const [filter, setFilter] = useState<Filter>('all');
  const [data] = useAsync(load);
  const entries = (data?.entries ?? []).filter(
    (e) => filter === 'all' || (filter === 'stones' ? e.type === 'stones' : e.lionBear),
  );
  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <h1 className={ui.title}>Journal</h1>
        <p className={ui.muted}>{config.copy.journalHeader}</p>
        <Link to="/settings" className={ui.link}>
          Back up
        </Link>
        {data && (
          <section className={ui.card} aria-label="My Stones">
            <div className={ui.topBar}>
              <h2 className={ui.cardLabel}>My Stones</h2>
              {data.stones.status === 'draft' && (
                <span className={ui.pill}>{config.copy.draftLabel}</span>
              )}
              <Link to="/journal/stones" className={ui.link}>
                {data.stones.mine.length ? 'Edit' : 'Pick my stones'}
              </Link>
            </div>
            {data.stones.mine.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px' }}>
                {data.stones.mine.map(viewOf).map((v) => (
                  <span
                    key={v.id}
                    className={ui.cardText}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <StoneIcon his size={18} /> {v.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className={ui.muted}>You'll pick your stones on Day {stones.moments.pick.day}.</p>
            )}
          </section>
        )}
        <div role="group" aria-label="Filter" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FILTERS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={ui.option}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        {filter === 'kept'
          ? (data?.kept ?? []).map((k) => (
              <article key={k.id} className={ui.card}>
                {k.ownWords ? (
                  <>
                    <p className={ui.cardLabel}>{config.copy.ownWordsLabel}</p>
                    <p className={ui.cardText}>{k.ownWords}</p>
                  </>
                ) : (
                  <p className={ui.cardText}>{k.verseText}</p>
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
          <p className={ui.muted}>Nothing here yet.</p>
        )}
      </main>
      <BottomBar />
    </>
  );
}
