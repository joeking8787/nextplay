// Screen 24: My Stones editor. Its own page (#/journal/stones) and the pick, change and
// Day 24 stone moments, which open it in place with `next`.
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { BackButton } from '../components/Chrome';
import { StoneIcon, StoneTile } from '../components/Stones';
import s from '../components/stones.module.css';
import ui from '../components/ui.module.css';
import { config, stones } from '../content/load';
import type { StoneId } from '../content/schema';
import {
  customId,
  getMyStones,
  getStone,
  getStonesState,
  saveMyStones,
  setFocus,
  toPick,
  type StonePick,
  type StonesState,
} from '../lib/stones';
import { useAsync } from '../lib/useAsync';
import { StoneCheck } from './StoneMoment';

/** A pick plus a stable key while he edits. */
type Draft = StonePick & { key: string };
const { custom, maxStones, moments } = stones;

const catalogueDraft = (stoneId: StoneId): Draft => ({
  source: 'catalogue',
  stoneId,
  key: stoneId,
});
const nameOf = (d: Draft) => (d.source === 'custom' ? d.name : (getStone(d.stoneId)?.name ?? ''));

export function MyStones() {
  const [params] = useSearchParams();
  const [state] = useAsync(() => getStonesState());
  const [changing, setChanging] = useState(false);
  if (!state) return null;
  if (params.has('check') && state.mine.length > 0 && !changing)
    return (
      <StoneCheck
        kicker="Season"
        copy={moments.seasonCheck}
        state={state}
        next="/"
        onChange={() => setChanging(true)}
      />
    );
  return (
    <StonesEditor
      state={state}
      kicker="My stones"
      add={getStone(params.get('add'))?.id}
      next={params.has('check') ? '/' : undefined}
    />
  );
}

