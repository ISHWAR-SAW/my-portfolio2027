import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Columns,
  Eye,
  EyeOff,
  Image as ImageIcon,
  List,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../api.js';
import {
  initialCertificates,
  initialCourses,
  initialInternships,
} from './adminData.js';

function handleImageFile(file, onSuccess, onError) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    onError?.('Please select a valid image file (PNG, JPG, WebP).');
    return;
  }
  if (file.size > 2.5 * 1024 * 1024) {
    onError?.('Image must be under 2.5 MB.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => onSuccess(String(reader.result || ''));
  reader.readAsDataURL(file);
}

/* ============================================================
   USERS MODULE (/admin/users) — REAL MONGODB ACCOUNTS & CONTACTS
   ============================================================ */
export function AdminUsers({ onActionToast }) {
  const [tab, setTab] = useState('accounts');
  const [accounts, setAccounts] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [drawerContact, setDrawerContact] = useState(null);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'editor',
  });

  async function loadUsers() {
    setLoading(true);
    setError('');
    try {
      const res = await api('/api/users');
      setAccounts(res?.data?.accounts || []);
      setContacts(res?.data?.contacts || []);
    } catch (err) {
      setError(err.message || 'Could not load users.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function createAccount(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api('/api/users', {
        method: 'POST',
        body: JSON.stringify(newUser),
      });
      setAccounts((prev) => [res.data, ...prev]);
      setNewUser({ name: '', email: '', password: '', role: 'editor' });
      onActionToast?.(`Created account for ${res.data.email}`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateAccount(id, patch) {
    try {
      const res = await api(`/api/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setAccounts((prev) => prev.map((a) => (a._id === id ? res.data : a)));
      onActionToast?.('User updated');
    } catch (err) {
      onActionToast?.(err.message);
    }
  }

  async function deleteAccount(id) {
    try {
      await api(`/api/users/${id}`, { method: 'DELETE' });
      setAccounts((prev) => prev.filter((a) => a._id !== id));
      onActionToast?.('Account removed');
    } catch (err) {
      onActionToast?.(err.message);
    }
  }

  const filteredAccounts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter(
      (a) =>
        (a.name || '').toLowerCase().includes(q) ||
        (a.email || '').toLowerCase().includes(q)
    );
  }, [accounts, query]);

  const filteredContacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
    );
  }, [contacts, query]);

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">REAL MONGODB DIRECTORY</span>
          <h1>Users &amp; Contacts</h1>
        </div>
        <div className="adm-toolbar">
          <div className="adm-input-icon">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="button" className="adm-btn-outline" onClick={loadUsers}>
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab-btn ${tab === 'accounts' ? 'is-active' : ''}`}
          onClick={() => setTab('accounts')}
        >
          Admin &amp; Team Accounts ({accounts.length})
        </button>
        <button
          type="button"
          className={`adm-tab-btn ${tab === 'contacts' ? 'is-active' : ''}`}
          onClick={() => setTab('contacts')}
        >
          Portfolio Contacts ({contacts.length})
        </button>
      </div>

      {error && <p className="adm-error">{error}</p>}

      {tab === 'accounts' ? (
        <>
          <form onSubmit={createAccount} className="adm-card adm-form">
            <div className="adm-card-head" style={{ marginBottom: 4 }}>
              <h2>Add Team / Admin User</h2>
            </div>
            <div className="adm-form-2">
              <label>
                <span>Name</span>
                <input
                  type="text"
                  placeholder="Full name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  required
                />
              </label>
              <label>
                <span>Email</span>
                <input
                  type="email"
                  placeholder="user@domain.com"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
              </label>
            </div>
            <div className="adm-form-2">
              <label>
                <span>Password (min 6 chars)</span>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                  minLength={6}
                />
              </label>
              <label>
                <span>Role</span>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="reviewer">Reviewer</option>
                </select>
              </label>
            </div>
            <div>
              <button type="submit" className="adm-btn-primary">
                <Plus size={14} />
                <span>Create User</span>
              </button>
            </div>
          </form>

          <article className="adm-card">
            <div className="adm-table-wrap">
              {loading ? (
                <p className="adm-muted">Loading real accounts…</p>
              ) : (
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Account</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAccounts.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <div className="adm-user-cell">
                            <span className="adm-avatar">
                              {(u.name || u.email || 'A')
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase()}
                            </span>
                            <div>
                              <strong>{u.name || 'Admin'}</strong>
                              <span className="adm-muted">{u.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <select
                            value={u.role || 'admin'}
                            onChange={(e) => updateAccount(u._id, { role: e.target.value })}
                            className="adm-inline-select"
                          >
                            <option value="admin">admin</option>
                            <option value="editor">editor</option>
                            <option value="reviewer">reviewer</option>
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`adm-status-pill ${
                              (u.status || 'Active') === 'Active' ? 'is-active' : 'is-inactive'
                            }`}
                            onClick={() =>
                              updateAccount(u._id, {
                                status: (u.status || 'Active') === 'Active' ? 'Inactive' : 'Active',
                              })
                            }
                          >
                            {u.status || 'Active'}
                          </button>
                        </td>
                        <td className="adm-mono adm-muted">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Seeded'}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="adm-icon-btn"
                            style={{ color: 'var(--adm-rose)' }}
                            title="Delete user"
                            onClick={() => deleteAccount(u._id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </article>
        </>
      ) : (
        <article className="adm-card">
          <div className="adm-table-wrap">
            {filteredContacts.length === 0 ? (
              <p className="adm-muted" style={{ margin: 0 }}>
                No visitors have submitted the portfolio contact form yet.
              </p>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Contact</th>
                    <th>Messages</th>
                    <th>Last Contact</th>
                    <th>Inspect</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContacts.map((c) => (
                    <tr key={c.email}>
                      <td>
                        <div className="adm-user-cell">
                          <span className="adm-avatar">
                            {c.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </span>
                          <div>
                            <strong>{c.name}</strong>
                            <span className="adm-muted">{c.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="adm-tabular">{c.messageCount}</td>
                      <td className="adm-mono adm-muted">
                        {c.lastContact ? new Date(c.lastContact).toLocaleDateString() : ''}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="adm-btn-ghost"
                          onClick={() => setDrawerContact(c)}
                        >
                          Inspect →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </article>
      )}

      {drawerContact && (
        <div className="adm-modal-backdrop" onClick={() => setDrawerContact(null)}>
          <div className="adm-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="adm-drawer-head">
              <div>
                <span className="adm-mono adm-muted">PORTFOLIO CONTACT</span>
                <h2>{drawerContact.name}</h2>
                <span className="adm-muted">{drawerContact.email}</span>
              </div>
              <button
                type="button"
                className="adm-icon-btn"
                onClick={() => setDrawerContact(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="adm-drawer-section">
              <h3>Messages Sent ({drawerContact.messageCount})</h3>
              <ul className="adm-timeline-list">
                {drawerContact.messages.map((m) => (
                  <li key={m._id}>
                    <strong>{new Date(m.createdAt).toLocaleString()}:</strong> {m.message}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   INTERNSHIPS MODULE (/admin/internships)
   ============================================================ */
export function AdminInternships({ data, setData, onActionToast }) {
  const items = data?.internships?.length ? data.internships : initialInternships;
  const [view, setView] = useState('kanban');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    org: '',
    mentor: 'Ishwar Saw',
    cohort: 'Q1 2027',
    status: 'Open',
    applicants: 0,
  });

  const statuses = ['Draft', 'Open', 'Review', 'Closed'];

  function updateItems(nextItems) {
    setData((prev) => ({ ...prev, internships: nextItems }));
  }

  function addListing(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    const next = [
      {
        id: `INT-${Math.floor(205 + Math.random() * 790)}`,
        title: form.title.trim(),
        org: form.org.trim() || 'Studio Cohort',
        mentor: form.mentor.trim() || 'Ishwar Saw',
        cohort: form.cohort.trim() || 'Q1 2027',
        status: form.status,
        applicants: Number(form.applicants) || 0,
      },
      ...items,
    ];
    updateItems(next);
    setForm({ title: '', org: '', mentor: 'Ishwar Saw', cohort: 'Q1 2027', status: 'Open', applicants: 0 });
    onActionToast?.('Added internship — click Save Changes to persist');
  }

  function patchItem(id, patch) {
    updateItems(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }

  function removeItem(id) {
    updateItems(items.filter((it) => it.id !== id));
    onActionToast?.('Removed internship — click Save Changes to persist');
  }

  async function saveToServer() {
    setSaving(true);
    try {
      const res = await api('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify({ ...data, internships: items }),
      });
      if (res?.data) setData(res.data);
      onActionToast?.('Internships saved to MongoDB');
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
          <span className="adm-mono adm-muted">COHORTS</span>
          <h1>Internships</h1>
        </div>
        <div className="adm-toolbar">
          <button
            type="button"
            className={`adm-range-btn ${view === 'kanban' ? 'is-active' : ''}`}
            onClick={() => setView('kanban')}
            title="Kanban view"
          >
            <Columns size={14} />
          </button>
          <button
            type="button"
            className={`adm-range-btn ${view === 'table' ? 'is-active' : ''}`}
            onClick={() => setView('table')}
            title="Table view"
          >
            <List size={14} />
          </button>
          <button
            type="button"
            className="adm-btn-primary"
            onClick={saveToServer}
            disabled={saving}
          >
            <Save size={14} />
            <span>{saving ? 'Saving…' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Add Internship Form */}
      <form onSubmit={addListing} className="adm-card adm-form">
        <div className="adm-card-head" style={{ marginBottom: 4 }}>
          <h2>Add New Internship</h2>
        </div>
        <div className="adm-form-2">
          <label>
            <span>Role Title</span>
            <input
              type="text"
              placeholder="e.g. AI Prompt Engineering Intern"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </label>
          <label>
            <span>Organization</span>
            <input
              type="text"
              placeholder="e.g. InAmigos Foundation"
              value={form.org}
              onChange={(e) => setForm({ ...form, org: e.target.value })}
            />
          </label>
        </div>
        <div className="adm-form-2">
          <label>
            <span>Mentor</span>
            <input
              type="text"
              value={form.mentor}
              onChange={(e) => setForm({ ...form, mentor: e.target.value })}
            />
          </label>
          <label>
            <span>Cohort / Period</span>
            <input
              type="text"
              value={form.cohort}
              onChange={(e) => setForm({ ...form, cohort: e.target.value })}
            />
          </label>
        </div>
        <div className="adm-toolbar">
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button type="submit" className="adm-btn-primary">
            <Plus size={14} />
            <span>Add Internship</span>
          </button>
        </div>
      </form>

      {view === 'kanban' ? (
        <div className="adm-kanban">
          {statuses.map((st) => (
            <div key={st} className="adm-kanban-col">
              <div className="adm-kanban-head">
                <span className="adm-mono">{st}</span>
                <span className="adm-muted">
                  {items.filter((i) => i.status === st).length}
                </span>
              </div>
              <div className="adm-kanban-cards">
                {items
                  .filter((i) => i.status === st)
                  .map((item) => (
                    <article key={item.id} className="adm-card adm-kanban-card">
                      <div className="adm-card-head" style={{ marginBottom: 4 }}>
                        <span className="adm-mono adm-muted">{item.id}</span>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          style={{ color: 'var(--adm-rose)' }}
                          title="Remove internship"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <input
                        value={item.title}
                        onChange={(e) => patchItem(item.id, { title: e.target.value })}
                        style={{
                          background: 'transparent',
                          border: 0,
                          color: 'var(--adm-text)',
                          fontWeight: 600,
                          padding: 0,
                          outline: 'none',
                        }}
                      />
                      <span className="adm-muted">
                        {item.org} · {item.cohort}
                      </span>
                      <div className="adm-kanban-foot">
                        <span className="adm-mono">{item.applicants} applicants</span>
                        <select
                          value={item.status}
                          onChange={(e) => patchItem(item.id, { status: e.target.value })}
                          className="adm-inline-select"
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <article className="adm-card">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Organization</th>
                  <th>Mentor</th>
                  <th>Cohort</th>
                  <th>Status</th>
                  <th>Remove</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="adm-mono adm-muted">{item.id}</td>
                    <td>
                      <input
                        value={item.title}
                        onChange={(e) => patchItem(item.id, { title: e.target.value })}
                        style={{
                          background: 'transparent',
                          border: 0,
                          color: 'var(--adm-text)',
                          fontWeight: 600,
                        }}
                      />
                    </td>
                    <td>{item.org}</td>
                    <td>{item.mentor}</td>
                    <td className="adm-mono">{item.cohort}</td>
                    <td>
                      <select
                        value={item.status}
                        onChange={(e) => patchItem(item.id, { status: e.target.value })}
                        className="adm-inline-select"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="adm-icon-btn"
                        style={{ color: 'var(--adm-rose)' }}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}
    </div>
  );
}

/* ============================================================
   PROJECTS CMS (/admin/projects) — WITH PHOTO UPLOAD
   ============================================================ */
export function AdminProjects({ data, setData, onActionToast }) {
  const [saving, setSaving] = useState(false);

  const projects = data?.projects || [];

  function updateProject(index, patch) {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    }));
  }

  function addProject() {
    setData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          title: 'New Capstone Project',
          description: 'Describe architecture, problem, and outcome.',
          stack: 'React.js, Node.js, MongoDB',
          link: '',
          repo: '',
          image: '',
          featured: false,
          visibility: 'Public',
        },
      ],
    }));
  }

  function removeProject(index) {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
    onActionToast?.('Project removed — click Publish Changes to save');
  }

  async function saveToServer() {
    setSaving(true);
    try {
      const res = await api('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      if (res?.data) setData(res.data);
      onActionToast?.('Projects & photos saved to MongoDB');
    } catch (err) {
      onActionToast?.(`Save note: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  const isValidUrl = (val) => !val || /^https?:\/\/.+/.test(val);

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">CMS · PHOTO UPLOAD ENABLED</span>
          <h1>Projects</h1>
        </div>
        <div className="adm-toolbar">
          <button type="button" className="adm-btn-ghost" onClick={addProject}>
            <Plus size={14} />
            <span>Add Project</span>
          </button>
          <button
            type="button"
            className="adm-btn-primary"
            onClick={saveToServer}
            disabled={saving}
          >
            <Save size={14} />
            <span>{saving ? 'Saving…' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      <div className="adm-cms-grid">
        {projects.map((proj, idx) => (
          <article key={idx} className="adm-card adm-cms-card">
            <div className="adm-card-head">
              <span className="adm-mono adm-muted">PRJ-0{idx + 1}</span>
              <div className="adm-toolbar">
                <button
                  type="button"
                  className={`adm-icon-btn ${proj.featured ? 'is-amber' : ''}`}
                  title="Toggle Featured"
                  onClick={() => updateProject(idx, { featured: !proj.featured })}
                >
                  <Star size={14} />
                </button>
                <button
                  type="button"
                  className="adm-btn-ghost"
                  onClick={() =>
                    updateProject(idx, {
                      visibility: proj.visibility === 'Draft' ? 'Public' : 'Draft',
                    })
                  }
                >
                  {proj.visibility === 'Draft' ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{proj.visibility || 'Public'}</span>
                </button>
                <button
                  type="button"
                  className="adm-icon-btn"
                  title="Remove project"
                  style={{ color: 'var(--adm-rose)' }}
                  onClick={() => removeProject(idx)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Project Photo Upload & Preview */}
            <div className="adm-photo-block">
              {proj.image ? (
                <div className="adm-photo-preview">
                  <img src={proj.image} alt={proj.title || 'Project preview'} />
                  <button
                    type="button"
                    className="adm-photo-remove"
                    onClick={() => updateProject(idx, { image: '' })}
                    title="Remove photo"
                  >
                    <Trash2 size={13} />
                    <span>Remove Photo</span>
                  </button>
                </div>
              ) : (
                <label className="adm-upload-box">
                  <ImageIcon size={18} className="adm-indigo" />
                  <span>Upload Project Screenshot / Photo (PNG, JPG, WebP)</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) =>
                      handleImageFile(
                        e.target.files?.[0],
                        (dataUrl) => {
                          updateProject(idx, { image: dataUrl });
                          onActionToast?.('Project photo added — click Publish Changes');
                        },
                        (err) => onActionToast?.(err)
                      )
                    }
                  />
                </label>
              )}
            </div>

            <div className="adm-form">
              <label>
                <span>Title</span>
                <input
                  value={proj.title || ''}
                  onChange={(e) => updateProject(idx, { title: e.target.value })}
                />
              </label>
              <label>
                <span>Description</span>
                <textarea
                  rows={2}
                  value={proj.description || ''}
                  onChange={(e) => updateProject(idx, { description: e.target.value })}
                />
              </label>
              <label>
                <span>Tech Stack Tags</span>
                <input
                  value={proj.stack || ''}
                  onChange={(e) => updateProject(idx, { stack: e.target.value })}
                />
              </label>
              <div className="adm-form-2">
                <label>
                  <span>Live URL</span>
                  <input
                    placeholder="https://..."
                    value={proj.link || ''}
                    onChange={(e) => updateProject(idx, { link: e.target.value })}
                  />
                  {!isValidUrl(proj.link) && (
                    <span className="adm-error">Must start with http:// or https://</span>
                  )}
                </label>
                <label>
                  <span>GitHub Repo URL</span>
                  <input
                    placeholder="https://github.com/..."
                    value={proj.repo || ''}
                    onChange={(e) => updateProject(idx, { repo: e.target.value })}
                  />
                </label>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   COURSES MODULE (/admin/courses) — ADD / EDIT / REMOVE
   ============================================================ */
export function AdminCourses({ data, setData, onActionToast }) {
  const courses = data?.courses?.length ? data.courses : initialCourses;
  const [saving, setSaving] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    tier: 'Free',
    enrolled: 0,
    completionRate: 0,
    modulesText: 'Intro, Core Lab, Capstone',
  });

  function updateCourses(next) {
    setData((prev) => ({ ...prev, courses: next }));
  }

  function addCourse(e) {
    e.preventDefault();
    if (!newCourse.title.trim()) return;
    const next = [
      {
        id: `CRS-${Math.floor(10 + Math.random() * 89)}`,
        title: newCourse.title.trim(),
        tier: newCourse.tier,
        enrolled: Number(newCourse.enrolled) || 0,
        completionRate: Number(newCourse.completionRate) || 0,
        status: 'Published',
        modules: newCourse.modulesText
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean),
      },
      ...courses,
    ];
    updateCourses(next);
    setNewCourse({
      title: '',
      tier: 'Free',
      enrolled: 0,
      completionRate: 0,
      modulesText: 'Intro, Core Lab, Capstone',
    });
    onActionToast?.('Added course — click Save Changes to persist');
  }

  function patchCourse(id, patch) {
    updateCourses(courses.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function removeCourse(id) {
    updateCourses(courses.filter((c) => c.id !== id));
    onActionToast?.('Removed course — click Save Changes to persist');
  }

  async function saveToServer() {
    setSaving(true);
    try {
      const res = await api('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify({ ...data, courses }),
      });
      if (res?.data) setData(res.data);
      onActionToast?.('Courses saved to MongoDB');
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
          <span className="adm-mono adm-muted">CURRICULUM</span>
          <h1>Courses</h1>
        </div>
        <button
          type="button"
          className="adm-btn-primary"
          onClick={saveToServer}
          disabled={saving}
        >
          <Save size={14} />
          <span>{saving ? 'Saving…' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Add Course Form */}
      <form onSubmit={addCourse} className="adm-card adm-form">
        <div className="adm-card-head" style={{ marginBottom: 4 }}>
          <h2>Add New Course</h2>
        </div>
        <div className="adm-form-2">
          <label>
            <span>Course Title</span>
            <input
              type="text"
              placeholder="e.g. Full-Stack MERN Bootcamp"
              value={newCourse.title}
              onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
              required
            />
          </label>
          <label>
            <span>Access Tier</span>
            <select
              value={newCourse.tier}
              onChange={(e) => setNewCourse({ ...newCourse, tier: e.target.value })}
            >
              <option value="Free">Free</option>
              <option value="Pro">Pro</option>
              <option value="Cohort">Cohort</option>
            </select>
          </label>
        </div>
        <label>
          <span>Modules (comma-separated)</span>
          <input
            type="text"
            value={newCourse.modulesText}
            onChange={(e) => setNewCourse({ ...newCourse, modulesText: e.target.value })}
          />
        </label>
        <div className="adm-toolbar">
          <button type="submit" className="adm-btn-primary">
            <Plus size={14} />
            <span>Add Course</span>
          </button>
        </div>
      </form>

      <div className="adm-cms-grid">
        {courses.map((course) => (
          <article key={course.id} className="adm-card">
            <div className="adm-card-head">
              <span className="adm-mono adm-muted">
                {course.id} · {course.tier}
              </span>
              <div className="adm-toolbar">
                <button
                  type="button"
                  className={`adm-status-pill ${
                    course.status === 'Published' ? 'is-active' : 'is-pending'
                  }`}
                  onClick={() =>
                    patchCourse(course.id, {
                      status: course.status === 'Published' ? 'Draft' : 'Published',
                    })
                  }
                >
                  {course.status}
                </button>
                <button
                  type="button"
                  className="adm-icon-btn"
                  style={{ color: 'var(--adm-rose)' }}
                  title="Remove course"
                  onClick={() => removeCourse(course.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="adm-form">
              <label>
                <span>Title</span>
                <input
                  value={course.title}
                  onChange={(e) => patchCourse(course.id, { title: e.target.value })}
                />
              </label>
              <div className="adm-form-2">
                <label>
                  <span>Enrolled</span>
                  <input
                    type="number"
                    value={course.enrolled}
                    onChange={(e) =>
                      patchCourse(course.id, { enrolled: Number(e.target.value) || 0 })
                    }
                  />
                </label>
                <label>
                  <span>Completion (%)</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={course.completionRate}
                    onChange={(e) =>
                      patchCourse(course.id, {
                        completionRate: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                      })
                    }
                  />
                </label>
              </div>
            </div>
            <div className="adm-progress-track" style={{ marginTop: 12 }}>
              <div
                className="adm-progress-fill"
                style={{ width: `${course.completionRate}%` }}
              />
            </div>
            <div className="adm-tag-row">
              {(course.modules || []).map((m, i) => (
                <span key={m + i} className="adm-tag">
                  M{i + 1}: {m}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   CERTIFICATES MODULE (/admin/certificates) — PHOTO UPLOAD + CRUD
   ============================================================ */
function normalizeCert(c, idx) {
  if (typeof c === 'string') {
    return {
      id: `CERT-2026-${8800 + idx}`,
      recipient: 'Ishwar Saw',
      program: c,
      issuer: 'Credential Authority',
      issuedAt: '2026-12-01',
      status: 'Valid',
      image: '',
    };
  }
  return {
    id: c.id || `CERT-2026-${8800 + idx}`,
    recipient: c.recipient || 'Ishwar Saw',
    program: c.program || c.title || 'Certificate',
    issuer: c.issuer || '',
    issuedAt: c.issuedAt || '2026-12-01',
    status: c.status || 'Valid',
    image: c.image || '',
  };
}

export function AdminCertificates({ data, setData, onActionToast }) {
  const rawList = data?.certificates?.length ? data.certificates : initialCertificates;
  const certs = useMemo(() => rawList.map(normalizeCert), [rawList]);

  const [saving, setSaving] = useState(false);
  const [verifyId, setVerifyId] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [newCert, setNewCert] = useState({
    recipient: 'Ishwar Saw',
    program: '',
    issuer: '',
    issuedAt: new Date().toISOString().slice(0, 10),
    image: '',
  });

  function updateCerts(next) {
    setData((prev) => ({ ...prev, certificates: next }));
  }

  function addCertificate(e) {
    e.preventDefault();
    if (!newCert.program.trim()) return;
    const newId = `CERT-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    updateCerts([
      {
        id: newId,
        recipient: newCert.recipient.trim() || 'Ishwar Saw',
        program: newCert.program.trim(),
        issuer: newCert.issuer.trim() || 'Verified Organization',
        issuedAt: newCert.issuedAt,
        status: 'Valid',
        image: newCert.image,
      },
      ...certs,
    ]);
    setNewCert({
      recipient: 'Ishwar Saw',
      program: '',
      issuer: '',
      issuedAt: new Date().toISOString().slice(0, 10),
      image: '',
    });
    onActionToast?.(`Added certificate ${newId} — click Save Changes to publish`);
  }

  function patchCert(id, patch) {
    updateCerts(certs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function removeCert(id) {
    updateCerts(certs.filter((c) => c.id !== id));
    onActionToast?.('Certificate removed — click Save Changes to persist');
  }

  async function saveToServer() {
    setSaving(true);
    try {
      const res = await api('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify({ ...data, certificates: certs }),
      });
      if (res?.data) setData(res.data);
      onActionToast?.('Certificates & photos saved to MongoDB');
    } catch (err) {
      onActionToast?.(`Save note: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  function checkPublicId(e) {
    e.preventDefault();
    const found = certs.find((c) => c.id.toLowerCase() === verifyId.trim().toLowerCase());
    setVerifyResult(found || 'NOT_FOUND');
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">CREDENTIALS · PHOTO UPLOAD ENABLED</span>
          <h1>Certificates</h1>
        </div>
        <button
          type="button"
          className="adm-btn-primary"
          onClick={saveToServer}
          disabled={saving}
        >
          <Save size={14} />
          <span>{saving ? 'Saving…' : 'Save & Publish'}</span>
        </button>
      </div>

      {/* Add Certificate with Photo Upload */}
      <form onSubmit={addCertificate} className="adm-card adm-form">
        <div className="adm-card-head" style={{ marginBottom: 4 }}>
          <h2>Add New Certificate</h2>
        </div>
        <div className="adm-form-2">
          <label>
            <span>Certificate / Program Title</span>
            <input
              type="text"
              placeholder="e.g. Certificate of Best HR — InAmigos Foundation"
              value={newCert.program}
              onChange={(e) => setNewCert({ ...newCert, program: e.target.value })}
              required
            />
          </label>
          <label>
            <span>Issuing Organization</span>
            <input
              type="text"
              placeholder="e.g. InAmigos Foundation / Jindal Steel"
              value={newCert.issuer}
              onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
            />
          </label>
        </div>
        <div className="adm-form-2">
          <label>
            <span>Recipient Name</span>
            <input
              type="text"
              value={newCert.recipient}
              onChange={(e) => setNewCert({ ...newCert, recipient: e.target.value })}
            />
          </label>
          <label>
            <span>Issue Date</span>
            <input
              type="date"
              value={newCert.issuedAt}
              onChange={(e) => setNewCert({ ...newCert, issuedAt: e.target.value })}
            />
          </label>
        </div>

        {newCert.image ? (
          <div className="adm-photo-preview">
            <img src={newCert.image} alt="New certificate preview" />
            <button
              type="button"
              className="adm-photo-remove"
              onClick={() => setNewCert({ ...newCert, image: '' })}
            >
              <Trash2 size={13} />
              <span>Remove Photo</span>
            </button>
          </div>
        ) : (
          <label className="adm-upload-box">
            <Upload size={18} className="adm-indigo" />
            <span>Upload Certificate Photo / Scan (PNG, JPG, WebP)</span>
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) =>
                handleImageFile(
                  e.target.files?.[0],
                  (dataUrl) => setNewCert({ ...newCert, image: dataUrl }),
                  (err) => onActionToast?.(err)
                )
              }
            />
          </label>
        )}

        <div>
          <button type="submit" className="adm-btn-primary">
            <Plus size={14} />
            <span>Add Certificate</span>
          </button>
        </div>
      </form>

      {/* Public ID Verification Check */}
      <form onSubmit={checkPublicId} className="adm-card adm-inline-form">
        <input
          type="text"
          placeholder="Verify certificate ID (e.g. CERT-2026-8841)…"
          value={verifyId}
          onChange={(e) => setVerifyId(e.target.value)}
        />
        <button type="submit" className="adm-btn-outline">
          Check Status
        </button>
        {verifyResult && (
          <span className="adm-mono">
            {verifyResult === 'NOT_FOUND' ? (
              <span className="adm-error">Not found</span>
            ) : (
              <span className="adm-emerald">
                <CheckCircle2 size={13} /> {verifyResult.recipient} ({verifyResult.status})
              </span>
            )}
          </span>
        )}
      </form>

      {/* Editable Certificate Cards with Photo */}
      <div className="adm-cms-grid">
        {certs.map((c) => (
          <article key={c.id} className="adm-card">
            <div className="adm-card-head">
              <span className="adm-mono adm-muted">{c.id}</span>
              <div className="adm-toolbar">
                <span
                  className={`adm-status-pill ${
                    c.status === 'Valid' ? 'is-active' : 'is-inactive'
                  }`}
                  onClick={() =>
                    patchCert(c.id, { status: c.status === 'Valid' ? 'Revoked' : 'Valid' })
                  }
                >
                  {c.status}
                </span>
                <button
                  type="button"
                  className="adm-icon-btn"
                  style={{ color: 'var(--adm-rose)' }}
                  title="Remove certificate"
                  onClick={() => removeCert(c.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {c.image ? (
              <div className="adm-photo-preview" style={{ marginBottom: 12 }}>
                <img src={c.image} alt={c.program} />
                <button
                  type="button"
                  className="adm-photo-remove"
                  onClick={() => patchCert(c.id, { image: '' })}
                >
                  <Trash2 size={13} />
                  <span>Remove</span>
                </button>
              </div>
            ) : (
              <label className="adm-upload-box" style={{ marginBottom: 12, padding: 14 }}>
                <ImageIcon size={16} className="adm-indigo" />
                <span>Attach Certificate Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) =>
                    handleImageFile(
                      e.target.files?.[0],
                      (dataUrl) => patchCert(c.id, { image: dataUrl }),
                      (err) => onActionToast?.(err)
                    )
                  }
                />
              </label>
            )}

            <div className="adm-form">
              <label>
                <span>Program / Title</span>
                <input
                  value={c.program}
                  onChange={(e) => patchCert(c.id, { program: e.target.value })}
                />
              </label>
              <div className="adm-form-2">
                <label>
                  <span>Recipient</span>
                  <input
                    value={c.recipient}
                    onChange={(e) => patchCert(c.id, { recipient: e.target.value })}
                  />
                </label>
                <label>
                  <span>Issued Date</span>
                  <input
                    type="date"
                    value={c.issuedAt}
                    onChange={(e) => patchCert(c.id, { issuedAt: e.target.value })}
                  />
                </label>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
