import type { ReactElement } from 'react';
import { Navigate, Route, Routes } from 'react-router';

import { Days } from './pages/Days';
import { DayPage } from './pages/DayPage';
import { Done } from './pages/Done';
import { Journal } from './pages/Journal';
import { Placeholder } from './pages/Placeholder';
import { ResetRep } from './pages/ResetRep';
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
