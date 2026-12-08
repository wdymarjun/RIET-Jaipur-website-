import { Router } from 'express';
import { getDb } from '../core/db.js';
import { requireAuth, requireRole } from '../core/auth.js';
import { cleanStr, validateEmail, validatePhone, validateEnum, validateNumber, makeRefCode } from '../core/validation.js';
import { asyncHandler, sendOk, createRateLimiter } from '../core/httpHelpers.js';
import { recordAudit } from '../core/audit.js';

const router = Router();
const degreeLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });

// Upgrades https://www.rietjaipur.ac.in/degree-registration/
router.post('/register', degreeLimiter, asyncHandler(async (req, res) => {
  const db = getDb();
  const studentName = cleanStr(req.body.studentName, 'Student Name', { min: 2, max: 120 });
  const nameInHindi = cleanStr(req.body.nameInHindi, 'Name in Hindi', { min: 2, max: 120 });
  const fatherName = cleanStr(req.body.fatherName, 'Father Name', { min: 2, max: 120 });
  const rollNumber = cleanStr(req.body.rollNumber, 'RTU Roll Number', { min: 4, max: 40 }).toUpperCase();
  const enrollmentNo = cleanStr(req.body.enrollmentNo, 'RTU Enrollment Number', { min: 4, max: 40 }).toUpperCase();
  const passingYear = validateNumber(req.body.passingYear, 'Passing Year', { min: 2004, max: 2027, integer: true });
  const course = validateEnum(req.body.course, ['B.Tech', 'M.Tech', 'MBA', 'MCA', 'B.Arch', 'BBA', 'BCA'], 'Course');
  const branch = cleanStr(req.body.branch, 'Branch / Specialization', { max: 120 });
  const division = validateEnum(req.body.division, ['First Division with Honours', 'First Division', 'Second Division', 'Pass'], 'Division');
  const marksObtained = cleanStr(req.body.marksObtained, 'Marks / CGPA Obtained', { max: 40 });
  const mobile = validatePhone(req.body.mobile, 'Mobile');
  const email = validateEmail(req.body.email);
  const occupation = cleanStr(req.body.occupation, 'Current Occupation', { max: 120 });
  const address = cleanStr(req.body.address, 'Postal Address', { min: 5, max: 350 });
  const marksheetRef = cleanStr(req.body.marksheetRef || `RTU-MARKSHEET-${rollNumber}.pdf`, 'Marksheet Reference', { max: 180 });

  const existing = db.prepare('SELECT registration_code FROM degree_registrations WHERE UPPER(roll_number) = ?').get(rollNumber);
  if (existing) {
    return res.status(409).json({
      ok: false,
      error: `Degree registration already exists for roll number ${rollNumber} (${existing.registration_code}).`,
    });
  }

  const registrationCode = makeRefCode('RIET-DEG');
  const result = db.prepare(`
    INSERT INTO degree_registrations (
      registration_code, student_name, name_in_hindi, father_name, roll_number, enrollment_no,
      passing_year, course, branch, division, marks_obtained, mobile, email, occupation, address, marksheet_ref
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    registrationCode, studentName, nameInHindi, fatherName, rollNumber, enrollmentNo,
    passingYear, course, branch, division, marksObtained, mobile, email, occupation, address, marksheetRef
  );

  const created = db.prepare('SELECT * FROM degree_registrations WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, created, undefined, 201);
}));

router.get('/track/:code', asyncHandler(async (req, res) => {
  const db = getDb();
  const key = String(req.params.code).trim().toUpperCase();
  const row = db.prepare(`
    SELECT registration_code, student_name, name_in_hindi, roll_number, enrollment_no, passing_year,
           course, branch, division, marks_obtained, status, remarks, created_at, updated_at
    FROM degree_registrations
    WHERE UPPER(registration_code) = ? OR UPPER(roll_number) = ?
  `).get(key, key);

  if (!row) {
    return res.status(404).json({ ok: false, error: 'No degree registration found for that code or roll number.' });
  }
  return sendOk(res, row);
}));

router.get('/', requireAuth, requireRole('admin', 'faculty'), asyncHandler(async (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM degree_registrations ORDER BY id DESC').all();
  return sendOk(res, rows, { total: rows.length });
}));

router.patch('/:id/status', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const status = validateEnum(
    req.body.status,
    ['submitted', 'verified_by_exam_cell', 'dispatched_to_rtu', 'ready_for_convocation', 'delivered'],
    'Status'
  );
  const remarks = cleanStr(req.body.remarks, 'Remarks', { required: false, max: 400 });

  const existing = db.prepare('SELECT * FROM degree_registrations WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Degree registration not found.' });
  }

  db.prepare(`
    UPDATE degree_registrations
    SET status = ?, remarks = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(status, remarks, existing.id);

  const updated = db.prepare('SELECT * FROM degree_registrations WHERE id = ?').get(existing.id);
  recordAudit(db, {
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'DEGREE_STATUS_UPDATED',
    entityType: 'degree_registration',
    entityId: existing.registration_code,
    details: { from: existing.status, to: status }
  });

  return sendOk(res, updated);
}));

export default router;
