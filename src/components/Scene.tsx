// Everything that shows a scene image: hero header, image card, thumb row.
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import type { SceneImage } from '../lib/scenes';
import { BackButton } from './Chrome';
import { Icon } from './Icon';
import ui from './ui.module.css';

/** `decorative` for images inside a labelled control. */
export function SceneImg({
  scene,
  decorative = false,
  className = ui.sceneImg,
}: {
  scene: SceneImage;
  decorative?: boolean;
  className?: string;
}) {
  return (
    <img
      src={scene.src}
      alt={decorative ? '' : scene.alt}
      className={className}
      style={{ objectPosition: scene.position }}
      decoding="async"
    />
  );
}

export function Hero({
  scene,
  title,
  kicker,
  subtitle,
  back,
  tall = false,
  children,
}: {
  scene: SceneImage;
  title: string;
  kicker?: string;
  subtitle?: string;
  back?: { to?: string; label?: string };
  tall?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className={`${ui.hero} ${tall ? ui.heroTall : ''}`}>
      <SceneImg scene={scene} />
      <div className={ui.heroBar}>{back && <BackButton {...back} />}</div>
      <div className={ui.heroText}>
        {kicker && <p className={ui.kicker}>{kicker}</p>}
        <h1 className={ui.title}>{title}</h1>
        {subtitle && <p className={ui.muted}>{subtitle}</p>}
        {children}
      </div>
    </header>
  );
}

/** A wide strip of a scene, for steps that have no picture of their own. */
export function Banner({ scene }: { scene: SceneImage }) {
  return (
    <div className={ui.banner}>
      <SceneImg scene={scene} decorative />
    </div>
  );
}

/** Scene behind, text at the bottom on a scrim. `to` makes the whole card a link. */
export function ImageCard({
  scene,
  label,
  to,
  size = 'normal',
  className = '',
  children,
}: {
  scene: SceneImage;
  /** Accessible name of the card when it isn't a link. */
  label?: string;
  to?: string;
  size?: 'normal' | 'tall' | 'short';
  className?: string;
  children: ReactNode;
}) {
  const cls = [
    ui.imageCard,
    size === 'tall' ? ui.imageTall : size === 'short' ? ui.imageShort : '',
    className,
  ].join(' ');
  const body = (
    <>
      <SceneImg scene={scene} decorative={!!to || size === 'short'} />
      <div className={ui.imageText}>{children}</div>
    </>
  );
  return to ? (
    <Link to={to} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls} role={label ? 'region' : undefined} aria-label={label}>
      {body}
    </div>
  );
}

/** A row with a title and one line of context; with `scene` it's a thumb row. */
export function Row({
  title,
  sub,
  to,
  scene,
  end = 'chevron',
  endLabel,
  display = false,
  onClick,
}: {
  title: string;
  sub?: ReactNode;
  to?: string;
  scene?: SceneImage;
  end?: 'chevron' | 'lock' | 'done';
  endLabel?: string;
  /** Title in Barlow Condensed (play names). */
  display?: boolean;
  onClick?: () => void;
}) {
  const body = (
    <>
      {scene && <SceneImg scene={scene} decorative className={ui.thumb} />}
      <span className={ui.rowText}>
        <span className={`${ui.rowTitle} ${display ? ui.rowTitleDisplay : ''}`}>{title}</span>
        {sub && <span className={ui.rowSub}>{sub}</span>}
      </span>
      <span className={`${ui.rowEnd} ${end === 'done' ? ui.rowDone : ''}`}>
        <Icon name={end === 'done' ? 'check' : end} size={20} />
        {end === 'done' ? 'done' : endLabel && <span className={ui.srOnly}>{endLabel}</span>}
      </span>
    </>
  );
  return to ? (
    <Link to={to} className={ui.row} onClick={onClick}>
      {body}
    </Link>
  ) : (
    <div className={ui.row}>{body}</div>
  );
}
