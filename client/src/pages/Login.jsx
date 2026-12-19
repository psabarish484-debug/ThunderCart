import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Alert from '../components/Alert.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>Welcome back</h1>
        <p className="muted">Log in to track orders and check out faster.</p>
        <Alert>{error}</Alert>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            required
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={update('password')}
            required
          />
        </label>

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="muted small">
          No account? <Link to="/register" className="text-link">Create one</Link>
        </p>

        <div className="demo-box">
          <p className="demo-title">Demo accounts</p>
          <button
            type="button"
            className="demo-fill"
            onClick={() => setForm({ email: 'jane@example.com', password: 'password123' })}
          >
            Customer · jane@example.com
          </button>
          <button
            type="button"
            className="demo-fill"
            onClick={() => setForm({ email: 'admin@thundercart.dev', password: 'admin123' })}
          >
            Admin · admin@thundercart.dev
          </button>
        </div>
      </form>
    </div>
  );
}
