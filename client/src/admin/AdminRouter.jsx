import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import AdminLogin from './AdminLogin.jsx';
import AdminLayout from './AdminLayout.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import AdminAnalytics from './AdminAnalytics.jsx';
import AdminProfile from './AdminProfile.jsx';
import AdminMessages from './AdminMessages.jsx';
import AdminPortfolioCMS from './AdminPortfolioCMS.jsx';
import {
  AdminCertificates,
  AdminCourses,
  AdminInternships,
  AdminProjects,
  AdminUsers,
} from './AdminModules.jsx';
import { AdminSettings, AdminSupport } from './AdminSystem.jsx';
import './admin.css';

const SESSION_TIMEOUT_SECONDS = 30 * 60; // 30-minute inactivity timeout

export default function AdminRouter({ data, setData }) {
  const navigate = useNavigate();
  const [authState, setAuthState] = useState('checking'); // 'checking' | 'authed' | 'guest'
  const [role, setRole] = useState('Super Admin');
  const [secondsLeft, setSecondsLeft] = useState(SESSION_TIMEOUT_SECONDS);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api('/api/auth/me')
      .then(() => setAuthState('authed'))
      .catch(() => setAuthState('guest'));
  }, []);

  // Session inactivity countdown + auto-logout
  useEffect(() => {
    if (authState !== 'authed') return;
    const resetTimer = () => setSecondsLeft(SESSION_TIMEOUT_SECONDS);
    const events = ['mousemove', 'keydown', 'click'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer));

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          handleLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
      clearInterval(timer);
    };
  }, [authState]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }

  async function handleLogout() {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore logout errors
    }
    setAuthState('guest');
    navigate('/admin/login', { replace: true });
  }

  if (authState === 'checking') {
    return (
      <div className="adm-loading">
        <div className="adm-skeleton-bar" />
        <span className="adm-mono adm-muted">VERIFYING ADMIN SESSION…</span>
      </div>
    );
  }

  return (
    <>
      <Routes>
        <Route
          path="login"
          element={
            authState === 'authed' ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <AdminLogin
                onAuthenticated={(chosenRole) => {
                  setRole(chosenRole);
                  setSecondsLeft(SESSION_TIMEOUT_SECONDS);
                  setAuthState('authed');
                }}
              />
            )
          }
        />

        <Route
          element={
            authState === 'authed' ? (
              <AdminLayout
                role={role}
                setRole={setRole}
                onLogout={handleLogout}
                sessionSecondsLeft={secondsLeft}
              />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="dashboard"
            element={<AdminDashboard data={data} onActionToast={showToast} />}
          />
          <Route path="analytics" element={<AdminAnalytics data={data} />} />
          <Route
            path="messages"
            element={<AdminMessages onActionToast={showToast} />}
          />
          <Route
            path="profile"
            element={
              <AdminProfile data={data} setData={setData} onActionToast={showToast} />
            }
          />
          <Route
            path="portfolio"
            element={
              <AdminPortfolioCMS data={data} setData={setData} onActionToast={showToast} />
            }
          />
          <Route path="users" element={<AdminUsers onActionToast={showToast} />} />
          <Route
            path="internships"
            element={
              <AdminInternships data={data} setData={setData} onActionToast={showToast} />
            }
          />
          <Route
            path="projects"
            element={
              <AdminProjects data={data} setData={setData} onActionToast={showToast} />
            }
          />
          <Route
            path="courses"
            element={<AdminCourses data={data} setData={setData} onActionToast={showToast} />}
          />
          <Route
            path="certificates"
            element={
              <AdminCertificates data={data} setData={setData} onActionToast={showToast} />
            }
          />
          <Route
            path="settings"
            element={
              <AdminSettings data={data} setData={setData} onActionToast={showToast} />
            }
          />
          <Route path="support" element={<AdminSupport onActionToast={showToast} />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>
      </Routes>

      {toast && (
        <div className="adm-toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
