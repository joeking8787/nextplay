// Season rest day (#/rest/:date): the Hear God Speak template from phase2.restDays, kept cards first.
import { Link, Navigate, useParams } from 'react-router';

import { BackButton } from '../components/Chrome';
import { VerseCard } from '../components/Cards';
import ui from '../components/ui.module.css';
import { phase2 } from '../content/load';
import { todayKey } from '../lib/dates';
import { restPageFor, type RestPick } from '../lib/season';
import { useAsync } from '../lib/useAsync';
import { AnswerFields, PlainWords, useAnswer } from './DayPage';

export function RestDay() {
  const date = useParams().date ?? '';
  const today = todayKey();
  const [pick] = useAsync(() => restPageFor(today));
  if (date !== today) return <Navigate to="/" replace />;
  if (!pick) return null;
  return <RestPage date={date} pick={pick} />;
}

function RestPage({ date, pick }: { date: string; pick: RestPick }) {
  const page = pick.kind === 'kept' ? phase2.keptRestPage : pick.day;
  const verse =
    pick.kind === 'kept'
      ? {
          sourceId: pick.card.sourceId,
          verseRef: pick.card.verseRef,
          text: pick.card.verseText,
          plainWords: pick.card.ownWords,
        }
      : {
          sourceId: pick.day.id,
          verseRef: pick.day.verse.ref,
          text: pick.day.verse.text,
          plainWords: pick.day.plainWords,
        };
  const answer = useAnswer({ dayKey: `rest-${date}`, type: 'rest', prompt: page.prompt });
  return (
    <main className={ui.page}>
      <div className={ui.topBar}>
        <BackButton to="/" />
      </div>
      <p className={ui.kicker}>
        {phase2.dayTypes.rest.title} · {phase2.dayTypes.rest.minutes} min
      </p>
      <h1 className={ui.title}>{page.title}</h1>
      <VerseCard sourceId={verse.sourceId} verseRef={verse.verseRef} text={verse.text} />
      {verse.plainWords && <PlainWords text={verse.plainWords} />}
      <h2 className={ui.prompt}>{page.prompt}</h2>
      <AnswerFields quickTaps={page.quickTaps} answer={answer} />
      <div className={ui.footer}>
        <Link to="/" className={ui.btnPrimary}>
          Next play
        </Link>
      </div>
    </main>
  );
}
