import { NavLink, useNavigate } from 'react-router';

import { config } from '../content/load';
import ui from './ui.module.css';

export function BackButton({ to, label = 'Back' }: { to?: string; label?: string }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className={ui.round}
      aria-label={label}
      onClick={() => (to ? navigate(to) : navigate(-1))}
    >
      ←
    </button>
  );
}

const TABS = [
  ['/', 'Today'],
  ['/days', 'Days'],
  ['/videos', 'Videos'],
  ['/stones', 'Stones'],
  ['/journal', 'Journal'],
] as const;

/** Reset now (Today only) and the tab bar, fixed at the bottom. */
export function BottomBar({ resetNow = false }: { resetNow?: boolean }) {
  return (
    <div className={ui.bottom}>
      {resetNow && (
        <NavLink to="/sos" className={ui.resetNow}>
          <strong>Reset now</strong>
          <span>{config.resetCue.short}</span>
        </NavLink>
      )}
      <nav className={ui.tabs} aria-label="Tabs">
        {TABS.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) => `${ui.tab} ${isActive ? ui.tabActive : ''}`}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
