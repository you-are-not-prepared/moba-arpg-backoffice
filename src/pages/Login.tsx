import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { IconDiamond } from '@tabler/icons-react';
import { ApiFailure } from '../api';
import { useAuth } from '../auth';

export function Login() {
  const { profile, login } = useAuth();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (profile) return <Navigate to="/" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !password) {
      setError('Enter your username or email and your password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await login(name.trim(), password);
    } catch (err) {
      setError(err instanceof ApiFailure ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <form className="card login-card" onSubmit={(e) => void submit(e)} noValidate>
        <div className="brand">
          <span className="brand-mark"><IconDiamond size={17} aria-hidden /></span>
          Backoffice
        </div>
        <p className="muted" style={{ margin: 0 }}>Log in with your game account. Only admins can use the backoffice.</p>
        <label>
          Username or email
          <input value={name} onChange={(e) => { setName(e.target.value); setError(null); }} autoComplete="username" autoFocus />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }}
            autoComplete="current-password" />
        </label>
        {error && <div className="error-box" role="alert">{error}</div>}
        <button type="submit" className="primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
    </div>
  );
}
