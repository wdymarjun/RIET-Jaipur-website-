import { Router } from 'express';
import { getDb } from '../core/db.js';
import { optionalAuth, requireAuth, requireRole } from '../core/auth.js';
import { cleanStr, validateEmail, validatePhone, validateEnum, validateNumber, makeRefCode } from '../core/validation.js';
import { asyncHandler, sendOk, createRateLimiter } from '../core/httpHelpers.js';
import { recordAudit } from '../core/audit.js';

const router = Router();
const publicFormLimiter = createRateLimiter({ windowMs: 60_000, max: 25 });

/**
 * Computes scholarship tier & net annual fee from qualifying marks, entrance score & TFW.
 */
function calculateScholarshipAndFee(program, { twelfthPercent, tfwRequested }) {
  const baseTotal = program.annual_tuition_inr + program.development_fee_inr + program.exam_fee_inr;
  if (tfwRequested) {
    return {
      scholarshipTier: 'AICTE Tuition Fee Waiver (TFW - 100% Tuition Waived)',
      estimatedAnnualFeeInr: program.development_fee_inr + program.exam_fee_inr,
    };
  }
  if (twelfthPercent >= 90) {
    const discount = Math.round(program.annual_tuition_inr * 0.25);
    return {
      scholarshipTier: 'Chancellors Merit Tier-1 (25% Tuition Waiver)',
      estimatedAnnualFeeInr: baseTotal - discount,
    };
  }
  if (twelfthPercent >= 80) {
    const discount = Math.round(program.annual_tuition_inr * 0.15);
    return {
      scholarshipTier: 'RIET Merit Tier-2 (15% Tuition Waiver)',
      estimatedAnnualFeeInr: baseTotal - discount,
    };
  }
  return {
    scholarshipTier: 'Standard RTU / REAP Fee Structure',
    estimatedAnnualFeeInr: baseTotal,
  };
}

