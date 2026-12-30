// Lock in (SPEC §7): one controllable → (take a stone) → target → play card → (game: imagery, battle card) → reset.
import { useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';

import { TruthCard } from '../components/Cards';
import { Chips, Stepper } from '../components/Form';
import { Icon } from '../components/Icon';
import { Hero, Row } from '../components/Scene';
import { ScienceNote } from '../components/ScienceNote';
import ui from '../components/ui.module.css';
import { config, moments, stones } from '../content/load';
import { BreathRing, ResetSteps, useBreath } from '../engine/steps/BreathRing';
import { resetCueFor } from '../lib/cues';
import { todayKey } from '../lib/dates';
import { sceneFor } from '../lib/scenes';
import { getMyStones, viewOf } from '../lib/stones';
import { useAsync } from '../lib/useAsync';
import { useSettings } from '../lib/useSettings';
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
  const sessionId = useSearchParams()[0].get('session') ?? undefined;
  const navigate = useNavigate();
  const valid = KINDS.includes(kind);
  const spec = valid ? li[kind] : li.practice;
  const choices = (kind === 'test' && li.test.controllables) || moments.controllables;
  const notMyJob = li.notMyJob?.[kind === 'test' ? 'test' : 'court'];
  const anchor = moments.processCues?.[kind === 'test' ? 'schoolAnchor' : 'courtAnchor'];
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
  const [scene, setScene] = useState(li.imagery.scenes[0]?.id); // never saved
  const [active] = useBreath(true);
  const settings = useSettings();
  if (!valid) return <Navigate to="/" replace />;

  const usualTipoff =
    settings?.sessions.find((t) => t.id === sessionId)?.time ?? settings?.defaultTipoff;
  const card = cards[cardIx % cards.length];
  const steps = spec.steps;
  const has = (s: string) => (steps as readonly string[]).includes(s);
  let n = 0;
  const myStones = (mine ?? []).map(viewOf);
  const finish = async () => {
    await saveLockIn({
      date: todayKey(),
      kind,
      sessionId,
      controllable: (writing ? own.trim() : controllable) || undefined,
      target: has('target') ? target : undefined,
      playCardId: card?.id,
      tipoff: kind === 'game' && tipoff ? tipoff : undefined,
    });
    navigate('/');
  };

  return (
    <main className={ui.page}>
      <Hero
        scene={sceneFor('lockIn')}
        back={{ to: '/', label: 'Close' }}
        kicker={`${spec.kicker} · ${spec.minutes} min`}
        title="LOCK IN"
        subtitle={kind !== 'test' ? li.bodyLine : undefined}
        tall
      >
        {kind === 'game' && (
          <label className={ui.heroField}>
            Tip-off
            <input
              type="time"
              aria-label="Tip-off time"
              value={tipoff || (usualTipoff ?? '')}
              onChange={(e) => setTipoff(e.target.value)}
            />
          </label>
        )}
      </Hero>

      <Step n={++n} title="My Job / Not My Job">
        {anchor && <p className={ui.strong}>{anchor}</p>}
        <p className={ui.cardText}>My job: pick one.</p>
        <Chips
          label="My job"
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
            <Icon name="pencil" size={18} />
            Write my own
          </button>
        )}
        {notMyJob && <p className={ui.muted}>Not my job: {notMyJob.join(' · ')}</p>}
        <ScienceNote ids={['challenge-point', 'stopping-point']} />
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
          <div className={ui.group}>
            <Row
              to={`/stones/play/${card.id}`}
              title={card.name}
              sub={`I say: ${card.say}`}
              display
            />
          </div>
          {cards.length > 1 && (
            <button type="button" className={ui.link} onClick={() => setCardIx((i) => i + 1)}>
              Swap
            </button>
          )}
        </Step>
      )}

      {has('imagery') && (
        <Step n={++n} title={`Imagery · ${li.imagery.minutes} min`}>
          <Chips
            label="Imagery"
            options={li.imagery.scenes.map((s) => ({ value: s.id, label: s.title }))}
            value={scene}
            onChange={setScene}
          />
          <p className={ui.cardText} aria-live="polite">
            {li.imagery.scenes.find((s) => s.id === scene)?.script}
          </p>
        </Step>
      )}

      {has('battleCard') && (
        <TruthCard
          sourceId="lockin-battle"
          scene={sceneFor('battle')}
          text={li.battleCard.text}
          verseRef={li.battleCard.verseRef}
          verseText={li.battleCard.verseText}
          verseExcerpt={li.battleCard.verseExcerpt}
        />
      )}

      <Step n={n + 1} title="One reset rep">
        <ResetSteps active={active} chips={resetCueFor(kind === 'test' ? 'desk' : 'court').chips} />
        <BreathRing active={active} />
      </Step>

      <div className={ui.footer}>
        <button type="button" className={ui.btnPrimary} onClick={() => void finish()}>
          Lock in. Go play.
        </button>
      </div>
    </main>
  );
}
