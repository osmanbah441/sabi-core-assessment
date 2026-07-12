import express, { json } from 'express';
import cors from 'cors';
import pkg from 'jsonwebtoken';
const { sign } = pkg;
import { compareSync } from 'bcryptjs';
import {db} from './db.js';
import { prismaAuthMiddleware } from './middleware.js';
import { prisma } from './prisma/client.js';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(json());

// ─────────────────────────────────────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────────────────────────────────────

// POST /api/auth/login
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !compareSync(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = sign(
      { id: user.id, email: user.email, role: user.role, clientId: user.clientId },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, clientId: user.clientId }
    });
  } catch (error) {
    next(error);
  }
});

// Apply the prismaAuthMiddleware to all routes that require authentication
app.use(prismaAuthMiddleware);


// ─────────────────────────────────────────────────────────────────────────────
// Syntheses
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/syntheses
// Returns { meta: { total, priorityCount, totalStudies }, data: [...] }
app.get('/api/syntheses', async (req, res, next) => {
  try {
    return res.json(await db.getSyntheses(req.tx));
  } catch (err) { next(err); }
});

// GET /api/syntheses/:id
app.get('/api/syntheses/:id', async (req, res, next) => {
  try {
    const synthesis = await db.getSynthesisById(req.tx, req.params.id);
    if (!synthesis) return res.status(404).json({ error: 'Synthesis not found' });
    return res.json(synthesis);
  } catch (err) { next(err); }
});

// POST /api/syntheses
app.post('/api/syntheses', async (req, res, next) => {
  try {
    const { title, isPriority } = req.body;
    if (!title) return res.status(400).json({ error: 'Missing required field: title' });

    return res.status(201).json(
      await db.createSynthesis(req.tx, req.user, { title, isPriority })
    );
  } catch (err) { next(err); }
});

// PATCH /api/syntheses/:id
app.patch('/api/syntheses/:id', async (req, res, next) => {
  try {
    const { title, isPriority } = req.body;
    if (title === undefined && isPriority === undefined) {
      return res.status(400).json({ error: 'Provide at least one field: title, isPriority' });
    }

    return res.json(
      await db.updateSynthesis(req.tx, req.params.id, { title, isPriority })
    );
  } catch (err) { next(err); }
});

// DELETE /api/syntheses/:id
app.delete('/api/syntheses/:id', async (req, res, next) => {
  try {
    await db.deleteSynthesis(req.tx, req.params.id);
    return res.status(204).send();
  } catch (err) { next(err); }
});

// ─────────────────────────────────────────────────────────────────────────────
// Studies
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/studies?synthesisId=<uuid>&status=<string>
// Returns { meta: { total, byStatus }, data: [...] }
app.get('/api/studies', async (req, res, next) => {
  try {
    const { synthesisId, status } = req.query;
    return res.json(await db.getStudies(req.tx, { synthesisId, status }));
  } catch (err) { next(err); }
});

// GET /api/studies/:id
app.get('/api/studies/:id', async (req, res, next) => {
  try { 
    const study = await db.getStudyById(req.tx, req.params.id);
    if (!study) return res.status(404).json({ error: 'Study not found' });
    return res.json(study);
  } catch (err) { next(err); }
});

// POST /api/studies
app.post('/api/studies', async (req, res, next) => {
  try {
    const { title, authors, year, abstract, status, synthesisId } = req.body;
    if (!title || !authors || !year || !abstract || !synthesisId) {
      return res.status(400).json({
        error: 'Missing required fields: title, authors, year, abstract, synthesisId'
      });
    }

    return res.status(201).json(
      await db.createStudy(req.tx, req.user, { title, authors, year, abstract, status, synthesisId })
    );
  } catch (err) { next(err); }
});

// PATCH /api/studies/:id
app.patch('/api/studies/:id', async (req, res, next) => {
  try {
    const { title, authors, year, abstract, status } = req.body;
    if (![title, authors, year, abstract, status].some(v => v !== undefined)) {
      return res.status(400).json({
        error: 'Provide at least one field: title, authors, year, abstract, status'
      });
    }

    return res.json(
      await db.updateStudy(req.tx, req.params.id, { title, authors, year, abstract, status })
    );
  } catch (err) { next(err); }
});

// DELETE /api/studies/:id
app.delete('/api/studies/:id', async (req, res, next) => {
  try {
    await db.deleteStudy(req.tx, req.params.id);
    return res.status(204).send();
  } catch (err) { next(err); }
});

// ─────────────────────────────────────────────────────────────────────────────
// Error handler
// ─────────────────────────────────────────────────────────────────────────────

app.use((err, req, res, next) => {
  console.error('API Error:', err);

  const msg = err.message || '';

  const isRLSViolation =
    msg.includes('insufficient_privilege') ||
    msg.includes('violates row-level security policy') ||
    msg.includes('42501') ||
    (err.meta?.code === '42501') ||
    (err.code === 'P2010' && err.meta?.message?.includes('42501'));

  if (isRLSViolation) {
    return res.status(403).json({
      error: 'Forbidden: Action violates multi-tenant security policy or role permissions.'
    });
  }

  if (err.code === 'P2025') return res.status(404).json({ error: 'Record not found.' });

  if (err.code?.startsWith('P')) {
    return res.status(400).json({ error: `Database Error: ${msg}`, code: err.code });
  }

  return res.status(500).json({ error: 'Internal Server Error', message: msg });
});

// ─────────────────────────────────────────────────────────────────────────────
// Bootstrap
// ─────────────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Sabi Core backend listening on port ${PORT}`));
