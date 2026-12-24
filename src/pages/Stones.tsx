import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { BottomBar } from '../components/Chrome';
import { Icon } from '../components/Icon';
import { Hero, ImageCard, Row } from '../components/Scene';
import { MyStoneTiles, StarButton, StoneTile } from '../components/Stones';
import s from '../components/stones.module.css';
import ui from '../components/ui.module.css';
import { config, stones } from '../content/load';
import { verseLabel } from '../content/scripture';
import { listKept } from '../lib/journal';
import { addPlay, listPlays } from '../lib/plays';
import { sceneFor } from '../lib/scenes';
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
        <Hero
          scene={sceneFor('stones')}
          title="My stones"
          subtitle="David picked five smooth stones. These are yours."
        />

        {data && data.stones.mine.length > 0 && (
          <>
            <div className={ui.topBar}>
              <h2 className={ui.cardLabel}>My 5 Stones</h2>
              <Link to="/journal/stones" className={ui.link}>
                Change
              </Link>
            </div>
            <MyStoneTiles state={data.stones} />
            <p className={ui.muted}>{config.copy.stonesEditHint}</p>
          </>
        )}
        {data?.stones.mine.length === 0 && (
          <section className={ui.card} aria-label="My 5 Stones">
            <h2 className={ui.cardLabel}>My 5 Stones</h2>
            <ol className={`${s.slots} ${s.round}`} aria-hidden="true">
              {Array.from({ length: stones.maxStones }, (_, i) => (
                <li key={i}>
                  <span className={`${s.slot} ${s.empty}`}>{i + 1}</span>
                </li>
              ))}
            </ol>
            <p className={ui.cardText}>
              Pick them in Journal any time, or on Day {stones.moments.pick.day} of the book
            </p>
            <Link to="/day/1/stones?look" className={ui.link}>
              Look at the stones
            </Link>
          </section>
        )}

        {data && (
          <section className={ui.stack} aria-label="The 12 stones">
            <div className={ui.headingRow}>
              <h2 className={ui.heading}>The {stones.stones.length} stones</h2>
              <p className={ui.small}>Swipe for more</p>
            </div>
            <div className={s.strip}>
              {stones.stones.map((stone) => (
                <StoneTile
                  key={stone.id}
                  view={stone}
                  his={data.stones.mine.some((m) => m.stoneId === stone.id)}
                  to={`/stones/stone/${stone.id}`}
                  action={
                    data.stones.mine.length === 0 && (
                      <StarButton stone={stone} starred={data.stones.starred.includes(stone.id)} />
                    )
                  }
                />
              ))}
            </div>
          </section>
        )}

        <ImageCard scene={sceneFor('drill')} size="short" label="Drill">
          <div className={ui.drill}>
            <p className={ui.kicker}>Every play starts with</p>
            <p className={ui.title}>{config.resetCue.short}</p>
            <Link to="/stones/drill" className={ui.btnPrimary}>
              Drill
            </Link>
          </div>
        </ImageCard>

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

        <h2 className={ui.heading}>My plays</h2>
        {data && (
          <div className={ui.group}>
            {data.plays.map((p) => (
              <Row
                key={p.id}
                to={`/stones/play/${p.id}`}
                title={p.name}
                sub={p.subtitle ?? p.say}
                display
              />
            ))}
          </div>
        )}
        {writing ? (
          <OwnPlayForm onCancel={() => setWriting(false)} />
        ) : (
          <button type="button" className={ui.btn} onClick={() => setWriting(true)}>
            <Icon name="plus" size={20} />
            Write my own play
          </button>
        )}

        <h2 className={ui.heading}>Kept cards</h2>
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
              <p className={ui.scriptureItalic}>{k.verseText}</p>
            )}
            <p className={ui.refs}>{verseLabel(k.verseRef)}</p>
          </article>
        ))}
      </main>
      <BottomBar />
    </>
  );
}

function OwnPlayForm({ onCancel }: { onCancel: () => void }) {
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', if: '', say: '', do: '' });
  const field = (k: keyof typeof f, label: string) => (
    <label className={ui.field}>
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
