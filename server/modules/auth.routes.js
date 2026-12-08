import { Router } from 'express';
import { getDb } from '../core/db.js';
import { hashPassword, verifyPassword, signToken, requireAuth } from '../core/auth.js';
import { cleanStr, validateEmail, validatePhone } from '../core/validation.js';
import { asyncHandler, sendOk } from '../core/httpHelpers.js';
import { recordAudit } from '../core/audit.js';

const router = Router();

router.post('/register', asyncHandler(async (req, res) => {
  const db = getDb();
  const fullName = cleanStr(req.body.fullName, 'Full Name', { min: 2, max: 120 });
  const email = validateEmail(req.body.email);
  const phone = validatePhone(req.body.phone);
  const password = cleanStr(req.body.password, 'Password', { min: 6, max: 100 });
  const departmentSlug = cleanStr(req.body.departmentSlug, 'Department', { required: false, max: 100 }) || null;
  const rollNumber = cleanStr(req.body.rollNumber, 'Roll Number', { required: false, max: 40 }) || null;
  const cgpa = req.body.cgpa !== undefined && req.body.cgpa !== '' ? Number(req.body.cgpa) : 0;
  const activeBacklogs = req.body.activeBacklogs !== undefined && req.body.activeBacklogs !== '' ? Number(req.body.activeBacklogs) : 0;

  if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
    return res.status(400).json({ ok: false, error: 'CGPA must be between 0 and 10.' });
  }
  if (!Number.isInteger(activeBacklogs) || activeBacklogs < 0 || activeBacklogs > 20) {
    return res.status(400).json({ ok: false, error: 'Active backlogs must be an integer between 0 and 20.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ ok: false, error: 'An account with this email already exists.' });
  }

  if (departmentSlug) {
    const dept = db.prepare('SELECT slug FROM departments WHERE slug = ?').get(departmentSlug);
    if (!dept) {
      return res.status(400).json({ ok: false, error: 'Selected department does not exist.' });
    }
  }

  const result = db.prepare(`
    INSERT INTO users (full_name, email, phone, password_hash, role, department_slug, roll_number, cgpa, active_backlogs, passing_year)
    VALUES (?, ?, ?, ?, 'student', ?, ?, ?, ?, 2027)
  `).run(fullName, email, phone, hashPassword(password), departmentSlug, rollNumber, cgpa, activeBacklogs);

  const user = db.prepare('SELECT id, full_name, email, phone, role, department_slug, roll_number, cgpa, active_backlogs, passing_year FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = signToken(user);

  recordAudit(db, {
    actorEmail: email,
    actorRole: 'student',
    action: 'USER_REGISTERED',
    entityType: 'user',
    entityId: user.id,
    details: { departmentSlug }
  });

  return sendOk(res, { token, user }, undefined, 201);
}));

router.post('/login', asyncHandler(async (req, res) => {
  const db = getDb();
  const email = validateEmail(req.body.email);
  const password = cleanStr(req.body.password, 'Password', { min: 1, max: 100 });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ ok: false, error: 'Invalid email or password.' });
  }

  const safeUser = {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    department_slug: user.department_slug,
    roll_number: user.roll_number,
    cgpa: user.cgpa,
    active_backlogs: user.active_backlogs,
    passing_year: user.passing_year,
  };
  const token = signToken(safeUser);
  return sendOk(res, { token, user: safeUser });
}));

router.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const db = getDb();
  const user = db.prepare(`
    SELECT id, full_name, email, phone, role, department_slug, roll_number, cgpa, active_backlogs, passing_year, created_at
    FROM users WHERE id = ?
  `).get(req.user.sub);
  if (!user) {
    return res.status(404).json({ ok: false, error: 'User account not found.' });
  }
  const placementApplications = db.prepare('SELECT COUNT(*) AS count FROM placement_applications WHERE user_id = ?').get(user.id).count;
  const grievances = db.prepare('SELECT COUNT(*) AS count FROM grievances WHERE email = ?').get(user.email).count;
  return sendOk(res, { user, summary: { placementApplications, grievances } });
}));

export default router;
