import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Command,
  FolderKanban,
  HelpCircle,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Shield,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api.js';

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/messages', label: 'Messages', icon: Inbox },
  { to: '/admin/profile', label: 'Profile & Resume', icon: UserCheck },
  { to: '/admin/portfolio', label: 'Portfolio CMS', icon: Layers },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/internships', label: 'Internships', icon: Briefcase },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
  { to: '/admin/support', label: 'Support', icon: HelpCircle },
];

export default function AdminLayout({ role, setRole, onLogout, sessionSecondsLeft }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  async function loadNotifications() {
    try {
      const res = await api('/api/analytics?range=7D');
      const d = res?.data;
      if (!d) return;

      const items = [];
      const unreadMsgs = (d.recentMessages || []).filter((m) => !m.read);
      setUnreadCount(d.kpis?.unreadMessages || 0);

      for (const m of unreadMsgs.slice(0, 4)) {
        items.push({
          id: m._id,
          text: `New message from ${m.name} (${m.email})`,
          to: '/admin/messages',
          time: m.createdAt ? new Date(m.createdAt).toLocaleDateString() : '',
        });
      }

      if (!d.hasResume) {
        items.push({
          id: 'no-resume',
          text: 'Resume PDF / URL not uploaded yet',
          to: '/admin/profile',
          time: 'Profile',
        });
      }

      if ((d.kpis?.totalProjects || 0) > (d.kpis?.publicProjects || 0)) {
        const drafts = d.kpis.totalProjects - d.kpis.publicProjects;
        items.push({
          id: 'draft-projects',
          text: `${drafts} draft project(s) hidden from public`,
          to: '/admin/projects',
          time: 'Projects',
        });
      }

      setNotifications(items);
    } catch {
      // ignore background notification fetch errors
    }
  }

  useEffect(() => {
    loadNotifications();
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredCommands = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter((item) => item.label.toLowerCase().includes(q));
  }, [cmdQuery]);

  const minsLeft = Math.max(0, Math.ceil(sessionSecondsLeft / 60));

  return (
    <div className={`adm-shell ${collapsed ? 'is-collapsed' : ''}`}>
      {/* Collapsible Left Sidebar */}
      <aside className="adm-sidebar" aria-label="Admin Navigation">
        <div className="adm-sidebar-top">
          <div className="adm-brand">
            <span className="adm-logo-badge">IS</span>
            {!collapsed && (
              <div className="adm-brand-text">
                <strong>Admin OS</strong>
                <span className="adm-mono">v2.4</span>
              </div>
            )}
          </div>
          <button
            type="button"
            className="adm-icon-btn"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        <nav className="adm-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const showBadge = item.to === '/admin/messages' && unreadCount > 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `adm-nav-link ${isActive ? 'is-active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={17} />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && showBadge && (
                  <span
                    className="adm-mono"
                    style={{
                      marginLeft: 'auto',
                      padding: '1px 6px',
                      borderRadius: 999,
                      background: 'rgba(99, 102, 241, 0.25)',
                      color: '#fff',
                      fontSize: 10,
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="adm-sidebar-foot">
          <button type="button" onClick={onLogout} className="adm-nav-link adm-logout-btn">
            <LogOut size={17} />
            {!collapsed && <span>Log out</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="adm-main">
        {/* Sticky 56px Top Bar */}
        <header className="adm-topbar">
          <button
            type="button"
            className="adm-search-trigger"
            onClick={() => setCmdOpen(true)}
          >
            <Search size={14} />
            <span>Search modules, users, commands…</span>
            <kbd className="adm-kbd">
              <Command size={11} />K
            </kbd>
          </button>

          <div className="adm-topbar-right">
            <span className="adm-env-badge adm-mono">LIVE</span>
            <span className="adm-session-pill adm-mono" title="Session inactivity timeout">
              TTL {minsLeft}m
            </span>

            <div className="adm-notif-wrap">
              <button
                type="button"
                className="adm-icon-btn"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  loadNotifications();
                }}
              >
                <Bell size={16} />
                {notifications.length > 0 && <span className="adm-notif-dot" />}
              </button>
              {notifOpen && (
                <div className="adm-popover">
                  <div className="adm-popover-head">
                    <strong>Notifications</strong>
                    <span className="adm-mono">{notifications.length} ACTIVE</span>
                  </div>
                  <div className="adm-popover-list">
                    {notifications.length === 0 ? (
                      <div>No pending alerts. Everything is up to date.</div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(n.to);
                          }}
                          style={{
                            textAlign: 'left',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid var(--adm-border)',
                            borderRadius: 6,
                            padding: '8px 10px',
                            color: 'var(--adm-text)',
                            cursor: 'pointer',
                            fontSize: 12,
                          }}
                        >
                          <div>{n.text}</div>
                          <span className="adm-mono adm-muted" style={{ fontSize: 10 }}>
                            {n.time} →
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="adm-profile-pill">
              <Shield size={14} className="adm-indigo" />
              <select
                aria-label="Active RBAC Role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="adm-role-select"
              >
                <option value="Super Admin">Super Admin</option>
                <option value="Editor">Editor</option>
                <option value="Reviewer">Reviewer</option>
              </select>
            </div>
          </div>
        </header>

        <main className="adm-content">
          <Outlet />
        </main>
      </div>

      {/* Cmd+K Command Palette */}
      {cmdOpen && (
        <div className="adm-modal-backdrop" onClick={() => setCmdOpen(false)}>
          <div className="adm-cmd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-cmd-input-row">
              <Search size={16} />
              <input
                autoFocus
                type="text"
                placeholder="Jump to admin route…"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
              />
              <button
                type="button"
                className="adm-icon-btn"
                onClick={() => setCmdOpen(false)}
                aria-label="Close search"
              >
                <X size={15} />
              </button>
            </div>
            <div className="adm-cmd-list">
              {filteredCommands.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    type="button"
                    className="adm-cmd-item"
                    onClick={() => {
                      navigate(item.to);
                      setCmdOpen(false);
                      setCmdQuery('');
                    }}
                  >
                    <Icon size={15} />
                    <span>{item.label}</span>
                    <span className="adm-mono adm-muted">{item.to}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
