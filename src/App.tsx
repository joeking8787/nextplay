import type { ReactElement } from 'react';
import { Navigate, Route, Routes } from 'react-router';

import { Days } from './pages/Days';
import { DayPage } from './pages/DayPage';
import { Done } from './pages/Done';
import { Drill } from './pages/Drill';
import { Journal } from './pages/Journal';
import { Placeholder } from './pages/Placeholder';
import { PlayCard } from './pages/PlayCard';
import { ResetRep } from './pages/ResetRep';
import { Rough } from './pages/Rough';
import { Sos } from './pages/Sos';
import { Stones } from './pages/Stones';
import { Today } from './pages/Today';
import { routeStubs } from './routes';

// Screens built so far; every other route is still a placeholder.
const built: Record<string, ReactElement> = {
  '/': <Today />,
  '/day/:n': <DayPage />,
  '/day/:n/reset': <ResetRep />,
  '/day/:n/done': <Done />,
  '/days': <Days />,
  '/journal': <Journal />,
  '/sos': <Sos />,
  '/rough': <Rough />,
  '/stones': <Stones />,
  '/stones/drill': <Drill />,
  '/stones/play/:id': <PlayCard />,
};

export function App() {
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
