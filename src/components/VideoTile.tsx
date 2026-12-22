import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { config } from '../content/load';
import type { Clip } from '../content/schema';
import { sceneFor, type SceneImage } from '../lib/scenes';
import { useOnline } from '../lib/useAsync';
import { clipLength, embedUrl, isPlayable } from '../lib/video';
import { Icon } from './Icon';
import { SceneImg } from './Scene';
import ui from './ui.module.css';

/** The YouTube player. Render it only after a tap, for a playable clip. */
export function VideoPlayer({ clip, title }: { clip: Clip; title: string }) {
  return (
    <div className={ui.video}>
      <iframe
        src={embedUrl(clip)}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}

/**
 * The 16:9 picture before he taps play: a local scene, never a YouTube thumbnail.
 * Offline or unreviewed, the same box says so instead of offering play.
 */
export function VideoPoster({
  clip,
  title,
  scene = sceneFor('inspire'),
  onPlay,
}: {
  clip: Clip | null;
  title: string;
  scene?: SceneImage;
  onPlay: () => void;
}) {
  const online = useOnline();
  if (!clip || !isPlayable(clip) || !online) {
    return (
      <div className={ui.video}>
        <SceneImg scene={scene} decorative />
        <p className={ui.videoMsg}>
          {!clip || !isPlayable(clip) ? config.copy.clipComingSoon : config.copy.offlineClip}
        </p>
      </div>
    );
  }
  const length = clipLength(clip);
  return (
    <button
      type="button"
      className={ui.video}
      onClick={onPlay}
      aria-label={`Play ${title}${length ? `, length ${length}` : ''}`}
    >
      <SceneImg scene={scene} decorative />
      <PlayDisc length={length} />
    </button>
  );
}

function PlayDisc({ length }: { length?: string }) {
  return (
    <>
      <span className={ui.play}>
        <Icon name="play" size={26} />
      </span>
      {length && <span className={ui.length}>{length}</span>}
    </>
  );
}

/** Click-to-load facade: no third-party request until he taps play. */
export function VideoTile(p: { clip: Clip | null; title: string; scene?: SceneImage }) {
  const [playing, setPlaying] = useState(false);
  const online = useOnline();
  if (playing && online && p.clip && isPlayable(p.clip))
    return <VideoPlayer clip={p.clip} title={p.title} />;
  return <VideoPoster {...p} onPlay={() => setPlaying(true)} />;
}

/** The video card as a link to its day page (Today). Nothing plays here. */
export function VideoLinkCard({
  clip,
  title,
  sub,
  scene,
  to,
}: {
  clip: Clip | null;
  title: string;
  sub: ReactNode;
  scene: SceneImage;
  to: string;
}) {
  return (
    <Link to={to} className={ui.videoCard}>
      <span className={ui.video}>
        <SceneImg scene={scene} decorative />
        <PlayDisc length={clip ? clipLength(clip) : undefined} />
      </span>
      <span className={ui.strong}>{title}</span>
      <span className={ui.small}>{sub}</span>
    </Link>
  );
}
