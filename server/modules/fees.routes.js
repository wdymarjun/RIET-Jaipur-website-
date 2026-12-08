import { Router } from 'express';
import { getDb } from '../core/db.js';
import { requireAuth, requireRole } from '../core/auth.js';
import { cleanStr, validateEmail, validatePhone, validateEnum, validateNumber, makeRefCode } from '../core/validation.js';
import { asyncHandler, sendOk, createRateLimiter } from '../core/httpHelpers.js';
import { recordAudit } from '../core/audit.js';

const router = Router();
const feeLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });

// Official RIET Jaipur Bank & UPI metadata observed from https://www.rietjaipur.ac.in/payment-details/
const BANK_DETAILS = {
  bankName: 'ICICI Bank',
  accountName: 'RAJASTHAN INSTITUTE OF ENGINEERING & TECHNOLOGY U/O CHANDRAWATI EDUCATION SOCIETY',
  accountNumber: '361305000963',
  branchName: 'HEERAPURA BHANKROTA, JAIPUR',
  ifscCode: 'ICIC0003613',
  micrCode: '302229065',
  upiId: '9001263246.eazypay1@icici',
  optionalFees: {
    hostelAnnualInr: 78000,
    transportAnnualJaipurInr: 22000,
  },
};

router.get('/structure', asyncHandler(async (_req, res) => {
  const db = getDb();
  const programs = db.prepare(`
    SELECT code, name, degree_level, duration_years, annual_tuition_inr, development_fee_inr, exam_fee_inr, counselling_code
    FROM programs ORDER BY id ASC
  `).all();

  return sendOk(res, {
    bankDetails: BANK_DETAILS,
    programs: programs.map((p) => ({
      ...p,
      total_annual_inr: p.annual_tuition_inr + p.development_fee_inr + p.exam_fee_inr,
    })),
  });
}));

router.post('/submissions', feeLimiter, asyncHandler(async (req, res) => {
  const db = getDb();
  const studentName = cleanStr(req.body.studentName, 'Student Name', { min: 2, max: 120 });
  const rollOrAppNo = cleanStr(req.body.rollOrAppNo, 'Roll / Application No', { min: 3, max: 40 });
  const programCode = cleanStr(req.body.programCode, 'Program', { max: 30 });
  const semester = cleanStr(req.body.semester, 'Semester / Year', { max: 30 });
  const feeCategory = validateEnum(
    req.body.feeCategory,
    ['Tuition Fee', 'Hostel Fee', 'Transport Fee', 'Exam Fee', 'Degree Fee'],
    'Fee Category'
  );
  const amountInr = validateNumber(req.body.amountInr, 'Amount (INR)', { min: 100, max: 500000, integer: true });
  const paymentMode = validateEnum(req.body.paymentMode, ['UPI', 'NEFT', 'RTGS', 'IMPS', 'NetBanking'], 'Payment Mode');
  const utrNumber = cleanStr(req.body.utrNumber, 'UTR / Transaction ID', { min: 6, max: 50 }).toUpperCase();
  const paymentDate = cleanStr(req.body.paymentDate, 'Payment Date', { max: 25 });
  const email = validateEmail(req.body.email);
  const phone = validatePhone(req.body.phone);

  const dupUtr = db.prepare('SELECT ref_code FROM fee_submissions WHERE UPPER(utr_number) = ?').get(utrNumber);
  if (dupUtr) {
    return res.status(409).json({
      ok: false,
      error: `This UTR / Transaction ID is already submitted under reference ${dupUtr.ref_code}.`,
    });
  }

  const refCode = makeRefCode('RIET-PAY');
  const result = db.prepare(`
    INSERT INTO fee_submissions (
      ref_code, student_name, roll_or_app_no, program_code, semester, fee_category,
      amount_inr, payment_mode, utr_number, payment_date, email, phone
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(refCode, studentName, rollOrAppNo, programCode, semester, feeCategory, amountInr, paymentMode, utrNumber, paymentDate, email, phone);

  const created = db.prepare('SELECT * FROM fee_submissions WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, created, undefined, 201);
}));

router.get('/track/:refCode', asyncHandler(async (req, res) => {
  const db = getDb();
  const code = String(req.params.refCode).trim().toUpperCase();
  const row = db.prepare(`
    SELECT * FROM fee_submissions WHERE UPPER(ref_code) = ? OR UPPER(utr_number) = ?
  `).get(code, code);
  if (!row) {
    return res.status(404).json({ ok: false, error: 'No payment submission found for that Reference Code or UTR.' });
  }
  return sendOk(res, { ...row, bankDetails: BANK_DETAILS });
}));

router.get('/submissions', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const status = req.query.status ? String(req.query.status).trim() : '';
  const rows = db.prepare('SELECT * FROM fee_submissions ORDER BY id DESC').all()
    .filter((r) => (!status || r.status === status));
  return sendOk(res, rows, { total: rows.length });
}));

router.patch('/submissions/:id/verify', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const decision = validateEnum(req.body.status, ['verified', 'rejected'], 'Verification Status');
  const verifierRemarks = cleanStr(req.body.verifierRemarks, 'Remarks', { required: false, max: 400 });

  const existing = db.prepare('SELECT * FROM fee_submissions WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Fee submission not found.' });
  }

  const receiptNumber = decision === 'verified'
    ? (existing.receipt_number || makeRefCode('RCPT'))
    : null;

  db.prepare(`
    UPDATE fee_submissions
    SET status = ?, receipt_number = ?, verifier_remarks = ?, verified_at = datetime('now')
    WHERE id = ?
  `).run(decision, receiptNumber, verifierRemarks, existing.id);

  const updated = db.prepare('SELECT * FROM fee_submissions WHERE id = ?').get(existing.id);
  recordAudit(db, {
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: `FEE_${decision.toUpperCase()}`,
    entityType: 'fee_submission',
    entityId: existing.ref_code,
    details: { amountInr: existing.amount_inr, receiptNumber }
  });

  return sendOk(res, updated);
}));

export default router;
