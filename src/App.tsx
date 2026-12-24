import { useEffect, type ReactElement } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router';

import { CarRide } from './pages/CarRide';
import { Days } from './pages/Days';
import { DayPage } from './pages/DayPage';
import { Done } from './pages/Done';
import { Drill } from './pages/Drill';
import { Huddle } from './pages/Huddle';
import { Install } from './pages/Install';
import { Journal } from './pages/Journal';
import { LockIn } from './pages/LockIn';
import { AthleteSetup, ParentSetup, Welcome } from './pages/Onboarding';
import { MyStones } from './pages/MyStones';
import { Placeholder } from './pages/Placeholder';
import { PlayCard } from './pages/PlayCard';
import { Reflect } from './pages/Reflect';
import { Reminders } from './pages/Reminders';
import { ResetRep } from './pages/ResetRep';
import { RestDay } from './pages/RestDay';
import { Rough } from './pages/Rough';
import { Settings } from './pages/Settings';
import { Sos } from './pages/Sos';
import { StoneDetail } from './pages/StoneDetail';
import { StoneMoment } from './pages/StoneMoment';
import { Stones } from './pages/Stones';
import { Today } from './pages/Today';
import { Videos } from './pages/Videos';
import { syncReminders } from './lib/push';
import { routeStubs } from './routes';

// Screens built so far; every other route is still a placeholder.
const built: Record<string, ReactElement> = {
  '/': <Today />,
  '/day/:n': <DayPage />,
  '/day/:n/stones': <StoneMoment />,
  '/day/:n/reset': <ResetRep />,
  '/day/:n/done': <Done />,
  '/days': <Days />,
  '/videos': <Videos />,
  '/journal': <Journal />,
  '/journal/stones': <MyStones />,
  '/stones/stone/:id': <StoneDetail />,
  '/sos': <Sos />,
  '/rough': <Rough />,
  '/stones': <Stones />,
  '/stones/drill': <Drill />,
  '/stones/play/:id': <PlayCard />,
  '/install': <Install />,
  '/welcome': <Welcome />,
  '/setup/parent': <ParentSetup />,
  '/setup/athlete': <AthleteSetup />,
  '/lockin/:kind': <LockIn />,
  '/reflect/:kind': <Reflect />,
  '/settings': <Settings />,
  '/reminders': <Reminders />,
  '/settings/car-ride': <CarRide />,
  '/rest/:date': <RestDay />,
  '/huddle': <Huddle />,
};

/** A new screen opens at its top, hero first. Going back keeps the browser's own position. */
function useScrollTop() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (type !== 'POP') document.documentElement.scrollTop = 0;
  }, [pathname, type]);
}

/** Keeps the sender's copy of the week up to date: on opening, moving screens and leaving. */
function useReminderSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    const sync = () => void syncReminders().catch(() => undefined);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [pathname]);
}

export function App() {
  useScrollTop();
  useReminderSync();
  return (
    <Routes>
      {routeStubs.map(({ path, screen }) => (
        <Route key={path} path={path} element={built[path] ?? <Placeholder screen={screen} />} />
      ))}
      <Route path="/reset" element={<Navigate to="/sos" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
