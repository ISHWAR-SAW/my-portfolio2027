import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Admin({ data, setData }) {
  const navigate = useNavigate();
  const [ok, setOk] = useState(false);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [tab, setTab] = useState('profile');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/api/auth/me')
      .then(() => setOk(true))
      .catch(() => setOk(false));
  }, []);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: pass }),
      });
      setOk(true);
      setMsg('Signed in.');
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    try {
      const x = await api('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      setData(x.data);
      setMsg('Saved successfully.');
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore logout errors
    }
    setOk(false);
    setMsg('Logged out.');
  }

  const updateProfile = (k, v) =>
    setData((d) => ({ ...d, profile: { ...d.profile, [k]: v } }));

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <b>
          IS<span>.</span>
        </b>
        <button className="admin-btn" onClick={() => navigate('/')}>
          View website ↗
        </button>
      </header>
      {!ok ? (
        <form className="login" onSubmit={login}>
          <small>PRIVATE ADMIN AREA</small>
          <h1>
            Admin <i>Login</i>
          </h1>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              required
            />
          </label>
          <button className="primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p>{msg}</p>
          <small>Credentials are set privately in server/.env.</small>
        </form>
      ) : (
        <main className="dash">
          <div className="top">
            <div>
              <small>CONTROL CENTER</small>
              <h1>
                Manage your <i>portfolio.</i>
              </h1>
            </div>
            <button className="admin-btn" onClick={logout}>
              Log out
            </button>
          </div>
          <nav>
            {['profile', 'projects', 'skills', 'experience', 'education', 'certificates'].map(
              (x) => (
                <button
                  key={x}
                  className={tab === x ? 'sel admin-btn' : 'admin-btn'}
                  onClick={() => setTab(x)}
                >
                  {x}
                </button>
              )
            )}
          </nav>
          {tab === 'profile' && (
            <section>
              {[
                ['name', 'Name'],
                ['headline', 'Headline'],
                ['location', 'Location'],
                ['about', 'About'],
                ['email', 'Email'],
                ['linkedin', 'LinkedIn'],
                ['github', 'GitHub'],
              ].map(([k, l]) => (
                <label key={k}>
                  {l}
                  {k === 'about' ? (
                    <textarea
                      value={data.profile[k] || ''}
                      onChange={(e) => updateProfile(k, e.target.value)}
                    />
                  ) : (
                    <input
                      value={data.profile[k] || ''}
                      onChange={(e) => updateProfile(k, e.target.value)}
                    />
                  )}
                </label>
              ))}
            </section>
          )}
          {tab === 'skills' && (
            <section>
              <label>
                One skill per line
                <textarea
                  value={data.skills.join('\n')}
                  onChange={(e) =>
                    setData({
                      ...data,
                      skills: e.target.value.split('\n').filter(Boolean),
                    })
                  }
                />
              </label>
            </section>
          )}
          {['projects', 'experience', 'education', 'certificates'].includes(tab) && (
            <section>
              {data[tab].map((item, i) => (
                <article key={i}>
                  <b>
                    {tab.slice(0, -1)} {i + 1}
                  </b>
                  {(typeof item === 'string' ? ['value'] : Object.keys(item)).map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        value={typeof item === 'string' ? item : item[k] || ''}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            [tab]: d[tab].map((v, n) =>
                              n === i
                                ? typeof v === 'string'
                                  ? e.target.value
                                  : { ...v, [k]: e.target.value }
                                : v
                            ),
                          }))
                        }
                      />
                    </label>
                  ))}
                  <button
                    className="admin-btn"
                    onClick={() =>
                      setData((d) => ({
                        ...d,
                        [tab]: d[tab].filter((_, n) => n !== i),
                      }))
                    }
                  >
                    Delete
                  </button>
                </article>
              ))}
              <button
                className="admin-btn"
                onClick={() =>
                  setData((d) => ({
                    ...d,
                    [tab]: [
                      ...d[tab],
                      tab === 'certificates'
                        ? 'New certificate'
                        : tab === 'projects'
                          ? { title: '', description: '', stack: '', link: '' }
                          : tab === 'experience'
                            ? { role: '', company: '', period: '', detail: '' }
                            : { course: '', school: '', period: '' },
                    ],
                  }))
                }
              >
                + Add item
              </button>
            </section>
          )}
          <div className="save">
            <span>{msg}</span>
            <button className="primary" onClick={save} disabled={busy}>
              {busy ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </main>
      )}
    </div>
  );
}
