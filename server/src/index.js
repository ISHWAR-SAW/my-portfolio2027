import path from 'path';
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { Admin, Message, Portfolio, Visit } from './models.js';

const app = express();
const prod = process.env.NODE_ENV === 'production';
const origin = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').replace(/\/+$/, '');
const cookieSecure = process.env.COOKIE_SECURE === 'true';

if (prod) app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin, credentials: true }));
app.use(express.json({ limit: '15mb' }));
app.use(
  session({
    name: 'ishwar.sid',
    secret: process.env.SESSION_SECRET || 'dev-secret-change-this',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
    cookie: {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: cookieSecure ? 'none' : 'lax',
      maxAge: 28800000,
    },
  })
);

const limiter = rateLimit({ windowMs: 900000, limit: 15 });
const contactLimiter = rateLimit({ windowMs: 900000, limit: 20 });

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const originCheck = (req, res, next) => {
  const reqOrigin = (req.get('origin') || '').replace(/\/+$/, '');
  if (reqOrigin && reqOrigin !== origin) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  next();
};

const auth = (req, res, next) =>
  req.session.admin?.role
    ? next()
    : res.status(401).json({ error: 'Please sign in' });

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

// Public portfolio read
app.get(
  '/api/portfolio',
  wrap(async (req, res) => {
    const d = await Portfolio.findOne().lean();
    res.json({ data: d });
  })
);

// Public visit tracking
app.post(
  '/api/track',
  originCheck,
  wrap(async (req, res) => {
    const path = String(req.body?.path || '/').slice(0, 200);
    const referrer = String(req.get('referer') || '').slice(0, 500);
    await Visit.create({ path, referrer });
    res.status(201).json({ ok: true });
  })
);

// Public contact message submission
app.post(
  '/api/messages',
  contactLimiter,
  originCheck,
  wrap(async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const message = String(req.body?.message || '').trim();

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const created = await Message.create({ name, email, message });
    res.status(201).json({ ok: true, data: created });
  })
);

// Admin Auth
app.post(
  '/api/auth/login',
  limiter,
  originCheck,
  wrap(async (req, res) => {
    const a = await Admin.findOne({ email: String(req.body.email || '').toLowerCase() });
    if (!a || !(await bcrypt.compare(String(req.body.password || ''), a.passwordHash))) {
      return res.status(401).json({ error: 'Email or password is incorrect' });
    }
    if (a.status === 'Inactive') {
      return res.status(403).json({ error: 'This admin account is inactive' });
    }
    req.session.regenerate((e) => {
      if (e) return res.status(500).json({ error: 'Session error' });
      req.session.admin = { id: String(a._id), role: a.role };
      req.session.save((err) =>
        err ? res.status(500).json({ error: 'Session error' }) : res.json({ ok: true })
      );
    });
  })
);

app.get('/api/auth/me', auth, (req, res) => res.json({ ok: true, role: req.session.admin.role }));

app.post('/api/auth/logout', originCheck, auth, (req, res) =>
  req.session.destroy((e) => {
    res.clearCookie('ishwar.sid', {
      httpOnly: true,
      sameSite: cookieSecure ? 'none' : 'lax',
      secure: cookieSecure,
    });
    res.json({ ok: !e });
  })
);

// Admin Portfolio CMS update
app.put(
  '/api/portfolio',
  originCheck,
  auth,
  wrap(async (req, res) => {
    const keys = [
      'profile',
      'skills',
      'projects',
      'experience',
      'education',
      'certificates',
      'courses',
      'internships',
    ];
    const d = {};
    for (const k of keys) {
      if (req.body[k] !== undefined) d[k] = req.body[k];
    }
    const saved = await Portfolio.findOneAndUpdate(
      {},
      { $set: d },
      { upsert: true, new: true }
    ).lean();
    res.json({ data: saved });
  })
);

// Admin Messages Inbox routes
app.get(
  '/api/messages',
  auth,
  wrap(async (req, res) => {
    const list = await Message.find().sort({ createdAt: -1 }).lean();
    res.json({ data: list });
  })
);

app.patch(
  '/api/messages/:id',
  originCheck,
  auth,
  wrap(async (req, res) => {
    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { $set: { read: Boolean(req.body?.read) } },
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ error: 'Message not found' });
    res.json({ data: updated });
  })
);

app.delete(
  '/api/messages/:id',
  originCheck,
  auth,
  wrap(async (req, res) => {
    const deleted = await Message.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: 'Message not found' });
    res.json({ ok: true });
  })
);

// Admin Users Management
app.get(
  '/api/users',
  auth,
  wrap(async (req, res) => {
    const [accounts, messages] = await Promise.all([
      Admin.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean(),
      Message.find().sort({ createdAt: -1 }).lean(),
    ]);

    const contactMap = new Map();
    for (const m of messages) {
      const key = m.email.toLowerCase();
      if (!contactMap.has(key)) {
        contactMap.set(key, {
          email: m.email,
          name: m.name,
          lastContact: m.createdAt,
          messageCount: 1,
          messages: [m],
        });
      } else {
        const entry = contactMap.get(key);
        entry.messageCount += 1;
        entry.messages.push(m);
      }
    }

    res.json({
      data: {
        accounts,
        contacts: Array.from(contactMap.values()),
      },
    });
  })
);

