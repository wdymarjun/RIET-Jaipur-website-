import { Router } from 'express';
import { getDb } from '../core/db.js';
import { requireAuth, requireRole } from '../core/auth.js';
import { cleanStr, validateEmail, validatePhone, validateEnum, validateNumber, makeRefCode } from '../core/validation.js';
import { asyncHandler, sendOk, createRateLimiter } from '../core/httpHelpers.js';
import { recordAudit } from '../core/audit.js';

const router = Router();
const supportLimiter = createRateLimiter({ windowMs: 60_000, max: 25 });

// AICTE Grievance Redressal Cell & ICC Portal (replaces static /grievance-cell/)
router.post('/grievances', supportLimiter, asyncHandler(async (req, res) => {
  const db = getDb();
  const isConfidential = Boolean(req.body.isConfidential) ? 1 : 0;
  const complainantName = isConfidential
    ? 'Confidential Complainant'
    : cleanStr(req.body.complainantName, 'Complainant Name', { min: 2, max: 120 });
  const complainantRole = validateEnum(req.body.complainantRole, ['Student', 'Parent', 'Faculty', 'Staff'], 'Role');
  const email = validateEmail(req.body.email);
  const phone = validatePhone(req.body.phone);
  const rollOrEmpId = cleanStr(req.body.rollOrEmpId, 'Roll / Employee ID', { required: false, max: 40 });
  const category = validateEnum(
    req.body.category,
    ['Academic', 'Examination', 'Hostel & Mess', 'Anti-Ragging', 'ICC / Harassment', 'Fee & Scholarship', 'Infrastructure'],
    'Grievance Category'
  );
  const subject = cleanStr(req.body.subject, 'Subject', { min: 4, max: 180 });
  const description = cleanStr(req.body.description, 'Description', { min: 15, max: 2500 });

  // Automatic SLA & Priority routing for statutory Anti-Ragging and ICC categories
  const isUrgent = category === 'Anti-Ragging' || category === 'ICC / Harassment';
  const priority = isUrgent ? 'urgent' : (req.body.priority === 'high' ? 'high' : 'normal');
  const slaDays = isUrgent ? 2 : 7;
  const dueDate = new Date(Date.now() + slaDays * 86_400_000).toISOString().slice(0, 10);

  const ticketCode = makeRefCode('GRV');
  const result = db.prepare(`
    INSERT INTO grievances (
      ticket_code, complainant_name, complainant_role, email, phone, roll_or_emp_id,
      category, subject, description, is_confidential, priority, sla_due_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(ticketCode, complainantName, complainantRole, email, phone, rollOrEmpId, category, subject, description, isConfidential, priority, dueDate);

  const created = db.prepare('SELECT * FROM grievances WHERE id = ?').get(result.lastInsertRowid);
  recordAudit(db, {
    actorEmail: isConfidential ? 'confidential@rietjaipur.ac.in' : email,
    actorRole: complainantRole.toLowerCase(),
    action: 'GRIEVANCE_FILED',
    entityType: 'grievance',
    entityId: ticketCode,
    details: { category, priority, isConfidential: Boolean(isConfidential) }
  });

  return sendOk(res, created, undefined, 201);
}));

router.get('/grievances/track/:ticketCode', asyncHandler(async (req, res) => {
  const db = getDb();
  const code = String(req.params.ticketCode).trim().toUpperCase();
  const row = db.prepare(`
    SELECT ticket_code, complainant_role, category, subject, priority, status, sla_due_date, committee_notes, resolved_at, created_at, updated_at
    FROM grievances WHERE UPPER(ticket_code) = ?
  `).get(code);

  if (!row) {
    return res.status(404).json({ ok: false, error: 'Grievance ticket not found.' });
  }
  return sendOk(res, row);
}));

router.get('/grievances', requireAuth, requireRole('admin', 'faculty'), asyncHandler(async (req, res) => {
  const db = getDb();
  const status = req.query.status ? String(req.query.status).trim() : '';
  const rows = db.prepare('SELECT * FROM grievances ORDER BY id DESC').all()
    .map((g) => (g.is_confidential ? { ...g, complainant_name: 'Confidential (Protected)', email: '***@protected', phone: '**********' } : g))
    .filter((g) => (!status || g.status === status));

  return sendOk(res, rows, { total: rows.length });
}));

router.patch('/grievances/:id', requireAuth, requireRole('admin', 'faculty'), asyncHandler(async (req, res) => {
  const db = getDb();
  const status = validateEnum(req.body.status, ['open', 'investigating', 'resolved', 'closed'], 'Status');
  const committeeNotes = cleanStr(req.body.committeeNotes, 'Committee Notes', { required: false, max: 1000 });

  const existing = db.prepare('SELECT * FROM grievances WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Grievance ticket not found.' });
  }

  const resolvedAtSql = (status === 'resolved' || status === 'closed') ? "datetime('now')" : 'NULL';
  db.prepare(`
    UPDATE grievances
    SET status = ?, committee_notes = ?, resolved_at = ${resolvedAtSql}, updated_at = datetime('now')
    WHERE id = ?
  `).run(status, committeeNotes, existing.id);

  const updated = db.prepare('SELECT * FROM grievances WHERE id = ?').get(existing.id);
  recordAudit(db, {
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'GRIEVANCE_UPDATED',
    entityType: 'grievance',
    entityId: existing.ticket_code,
    details: { from: existing.status, to: status }
  });

  return sendOk(res, updated);
}));

// Structured Faculty / Student Feedback (replaces CF7 #6573)
router.post('/feedback', supportLimiter, asyncHandler(async (req, res) => {
  const db = getDb();
  const respondentName = cleanStr(req.body.respondentName, 'Your Name', { min: 2, max: 120 });
  const respondentEmail = validateEmail(req.body.respondentEmail, 'Your Email');
  const occupation = validateEnum(req.body.occupation, ['Student', 'Faculty', 'Parent', 'Alumni'], 'Occupation');
  const departmentSlug = cleanStr(req.body.departmentSlug, 'Department', { required: false, max: 100 }) || null;
  const teachingRating = validateNumber(req.body.teachingRating, 'Teaching Rating', { min: 1, max: 5, integer: true });
  const labsRating = validateNumber(req.body.labsRating, 'Labs Rating', { min: 1, max: 5, integer: true });
  const placementsRating = validateNumber(req.body.placementsRating, 'Placements Rating', { min: 1, max: 5, integer: true });
  const campusRating = validateNumber(req.body.campusRating, 'Campus Rating', { min: 1, max: 5, integer: true });
  const subject = cleanStr(req.body.subject, 'Subject', { min: 3, max: 180 });
  const message = cleanStr(req.body.message, 'Message', { min: 8, max: 1500 });

  const result = db.prepare(`
    INSERT INTO feedback_entries (
      respondent_name, respondent_email, occupation, department_slug,
      teaching_rating, labs_rating, placements_rating, campus_rating, subject, message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(respondentName, respondentEmail, occupation, departmentSlug, teachingRating, labsRating, placementsRating, campusRating, subject, message);

  const created = db.prepare('SELECT * FROM feedback_entries WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, created, undefined, 201);
}));

router.get('/feedback/summary', asyncHandler(async (_req, res) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT COUNT(*) AS total_responses,
           ROUND(AVG(teaching_rating), 2) AS avg_teaching,
           ROUND(AVG(labs_rating), 2) AS avg_labs,
           ROUND(AVG(placements_rating), 2) AS avg_placements,
           ROUND(AVG(campus_rating), 2) AS avg_campus
    FROM feedback_entries
  `).get();
  const recent = db.prepare(`
    SELECT id, respondent_name, occupation, department_slug, teaching_rating, labs_rating, placements_rating, campus_rating, subject, message, created_at
    FROM feedback_entries ORDER BY id DESC LIMIT 8
  `).all();

  return sendOk(res, { stats, recent });
}));

// Direct Institutional Contact Channels (Admission / Placement / Media / Chairman Office)
router.post('/contact', supportLimiter, asyncHandler(async (req, res) => {
  const db = getDb();
  const name = cleanStr(req.body.name, 'Name', { min: 2, max: 120 });
  const email = validateEmail(req.body.email);
  const phone = validatePhone(req.body.phone);
  const channel = validateEnum(req.body.channel || 'General', ['Admission', 'Placement', 'Media', 'Chairman Office', 'General'], 'Channel');
  const subject = cleanStr(req.body.subject, 'Subject', { min: 3, max: 180 });
  const message = cleanStr(req.body.message, 'Message', { min: 8, max: 2000 });

  const ticketCode = makeRefCode('RIET-MSG');
  const result = db.prepare(`
    INSERT INTO contact_messages (ticket_code, name, email, phone, channel, subject, message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(ticketCode, name, email, phone, channel, subject, message);

  const created = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, created, undefined, 201);
}));

export default router;
