import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getDb } from './core/db.js';
import { seedIfEmpty } from './core/seed.js';
import { ValidationError } from './core/validation.js';

import authRoutes from './modules/auth.routes.js';
import academicsRoutes from './modules/academics.routes.js';
import admissionsRoutes from './modules/admissions.routes.js';
import placementsRoutes from './modules/placements.routes.js';
import campusRoutes from './modules/campus.routes.js';
import feesRoutes from './modules/fees.routes.js';
import degreesRoutes from './modules/degrees.routes.js';
import supportRoutes from './modules/support.routes.js';
import adminRoutes from './modules/admin.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');

/**
 * Creates and configures the Express application (testable without binding a port).
 */
export function createApp({ dbPath = null } = {}) {
  const db = getDb(dbPath);
  seedIfEmpty(db);

  const app = express();

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  // Health & API discovery endpoint
  app.get('/api/health', (_req, res) => {
    const deptCount = db.prepare('SELECT COUNT(*) AS cnt FROM departments').get().cnt;
    res.json({
      ok: true,
      service: 'RIET Jaipur Next-Gen Campus Platform API',
      institution: 'Rajasthan Institute of Engineering & Technology, Bhankrota, Jaipur',
      counsellingCodes: { REAP: '1025', CAM: '1025', RMCAAP: '225', RMAT: '278' },
      departmentsLoaded: deptCount,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/academics', academicsRoutes);
  app.use('/api/admissions', admissionsRoutes);
  app.use('/api/placements', placementsRoutes);
  app.use('/api/campus', campusRoutes);
  app.use('/api/fees', feesRoutes);
  app.use('/api/degrees', degreesRoutes);
  app.use('/api/support', supportRoutes);
  app.use('/api/admin', adminRoutes);

  // Unknown API routes return clean JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API endpoint not found.' });
  });

  // Serve built Vite SPA in production when dist exists
  if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  // Centralized error handler
  app.use((err, _req, res, _next) => {
    if (err instanceof ValidationError) {
      return res.status(err.statusCode).json({ ok: false, error: err.message, details: err.details });
    }
    if (err?.code === 'ERR_SQLITE_ERROR' || String(err?.message || '').includes('UNIQUE constraint')) {
      return res.status(409).json({ ok: false, error: 'Duplicate or conflicting record.' });
    }
    console.error('[RIET API Error]', err);
    return res.status(500).json({ ok: false, error: 'Internal server error.' });
  });

  return app;
}