app.post(
  '/api/users',
  originCheck,
  auth,
  wrap(async (req, res) => {
    const name = String(req.body?.name || '').trim() || 'Team Member';
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const role = String(req.body?.role || 'editor');

    if (!email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Valid email and password (min 6 chars) required.' });
    }
    const existing = await Admin.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await Admin.create({ name, email, passwordHash, role, status: 'Active' });
    res.status(201).json({
      data: {
        _id: created._id,
        name: created.name,
        email: created.email,
        role: created.role,
        status: created.status,
        createdAt: created.createdAt,
      },
    });
  })
);

app.patch(
  '/api/users/:id',
  originCheck,
  auth,
  wrap(async (req, res) => {
    const patch = {};
    if (req.body?.role !== undefined) patch.role = String(req.body.role);
    if (req.body?.status !== undefined) patch.status = String(req.body.status);
    if (req.body?.name !== undefined) patch.name = String(req.body.name).trim();

    const updated = await Admin.findByIdAndUpdate(
      req.params.id,
      { $set: patch },
      { new: true, projection: { passwordHash: 0 } }
    ).lean();
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json({ data: updated });
  })
);

app.delete(
  '/api/users/:id',
  originCheck,
  auth,
  wrap(async (req, res) => {
    if (String(req.params.id) === String(req.session.admin?.id)) {
      return res.status(400).json({ error: 'You cannot delete your own active admin account.' });
    }
    const total = await Admin.countDocuments();
    if (total <= 1) {
      return res.status(400).json({ error: 'At least one admin account must remain.' });
    }
    const deleted = await Admin.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: 'User not found' });
    res.json({ ok: true });
  })
);

// Admin Real Analytics Endpoint
app.get(
  '/api/analytics',
  auth,
  wrap(async (req, res) => {
    const range = String(req.query.range || '7D');
    const now = new Date();
    let startDate = new Date(now);

    if (range === 'Custom' && req.query.from) {
      const parsed = new Date(String(req.query.from));
      if (!Number.isNaN(parsed.getTime())) startDate = parsed;
    } else if (range === '30D') {
      startDate.setDate(now.getDate() - 29);
    } else if (range === '90D') {
      startDate.setDate(now.getDate() - 89);
    } else if (range === '1Y') {
      startDate.setFullYear(now.getFullYear() - 1);
    } else {
      startDate.setDate(now.getDate() - 6);
    }
    startDate.setHours(0, 0, 0, 0);

    let endDate = now;
    if (range === 'Custom' && req.query.to) {
      const parsedTo = new Date(String(req.query.to));
      if (!Number.isNaN(parsedTo.getTime())) {
        parsedTo.setHours(23, 59, 59, 999);
        endDate = parsedTo;
      }
    }

    const [
      visits,
      messages,
      totalVisitsAllTime,
      totalMessages,
      unreadMessages,
      recentMessages,
      portfolio,
    ] = await Promise.all([
      Visit.find({ createdAt: { $gte: startDate, $lte: endDate } }).lean(),
      Message.find({ createdAt: { $gte: startDate, $lte: endDate } }).lean(),
      Visit.countDocuments(),
      Message.countDocuments(),
      Message.countDocuments({ read: false }),
      Message.find().sort({ createdAt: -1 }).limit(6).lean(),
      Portfolio.findOne().lean(),
    ]);

    const buckets = new Map();
    const cursor = new Date(startDate);
    const maxDays = 366;
    let count = 0;
    while (cursor <= endDate && count < maxDays) {
      const key = cursor.toISOString().slice(0, 10);
      buckets.set(key, {
        name: key.slice(5),
        visits: 0,
        messages: 0,
      });
      cursor.setDate(cursor.getDate() + 1);
      count += 1;
    }

    for (const v of visits) {
      const key = new Date(v.createdAt).toISOString().slice(0, 10);
      if (buckets.has(key)) buckets.get(key).visits += 1;
    }
    for (const m of messages) {
      const key = new Date(m.createdAt).toISOString().slice(0, 10);
      if (buckets.has(key)) buckets.get(key).messages += 1;
    }

    const projects = portfolio?.projects || [];
    const publicProjects = projects.filter((p) => p?.visibility !== 'Draft').length;
    const certificates = portfolio?.certificates || [];
    const validCertificates = certificates.filter(
      (c) => typeof c === 'string' || c?.status !== 'Revoked'
    ).length;

    res.json({
      data: {
        kpis: {
          visitsInRange: visits.length,
          totalVisitsAllTime,
          totalMessages,
          unreadMessages,
          totalProjects: projects.length,
          publicProjects,
          totalCertificates: certificates.length,
          validCertificates,
        },
        series: Array.from(buckets.values()),
        inventory: [
          { section: 'Projects', count: projects.length },
          { section: 'Skills', count: (portfolio?.skills || []).length },
          { section: 'Experience', count: (portfolio?.experience || []).length },
          { section: 'Internships', count: (portfolio?.internships || []).length },
          { section: 'Courses', count: (portfolio?.courses || []).length },
          { section: 'Certificates', count: certificates.length },
        ],
        recentMessages,
        hasResume: Boolean(portfolio?.profile?.resumeData || portfolio?.profile?.resumeUrl),
        hasEmail: Boolean(portfolio?.profile?.email),
      },
    });
  })
);

// Global JSON error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

await mongoose.connect(process.env.MONGODB_URI);
app.use(express.static(path.join(path.resolve(), 'client/dist')));
app.get('/', (req, res) => {
  res.send('API is running');
});
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(path.resolve(), 'client/dist/index.html'));
});
app.listen(Number(process.env.PORT || 4000), () => console.log('API ready'));
