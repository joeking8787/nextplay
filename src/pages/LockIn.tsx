// Lock in (SPEC §7): one controllable → (take a stone) → target → play card → (game: imagery, battle card) → reset.
import { useCallback, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';

import { BackButton } from '../components/Chrome';
import { TruthCard } from '../components/Cards';
import { Chips, Stepper } from '../components/Form';
import ui from '../components/ui.module.css';
import { config, moments, stones } from '../content/load';
import { BreathRing, ResetSteps } from '../engine/steps/BreathRing';
import { todayKey } from '../lib/dates';
import { getMyStones, viewOf } from '../lib/stones';
import { useAsync } from '../lib/useAsync';
import { saveLockIn, type LockInKind } from '../lib/routines';

const KINDS: LockInKind[] = ['practice', 'game', 'test'];
const li = moments.lockIn;

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className={ui.card} aria-label={title}>
      <h2 className={ui.cardLabel}>
        Step {n} · {title}
      </h2>
      {children}
    </section>
  );
}

export function LockIn() {
  const kind = useParams().kind as LockInKind;
  const navigate = useNavigate();
  const valid = KINDS.includes(kind);
  const spec = valid ? li[kind] : li.practice;
  const choices = (kind === 'test' && li.test.controllables) || moments.controllables;
  const [controllable, setControllable] = useState<string>();
  const [own, setOwn] = useState('');
  const [writing, setWriting] = useState(false);
  const [target, setTarget] = useState(li.target.default);
  const cards = config.playCards.filter((p) => p.usedFor.includes(kind));
  const [cardIx, setCardIx] = useState(() =>
    Math.max(
      0,
      cards.findIndex((c) => c.id === spec.playCard),
    ),
  );
  const [tipoff, setTipoff] = useState('');
  const [mine] = useAsync(() => getMyStones());
  const [stoneId, setStoneId] = useState<string>(); // never saved
  const [active, setActive] = useState(0);
  const onStep = useCallback((i: number) => setActive(i), []);
  if (!valid) return <Navigate to="/" replace />;

  const card = cards[cardIx % cards.length];
  const steps = spec.steps;
  const has = (s: string) => (steps as readonly string[]).includes(s);
  let n = 0;
  const myStones = (mine ?? []).map(viewOf);
  const finish = async () => {
    await saveLockIn({
      date: todayKey(),
      kind,
      controllable: (writing ? own.trim() : controllable) || undefined,
      target: has('target') ? target : undefined,
      playCardId: card?.id,
      tipoff: kind === 'game' && tipoff ? tipoff : undefined,
    });
    navigate('/');
  };

  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton to="/" label="Close" />
        {kind === 'game' && (
          <label className={ui.pill}>
            Tip-off{' '}
            <input
              type="time"
              aria-label="Tip-off time"
              value={tipoff}
              onChange={(e) => setTipoff(e.target.value)}
              style={{ border: 0, background: 'transparent', font: 'inherit', color: 'inherit' }}
            />
          </label>
        )}
      </div>
      <p className={ui.kicker}>
        Lock in · {spec.kicker} · {spec.minutes} min
      </p>
      <h1 className={ui.title}>LOCK IN</h1>
      {kind !== 'test' && <p className={ui.muted}>{li.bodyLine}</p>}

      <Step n={++n} title="Pick one controllable">
        <Chips
          label="Controllable"
          options={choices}
          value={writing ? undefined : controllable}
          onChange={(c) => {
            setWriting(false);
            setControllable(c);
          }}
        />
        {writing ? (
          <input
            className={ui.input}
            aria-label="My own controllable"
            placeholder="My own"
            value={own}
            onChange={(e) => setOwn(e.target.value)}
          />
        ) : (
          <button type="button" className={ui.link} onClick={() => setWriting(true)}>
            Write my own
          </button>
        )}
      </Step>

      {has('takeStone') && myStones.length > 0 && (
        <section className={ui.card} aria-label={stones.moments.lockIn.title}>
          <h2 className={ui.cardLabel}>{stones.moments.lockIn.title} · optional</h2>
          <p className={ui.cardText}>{stones.moments.lockIn.prompt}</p>
          <Chips
            label={stones.moments.lockIn.prompt}
            options={myStones.map((v) => ({ value: v.id, label: v.name }))}
            value={stoneId}
            onChange={(id) => setStoneId(id === stoneId ? undefined : id)}
          />
          {stoneId && (
            <p className={ui.cardText}>
              God's way: {myStones.find((v) => v.id === stoneId)?.godsWay}
            </p>
          )}
        </section>
      )}

      {has('target') && (
        <Step n={++n} title="Goliath-rep target">
          <Stepper
            label="Goliath-rep target"
            value={target}
            min={li.target.min}
            max={li.target.max}
            onChange={setTarget}
          />
        </Step>
      )}

      {card && (
        <Step n={++n} title="My play card">
          <Link to={`/stones/play/${card.id}`} className={ui.momentWhite}>
            <span>
              <strong>{card.name}</strong>
              <span>I say: {card.say}</span>
            </span>
            <span aria-hidden="true">›</span>
          </Link>
          {cards.length > 1 && (
            <button type="button" className={ui.link} onClick={() => setCardIx((i) => i + 1)}>
              Swap
            </button>
          )}
        </Step>
      )}

      {has('imagery') && (
        <Step n={++n} title={`Imagery · ${li.imagery.minutes} min`}>
          {li.imagery.scenes.map((s) => (
            <p key={s.id} className={ui.cardText}>
              <strong>{s.title}.</strong> {s.script}
            </p>
          ))}
        </Step>
      )}

      {has('battleCard') && (
        <TruthCard
          sourceId="lockin-battle"
          text={li.battleCard.text}
          verseRef={li.battleCard.verseRef}
          verseText={li.battleCard.verseText}
          verseExcerpt={li.battleCard.verseExcerpt}
        />
      )}

      <Step n={n + 1} title="One reset rep">
        <ResetSteps active={active} />
        <BreathRing onStep={onStep} />
      </Step>

      <button type="button" className={ui.btnPrimary} onClick={() => void finish()}>
        Lock in. Go play.
      </button>
    </main>
  );
}
