import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';

import { Icon, type IconName } from './Icon';
import ui from './ui.module.css';

export function BackButton({
  to,
  label = 'Back',
  icon = 'back',
}: {
  to?: string;
  label?: string;
  icon?: 'back' | 'close';
}) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className={ui.round}
      aria-label={label}
      onClick={() => (to ? navigate(to) : navigate(-1))}
    >
      <Icon name={icon} />
    </button>
  );
}

const TABS: readonly [string, string, IconName][] = [
  ['/', 'Today', 'today'],
  ['/days', 'Days', 'days'],
  ['/videos', 'Videos', 'videos'],
  ['/stones', 'Stones', 'stones'],
  ['/journal', 'Journal', 'journal'],
];

/** The floating Reset pill (one tap to SOS) and the tab bar, fixed at the bottom. */
export function BottomBar() {
  return (
    <div className={ui.bottom}>
      <Link to="/sos" className={ui.reset}>
        <Icon name="breath" />
        Reset
      </Link>
      <nav className={ui.tabs} aria-label="Tabs">
        {TABS.map(([to, label, icon]) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) => `${ui.tab} ${isActive ? ui.tabActive : ''}`}
          >
            <span className={ui.tabIcon}>
              <Icon name={icon} />
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

/** Top of every step of a day: close, "Day 1 · …", "n of 6" and the progress bar. */
export function StepHeader({
  step,
  total,
  children,
}: {
  step: number;
  total: number;
  children: ReactNode;
}) {
  return (
    <div className={ui.stepHead}>
      <div className={ui.stepLine}>
        <BackButton to="/" label="Close" icon="close" />
        <p>{children}</p>
        <span>
          {step} of {total}
        </span>
      </div>
      <div className={ui.segs} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < step ? ui.segOn : ''} />
        ))}
      </div>
    </div>
  );
}

/** How far through the days we are. It follows the calendar, so it can't show a gap. */
export function DayDots({ day, total }: { day: number; total: number }) {
  return (
    <div className={ui.dots} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={i < day ? ui.dotOn : ''} />
      ))}
    </div>
  );
}
