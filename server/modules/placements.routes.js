import { Router } from 'express';
import { getDb } from '../core/db.js';
import { optionalAuth, requireAuth, requireRole } from '../core/auth.js';
import { cleanStr, validateEmail, validatePhone, validateNumber, validateEnum, makeRefCode } from '../core/validation.js';
import { asyncHandler, sendOk, createRateLimiter } from '../core/httpHelpers.js';
import { recordAudit } from '../core/audit.js';

const router = Router();
const inquiryLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });

router.get('/overview', asyncHandler(async (_req, res) => {
  const db = getDb();
  const drives = db.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS open_count FROM placement_drives").get();
  const applicationsCount = db.prepare('SELECT COUNT(*) AS cnt FROM placement_applications').get().cnt;

  return sendOk(res, {
    institutionalMetrics: {
      highestPackageLpa: 72,
      topPercentileLpa: 14.97,
      fortune500Offers: '1000+',
      totalRecruiters: '800+',
      industryCollaborations: '250+',
    },
    livePortalStats: {
      totalDrives: drives.total || 0,
      openDrives: drives.open_count || 0,
      activeStudentApplications: applicationsCount,
    },
    departmentPlacementRate: [
      { branch: 'CSE', rate: 94, avgLpa: 7.4 },
      { branch: 'AI & DS', rate: 92, avgLpa: 7.8 },
      { branch: 'Cyber Security', rate: 90, avgLpa: 7.2 },
      { branch: 'IT', rate: 89, avgLpa: 6.9 },
      { branch: 'ECE', rate: 86, avgLpa: 6.5 },
      { branch: 'EE', rate: 84, avgLpa: 5.8 },
      { branch: 'ME', rate: 81, avgLpa: 5.4 },
      { branch: 'MBA / MCA', rate: 88, avgLpa: 6.1 },
    ],
    keyRecruiters: [
      'Infosys', 'Truechip', 'Synoriq', 'Daikin India', 'Pinnacle Infotech',
      'Asahi India', 'JustDial', 'Extramarks', 'IndiaMART', 'Reliance Jio', 'TCS', 'Wipro'
    ],
  });
}));

router.get('/drives', optionalAuth, asyncHandler(async (req, res) => {
  const db = getDb();
  const branch = req.query.branch ? String(req.query.branch).trim() : '';
  const status = req.query.status ? String(req.query.status).trim() : '';

  const rows = db.prepare(`
    SELECT pd.*,
           (SELECT COUNT(*) FROM placement_applications pa WHERE pa.drive_id = pd.id) AS applicant_count
    FROM placement_drives pd
    ORDER BY pd.drive_date ASC
  `).all();

  const userProfile = req.user
    ? db.prepare('SELECT id, department_slug, cgpa, active_backlogs FROM users WHERE id = ?').get(req.user.sub)
    : null;

  const userAppliedDriveIds = userProfile
    ? new Set(db.prepare('SELECT drive_id FROM placement_applications WHERE user_id = ?').all(userProfile.id).map((r) => r.drive_id))
    : new Set();

  const mapped = rows
    .map((d) => {
      const eligibleBranches = JSON.parse(d.eligible_branches_json);
      let eligibility = null;
      if (userProfile && req.user.role === 'student') {
        const reasons = [];
        if (userProfile.department_slug && !eligibleBranches.includes(userProfile.department_slug)) {
          reasons.push('Branch not in drive eligibility list');
        }
        if (Number(userProfile.cgpa) < d.min_cgpa) {
          reasons.push(`Requires minimum ${d.min_cgpa} CGPA (yours: ${userProfile.cgpa})`);
        }
        if (Number(userProfile.active_backlogs) > d.max_backlogs) {
          reasons.push(`Max ${d.max_backlogs} active backlogs allowed (yours: ${userProfile.active_backlogs})`);
        }
        eligibility = {
          eligible: reasons.length === 0,
          reasons,
          alreadyApplied: userAppliedDriveIds.has(d.id),
        };
      }
      return {
        ...d,
        eligible_branches: eligibleBranches,
        eligible_branches_json: undefined,
        eligibility,
      };
    })
    .filter((d) => (!status || d.status === status))
    .filter((d) => (!branch || d.eligible_branches.includes(branch)));

  return sendOk(res, mapped, { total: mapped.length });
}));

