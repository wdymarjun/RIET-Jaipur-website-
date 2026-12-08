import { Router } from 'express';
import { getDb } from '../core/db.js';
import { requireAuth, requireRole } from '../core/auth.js';
import { asyncHandler, sendOk } from '../core/httpHelpers.js';

const router = Router();

router.get('/dashboard', requireAuth, requireRole('admin', 'tpo', 'faculty'), asyncHandler(async (_req, res) => {
  const db = getDb();

  const counts = {
    departments: db.prepare('SELECT COUNT(*) AS c FROM departments').get().c,
    programs: db.prepare('SELECT COUNT(*) AS c FROM programs').get().c,
    admissionInquiries: db.prepare('SELECT COUNT(*) AS c FROM admission_inquiries').get().c,
    admissionApplications: db.prepare('SELECT COUNT(*) AS c FROM admission_applications').get().c,
    pendingAdmissions: db.prepare("SELECT COUNT(*) AS c FROM admission_applications WHERE status IN ('submitted', 'under_review')").get().c,
    openPlacementDrives: db.prepare("SELECT COUNT(*) AS c FROM placement_drives WHERE status = 'open'").get().c,
    placementApplications: db.prepare('SELECT COUNT(*) AS c FROM placement_applications').get().c,
    recruiterInquiries: db.prepare('SELECT COUNT(*) AS c FROM recruiter_inquiries').get().c,
    pendingFeeVerifications: db.prepare("SELECT COUNT(*) AS c FROM fee_submissions WHERE status = 'pending_verification'").get().c,
    verifiedFeeTotalInr: db.prepare("SELECT COALESCE(SUM(amount_inr), 0) AS s FROM fee_submissions WHERE status = 'verified'").get().s,
    openGrievances: db.prepare("SELECT COUNT(*) AS c FROM grievances WHERE status IN ('open', 'investigating')").get().c,
    degreeRegistrations: db.prepare('SELECT COUNT(*) AS c FROM degree_registrations').get().c,
    eventRsvps: db.prepare('SELECT COUNT(*) AS c FROM event_rsvps').get().c,
  };

  const recentAuditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 15').all()
    .map((l) => ({ ...l, details: JSON.parse(l.details_json), details_json: undefined }));

  return sendOk(res, { counts, recentAuditLogs });
}));

router.get('/audit-logs', requireAuth, requireRole('admin'), asyncHandler(async (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50').all()
    .map((l) => ({ ...l, details: JSON.parse(l.details_json), details_json: undefined }));
  return sendOk(res, rows, { total: rows.length });
}));

export default router;
