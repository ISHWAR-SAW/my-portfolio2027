import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Inbox,
  Mail,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { api } from '../api.js';

export default function AdminMessages({ onActionToast }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  async function loadMessages() {
    setLoading(true);
    setError('');
    try {
      const res = await api('/api/messages');
      setMessages(res?.data || []);
    } catch (err) {
      setError(err.message || 'Could not load messages.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMessages();
  }, []);

  async function toggleRead(msg) {
    try {
      const res = await api(`/api/messages/${msg._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ read: !msg.read }),
      });
      setMessages((prev) =>
        prev.map((m) => (m._id === msg._id ? res.data : m))
      );
      onActionToast?.(res.data.read ? 'Marked as read' : 'Marked as unread');
    } catch (err) {
      onActionToast?.(err.message);
    }
  }

  async function deleteMessage(id) {
    try {
      await api(`/api/messages/${id}`, { method: 'DELETE' });
      setMessages((prev) => prev.filter((m) => m._id !== id));
      onActionToast?.('Message deleted');
    } catch (err) {
      onActionToast?.(err.message);
    }
  }

  const filtered = useMemo(() => {
    return messages.filter((m) => {
      const matchFilter =
        filter === 'All' || (filter === 'Unread' ? !m.read : m.read);
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q);
      return matchFilter && matchQ;
    });
  }, [messages, filter, query]);

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">
            PORTFOLIO INBOX · {unreadCount} UNREAD
          </span>
          <h1>Messages</h1>
        </div>
        <div className="adm-toolbar">
          <div className="adm-input-icon">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search sender or message…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All ({messages.length})</option>
            <option value="Unread">Unread ({unreadCount})</option>
            <option value="Read">Read ({messages.length - unreadCount})</option>
          </select>
          <button type="button" className="adm-btn-outline" onClick={loadMessages}>
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && <p className="adm-error">{error}</p>}

      {loading ? (
        <article className="adm-card">
          <span className="adm-muted">Loading portfolio messages…</span>
        </article>
      ) : filtered.length === 0 ? (
        <article className="adm-card" style={{ textAlign: 'center', padding: 40 }}>
          <Inbox size={26} className="adm-muted" style={{ margin: '0 auto 10px' }} />
          <strong>No messages found</strong>
          <p className="adm-muted" style={{ margin: '4px 0 0' }}>
            Messages submitted from your public portfolio contact form will appear here.
          </p>
        </article>
      ) : (
        <div className="adm-list-stack">
          {filtered.map((m) => (
            <article
              key={m._id}
              className="adm-card"
              style={{
                borderLeft: m.read ? undefined : '3px solid var(--adm-indigo)',
              }}
            >
              <div className="adm-card-head">
                <div>
                  <div className="adm-toolbar" style={{ gap: 8 }}>
                    <strong>{m.name}</strong>
                    <span className="adm-muted">{m.email}</span>
                    {!m.read && (
                      <span className="adm-status-pill is-active">New</span>
                    )}
                  </div>
                  <span className="adm-mono adm-muted">
                    {m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}
                  </span>
                </div>
                <div className="adm-toolbar">
                  <button
                    type="button"
                    className="adm-btn-ghost"
                    onClick={() => toggleRead(m)}
                  >
                    <Check size={14} />
                    <span>{m.read ? 'Mark Unread' : 'Mark Read'}</span>
                  </button>
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent('Re: Portfolio Inquiry')}`}
                    className="adm-btn-outline"
                  >
                    <Mail size={14} />
                    <span>Reply</span>
                  </a>
                  <button
                    type="button"
                    className="adm-icon-btn"
                    title="Delete message"
                    onClick={() => deleteMessage(m._id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p style={{ margin: 0, color: 'var(--adm-text)', whiteSpace: 'pre-wrap' }}>
                {m.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
