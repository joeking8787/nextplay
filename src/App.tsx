import { Navigate, Route, Routes } from 'react-router';

import { Placeholder } from './pages/Placeholder';
import { routeStubs } from './routes';

export function App() {
  return (
    <Routes>
      {routeStubs.map(({ path, screen }) => (
        <Route key={path} path={path} element={<Placeholder screen={screen} />} />
      ))}
      <Route path="/reset" element={<Navigate to="/sos" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
