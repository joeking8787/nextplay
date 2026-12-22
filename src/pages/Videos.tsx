import { useState } from 'react';

import { ChosenCard } from '../components/Cards';
import { BottomBar } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { VideoPlayer } from '../components/VideoTile';
import { config } from '../content/load';
import { todayKey } from '../lib/dates';
import { chosenLineFor } from '../lib/phase1';
import { useOnline } from '../lib/useAsync';
import { useSettings } from '../lib/useSettings';
import { isPlayable } from '../lib/video';
import { videoWeeks, type LibraryVideo } from '../lib/videos';
import s from './Videos.module.css';

/** Every clip, playable any day. Nothing here is logged: no watched marks, no counts. */
export function Videos() {
  const settings = useSettings();
  const online = useOnline();
  const [playing, setPlaying] = useState<number>(); // one at a time
  if (!settings) return null;
  const chosen = chosenLineFor(settings, todayKey());
  return (
    <>
      <main className={`${ui.page} ${ui.pageTabs}`}>
        <h1 className={ui.title}>Videos</h1>
        <ChosenCard text={chosen.text} refs={chosen.refs} />
        <p className={ui.muted}>
          {online ? 'Real stories. Watch any one, any time.' : config.copy.offlineClip}
        </p>
        {videoWeeks.map((w) => (
          <section key={w.week} aria-labelledby={`videos-${w.week}`} className={s.week}>
            <h2 id={`videos-${w.week}`} className={s.weekTitle}>
              {w.title}
            </h2>
            {w.videos.map((v) => (
              <VideoCard
                key={v.day}
                video={v}
                online={online}
                playing={playing === v.day}
                onPlay={() => setPlaying(v.day)}
                onClose={() => setPlaying(undefined)}
              />
            ))}
          </section>
        ))}
      </main>
      <BottomBar />
    </>
  );
}

function VideoCard(p: {
  video: LibraryVideo;
  online: boolean;
  playing: boolean;
  onPlay: () => void;
  onClose: () => void;
}) {
  const { clip, title, caption, virtue } = p.video;
  const reviewed = isPlayable(clip);
  const heading = (
    <span className={s.heading}>
      <span className={ui.pill}>{virtue.name}</span>
      <strong className={s.name}>{title}</strong>
      {!reviewed && <span className={ui.muted}>{config.copy.clipComingSoon}</span>}
    </span>
  );
  const thumb = (
    <span className={s.thumb} aria-hidden="true">
      {reviewed && p.online && <span className={s.play}>▶</span>}
    </span>
  );
  return (
    <article className={ui.card} aria-label={title}>
      {p.playing ? (
        <>
          <VideoPlayer clip={clip} title={title} />
          <div className={s.row}>
            {heading}
            <button type="button" className={s.close} onClick={p.onClose} autoFocus>
              Close
            </button>
          </div>
        </>
      ) : reviewed && p.online ? (
        <button
          type="button"
          className={s.row}
          onClick={p.onPlay}
          aria-label={`Play ${title}. ${virtue.name}`}
        >
          {thumb}
          {heading}
        </button>
      ) : (
        <div className={s.row}>
          {thumb}
          {heading}
        </div>
      )}
      <p className={s.caption}>{caption}</p>
      <p className={s.virtue}>
        <b>{virtue.name}:</b> {virtue.line}
      </p>
    </article>
  );
}
