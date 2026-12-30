// Shared step: the Ball · Blow · Next breath ring (Reset rep, SOS, Lock in, drill).
import { useEffect, useState } from 'react';

import ui from '../../components/ui.module.css';
import { config } from '../../content/load';
import { useReducedMotion } from '../../lib/useReducedMotion';

const steps = config.resetCue.steps;
const FALLBACK = { id: 'next', label: 'Next', seconds: 1 };
const WORDS: Record<string, string> = {
  ball: 'BALL IT UP',
  blow: 'BLOW IT OUT SLOW',
  next: 'NEXT',
};
const SCALE: Record<string, number> = { ball: 1.15, blow: 0.85, next: 1 };

/**
 * Which step the reset is on. While `looping` it moves itself on: ball (2 s) → blow (4 s) →
 * next (1 s), and round again. Otherwise it waits for `setActive` (his taps on Next).
 */
export function useBreath(looping: boolean): [number, (i: number) => void] {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!looping) return;
    const seconds = (steps[active] ?? FALLBACK).seconds;
    const t = setTimeout(() => setActive((active + 1) % steps.length), seconds * 1000);
    return () => clearTimeout(t);
  }, [active, looping]);
  return [active, setActive];
}

/** The ring for one step. Reduced motion: words only, no scaling. */
export function BreathRing({ active }: { active: number }) {
  const reduced = useReducedMotion();
  const step = steps[active] ?? FALLBACK;
  return (
    <div className={ui.ringWrap}>
      <div
        className={ui.ring}
        style={
          reduced
            ? undefined
            : { transform: `scale(${SCALE[step.id] ?? 1})`, transitionDuration: `${step.seconds}s` }
        }
      >
        <span className={ui.ringWord} aria-live="polite">
          {WORDS[step.id] ?? step.label.toUpperCase()}
        </span>
      </div>
    </div>
  );
}

/** The step names as plain words, the current one underlined. */
export function StepNames({ active }: { active: number }) {
  return (
    <ol className={ui.stepNames} aria-label="Reset steps">
      {steps.map((s, n) => (
        <li key={s.id} aria-current={n === active ? 'step' : undefined}>
          {s.label}
        </li>
      ))}
    </ol>
  );
}

/** Numbered rows with what to do at each step. `chips` swaps in the court or desk wording. */
export function ResetSteps({ active, chips }: { active: number; chips?: string[] }) {
  return (
    <ol className={ui.numbered}>
      {steps.map((s, n) => (
        <li key={s.id} aria-current={n === active ? 'step' : undefined}>
          <b>{n + 1}</b>
          <div>
            <strong>{s.label}</strong> · {chips?.[n] ?? s.chip}
          </div>
        </li>
      ))}
    </ol>
  );
}
