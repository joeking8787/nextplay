// Screen 23: one stone (#/stones/stone/:id), from the catalogue or his own (`own-<slot>`).
import { Link, Navigate, useParams } from 'react-router';

import { TruthCard } from '../components/Cards';
import { BackButton } from '../components/Chrome';
import { AnchorRow, MyStoneBadge, StarButton, StoneIcon } from '../components/Stones';
import ui from '../components/ui.module.css';
import { stones } from '../content/load';
import { getStone, getStonesState, viewOf } from '../lib/stones';
import { useAsync } from '../lib/useAsync';

export function StoneDetail() {
  const id = useParams().id ?? '';
  const [state] = useAsync(() => getStonesState());
  const stone = getStone(id);
  if (!state) return null;
  const mine = state.mine.map(viewOf).find((v) => v.id === id);
  if (!stone && !mine) return <Navigate to="/stones" replace />;
  const full = state.mine.length >= stones.maxStones;
  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton />
        {stone && state.mine.length === 0 && (
          <StarButton stone={stone} starred={state.starred.includes(stone.id)} />
        )}
      </div>
      <StoneIcon his={!!mine} size={64} />
      <h1 className={ui.title}>{stone?.name ?? mine?.name}</h1>
      {stone ? (
        <>
          <p className={ui.cardText} style={{ fontSize: 17, fontWeight: 600 }}>
            {stone.line}
          </p>
          <TruthCard sourceId={`stone-${stone.id}`} {...stone.truth} />
          <section className={ui.card} style={{ background: 'var(--surface)' }} aria-label="David">
            <h2 className={ui.cardLabel} style={{ color: 'var(--primary-ink)' }}>
              David
            </h2>
            <p className={ui.cardText}>{stone.david.text}</p>
            <p className={ui.refs}>{stone.david.ref}</p>
          </section>
          <h2 className={ui.cardLabel}>Choose God's way</h2>
          {stone.anchors.map((a) => (
            <AnchorRow key={a.kind} anchor={a} />
          ))}
        </>
      ) : (
        <>
          <p className={ui.muted}>{stones.custom.label}</p>
          <section className={ui.card} aria-label="God's way">
            <h2 className={ui.cardLabel}>God's way</h2>
            <p className={ui.cardText}>{mine?.godsWay}</p>
          </section>
        </>
      )}
      <p className={ui.muted}>Stones anchor you. They don't score you.</p>
      {mine && <MyStoneBadge />}
      {mine || full ? (
        <Link to="/journal/stones" className={ui.btn}>
          Change my stones
        </Link>
      ) : (
        <Link to={`/journal/stones?add=${id}`} className={ui.btnPrimary}>
          Add to my stones
        </Link>
      )}
    </main>
  );
}
