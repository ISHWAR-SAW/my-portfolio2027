import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Calendar,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { api } from '../api.js';

export default function AdminDashboard({ data }) {
  const navigate = useNavigate();
  const [range, setRange] = useState('7D');
  const [customRange, setCustomRange] = useState({
    from: new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10),
    to: new Date().toISOString().slice(0, 10),
  });
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadAnalytics() {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ range });
      if (range === 'Custom') {
        qs.set('from', customRange.from);
        qs.set('to', customRange.to);
      }
      const res = await api(`/api/analytics?${qs.toString()}`);
      setAnalytics(res?.data || null);
    } catch (err) {
      setError(err.message || 'Could not load live analytics.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, [range, customRange.from, customRange.to]);

  const kpis = analytics?.kpis || {
    visitsInRange: 0,
    totalVisitsAllTime: 0,
    totalMessages: 0,
    unreadMessages: 0,
    totalProjects: (data?.projects || []).length,
    publicProjects: (data?.projects || []).filter((p) => p?.visibility !== 'Draft').length,
    totalCertificates: (data?.certificates || []).length,
    validCertificates: (data?.certificates || []).filter(
      (c) => typeof c === 'string' || c?.status !== 'Revoked'
    ).length,
  };

  const seriesData = analytics?.series || [];
  const inventoryData = analytics?.inventory || [
    { section: 'Projects', count: (data?.projects || []).length },
    { section: 'Skills', count: (data?.skills || []).length },
    { section: 'Experience', count: (data?.experience || []).length },
    { section: 'Internships', count: (data?.internships || []).length },
    { section: 'Courses', count: (data?.courses || []).length },
    { section: 'Certificates', count: (data?.certificates || []).length },
  ];
  const recentMessages = analytics?.recentMessages || [];

  // Real system & content status checks (no fake alerts)
  const realStatusItems = [];
  if (kpis.unreadMessages > 0) {
    realStatusItems.push({
      severity: 'warning',
      title: `${kpis.unreadMessages} Unread Portfolio Message(s)`,
      detail: 'Visitors contacted you via the portfolio contact form.',
      action: 'Open Messages Inbox',
      to: '/admin/messages',
    });
  }
  if (analytics && !analytics.hasResume) {
    realStatusItems.push({
      severity: 'info',
      title: 'Resume PDF / URL Not Attached',
      detail: 'Upload your PDF resume so visitors can download it directly.',
      action: 'Upload Resume',
      to: '/admin/profile',
    });
  }
  if (kpis.totalProjects > kpis.publicProjects) {
    realStatusItems.push({
      severity: 'info',
      title: `${kpis.totalProjects - kpis.publicProjects} Draft Project(s)`,
      detail: 'Draft projects are hidden from the public portfolio.',
      action: 'Manage Projects',
      to: '/admin/projects',
    });
  }
  if (realStatusItems.length === 0) {
    realStatusItems.push({
      severity: 'positive',
      title: 'Portfolio & Inbox Healthy',
      detail: 'No unread messages or missing profile assets detected.',
      action: 'Review Profile',
      to: '/admin/profile',
    });
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">LIVE MONGODB TELEMETRY</span>
          <h1>Dashboard</h1>
        </div>

        {/* Date-Range Picker */}
        <div className="adm-range-bar">
          {['7D', '30D', '90D', '1Y', 'Custom'].map((r) => (
            <button
              key={r}
              type="button"
              className={`adm-range-btn ${range === r ? 'is-active' : ''}`}
              onClick={() => setRange(r)}
            >
              {r}
            </button>
          ))}
          {range === 'Custom' && (
            <div className="adm-custom-dates">
              <Calendar size={13} />
              <input
                type="date"
                value={customRange.from}
                onChange={(e) => setCustomRange({ ...customRange, from: e.target.value })}
              />
              <span>→</span>
              <input
                type="date"
                value={customRange.to}
                onChange={(e) => setCustomRange({ ...customRange, to: e.target.value })}
              />
            </div>
          )}
          <button type="button" className="adm-icon-btn" onClick={loadAnalytics} title="Refresh">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {error && <p className="adm-error">{error}</p>}

      {/* 4 Real KPI Cards */}
      <section className="adm-kpi-grid" aria-label="Live Portfolio KPIs">
        <article className="adm-card adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-muted">Portfolio Visits ({range})</span>
            <span className="adm-mono adm-muted">ALL: {kpis.totalVisitsAllTime}</span>
          </div>
          <div className="adm-kpi-bottom">
            <strong className="adm-kpi-val adm-tabular">
              {loading ? '…' : kpis.visitsInRange}
            </strong>
          </div>
        </article>

        <article className="adm-card adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-muted">Messages Received</span>
            <span className={`adm-delta ${kpis.unreadMessages > 0 ? 'is-neg' : 'is-pos'}`}>
              {kpis.unreadMessages} unread
            </span>
          </div>
          <div className="adm-kpi-bottom">
            <strong className="adm-kpi-val adm-tabular">
              {loading ? '…' : kpis.totalMessages}
            </strong>
          </div>
        </article>

        <article className="adm-card adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-muted">Public Projects</span>
            <span className="adm-mono adm-muted">TOTAL: {kpis.totalProjects}</span>
          </div>
          <div className="adm-kpi-bottom">
            <strong className="adm-kpi-val adm-tabular">{kpis.publicProjects}</strong>
          </div>
        </article>

        <article className="adm-card adm-kpi-card">
          <div className="adm-kpi-top">
            <span className="adm-muted">Valid Certificates</span>
            <span className="adm-mono adm-muted">TOTAL: {kpis.totalCertificates}</span>
          </div>
          <div className="adm-kpi-bottom">
            <strong className="adm-kpi-val adm-tabular">{kpis.validCertificates}</strong>
          </div>
        </article>
      </section>

      {/* Real Traffic Chart + Real Status Card */}
      <section className="adm-grid-12">
        <article className="adm-card adm-col-8">
          <div className="adm-card-head">
            <div>
              <h2>Portfolio Visits vs. Messages</h2>
              <span className="adm-muted">Real database records ({range})</span>
            </div>
            <div className="adm-legend adm-mono">
              <span className="adm-dot-indigo">Visits</span>
              <span className="adm-dot-emerald">Messages</span>
            </div>
          </div>
          <div className="adm-chart-box">
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={seriesData}>
                <defs>
                  <linearGradient id="visitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="msgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1E1E24" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis
                  allowDecimals={false}
                  stroke="#9CA3AF"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#121216',
                    border: '1px solid #1E1E24',
                    borderRadius: 8,
                    color: '#F4F4F6',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fill="url(#visitGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="messages"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="url(#msgGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Real Portfolio Status */}
        <article className="adm-card adm-ai-card adm-col-4">
          <div className="adm-card-head">
            <div className="adm-ai-title">
              <Sparkles size={16} className="adm-indigo" />
              <h2>Actionable Status</h2>
            </div>
            <span className="adm-mono adm-muted">REAL</span>
          </div>
          <div className="adm-insights-list">
            {realStatusItems.map((item) => (
              <div key={item.title} className={`adm-insight-item is-${item.severity}`}>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
                <button
                  type="button"
                  className="adm-insight-btn"
                  onClick={() => navigate(item.to)}
                >
                  <span>{item.action}</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Content Inventory BarChart + Recent Messages Table */}
      <section className="adm-grid-12">
        <article className="adm-card adm-col-5">
          <div className="adm-card-head">
            <h2>Portfolio Content Inventory</h2>
            <span className="adm-mono adm-muted">LIVE COUNTS</span>
          </div>
          <div className="adm-chart-box">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={inventoryData}>
                <CartesianGrid stroke="#1E1E24" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="section" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis
                  allowDecimals={false}
                  stroke="#9CA3AF"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#121216',
                    border: '1px solid #1E1E24',
                    borderRadius: 8,
                    color: '#F4F4F6',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="adm-card adm-col-7">
          <div className="adm-card-head">
            <h2>Recent Portfolio Messages</h2>
            <button
              type="button"
              className="adm-btn-ghost"
              onClick={() => navigate('/admin/messages')}
            >
              <span>Open Inbox</span>
              <ArrowUpRight size={13} />
            </button>
          </div>
          <div className="adm-table-wrap">
            {recentMessages.length === 0 ? (
              <p className="adm-muted" style={{ margin: 0 }}>
                No visitor messages received yet.
              </p>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentMessages.map((m) => (
                    <tr
                      key={m._id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate('/admin/messages')}
                    >
                      <td>
                        <div className="adm-user-cell">
                          <span className="adm-avatar">
                            {m.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)}
                          </span>
                          <div>
                            <strong>{m.name}</strong>
                            <span className="adm-muted">{m.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`adm-status-pill ${m.read ? 'is-pending' : 'is-active'}`}>
                          {m.read ? 'Read' : 'Unread'}
                        </span>
                      </td>
                      <td className="adm-mono adm-muted">
                        {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
