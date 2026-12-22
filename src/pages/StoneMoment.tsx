// #/day/:n/stones: the one extra step between the day page and the reset rep.
// Screens 22 (intro) and 25 (check, carry); pick and season open the editor (24).
import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';

import { TruthCard } from '../components/Cards';
import { BackButton } from '../components/Chrome';
import { Chips } from '../components/Form';
import { MyStoneTiles, StarButton, StoneTile } from '../components/Stones';
import s from '../components/stones.module.css';
import ui from '../components/ui.module.css';
import { stones } from '../content/load';
import { todayKey } from '../lib/dates';
import { getDay, lastOpenableDay } from '../lib/phase1';
import { sceneFor } from '../lib/scenes';
import { carryStones, getStonesState, viewOf, type StonesState } from '../lib/stones';
import { useAsync } from '../lib/useAsync';
import { useSettings } from '../lib/useSettings';
import { StonesEditor } from './MyStones';

const { intro, moments } = stones;

export function StoneMoment() {
  const n = Number(useParams().n);
  return <Moment key={n} n={n} />; // a different day starts fresh
}

function Moment({ n }: { n: number }) {
  const day = getDay(n);
  const settings = useSettings();
  const [state] = useAsync(() => getStonesState());
  const [changing, setChanging] = useState(false);
  if (!day) return <Navigate to="/days" replace />;
  if (!settings || !state) return null;
  if (n > lastOpenableDay(settings, todayKey())) return <Navigate to="/days" replace />;
  const next = `/day/${n}/reset`;
  if (!day.stoneMoment) return <Navigate to={next} replace />;

  if (day.stoneMoment === 'intro') return <StonesIntro state={state} next={next} />;
  if (day.stoneMoment === 'pick' || state.mine.length === 0)
    return (
      <StonesEditor
        state={state}
        kicker={`Day ${n} · Pick your draft stones`}
        next={next}
        // No stones until Day 28: what he picks now is what he carries.
        onSaved={day.stoneMoment === 'carry' ? () => void carryStones() : undefined}
      />
    );
  if (day.stoneMoment === 'season')
    return <StonesEditor state={state} kicker={`Day ${n} · My stones`} mode="season" next={next} />;
  if (day.stoneMoment === 'carry')
    return <StonesCarry state={state} kicker={`Day ${n} · My stones`} next={next} />;
  if (changing) return <StonesEditor state={state} kicker={`Day ${n} · My stones`} next={next} />;
  return (
    <StoneCheck
      kicker={`Day ${n} · Stone check`}
      copy={n === moments.check14.day ? moments.check14 : moments.check21}
      state={state}
      next={next}
      ask
      onChange={() => setChanging(true)}
    />
  );
}

function StonesIntro({ state, next }: { state: StonesState; next: string }) {
  // "Look at the stones" on the Stones tab opens this without the Day 1 reset rep.
  const looking = useSearchParams()[0].has('look');
  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton to={looking ? '/stones' : '/day/1'} />
      </div>
      <p className={ui.kicker}>Day 1 · Your stones</p>
      <h1 className={ui.title}>{intro.title}</h1>
      {intro.lines.map((l, i) => (
        <div key={l}>
          <p className={ui.cardText}>{l}</p>
          {i === 0 && <p className={ui.refs}>{intro.pointer}</p>}
        </div>
      ))}
      <TruthCard sourceId="stones-anchor" {...intro.anchorCard} />
      <h2 className={ui.heading}>Look through them</h2>
      <div className={s.grid}>
        {stones.stones.map((stone) => (
          <StoneTile
            key={stone.id}
            view={stone}
            his={state.mine.some((m) => m.stoneId === stone.id)}
            to={`/stones/stone/${stone.id}`}
            action={
              state.mine.length === 0 && (
                <StarButton stone={stone} starred={state.starred.includes(stone.id)} />
              )
            }
          />
        ))}
      </div>
      <TruthCard sourceId="stones-rock" {...intro.rockCard} scene={sceneFor('stones')} />
      <Link to={looking ? '/stones' : next} className={ui.btnPrimary}>
        {intro.button}
      </Link>
    </main>
  );
}

/** `ask` adds his five as chips to think with. The choice is never saved. */
export function StoneCheck({
  kicker,
  copy,
  state,
  next,
  ask = false,
  onChange,
}: {
  kicker: string;
  copy: { title: string; prompt: string; keep: string; change: string };
  state: StonesState;
  next: string;
  ask?: boolean;
  onChange: () => void;
}) {
  const [thinking, setThinking] = useState<string>();
  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton />
      </div>
      <p className={ui.kicker}>{kicker}</p>
      <h1 className={ui.title}>{copy.title}</h1>
      <MyStoneTiles state={state} />
      <p className={ui.prompt}>{copy.prompt}</p>
      {ask && (
        <Chips
          label={copy.prompt}
          options={state.mine.map(viewOf).map((v) => ({ value: v.id, label: v.name }))}
          value={thinking}
          onChange={setThinking}
        />
      )}
      <Link to={next} className={ui.btnPrimary}>
        {copy.keep}
      </Link>
      <button type="button" className={ui.btn} onClick={onChange}>
        {copy.change}
      </button>
    </main>
  );
}

function StonesCarry({
  state,
  kicker,
  next,
}: {
  state: StonesState;
  kicker: string;
  next: string;
}) {
  const navigate = useNavigate();
  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton />
      </div>
      <p className={ui.kicker}>{kicker}</p>
      <h1 className={ui.title}>{moments.carry.title}</h1>
      <MyStoneTiles state={state} />
      {moments.carry.lines.map((l) => (
        <p key={l} className={ui.cardText}>
          {l}
        </p>
      ))}
      <button
        type="button"
        className={ui.btnPrimary}
        onClick={() => void carryStones().then(() => navigate(next))}
      >
        {moments.carry.button}
      </button>
    </main>
  );
}
