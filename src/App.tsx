import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './auth';
import { Layout } from './components/Layout';
import { Builds } from './pages/Builds';
import { ComingSoon } from './pages/ComingSoon';
import { Heroes } from './pages/Heroes';
import { Login } from './pages/Login';
import { MatchDetail } from './pages/MatchDetail';
import { Matches } from './pages/Matches';
import { Overview } from './pages/Overview';
import { PlayerDetail } from './pages/PlayerDetail';
import { Players } from './pages/Players';

// Everything except the login page needs a logged-in admin.
function RequireAdmin() {
  const { profile, checking } = useAuth();
  if (checking) return <div className="empty">Loading…</div>;
  return profile ? <Outlet /> : <Navigate to="/login" replace />;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<RequireAdmin />}>
            <Route element={<Layout />}>
              <Route index element={<Overview />} />
              <Route path="players" element={<Players />} />
              <Route path="players/:id" element={<PlayerDetail />} />
              <Route path="matches" element={<Matches />} />
              <Route path="matches/:id" element={<MatchDetail />} />
              <Route path="heroes" element={<Heroes />} />
              <Route path="builds" element={<Builds />} />
              <Route path="flagged" element={<ComingSoon title="Flagged" />} />
              <Route path="servers" element={<ComingSoon title="Servers" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
