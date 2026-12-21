import { useState } from 'react';
import { Link } from 'react-router';

import { BottomBar } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { config } from '../content/load';
import { verseLabel } from '../content/scripture';
import type { JournalRow } from '../lib/db';
import { listEntries, listKept } from '../lib/journal';
import { formatDay, useAsync } from '../lib/useAsync';

type Filter = 'all' | 'lionBear' | 'kept';
const FILTERS: [Filter, string][] = [
  ['all', 'All'],
  ['lionBear', 'Lion & bear'],
  ['kept', 'Kept cards'],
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
    default:
      return 'A line';
  }
}

const load = async () => ({ entries: await listEntries(), kept: await listKept() });

export function Journal() {
  const [filter, setFilter] = useState<Filter>('all');
  const [data] = useAsync(load);
  const entries = (data?.entries ?? []).filter((e) => filter === 'all' || e.lionBear);
  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <h1 className={ui.title}>Journal</h1>
        <p className={ui.muted}>{config.copy.journalHeader}</p>
        <Link to="/settings" className={ui.link}>
          Back up
        </Link>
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
                {e.text && <p className={ui.cardText}>{e.text}</p>}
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
