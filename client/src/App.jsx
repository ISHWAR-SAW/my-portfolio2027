import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { api } from './api.js';
import { seed } from './data/seed.js';
import Portfolio from './components/Portfolio.jsx';

// Strictly code-split Admin bundle so it never loads on public portfolio routes
const AdminRouter = lazy(() => import('./admin/AdminRouter.jsx'));

export default function App() {
  const [data, setData] = useState(seed);

  useEffect(() => {
    api('/api/portfolio')
      .then((x) => {
        if (x?.data) setData(x.data);
      })
      .catch(() => {});
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Portfolio data={data} />} />
      <Route
        path="/admin/*"
        element={
          <Suspense
            fallback={
              <div
                style={{
                  minHeight: '100vh',
                  background: '#0A0A0C',
                  color: '#9CA3AF',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: 12,
                }}
              >
                LOADING ADMIN CONSOLE…
              </div>
            }
          >
            <AdminRouter data={data} setData={setData} />
          </Suspense>
        }
      />
      <Route path="*" element={<Portfolio data={data} />} />
    </Routes>
  );
}
