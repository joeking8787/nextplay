import { useState } from 'react';

import { config } from '../content/load';
import type { Clip } from '../content/schema';
import { useOnline } from '../lib/useAsync';
import { embedUrl, thumbnailUrl } from '../lib/video';
import ui from './ui.module.css';

/** YouTube thumbnail first; the player opens in the same tile when he taps play. */
export function VideoTile({ clip, title }: { clip: Clip; title: string }) {
  const online = useOnline();
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const tile = clip.format === 'short' ? `${ui.video} ${ui.videoShort}` : ui.video;
  const playable = clip.reviewed || !config.video.onlyReviewed;

  if (!playable || !online) {
    return (
      <div className={ui.video} role="img" aria-label="Video not available">
        <p className={ui.videoMsg}>
          {!playable ? config.copy.clipComingSoon : config.copy.offlineClip}
        </p>
      </div>
    );
  }
  if (playing) {
    return (
      <div className={tile}>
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
  return (
    <button
      type="button"
      className={tile}
      onClick={() => setPlaying(true)}
      aria-label={`Play ${title}`}
    >
      {!thumbFailed && (
        <img
          src={thumbnailUrl(clip)}
          alt=""
          className={ui.thumb}
          referrerPolicy="no-referrer"
          onError={() => setThumbFailed(true)}
        />
      )}
      <span className={ui.play} aria-hidden="true">
        ▶
      </span>
      <span className={ui.videoLabel}>YouTube · tap to play</span>
    </button>
  );
}
