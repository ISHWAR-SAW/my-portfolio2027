import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { api } from '../api.js';

export default function AdminLogin({ onAuthenticated }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Super Admin');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onAuthenticated(role);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="adm-login-wrap">
      <div className="adm-login-card">
        <div className="adm-login-brand">
          <span className="adm-logo-badge">
            <ShieldCheck size={16} />
          </span>
          <div>
            <span className="adm-mono adm-muted">IS // CONTROL PLANE</span>
            <h1>Admin Sign In</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="adm-form">
          <label>
            <span>Email Address</span>
            <input
              type="email"
              placeholder="admin@ishwarsaw.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <label>
            <span>Session RBAC Role</span>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="Super Admin">Super Admin</option>
              <option value="Editor">Editor</option>
              <option value="Reviewer">Reviewer</option>
            </select>
          </label>

          {error && <p className="adm-error">{error}</p>}

          <button type="submit" className="adm-btn-primary" disabled={busy}>
            <Lock size={14} />
            <span>{busy ? 'Authenticating…' : 'Sign In to Console'}</span>
          </button>
        </form>

        <p className="adm-login-note">
          Protected by HttpOnly session cookies &amp; server-side credentials in{' '}
          <code>server/.env</code>.
        </p>
      </div>
    </div>
  );
}
