import { useEffect, useState } from 'react';

import { config } from '../content/load';
import { displayText, missingTextLine, verseLabel } from '../content/scripture';
import { isKept, toggleKept } from '../lib/journal';
import ui from './ui.module.css';

export function ChosenCard({ text, refs }: { text: string; refs: string }) {
  return (
    <section className={ui.card} aria-label="Chosen">
      <p className={ui.cardLabel}>Chosen</p>
      <p className={ui.cardText}>{text}</p>
      <p className={ui.refs}>{refs}</p>
    </section>
  );
}

interface KeepProps {
  sourceId: string;
  verseRef: string;
  /** Exact BSB text kept: the excerpt when the card shows one. */
  verseText: string;
}

export function KeepButton({ sourceId, verseRef, verseText }: KeepProps) {
  const [kept, setKept] = useState(false);
  useEffect(() => {
    let live = true;
    isKept(sourceId)
      .then((k) => live && setKept(k))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [sourceId]);
  return (
    <button
      type="button"
      className={ui.keep}
      aria-pressed={kept}
      aria-label={kept ? 'Kept card' : 'Keep card'}
      onClick={() => void toggleKept({ sourceId, verseRef, verseText }).then(setKept)}
    >
      {kept ? '★ Kept' : '☆ Keep'}
    </button>
  );
}

interface TruthProps {
  sourceId: string;
  text: string;
  verseRef: string;
  verseText: string;
  verseExcerpt?: string;
}

export function TruthCard({ sourceId, text, verseRef, verseText, verseExcerpt }: TruthProps) {
  const shown = displayText(verseText, verseExcerpt);
  return (
    <section className={ui.truth} aria-label="Truth">
      <div className={ui.truthBody}>
        <p className={ui.truthLine}>{text}</p>
        <p className={ui.truthVerse}>
          {shown ?? missingTextLine(config.scripture.fallbackWhenTextMissing, verseRef)}
        </p>
        <p className={ui.truthRef}>{verseLabel(verseRef)}</p>
      </div>
      <KeepButton sourceId={sourceId} verseRef={verseRef} verseText={verseExcerpt ?? verseText} />
    </section>
  );
}

export function VerseCard({
  sourceId,
  verseRef,
  text,
}: {
  sourceId: string;
  verseRef: string;
  text: string;
}) {
  const shown = displayText(text);
  return (
    <section className={ui.verseCard} aria-label="Verse">
      <p className={ui.verseText}>
        {shown ? `“${shown}”` : missingTextLine(config.scripture.fallbackWhenTextMissing, verseRef)}
      </p>
      <div className={ui.verseFoot}>
        <p className={ui.refs}>{verseLabel(verseRef)}</p>
        <KeepButton sourceId={sourceId} verseRef={verseRef} verseText={text} />
      </div>
    </section>
  );
}
