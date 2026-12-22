import { useEffect, useState } from 'react';

import { config } from '../content/load';
import { displayText, missingTextLine, verseLabel } from '../content/scripture';
import { isKept, toggleKept } from '../lib/journal';
import { sceneFor, type SceneImage } from '../lib/scenes';
import { Icon } from './Icon';
import { ImageCard } from './Scene';
import ui from './ui.module.css';

export function ChosenCard({ text, refs }: { text: string; refs: string }) {
  return (
    <ImageCard scene={sceneFor('today')} label="Chosen" size="tall">
      <p className={ui.kicker}>Chosen</p>
      <p className={ui.scripture}>{text}</p>
      <p className={ui.refs}>{refs}</p>
    </ImageCard>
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
      <Icon name={kept ? 'starFilled' : 'star'} size={20} />
      {kept ? 'Kept' : 'Keep'}
    </button>
  );
}

interface TruthProps {
  sourceId: string;
  text: string;
  verseRef: string;
  verseText: string;
  verseExcerpt?: string;
  scene?: SceneImage;
}

export function TruthCard({
  sourceId,
  text,
  verseRef,
  verseText,
  verseExcerpt,
  scene = sceneFor('truth'),
}: TruthProps) {
  const shown = displayText(verseText, verseExcerpt);
  return (
    <section className={ui.stack} aria-label="Truth">
      <ImageCard scene={scene}>
        <p className={ui.scripture}>{text}</p>
        <p className={ui.scriptureItalic}>
          {shown ?? missingTextLine(config.scripture.fallbackWhenTextMissing, verseRef)}
        </p>
        <p className={ui.refs}>{verseLabel(verseRef)}</p>
      </ImageCard>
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
    <section className={ui.card} aria-label="Verse">
      <p className={ui.scripture}>
        {shown ? `“${shown}”` : missingTextLine(config.scripture.fallbackWhenTextMissing, verseRef)}
      </p>
      <div className={ui.verseFoot}>
        <p className={ui.refs}>{verseLabel(verseRef)}</p>
        <KeepButton sourceId={sourceId} verseRef={verseRef} verseText={text} />
      </div>
    </section>
  );
}