// Callback / Counselling Inquiry (upgrades original CF7 #34 + ExtraEdge widget)
router.post('/inquiries', publicFormLimiter, asyncHandler(async (req, res) => {
  const db = getDb();
  const fullName = cleanStr(req.body.fullName, 'Full Name', { min: 2, max: 120 });
  const nationality = validateEnum(req.body.nationality || 'India', ['India', 'SAARC Countries', 'Other Countries'], 'Nationality');
  const state = cleanStr(req.body.state, 'State', { max: 80 });
  const phone = validatePhone(req.body.phone);
  const email = validateEmail(req.body.email);
  const qualification = cleanStr(req.body.qualification, 'Qualification', { max: 100 });
  const course = validateEnum(req.body.course, ['B.Tech', 'B.Tech (Lateral Entry)', 'B.Arch', 'BBA', 'BCA', 'M.Tech', 'MBA', 'MCA', 'Ph.D'], 'Course');
  const branchPreference = cleanStr(req.body.branchPreference, 'Preferred Branch', { max: 120 });
  const entranceExam = cleanStr(req.body.entranceExam, 'Entrance Exam', { required: false, max: 60 });
  const entranceScore = cleanStr(req.body.entranceScore, 'Entrance Score', { required: false, max: 60 });
  const heardFrom = cleanStr(req.body.heardFrom || 'Website', 'Source', { max: 60 });
  const preferredCallbackDate = cleanStr(req.body.preferredCallbackDate, 'Callback Date', { required: false, max: 30 });
  const message = cleanStr(req.body.message, 'Message', { required: false, max: 600 });

  const inquiryCode = makeRefCode('RIET-ENQ');
  const result = db.prepare(`
    INSERT INTO admission_inquiries (
      inquiry_code, full_name, nationality, state, phone, email, qualification,
      course, branch_preference, entrance_exam, entrance_score, heard_from, preferred_callback_date, message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    inquiryCode, fullName, nationality, state, phone, email, qualification,
    course, branchPreference, entranceExam, entranceScore, heardFrom, preferredCallbackDate, message
  );

  const created = db.prepare('SELECT * FROM admission_inquiries WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, created, undefined, 201);
}));

// Full Admission Application with auto-eligibility & scholarship tiering
router.post('/applications', publicFormLimiter, optionalAuth, asyncHandler(async (req, res) => {
  const db = getDb();
  const applicantName = cleanStr(req.body.applicantName, 'Applicant Name', { min: 2, max: 120 });
  const fatherName = cleanStr(req.body.fatherName, 'Father Name', { min: 2, max: 120 });
  const dob = cleanStr(req.body.dob, 'Date of Birth', { max: 20 });
  const gender = validateEnum(req.body.gender, ['Male', 'Female', 'Other'], 'Gender');
  const category = validateEnum(req.body.category, ['General', 'EWS', 'OBC-NCL', 'SC', 'ST', 'TFW'], 'Category');
  const nationality = validateEnum(req.body.nationality || 'India', ['India', 'SAARC Countries', 'Other Countries'], 'Nationality');
  const state = cleanStr(req.body.state, 'State', { max: 80 });
  const city = cleanStr(req.body.city, 'City', { max: 80 });
  const phone = validatePhone(req.body.phone);
  const email = validateEmail(req.body.email);
  const programCode = cleanStr(req.body.programCode, 'Program', { max: 30 });
  const branchPref1 = cleanStr(req.body.branchPref1, 'First Branch Preference', { max: 100 });
  const branchPref2 = cleanStr(req.body.branchPref2, 'Second Branch Preference', { required: false, max: 100 });
  const tenthPercent = validateNumber(req.body.tenthPercent, '10th Percentage', { min: 33, max: 100 });
  const twelfthPercent = validateNumber(req.body.twelfthOrGradPercent, '12th / Qualifying Percentage', { min: 35, max: 100 });
  const entranceExam = cleanStr(req.body.entranceExam, 'Entrance Exam', { max: 60 });
  const entranceRankOrScore = cleanStr(req.body.entranceRankOrScore, 'Entrance Rank / Score', { max: 60 });
  const tfwRequested = Boolean(req.body.tfwRequested || category === 'TFW') ? 1 : 0;

  const program = db.prepare('SELECT * FROM programs WHERE code = ?').get(programCode);
  if (!program) {
    return res.status(400).json({ ok: false, error: 'Selected program code does not exist.' });
  }

  const { scholarshipTier, estimatedAnnualFeeInr } = calculateScholarshipAndFee(program, {
    twelfthPercent,
    tfwRequested: Boolean(tfwRequested),
  });

  const applicationCode = makeRefCode('RIET-APP');
  const result = db.prepare(`
    INSERT INTO admission_applications (
      application_code, user_id, applicant_name, father_name, dob, gender, category,
      nationality, state, city, phone, email, program_code, branch_pref_1, branch_pref_2,
      tenth_percent, twelfth_or_grad_percent, entrance_exam, entrance_rank_or_score,
      tfw_requested, scholarship_tier, estimated_annual_fee_inr
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    applicationCode, req.user?.sub || null, applicantName, fatherName, dob, gender, category,
    nationality, state, city, phone, email, programCode, branchPref1, branchPref2,
    tenthPercent, twelfthPercent, entranceExam, entranceRankOrScore,
    tfwRequested, scholarshipTier, estimatedAnnualFeeInr
  );

  const created = db.prepare('SELECT * FROM admission_applications WHERE id = ?').get(result.lastInsertRowid);
  recordAudit(db, {
    actorEmail: email,
    actorRole: req.user?.role || 'applicant',
    action: 'ADMISSION_APPLIED',
    entityType: 'admission_application',
    entityId: applicationCode,
    details: { programCode, scholarshipTier, estimatedAnnualFeeInr }
  });

  return sendOk(res, created, undefined, 201);
}));

// Public Application Status Tracker
router.get('/track/:code', asyncHandler(async (req, res) => {
  const db = getDb();
  const code = String(req.params.code).trim().toUpperCase();
  const app = db.prepare(`
    SELECT a.application_code, a.applicant_name, a.program_code, p.name AS program_name, p.counselling_code,
           a.branch_pref_1, a.branch_pref_2, a.entrance_exam, a.entrance_rank_or_score,
           a.scholarship_tier, a.estimated_annual_fee_inr, a.status, a.admin_remarks, a.created_at, a.updated_at
    FROM admission_applications a
    LEFT JOIN programs p ON p.code = a.program_code
    WHERE UPPER(a.application_code) = ?
  `).get(code);

  if (!app) {
    return res.status(404).json({ ok: false, error: 'No admission application found with that code.' });
  }
  return sendOk(res, app);
}));

// Admin: List inquiries & applications
router.get('/inquiries', requireAuth, requireRole('admin', 'faculty'), asyncHandler(async (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM admission_inquiries ORDER BY id DESC').all();
  return sendOk(res, rows, { total: rows.length });
}));

router.get('/applications', requireAuth, requireRole('admin', 'faculty'), asyncHandler(async (req, res) => {
  const db = getDb();
  const status = req.query.status ? String(req.query.status).trim() : '';
  const rows = db.prepare('SELECT * FROM admission_applications ORDER BY id DESC').all()
    .filter((r) => (!status || r.status === status));
  return sendOk(res, rows, { total: rows.length });
}));

// Admin: Review & transition application status
router.patch('/applications/:id/status', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const status = validateEnum(
    req.body.status,
    ['submitted', 'under_review', 'shortlisted', 'seat_allotted', 'enrolled', 'waitlisted', 'rejected'],
    'Status'
  );
  const adminRemarks = cleanStr(req.body.adminRemarks, 'Admin Remarks', { required: false, max: 500 });

  const existing = db.prepare('SELECT * FROM admission_applications WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Application not found.' });
  }

  db.prepare(`
    UPDATE admission_applications
    SET status = ?, admin_remarks = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(status, adminRemarks, existing.id);

  const updated = db.prepare('SELECT * FROM admission_applications WHERE id = ?').get(existing.id);
  recordAudit(db, {
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'ADMISSION_STATUS_UPDATED',
    entityType: 'admission_application',
    entityId: existing.application_code,
    details: { from: existing.status, to: status }
  });

  return sendOk(res, updated);
}));

export default router;
