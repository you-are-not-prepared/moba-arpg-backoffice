import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './auth';
import { Layout } from './components/Layout';
import { ComingSoon } from './pages/ComingSoon';
import { Login } from './pages/Login';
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
              <Route path="matches" element={<ComingSoon title="Matches" />} />
              <Route path="heroes" element={<ComingSoon title="Heroes" />} />
              <Route path="builds" element={<ComingSoon title="Builds" />} />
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
