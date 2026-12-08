import { Router } from 'express';
import { getDb } from '../core/db.js';
import { requireAuth, requireRole } from '../core/auth.js';
import { cleanStr, validateEnum } from '../core/validation.js';
import { asyncHandler, sendOk } from '../core/httpHelpers.js';
import { recordAudit } from '../core/audit.js';

const router = Router();

router.get('/departments', asyncHandler(async (req, res) => {
  const db = getDb();
  const level = req.query.level ? String(req.query.level).trim() : '';
  const search = req.query.q ? String(req.query.q).trim().toLowerCase() : '';

  const rows = db.prepare('SELECT * FROM departments ORDER BY id ASC').all();
  const mapped = rows
    .map((d) => ({
      ...d,
      key_labs: JSON.parse(d.key_labs_json),
      highlights: JSON.parse(d.highlights_json),
      key_labs_json: undefined,
      highlights_json: undefined,
    }))
    .filter((d) => (!level || d.level === level))
    .filter((d) => (!search || d.name.toLowerCase().includes(search) || d.short_code.toLowerCase().includes(search) || d.summary.toLowerCase().includes(search)));

  return sendOk(res, mapped, { total: mapped.length });
}));

router.get('/departments/:slug', asyncHandler(async (req, res) => {
  const db = getDb();
  const dept = db.prepare('SELECT * FROM departments WHERE slug = ?').get(req.params.slug);
  if (!dept) {
    return res.status(404).json({ ok: false, error: 'Department not found.' });
  }
  const faculty = db.prepare('SELECT * FROM faculty_members WHERE department_slug = ? ORDER BY id ASC').all(dept.slug);
  const programs = db.prepare('SELECT * FROM programs WHERE department_slug = ? ORDER BY id ASC').all(dept.slug);
  const resources = db.prepare('SELECT * FROM academic_resources WHERE department_slug = ? ORDER BY id DESC').all(dept.slug);

  return sendOk(res, {
    ...dept,
    key_labs: JSON.parse(dept.key_labs_json),
    highlights: JSON.parse(dept.highlights_json),
    key_labs_json: undefined,
    highlights_json: undefined,
    faculty,
    programs,
    resources,
  });
}));

router.get('/programs', asyncHandler(async (req, res) => {
  const db = getDb();
  const level = req.query.level ? String(req.query.level).trim() : '';
  let rows;
  if (level) {
    rows = db.prepare(`
      SELECT p.*, d.name AS department_name
      FROM programs p
      JOIN departments d ON d.slug = p.department_slug
      WHERE p.degree_level = ?
      ORDER BY p.id ASC
    `).all(level);
  } else {
    rows = db.prepare(`
      SELECT p.*, d.name AS department_name
      FROM programs p
      JOIN departments d ON d.slug = p.department_slug
      ORDER BY p.id ASC
    `).all();
  }
  return sendOk(res, rows, { total: rows.length });
}));

router.get('/resources', asyncHandler(async (req, res) => {
  const db = getDb();
  const category = req.query.category ? String(req.query.category).trim() : '';
  const departmentSlug = req.query.department ? String(req.query.department).trim() : '';

  const rows = db.prepare('SELECT * FROM academic_resources ORDER BY id DESC').all()
    .filter((r) => (!category || r.category === category))
    .filter((r) => (!departmentSlug || r.department_slug === departmentSlug));

  return sendOk(res, rows, { total: rows.length });
}));

router.post('/resources', requireAuth, requireRole('admin', 'faculty'), asyncHandler(async (req, res) => {
  const db = getDb();
  const title = cleanStr(req.body.title, 'Title', { min: 4, max: 180 });
  const category = validateEnum(
    req.body.category,
    ['Lab Manual', 'Academic Calendar', 'Holiday Calendar', 'Statutory Approval', 'Syllabus', 'Newsletter'],
    'Category'
  );
  const departmentSlug = cleanStr(req.body.departmentSlug, 'Department', { required: false, max: 100 }) || null;
  const semester = cleanStr(req.body.semester, 'Semester', { required: false, max: 30 }) || 'All';
  const sessionYear = cleanStr(req.body.sessionYear || '2026-27', 'Session Year', { max: 20 });
  const fileUrl = cleanStr(req.body.fileUrl || '#document', 'File URL', { max: 300 });
  const description = cleanStr(req.body.description, 'Description', { min: 8, max: 600 });

  const result = db.prepare(`
    INSERT INTO academic_resources (title, category, department_slug, semester, session_year, file_url, description, published_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(title, category, departmentSlug, semester, sessionYear, fileUrl, description, req.user.name);

  const created = db.prepare('SELECT * FROM academic_resources WHERE id = ?').get(result.lastInsertRowid);
  recordAudit(db, {
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'RESOURCE_PUBLISHED',
    entityType: 'academic_resource',
    entityId: created.id,
    details: { title, category }
  });

  return sendOk(res, created, undefined, 201);
}));

export default router;
