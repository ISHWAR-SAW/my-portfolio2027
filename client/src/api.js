const API = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, '');

export async function api(path, opts = {}) {
  const r = await fetch(API + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });

  let j = null;
  try {
    j = await r.json();
  } catch {
    j = null;
  }

  if (!r.ok) {
    throw Error(j?.error || `Request failed (${r.status})`);
  }
  return j;
}
