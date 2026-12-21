import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router';

import { BackButton } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { getPlay, getVoice, setVoice } from '../lib/plays';
import { addGiants, getTotals } from '../lib/totals';
import { useAsync } from '../lib/useAsync';

export function PlayCard() {
  const id = useParams().id ?? '';
  const [data, reload] = useAsync(async () => ({
    play: (await getPlay(id)) ?? null,
    voice: await getVoice(id),
    totals: await getTotals(),
  }));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [rehearse, setRehearse] = useState(0);

  useEffect(() => {
    if (rehearse <= 0) return;
    const t = setTimeout(() => setRehearse(rehearse - 1), 1000);
    return () => clearTimeout(t);
  }, [rehearse]);

  if (data && !data.play) return <Navigate to="/stones" replace />;
  const play = data?.play;
  const say = data?.voice ?? play?.say ?? '';
  const goliath = play?.countsAs === 'goliath';

  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton to="/stones" />
      </div>
      <h1 className={ui.title}>
        {play ? `${play.name} play${play.number ? ` ${play.number}` : ''}` : 'Play card'}
      </h1>
      {play && (
        <>
          <section className={ui.card}>
            <p className={ui.cardLabel}>If</p>
            <p className={ui.cardText}>{play.if}</p>
            <p className={ui.cardLabel}>I say</p>
            {editing ? (
              <input
                className={ui.input}
                value={draft}
                maxLength={200}
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
              />
            ) : (
              <p className={ui.cardText} style={{ fontWeight: 700 }}>
                {say}
              </p>
            )}
            {data?.voice && !editing && <p className={ui.refs}>My voice</p>}
            {play.do.length > 0 && (
              <>
                <p className={ui.cardLabel}>I do</p>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {play.do.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </>
            )}
            {play.truth && <p className={ui.muted}>{play.truth}</p>}
            {play.verseRef && <p className={ui.refs}>{play.verseRef}</p>}
          </section>
          <div className={ui.btnRow}>
            {editing ? (
              <button
                type="button"
                className={ui.btn}
                onClick={() =>
                  void (async () => {
                    if (draft.trim()) await setVoice(play.id, draft.trim());
                    setEditing(false);
                    reload();
                  })()
                }
              >
                Save my voice
              </button>
            ) : (
              <button
                type="button"
                className={ui.btn}
                onClick={() => {
                  setDraft(say);
                  setEditing(true);
                }}
              >
                My voice
              </button>
            )}
            <button
              type="button"
              className={ui.btn}
              onClick={() => setRehearse(60)}
              aria-live="polite"
            >
              {rehearse > 0 ? `Rehearse · ${rehearse}s` : 'Rehearse 60s'}
            </button>
          </div>
          <button
            type="button"
            className={ui.btnPrimary}
            onClick={() => void addGiants(1, { goliath }).then(reload)}
          >
            +1 {goliath ? 'Goliath rep' : 'Giant faced'}
          </button>
          <p className={ui.muted} style={{ textAlign: 'center' }}>
            Giants faced {data?.totals.giants ?? 0}
            {goliath ? ` · Goliath reps ${data?.totals.goliath ?? 0}` : ''}
          </p>
        </>
      )}
    </main>
  );
}