export function StonesEditor({
  state,
  kicker,
  mode = 'edit',
  add,
  next,
  onSaved,
}: {
  state: StonesState;
  kicker: string;
  mode?: 'edit' | 'season';
  add?: StoneId;
  /** Where a stone moment goes next. Without it this is the Journal page. */
  next?: string;
  onSaved?: () => void;
}) {
  const [picks, setPicks] = useState<Draft[]>(() => {
    const mine = state.mine.map((r): Draft => ({
      ...toPick(r),
      key: r.stoneId ?? customId(r.slot),
    }));
    return add && mine.length < maxStones && !mine.some((p) => p.key === add)
      ? [...mine, catalogueDraft(add)]
      : mine;
  });
  const [focus, setFocusKey] = useState<string | undefined>(() => {
    const row = state.mine.find((r) => r.focus);
    return row && (row.stoneId ?? customId(row.slot));
  });
  const [waiting, setWaiting] = useState<Draft>(); // a sixth stone, until he swaps one out
  const [writing, setWriting] = useState<Draft | 'new'>();
  const [saved, setSaved] = useState(false);
  const first = state.mine.length === 0;
  const season = mode === 'season' && !first;
  const catalogue = [...stones.stones].sort(
    (a, b) => Number(state.starred.includes(b.id)) - Number(state.starred.includes(a.id)),
  );

  const change = (list: Draft[]) => {
    setPicks(list);
    setSaved(false);
  };
  const addPick = (d: Draft) => (picks.length >= maxStones ? setWaiting(d) : change([...picks, d]));
  const removePick = (key: string) => change(picks.filter((p) => p.key !== key));

  const save = async () => {
    await saveMyStones(picks);
    if (season) {
      const i = picks.findIndex((p) => p.key === focus);
      await setFocus(i < 0 ? undefined : i + 1);
    }
    // Slots are renumbered on save: match his own stones to them for the next edit.
    const rows = await getMyStones();
    setPicks(picks.map((p, i) => ({ ...p, slot: rows[i]?.slot })));
    setSaved(true);
    onSaved?.();
  };

  const copy = season ? moments.season : moments.pick;
  const title = season || first ? copy.title : stones.intro.title;
  const lines = season || state.status !== 'carried' ? copy.lines : copy.lines.slice(0, 1);
  const button = season || first ? copy.button : 'Save';
  const slots = Array.from({ length: maxStones }, (_, i) => picks[i]);

  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        {next ? <BackButton /> : <BackButton to="/journal" />}
        {next && !saved && (
          <Link to={next} className={ui.link}>
            Skip for now
          </Link>
        )}
      </div>
      <p className={ui.kicker}>{kicker}</p>
      <h1 className={ui.title}>{title}</h1>
      {lines.map((l) => (
        <p key={l} className={ui.cardText}>
          {l}
        </p>
      ))}

      <ol className={s.slots} aria-label="Your five">
        {slots.map((p, i) => {
          if (!p)
            return (
              <li key={i} className={`${s.slot} ${s.empty}`}>
                <span className={ui.srOnly}>Empty</span>
              </li>
            );
          const inside = (
            <>
              <StoneIcon his />
              {nameOf(p)}
            </>
          );
          const on = focus === p.key;
          return (
            <li key={p.key}>
              {season ? (
                <button
                  type="button"
                  className={`${s.slot} ${on ? s.slotFocus : ''}`}
                  aria-pressed={on}
                  aria-label={`${nameOf(p)}: the one I'll need most`}
                  onClick={() => {
                    setFocusKey(on ? undefined : p.key);
                    setSaved(false);
                  }}
                >
                  {inside}
                </button>
              ) : (
                <div className={s.slot}>{inside}</div>
              )}
            </li>
          );
        })}
      </ol>

      <div className={s.list}>
        {picks.map(
          (p) =>
            p.source === 'custom' && (
              <div key={p.key} className={s.list}>
                <StoneTile view={{ name: p.name, line: p.godsWay, custom: true }} his />
                <div className={ui.btnRow} style={{ marginTop: 0 }}>
                  <button type="button" className={ui.btn} onClick={() => setWriting(p)}>
                    Edit {p.name}
                  </button>
                  <button type="button" className={ui.btn} onClick={() => removePick(p.key)}>
                    Delete {p.name}
                  </button>
                </div>
              </div>
            ),
        )}
        <button type="button" className={ui.btn} onClick={() => setWriting('new')}>
          + {custom.label}
        </button>
        {catalogue.map((stone) => {
          const on = picks.some((p) => p.key === stone.id);
          return (
            <StoneTile
              key={stone.id}
              view={
                state.starred.includes(stone.id)
                  ? { name: `${stone.name} ★`, line: stone.line }
                  : stone
              }
              his={on}
              action={
                <button
                  type="button"
                  className={s.toggle}
                  aria-pressed={on}
                  aria-label={`Pick ${stone.name}`}
                  onClick={() => (on ? removePick(stone.id) : addPick(catalogueDraft(stone.id)))}
                >
                  {on ? 'Picked' : 'Pick'}
                </button>
              }
            />
          );
        })}
      </div>

      <div aria-live="polite">
        {saved && (
          <p className={ui.cardText}>
            {state.status === 'carried' || season ? config.copy.journalPrivacy : moments.pick.saved}
          </p>
        )}
      </div>
      {saved ? (
        <Link to={next ?? '/journal'} className={ui.btnPrimary}>
          {next ? 'Next play' : 'Back to Journal'}
        </Link>
      ) : (
        <button
          type="button"
          className={ui.btnPrimary}
          disabled={picks.length < stones.minStones}
          style={picks.length < stones.minStones ? { opacity: 0.5 } : undefined}
          onClick={() => void save()}
        >
          {button}
        </button>
      )}

      {waiting && (
        <Sheet label="Swap one out" onClose={() => setWaiting(undefined)}>
          <p className={ui.cardText}>You've got five. Which one comes out for {nameOf(waiting)}?</p>
          {picks.map((p) => (
            <button
              key={p.key}
              type="button"
              className={ui.option}
              onClick={() => {
                change(picks.map((x) => (x.key === p.key ? waiting : x)));
                setWaiting(undefined);
              }}
            >
              {nameOf(p)}
            </button>
          ))}
          <button type="button" className={ui.btn} onClick={() => setWaiting(undefined)}>
            Keep my five
          </button>
        </Sheet>
      )}
      {writing && (
        <OwnStoneSheet
          stone={writing !== 'new' && writing.source === 'custom' ? writing : undefined}
          onClose={() => setWriting(undefined)}
          onDone={(name, godsWay) => {
            setWriting(undefined);
            if (writing === 'new')
              addPick({ source: 'custom', name, godsWay, key: `new-${Date.now()}` });
            else
              change(
                picks.map((p) =>
                  p.key === writing.key && p.source === 'custom' ? { ...p, name, godsWay } : p,
                ),
              );
          }}
        />
      )}
    </main>
  );
}

function Sheet({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={ui.sheetBackdrop} onClick={onClose}>
      <div
        className={ui.sheet}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function OwnStoneSheet({
  stone,
  onClose,
  onDone,
}: {
  stone?: { name: string; godsWay: string };
  onClose: () => void;
  onDone: (name: string, godsWay: string) => void;
}) {
  const [name, setName] = useState(stone?.name ?? '');
  const [godsWay, setGodsWay] = useState(stone?.godsWay ?? '');
  const ready = !!name.trim() && !!godsWay.trim();
  return (
    <Sheet label={custom.label} onClose={onClose}>
      <label className={s.row}>
        <span className={ui.cardLabel}>Name</span>
        <input
          className={ui.input}
          value={name}
          maxLength={custom.nameMax}
          autoFocus
          onChange={(e) => setName(e.target.value)}
        />
        <span className={ui.muted}>{custom.nameHint}</span>
      </label>
      <label className={s.row}>
        <span className={ui.cardLabel}>God's way</span>
        <input
          className={ui.input}
          value={godsWay}
          maxLength={custom.godsWayMax}
          onChange={(e) => setGodsWay(e.target.value)}
        />
        <span className={ui.muted}>{custom.godsWayHint}</span>
      </label>
      <div className={ui.btnRow}>
        <button type="button" className={ui.btn} onClick={onClose}>
          Close
        </button>
        <button
          type="button"
          className={ui.btnPrimary}
          disabled={!ready}
          style={ready ? undefined : { opacity: 0.5 }}
          onClick={() => onDone(name.trim(), godsWay.trim())}
        >
          {stone ? 'Done' : 'Add it'}
        </button>
      </div>
    </Sheet>
  );
}
