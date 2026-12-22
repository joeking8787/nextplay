// Five Stones building blocks: tile, spotlight chip, anchor row (docs/DESIGN.md, shared components).
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { config, stones } from '../content/load';
import type { Stone, StoneId } from '../content/schema';
import {
  getStone,
  getStonesState,
  godsWayLine,
  starStone,
  viewOf,
  type StonesState,
  type StoneView,
} from '../lib/stones';
import { useAsync } from '../lib/useAsync';
import { Icon } from './Icon';
import s from './stones.module.css';
import ui from './ui.module.css';

export function StoneIcon({ his = false, size = 22 }: { his?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size * 0.8}
      viewBox="0 0 30 24"
      className={`${s.icon} ${his ? s.his : ''}`}
      aria-hidden="true"
    >
      <ellipse cx="15" cy="13" rx="13" ry="10" fill="currentColor" />
      <ellipse cx="11" cy="9" rx="4" ry="2" fill="var(--np-image-text)" opacity=".5" />
    </svg>
  );
}

export function StarButton({ stone, starred }: { stone: Stone; starred: boolean }) {
  const [on, setOn] = useState(starred);
  return (
    <button
      type="button"
      className={s.star}
      aria-pressed={on}
      aria-label={`Star ${stone.name}`}
      onClick={() => void starStone(stone.id, !on).then((ids) => setOn(ids.includes(stone.id)))}
    >
      <Icon name={on ? 'starFilled' : 'star'} />
    </button>
  );
}

export function MyStoneBadge() {
  return (
    <span className={s.badge}>
      <StoneIcon his size={14} />
      {config.copy.myStoneBadge}
    </span>
  );
}

/** `to` makes the tile a link; `action` is a star or select button beside it. */
export function StoneTile({
  view,
  his = false,
  draft = false,
  to,
  action,
}: {
  view: Pick<StoneView, 'name' | 'line'> & Partial<StoneView>;
  his?: boolean;
  draft?: boolean;
  to?: string;
  action?: ReactNode;
}) {
  const body = (
    <>
      <span className={s.head}>
        <StoneIcon his={his} />
        <span className={s.name}>{view.name}</span>
        {draft && <span className={ui.pill}>{config.copy.draftLabel}</span>}
      </span>
      <span className={s.line}>{view.line}</span>
      {view.custom && <span className={ui.refs}>{stones.custom.label}</span>}
    </>
  );
  return (
    <div className={`${s.tile} ${view.focus ? s.focus : ''}`}>
      {to ? (
        <Link to={to} className={s.body}>
          {body}
        </Link>
      ) : (
        <div className={s.body}>{body}</div>
      )}
      {action}
    </div>
  );
}

/** His stones as a list of tiles, each opening its detail screen. */
export function MyStoneTiles({ state }: { state: StonesState }) {
  return (
    <div className={s.list}>
      {state.mine.map(viewOf).map((v) => (
        <StoneTile
          key={v.id}
          view={v}
          his
          draft={state.status === 'draft'}
          to={`/stones/stone/${v.id}`}
        />
      ))}
    </div>
  );
}

export function StoneSpotlight({ stoneId }: { stoneId: StoneId }) {
  const [state] = useAsync(() => getStonesState());
  const stone = getStone(stoneId);
  if (!stone) return null;
  return (
    <section className={s.spotlight} aria-label={config.copy.stoneSpotlightLabel}>
      <Link to={`/stones/stone/${stone.id}`} className={s.spotlightLink}>
        <span className={s.spotlightText}>
          <span className={ui.cardLabel}>
            {config.copy.stoneSpotlightLabel} · {stone.name}
          </span>
          <span>{godsWayLine(stone)}</span>
          {state?.mine.some((m) => m.stoneId === stone.id) && <MyStoneBadge />}
        </span>
        <Icon name="chevron" size={20} />
      </Link>
      {state?.mine.length === 0 && (
        <StarButton stone={stone} starred={state.starred.includes(stone.id)} />
      )}
    </section>
  );
}

export function AnchorRow({ anchor }: { anchor: Stone['anchors'][number] }) {
  return (
    <div className={s.anchor}>
      <p className={ui.cardLabel}>{stones.anchorKinds[anchor.kind]}</p>
      <p className={s.anchorWhen}>{anchor.when}</p>
      <p className={s.anchorInstead}>Instead of: {anchor.insteadOf}</p>
      <p className={s.anchorGods}>
        <StoneIcon his size={16} />
        <span>God's way: {anchor.godsWay}</span>
      </p>
    </div>
  );
}
