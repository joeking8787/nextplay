// Small shared form pieces: chip picker, − n + stepper, schedule fields.
import type { ReactNode } from 'react';

import { Icon } from './Icon';
import ui from './ui.module.css';

export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
  multi,
  className = '',
}: {
  options: readonly (T | { value: T; label: string })[];
  value: T | readonly T[] | undefined;
  onChange: (v: T) => void;
  label: string;
  multi?: boolean;
  className?: string;
}) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const on = (v: T) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <div role="group" aria-label={label} className={`${ui.chips} ${className}`}>
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          className={ui.chip}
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
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className={ui.stepper}>
      <button
        type="button"
        className={ui.step}
        aria-label={`Less ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Icon name="minus" />
      </button>
      <output aria-label={label}>{value}</output>
      <button
        type="button"
        className={ui.step}
        aria-label={`More ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className={ui.field}>
      <span className={ui.cardLabel}>{label}</span>
      {children}
    </label>
  );
}
