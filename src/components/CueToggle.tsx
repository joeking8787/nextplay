import { config } from '../content/load';
import type { Cue } from '../lib/cues';
import { Chips } from './Form';
import ui from './ui.module.css';

/** Court or Desk (silent). The choice lives on the screen only and is never saved. */
export function CueToggle({ cue, onChange }: { cue: Cue; onChange: (c: Cue) => void }) {
  const c = config.resetCue.contexts;
  if (!c) return null;
  return (
    <Chips
      label="Where"
      className={ui.chipsCenter}
      options={[
        { value: 'court', label: c.court.label },
        { value: 'desk', label: c.desk.label },
      ]}
      value={cue}
      onChange={onChange}
    />
  );
}
