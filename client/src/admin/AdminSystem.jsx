import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, RefreshCw, Search, Shield } from 'lucide-react';
import { api } from '../api.js';

/* ============================================================
   SETTINGS MODULE (/admin/settings) — REAL PORTFOLIO & SESSION
   ============================================================ */
export function AdminSettings({ data, setData, onActionToast }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState('General');
  const [saving, setSaving] = useState(false);

  const profile = data?.profile || {};

  async function saveGeneral(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      if (res?.data) setData(res.data);
      onActionToast?.('Settings saved to MongoDB');
    } catch (err) {
      onActionToast?.(`Save note: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">SYSTEM CONFIGURATION</span>
          <h1>Settings</h1>
        </div>
      </div>

      <div className="adm-tabs">
        {['General', 'Security', 'Shortcuts'].map((t) => (
          <button
            key={t}
            type="button"
            className={`adm-tab-btn ${tab === t ? 'is-active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <article className="adm-card">
        {tab === 'General' && (
          <form onSubmit={saveGeneral} className="adm-form">
            <label>
              <span>Portfolio Owner Name</span>
              <input
                value={profile.name || ''}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, name: e.target.value },
                  }))
                }
              />
            </label>
            <label>
              <span>Public Location</span>
              <input
                value={profile.location || ''}
                onChange={(e) =>
                  setData((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, location: e.target.value },
                  }))
                }
              />
            </label>
            <div>
              <button type="submit" className="adm-btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save General Settings'}
              </button>
            </div>
          </form>
        )}

        {tab === 'Security' && (
          <div className="adm-form">
            <div className="adm-list-row">
              <div>
                <strong>Session Authentication</strong>
                <span className="adm-muted">
                  HttpOnly cookie (`ishwar.sid`) backed by MongoDB session store
                </span>
              </div>
              <span className="adm-status-pill is-active">
                <Shield size={12} /> Active
              </span>
            </div>
            <div className="adm-list-row">
              <div>
                <strong>Inactivity Auto-Logout</strong>
                <span className="adm-muted">30-minute idle timeout enforced on Admin Console</span>
              </div>
              <span className="adm-mono adm-muted">30m TTL</span>
            </div>
            <div className="adm-toolbar">
              <button
                type="button"
                className="adm-btn-outline"
                onClick={() => navigate('/admin/users')}
              >
                Manage Admin &amp; Team Accounts →
              </button>
            </div>
          </div>
        )}

        {tab === 'Shortcuts' && (
          <div className="adm-list-stack">
            <div className="adm-list-row">
              <div>
                <strong>Global Command Search</strong>
                <span className="adm-muted">Jump to any Admin module</span>
              </div>
              <span className="adm-mono">Ctrl + K / Cmd + K</span>
            </div>
            <div className="adm-list-row">
              <div>
                <strong>Close Drawers / Modals</strong>
                <span className="adm-muted">Dismiss open drawers or search palette</span>
              </div>
              <span className="adm-mono">Esc</span>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}

/* ============================================================
   HELP & SUPPORT MODULE (/admin/support) — LIVE DIAGNOSTICS
   ============================================================ */
export function AdminSupport() {
  const [status, setStatus] = useState({ api: 'Checking…', db: 'Checking…', latency: null });
  const [kbQuery, setKbQuery] = useState('');

  async function runDiagnostics() {
    const t0 = performance.now();
    try {
      await api('/api/auth/me');
      const ms = Math.round(performance.now() - t0);
      setStatus({ api: 'Online', db: 'Connected (MongoDB)', latency: `${ms} ms` });
    } catch {
      setStatus({ api: 'Offline / Auth Required', db: 'Unavailable', latency: '—' });
    }
  }

  useEffect(() => {
    runDiagnostics();
  }, []);

  const guideItems = [
    'Edit Name, Headline, Bio, LinkedIn, GitHub, and upload PDF Resume in Profile & Resume.',
    'Upload Project screenshots and toggle Public/Draft visibility in Projects.',
    'Upload Certificate scans and generate Verification IDs in Certificates.',
    'View and reply to visitor inquiries in Messages.',
    'Add or remove Admin/Team accounts in Users.',
  ].filter((g) => g.toLowerCase().includes(kbQuery.toLowerCase()));

  return (
    <div className="adm-page">
      <div className="adm-status-banner">
        <CheckCircle2 size={16} className="adm-emerald" />
        <span>
          API: {status.api} · Database: {status.db}
          {status.latency ? ` · Latency: ${status.latency}` : ''}
        </span>
        <button
          type="button"
          className="adm-btn-ghost"
          style={{ marginLeft: 'auto' }}
          onClick={runDiagnostics}
        >
          <RefreshCw size={13} />
          <span>Re-check</span>
        </button>
      </div>

      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">DIAGNOSTICS &amp; GUIDE</span>
          <h1>Help &amp; Support</h1>
        </div>
      </div>

      <article className="adm-card">
        <div className="adm-card-head">
          <h2>Admin Quick Guide</h2>
        </div>
        <div className="adm-input-icon" style={{ marginBottom: 14 }}>
          <Search size={14} />
          <input
            type="text"
            placeholder="Search guide…"
            value={kbQuery}
            onChange={(e) => setKbQuery(e.target.value)}
          />
        </div>
        <ul className="adm-timeline-list">
          {guideItems.map((art) => (
            <li key={art}>{art}</li>
          ))}
        </ul>
      </article>
    </div>
  );
}
