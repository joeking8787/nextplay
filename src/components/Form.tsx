// Small shared form pieces: chip picker, − n + stepper, schedule fields.
import type { ReactNode } from 'react';

import ui from './ui.module.css';

export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
  multi,
}: {
  options: readonly T[] | readonly { value: T; label: string }[];
  value: T | readonly T[] | undefined;
  onChange: (v: T) => void;
  label: string;
  multi?: boolean;
}) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const on = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <div role="group" aria-label={label} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          className={ui.option}
          aria-pressed={on(o.value)}
          data-multi={multi ? '' : undefined}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  aside,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
  aside?: ReactNode;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <button
        type="button"
        className={ui.round}
        aria-label={`Less ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        −
      </button>
      <output
        aria-label={label}
        style={{ font: '700 32px var(--font-display)', minWidth: 32, textAlign: 'center' }}
      >
        {value}
      </output>
      <button
        type="button"
        className={ui.round}
        aria-label={`More ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        +
      </button>
      {aside}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span className={ui.cardLabel}>{label}</span>
      {children}
    </label>
  );
}
