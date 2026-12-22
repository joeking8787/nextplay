import { useState } from 'react';

import { config } from '../content/load';
import { todayKey } from '../lib/dates';
import { addEntry } from '../lib/journal';
import ui from './ui.module.css';

/** The Write a line sheet: one private line, saved to his journal. */
export function WriteLineSheet({
  dayKey,
  type,
  prompt,
  onClose,
}: {
  dayKey: string;
  type: 'inspiration' | 'free';
  prompt?: string;
  onClose: () => void;
}) {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const save = async () => {
    if (!text.trim()) return;
    await addEntry({
      dayKey,
      date: todayKey(),
      type,
      prompt: prompt ?? '',
      text: text.trim().slice(0, 2000),
      lionBear: false,
    });
    setSaved(true);
  };
  return (
    <div className={ui.sheetBackdrop} onClick={onClose}>
      <div
        className={ui.sheet}
        role="dialog"
        aria-modal="true"
        aria-label="Write a line"
        onClick={(e) => e.stopPropagation()}
      >
        <label htmlFor="line" className={ui.strong}>
          {prompt ?? 'Write a line'}
        </label>
        <input
          id="line"
          className={ui.input}
          value={text}
          maxLength={2000}
          autoFocus
          onChange={(e) => {
            setText(e.target.value);
            setSaved(false);
          }}
        />
        {saved && <p className={ui.saved}>{config.copy.journalPrivacy}</p>}
        <div className={ui.btnRow}>
          <button type="button" className={ui.btn} onClick={onClose}>
            Close
          </button>
          <button type="button" className={ui.btnPrimary} onClick={() => void save()}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
