// Shared step: the Ball · Blow · Next breath ring (Reset rep, later Lock in, SOS, drill).
import { useEffect, useState } from 'react';

import { useReducedMotion } from '../../lib/useReducedMotion';

import { config } from '../../content/load';
import ui from '../../components/ui.module.css';

const steps = config.resetCue.steps;
const FALLBACK = { id: 'next', label: 'Next', seconds: 1 };
const WORDS: Record<string, string> = {
  ball: 'BALL IT UP',
  blow: 'BLOW IT OUT SLOW',
  next: 'NEXT',
};
const SCALE: Record<string, number> = { ball: 1.25, blow: 0.8, next: 1 };

/** Cycles ball (2 s) → blow (4 s) → next (1 s) and loops. Reduced motion: words only, no scaling. */
export function BreathRing({ onStep }: { onStep?: (i: number) => void }) {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const step = steps[i] ?? FALLBACK;
  useEffect(() => {
    onStep?.(i);
    const t = setTimeout(() => setI((i + 1) % steps.length), step.seconds * 1000);
    return () => clearTimeout(t);
  }, [i, step.seconds, onStep]);
  const word = WORDS[step.id] ?? step.label.toUpperCase();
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
          {word}
        </span>
      </div>
    </div>
  );
}

export function ResetSteps({ active }: { active: number }) {
  return (
    <ol className={ui.steps}>
      {steps.map((s, n) => (
        <li key={s.id} className={`${ui.step} ${n === active ? ui.stepActive : ''}`}>
          <b>{n + 1}</b>
          <span>
            <strong>{s.label}</strong> · {s.chip}
          </span>
        </li>
      ))}
    </ol>
  );
}
