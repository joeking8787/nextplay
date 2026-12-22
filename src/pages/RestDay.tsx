// Season rest day (#/rest/:date): the Hear God Speak template from phase2.restDays, kept cards first.
import { Navigate, useParams } from 'react-router';

import { BackButton } from '../components/Chrome';
import ui from '../components/ui.module.css';
import { phase2 } from '../content/load';
import { todayKey } from '../lib/dates';
import { restPageFor } from '../lib/season';
import { useAsync } from '../lib/useAsync';
import { HearGodSpeak } from './DayPage';

export function RestDay() {
  const date = useParams().date ?? '';
  const today = todayKey();
  const [pick] = useAsync(() => restPageFor(today));
  if (date !== today) return <Navigate to="/" replace />;
  if (!pick) return null;
  const kept = pick.kind === 'kept' ? pick.card : undefined;
  const page = kept ? phase2.keptRestPage : pick.kind === 'rest' ? pick.day : undefined;
  if (!page) return null;
  const header = (
    <>
      <div className={ui.topBar}>
        <BackButton to="/" />
      </div>
      <p className={ui.kicker}>
        {phase2.dayTypes.rest.title} · {phase2.dayTypes.rest.minutes} min
      </p>
      <h1 className={ui.title}>{page.title}</h1>
    </>
  );
  return (
    <HearGodSpeak
      header={header}
      sourceId={kept ? kept.sourceId : pick.kind === 'rest' ? pick.day.id : ''}
      verseRef={kept ? kept.verseRef : pick.kind === 'rest' ? pick.day.verse.ref : ''}
      verseText={kept ? kept.verseText : pick.kind === 'rest' ? pick.day.verse.text : ''}
      plainWords={kept ? kept.ownWords : pick.kind === 'rest' ? pick.day.plainWords : undefined}
      prompt={page.prompt}
      quickTaps={page.quickTaps}
      journal={{ dayKey: `rest-${date}`, type: 'rest' }}
      next="/"
    />
  );
}