router.post('/drives', requireAuth, requireRole('admin', 'tpo'), asyncHandler(async (req, res) => {
  const db = getDb();
  const companyName = cleanStr(req.body.companyName, 'Company Name', { min: 2, max: 120 });
  const roleTitle = cleanStr(req.body.roleTitle, 'Role Title', { min: 2, max: 120 });
  const sector = cleanStr(req.body.sector, 'Sector', { max: 80 });
  const packageLpa = validateNumber(req.body.packageLpa, 'Package LPA', { min: 1, max: 150 });
  const location = cleanStr(req.body.location, 'Location', { max: 120 });
  const driveDate = cleanStr(req.body.driveDate, 'Drive Date', { max: 25 });
  const applicationDeadline = cleanStr(req.body.applicationDeadline, 'Application Deadline', { max: 25 });
  const eligibleBranches = Array.isArray(req.body.eligibleBranches) && req.body.eligibleBranches.length > 0
    ? req.body.eligibleBranches.map((b) => String(b).trim())
    : ['computer-science-engineering'];
  const minCgpa = validateNumber(req.body.minCgpa ?? 6.0, 'Minimum CGPA', { min: 0, max: 10 });
  const maxBacklogs = validateNumber(req.body.maxBacklogs ?? 0, 'Max Backlogs', { min: 0, max: 10, integer: true });
  const selectionProcess = cleanStr(req.body.selectionProcess, 'Selection Process', { max: 300 });
  const description = cleanStr(req.body.description, 'Description', { min: 8, max: 800 });
  const status = validateEnum(req.body.status || 'open', ['upcoming', 'open', 'closed', 'completed'], 'Status');

  const result = db.prepare(`
    INSERT INTO placement_drives (
      company_name, role_title, sector, package_lpa, location, drive_date, application_deadline,
      eligible_branches_json, min_cgpa, max_backlogs, selection_process, description, status, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    companyName, roleTitle, sector, packageLpa, location, driveDate, applicationDeadline,
    JSON.stringify(eligibleBranches), minCgpa, maxBacklogs, selectionProcess, description, status, req.user.sub
  );

  const created = db.prepare('SELECT * FROM placement_drives WHERE id = ?').get(result.lastInsertRowid);
  recordAudit(db, {
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'PLACEMENT_DRIVE_CREATED',
    entityType: 'placement_drive',
    entityId: created.id,
    details: { companyName, packageLpa }
  });

  return sendOk(res, { ...created, eligible_branches: eligibleBranches, eligible_branches_json: undefined }, undefined, 201);
}));

// Student applies to a placement drive with server-side eligibility verification
router.post('/drives/:id/apply', requireAuth, requireRole('student'), asyncHandler(async (req, res) => {
  const db = getDb();
  const drive = db.prepare('SELECT * FROM placement_drives WHERE id = ?').get(req.params.id);
  if (!drive) {
    return res.status(404).json({ ok: false, error: 'Placement drive not found.' });
  }
  if (drive.status !== 'open') {
    return res.status(400).json({ ok: false, error: `Drive is currently ${drive.status} and not accepting applications.` });
  }

  const student = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  const eligibleBranches = JSON.parse(drive.eligible_branches_json);

  if (student.department_slug && !eligibleBranches.includes(student.department_slug)) {
    return res.status(400).json({
      ok: false,
      error: `Eligibility failed: Your department (${student.department_slug}) is not eligible for ${drive.company_name}.`,
    });
  }
  if (Number(student.cgpa) < drive.min_cgpa) {
    return res.status(400).json({
      ok: false,
      error: `Eligibility failed: Minimum CGPA required is ${drive.min_cgpa} (your profile CGPA is ${student.cgpa}).`,
    });
  }
  if (Number(student.active_backlogs) > drive.max_backlogs) {
    return res.status(400).json({
      ok: false,
      error: `Eligibility failed: Maximum ${drive.max_backlogs} active backlogs allowed (you have ${student.active_backlogs}).`,
    });
  }

  const existing = db.prepare('SELECT id FROM placement_applications WHERE drive_id = ? AND user_id = ?').get(drive.id, student.id);
  if (existing) {
    return res.status(409).json({ ok: false, error: 'You have already applied to this placement drive.' });
  }

  const resumeLink = cleanStr(req.body.resumeLink || `https://portfolio.rietjaipur.ac.in/${student.roll_number || student.id}`, 'Resume Link', { max: 300 });

  const result = db.prepare(`
    INSERT INTO placement_applications (drive_id, user_id, student_name, roll_number, department_slug, cgpa, active_backlogs, resume_link)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    drive.id,
    student.id,
    student.full_name,
    student.roll_number || `RIET-${student.id}`,
    student.department_slug || 'computer-science-engineering',
    student.cgpa,
    student.active_backlogs,
    resumeLink
  );

  const created = db.prepare('SELECT * FROM placement_applications WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, created, undefined, 201);
}));

router.get('/my-applications', requireAuth, asyncHandler(async (req, res) => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT pa.*, pd.company_name, pd.role_title, pd.package_lpa, pd.drive_date, pd.location
    FROM placement_applications pa
    JOIN placement_drives pd ON pd.id = pa.drive_id
    WHERE pa.user_id = ?
    ORDER BY pa.id DESC
  `).all(req.user.sub);
  return sendOk(res, rows, { total: rows.length });
}));

router.post('/recruiter-inquiry', inquiryLimiter, asyncHandler(async (req, res) => {
  const db = getDb();
  const companyName = cleanStr(req.body.companyName, 'Company Name', { min: 2, max: 120 });
  const hrName = cleanStr(req.body.hrName, 'HR Contact Name', { min: 2, max: 120 });
  const hrEmail = validateEmail(req.body.hrEmail, 'HR Email');
  const hrPhone = validatePhone(req.body.hrPhone, 'HR Phone');
  const targetRoles = cleanStr(req.body.targetRoles, 'Target Roles', { max: 200 });
  const targetBranches = cleanStr(req.body.targetBranches, 'Target Branches', { max: 200 });
  const estimatedHires = validateNumber(req.body.estimatedHires, 'Estimated Hires', { min: 1, max: 500, integer: true });
  const ctcRange = cleanStr(req.body.ctcRange, 'CTC Range', { max: 60 });
  const preferredMonth = cleanStr(req.body.preferredMonth, 'Preferred Month', { max: 40 });
  const notes = cleanStr(req.body.notes, 'Notes', { required: false, max: 600 });

  const inquiryCode = makeRefCode('RIET-REC');
  const result = db.prepare(`
    INSERT INTO recruiter_inquiries (
      inquiry_code, company_name, hr_name, hr_email, hr_phone, target_roles, target_branches, estimated_hires, ctc_range, preferred_month, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(inquiryCode, companyName, hrName, hrEmail, hrPhone, targetRoles, targetBranches, estimatedHires, ctcRange, preferredMonth, notes);

  const created = db.prepare('SELECT * FROM recruiter_inquiries WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, created, undefined, 201);
}));

export default router;
