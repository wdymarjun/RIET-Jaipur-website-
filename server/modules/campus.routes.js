import { Router } from 'express';
import { getDb } from '../core/db.js';
import { requireAuth, requireRole } from '../core/auth.js';
import { cleanStr, validateEmail, validatePhone, validateEnum, makeRefCode } from '../core/validation.js';
import { asyncHandler, sendOk, createRateLimiter } from '../core/httpHelpers.js';
import { recordAudit } from '../core/audit.js';

const router = Router();
const rsvpLimiter = createRateLimiter({ windowMs: 60_000, max: 30 });

router.get('/notices', asyncHandler(async (req, res) => {
  const db = getDb();
  const category = req.query.category ? String(req.query.category).trim() : '';
  const q = req.query.q ? String(req.query.q).trim().toLowerCase() : '';

  const rows = db.prepare('SELECT * FROM notices ORDER BY is_pinned DESC, id DESC').all()
    .filter((n) => (!category || n.category === category))
    .filter((n) => (!q || n.title.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q) || n.reference_no.toLowerCase().includes(q)));

  return sendOk(res, rows, { total: rows.length });
}));

router.post('/notices', requireAuth, requireRole('admin', 'faculty', 'tpo'), asyncHandler(async (req, res) => {
  const db = getDb();
  const title = cleanStr(req.body.title, 'Title', { min: 4, max: 200 });
  const category = validateEnum(
    req.body.category,
    ['Academic', 'Examination', 'Placement', 'Admission', 'Approval/RTU', 'Scholarship'],
    'Category'
  );
  const summary = cleanStr(req.body.summary, 'Summary', { min: 8, max: 350 });
  const body = cleanStr(req.body.body, 'Body', { min: 10, max: 3000 });
  const referenceNo = cleanStr(req.body.referenceNo || makeRefCode('RIET/CIR'), 'Reference No', { max: 60 });
  const attachmentLabel = cleanStr(req.body.attachmentLabel, 'Attachment Label', { required: false, max: 120 }) || null;
  const attachmentUrl = cleanStr(req.body.attachmentUrl, 'Attachment URL', { required: false, max: 300 }) || null;
  const isPinned = req.body.isPinned ? 1 : 0;

  const result = db.prepare(`
    INSERT INTO notices (title, category, summary, body, reference_no, attachment_label, attachment_url, is_pinned, published_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(title, category, summary, body, referenceNo, attachmentLabel, attachmentUrl, isPinned, req.user.name);

  const created = db.prepare('SELECT * FROM notices WHERE id = ?').get(result.lastInsertRowid);
  recordAudit(db, {
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'NOTICE_PUBLISHED',
    entityType: 'notice',
    entityId: created.id,
    details: { title, category, referenceNo }
  });

  return sendOk(res, created, undefined, 201);
}));

router.delete('/notices/:id', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM notices WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Notice not found.' });
  }
  db.prepare('DELETE FROM notices WHERE id = ?').run(existing.id);
  recordAudit(db, {
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'NOTICE_DELETED',
    entityType: 'notice',
    entityId: existing.id,
    details: { title: existing.title }
  });
  return sendOk(res, { deletedId: existing.id });
}));

router.get('/events', asyncHandler(async (req, res) => {
  const db = getDb();
  const category = req.query.category ? String(req.query.category).trim() : '';

  const rows = db.prepare(`
    SELECT ce.*,
           (SELECT COUNT(*) FROM event_rsvps er WHERE er.event_id = ce.id) AS registered_count
    FROM campus_events ce
    ORDER BY ce.event_date ASC
  `).all()
    .map((e) => ({
      ...e,
      seats_remaining: Math.max(0, e.capacity - e.registered_count),
    }))
    .filter((e) => (!category || e.category === category));

  return sendOk(res, rows, { total: rows.length });
}));

router.post('/events/:id/rsvp', rsvpLimiter, asyncHandler(async (req, res) => {
  const db = getDb();
  const event = db.prepare('SELECT * FROM campus_events WHERE id = ?').get(req.params.id);
  if (!event) {
    return res.status(404).json({ ok: false, error: 'Campus event not found.' });
  }
  if (event.status !== 'upcoming') {
    return res.status(400).json({ ok: false, error: `Event is ${event.status} and closed for registration.` });
  }

  const registeredCount = db.prepare('SELECT COUNT(*) AS cnt FROM event_rsvps WHERE event_id = ?').get(event.id).cnt;
  if (registeredCount >= event.capacity) {
    return res.status(409).json({ ok: false, error: 'Event capacity is full.' });
  }

  const attendeeName = cleanStr(req.body.attendeeName, 'Attendee Name', { min: 2, max: 120 });
  const attendeeEmail = validateEmail(req.body.attendeeEmail, 'Attendee Email');
  const attendeePhone = validatePhone(req.body.attendeePhone, 'Attendee Phone');
  const affiliation = cleanStr(req.body.affiliation || 'RIET Student', 'Affiliation', { max: 100 });

  const dup = db.prepare('SELECT id, pass_code FROM event_rsvps WHERE event_id = ? AND attendee_email = ?').get(event.id, attendeeEmail);
  if (dup) {
    return res.status(409).json({ ok: false, error: `Already registered with pass code ${dup.pass_code}.` });
  }

  const passCode = makeRefCode('RIET-EVT');
  const result = db.prepare(`
    INSERT INTO event_rsvps (event_id, pass_code, attendee_name, attendee_email, attendee_phone, affiliation)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(event.id, passCode, attendeeName, attendeeEmail, attendeePhone, affiliation);

  const created = db.prepare('SELECT * FROM event_rsvps WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, { ...created, eventTitle: event.title, eventDate: event.event_date, venue: event.venue }, undefined, 201);
}));

export default router;
