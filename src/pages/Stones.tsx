import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { BottomBar } from '../components/Chrome';
import { MyStoneTiles } from '../components/Stones';
import ui from '../components/ui.module.css';
import { config, stones } from '../content/load';
import { verseLabel } from '../content/scripture';
import { listKept } from '../lib/journal';
import { addPlay, listPlays } from '../lib/plays';
import { getStonesState } from '../lib/stones';
import { getTotals } from '../lib/totals';
import { useAsync } from '../lib/useAsync';

const load = async () => ({
  totals: await getTotals(),
  plays: await listPlays(),
  kept: await listKept(),
  stones: await getStonesState(),
});

export function Stones() {
  const [data] = useAsync(load);
  const [writing, setWriting] = useState(false);
  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <h1 className={ui.title}>My stones</h1>
        <p className={ui.muted}>David picked five smooth stones. These are yours.</p>

        <div className={ui.topBar}>
          <h2 className={ui.cardLabel}>My 5 Stones</h2>
          {!!data?.stones.mine.length && (
            <Link to="/journal/stones" className={ui.link}>
              Change
            </Link>
          )}
        </div>
        {data && data.stones.mine.length > 0 && (
          <>
            <MyStoneTiles state={data.stones} />
            <p className={ui.muted}>{config.copy.stonesEditHint}</p>
          </>
        )}
        {data?.stones.mine.length === 0 && (
          <section className={ui.card} aria-label="My 5 Stones">
            <p className={ui.cardText}>You'll pick your stones on Day {stones.moments.pick.day}</p>
            <Link to="/day/1/stones?look" className={ui.link}>
              Look at the stones
            </Link>
          </section>
        )}

        <section
          className={ui.card}
          style={{ background: 'var(--night-bg)', color: 'var(--night-text)' }}
        >
          <p className={ui.cardLabel} style={{ color: 'var(--night-accent)' }}>
            Every play starts with {config.resetCue.short}
          </p>
          <div className={ui.btnRow}>
            <Link to="/stones/drill" className={ui.btn}>
              Drill
            </Link>
            <Link
              to="/sos"
              className={ui.btnPrimary}
              style={{ background: 'var(--night-accent)', color: 'var(--night-bg)' }}
            >
              Reset now
            </Link>
          </div>
        </section>

        <div className={ui.totals} aria-label="Totals">
          {(
            [
              ['giants', 'Giants faced'],
              ['goliath', 'Goliath reps'],
              ['resets', 'Resets'],
            ] as const
          ).map(([k, label]) => (
            <div key={k} className={ui.total}>
              <b>{data?.totals[k] ?? 0}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <h2 className={ui.cardLabel}>My plays</h2>
        {data?.plays.map((p) => (
          <Link key={p.id} to={`/stones/play/${p.id}`} className={ui.momentWhite}>
            <span>
              <strong>{p.name}</strong>
              <span>{p.subtitle ?? p.say}</span>
            </span>
            <span aria-hidden="true">›</span>
          </Link>
        ))}
        {writing ? (
          <OwnPlayForm onCancel={() => setWriting(false)} />
        ) : (
          <button type="button" className={ui.btn} onClick={() => setWriting(true)}>
            + Write my own play
          </button>
        )}

        <h2 className={ui.cardLabel}>Kept cards</h2>
        {data?.kept.length === 0 && (
          <p className={ui.muted}>Tap Keep on a verse card to keep it here.</p>
        )}
        {data?.kept.map((k) => (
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
        ))}
      </main>
      <BottomBar resetNow />
    </>
  );
}

function OwnPlayForm({ onCancel }: { onCancel: () => void }) {
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', if: '', say: '', do: '' });
  const field = (k: keyof typeof f, label: string) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span className={ui.muted}>{label}</span>
      <input
        className={ui.input}
        value={f[k]}
        maxLength={200}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
      />
    </label>
  );
  const save = async () => {
    if (!f.name.trim() || !f.say.trim()) return;
    const id = await addPlay({
      name: f.name.trim().toUpperCase(),
      if: f.if.trim(),
      say: f.say.trim(),
      do: f.do.trim() ? [f.do.trim()] : [],
      countsAs: 'giant',
    });
    navigate(`/stones/play/${id}`);
  };
  return (
    <section className={ui.card} aria-label="Write my own play">
      {field('name', 'Name')}
      {field('if', 'IF…')}
      {field('say', 'I SAY')}
      {field('do', 'I DO')}
      <div className={ui.btnRow}>
        <button type="button" className={ui.btn} onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className={ui.btnPrimary} onClick={() => void save()}>
          Save play
        </button>
      </div>
    </section>
  );
}
