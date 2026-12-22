import { useState } from 'react';

import { config } from '../content/load';
import type { Clip } from '../content/schema';
import { useOnline } from '../lib/useAsync';
import { embedUrl } from '../lib/video';
import ui from './ui.module.css';

/** Click-to-load facade: no third-party request until he taps play. */
export function VideoTile({ clip, title }: { clip: Clip | null; title: string }) {
  const online = useOnline();
  const [playing, setPlaying] = useState(false);
  const playable = clip !== null && (clip.reviewed || !config.video.onlyReviewed);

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
  return (
    <button
      type="button"
      className={ui.video}
      onClick={() => setPlaying(true)}
      aria-label={`Play ${title}`}
    >
      <span className={ui.play} aria-hidden="true">
        ▶
      </span>
      <span className={ui.videoLabel}>YouTube · tap to play</span>
    </button>
  );
}
