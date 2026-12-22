import { useState } from 'react';

import { ChosenCard } from '../components/Cards';
import { BottomBar } from '../components/Chrome';
import { Chips } from '../components/Form';
import { StoneIcon } from '../components/Stones';
import ui from '../components/ui.module.css';
import { VideoPlayer, VideoPoster } from '../components/VideoTile';
import { config } from '../content/load';
import { todayKey } from '../lib/dates';
import { chosenLineFor } from '../lib/phase1';
import { useOnline } from '../lib/useAsync';
import { useSettings } from '../lib/useSettings';
import { videoWeeks, type LibraryVideo } from '../lib/videos';
import s from './Videos.module.css';

/** "GET BACK UP" → "Get back up" */
const sentence = (t: string) => t.charAt(0) + t.slice(1).toLowerCase();

const FILTERS = [
  { value: 'all', label: 'All' },
  ...videoWeeks.map((w) => ({ value: String(w.week), label: sentence(w.title) })),
];

/** Every clip, playable any day. Nothing here is logged: no watched marks, no counts. */
export function Videos() {
  const settings = useSettings();
  const online = useOnline();
  const [week, setWeek] = useState('all');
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
        <Chips
          label="Week"
          className={s.filters}
          options={FILTERS}
          value={week}
          onChange={(w) => {
            setWeek(w);
            setPlaying(undefined);
          }}
        />
        {videoWeeks
          .filter((w) => week === 'all' || week === String(w.week))
          .map((w) => (
            <section key={w.week} aria-labelledby={`videos-${w.week}`} className={s.week}>
              <h2 id={`videos-${w.week}`} className={ui.heading}>
                Week {w.week} · {sentence(w.title)}
              </h2>
              {w.videos.map((v) => (
                <VideoCard
                  key={v.day}
                  video={v}
                  playing={playing === v.day && online}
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

function VideoCard({
  video: { clip, day, title, caption, virtue, stone, scene },
  playing,
  onPlay,
  onClose,
}: {
  video: LibraryVideo;
  playing: boolean;
  onPlay: () => void;
  onClose: () => void;
}) {
  const tag = stone ? (
    <span className={ui.pill}>
      <StoneIcon size={14} />
      {virtue.name}
    </span>
  ) : (
    <span className={`${ui.pill} ${ui.pillOutline}`}>Day {day}</span>
  );
  return (
    <article className={s.item} aria-label={title}>
      {playing ? (
        <VideoPlayer clip={clip} title={title} />
      ) : (
        <VideoPoster clip={clip} title={title} scene={scene} onPlay={onPlay} />
      )}
      <div className={s.playing}>
        {tag}
        {playing && (
          <button type="button" className={`${ui.chip} ${s.close}`} onClick={onClose} autoFocus>
            Close
          </button>
        )}
      </div>
      <h3 className={ui.strong}>{title}</h3>
      <p className={ui.muted}>{caption}</p>
      <p className={ui.small}>
        <b>{virtue.name}:</b> {virtue.line}
      </p>
    </article>
  );
}
