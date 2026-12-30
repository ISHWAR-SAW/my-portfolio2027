# Ishwar Portfolio + Admin

React/Vite frontend and Express/MongoDB backend. Admin URL: `/admin`.

## Setup
1. Install Node.js 20+ and have a MongoDB database.
2. Copy `server/.env.example` to `server/.env`; set database URL, long random session secret, admin email and unique password.
3. In `server`: `npm install`, `npm run seed-admin`, `npm run dev`.
4. In `client`: `npm install`, `npm run dev`.
5. Open the Vite URL and visit `/admin`.

The admin password is bcrypt-hashed. Sessions are stored in MongoDB and use HttpOnly cookies. Keep `.env` private. For production use HTTPS, set `NODE_ENV=production`, `COOKIE_SECURE=true`, and set `CLIENT_ORIGIN` to the exact website origin. This is a starter project; add MFA and a dedicated CSRF-token flow before high-impact use.
