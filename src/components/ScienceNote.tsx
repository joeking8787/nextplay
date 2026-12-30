import { config } from '../content/load';
import ui from './ui.module.css';

/** "Why this works": closed until he taps it. */
export function ScienceNote({ ids }: { ids: string[] }) {
  const notes = (config.scienceNotes ?? []).filter((s) => ids.includes(s.id));
  if (notes.length === 0) return null;
  return (
    <details className={ui.science}>
      <summary>{config.copy.scienceTitle}</summary>
      {notes.map((s) => (
        <p key={s.id} className={ui.muted}>
          <strong>{s.title}.</strong> {s.body}
        </p>
      ))}
    </details>
  );
}
