import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import { api } from '../api.js';

export default function AdminAnalytics({ data }) {
  const [range, setRange] = useState('30D');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api(`/api/analytics?range=${range}`);
      setAnalytics(res?.data || null);
    } catch (err) {
      setError(err.message || 'Could not load analytics.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [range]);

  const kpis = analytics?.kpis || {
    visitsInRange: 0,
    totalVisitsAllTime: 0,
    totalMessages: 0,
    unreadMessages: 0,
    totalProjects: (data?.projects || []).length,
    publicProjects: (data?.projects || []).filter((p) => p?.visibility !== 'Draft').length,
  };

  const inventory = analytics?.inventory || [
    { section: 'Projects', count: (data?.projects || []).length },
    { section: 'Skills', count: (data?.skills || []).length },
    { section: 'Experience', count: (data?.experience || []).length },
    { section: 'Internships', count: (data?.internships || []).length },
    { section: 'Courses', count: (data?.courses || []).length },
    { section: 'Certificates', count: (data?.certificates || []).length },
  ];

  const conversionRate =
    kpis.visitsInRange > 0
      ? ((kpis.totalMessages / kpis.visitsInRange) * 100).toFixed(1)
      : '0.0';

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <span className="adm-mono adm-muted">REAL TELEMETRY</span>
          <h1>Analytics</h1>
        </div>
        <div className="adm-range-bar">
          {['7D', '30D', '90D', '1Y'].map((r) => (
            <button
              key={r}
              type="button"
              className={`adm-range-btn ${range === r ? 'is-active' : ''}`}
              onClick={() => setRange(r)}
            >
              {r}
            </button>
          ))}
          <button type="button" className="adm-icon-btn" onClick={load} title="Refresh">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {error && <p className="adm-error">{error}</p>}

      <section className="adm-grid-12">
        <article className="adm-card adm-col-7">
          <div className="adm-card-head">
            <h2>Portfolio Content Distribution</h2>
            <span className="adm-mono adm-muted">MONGODB RECORDS</span>
          </div>
          <div className="adm-chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={inventory} layout="vertical">
                <CartesianGrid stroke="#1E1E24" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} stroke="#9CA3AF" fontSize={11} />
                <YAxis
                  dataKey="section"
                  type="category"
                  stroke="#9CA3AF"
                  fontSize={11}
                  width={95}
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
                <Bar dataKey="count" fill="#6366F1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="adm-card adm-col-5">
          <div className="adm-card-head">
            <h2>Real Engagement Summary</h2>
            <span className="adm-mono adm-muted">{range}</span>
          </div>
          <div className="adm-list-stack">
            <div className="adm-list-row">
              <div>
                <strong>Visits ({range})</strong>
                <span className="adm-muted">Recorded public page loads</span>
              </div>
              <span className="adm-mono adm-tabular">
                {loading ? '…' : kpis.visitsInRange}
              </span>
            </div>
            <div className="adm-list-row">
              <div>
                <strong>All-Time Visits</strong>
                <span className="adm-muted">Total recorded since tracking enabled</span>
              </div>
              <span className="adm-mono adm-tabular">
                {loading ? '…' : kpis.totalVisitsAllTime}
              </span>
            </div>
            <div className="adm-list-row">
              <div>
                <strong>Inquiry Conversion</strong>
                <span className="adm-muted">Messages / Visits ({range})</span>
              </div>
              <span className="adm-delta is-pos adm-mono">{conversionRate}%</span>
            </div>
            <div className="adm-list-row">
              <div>
                <strong>Public vs. Total Projects</strong>
                <span className="adm-muted">Visible on portfolio</span>
              </div>
              <span className="adm-mono adm-tabular">
                {kpis.publicProjects} / {kpis.totalProjects}
              </span>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
