import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDbPath = path.join(os.tmpdir(), `riet_test_${Date.now()}.db`);
process.env.RIET_DB_PATH = tempDbPath;

const { createApp } = await import('../server/app.js');
const { closeDb } = await import('../server/core/db.js');

let server;
let baseUrl;

async function api(method, endpoint, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
}

describe('RIET Jaipur Next-Gen Campus Platform API', () => {
  let adminToken;
  let tpoToken;
  let studentToken;
  let ineligibleStudentToken;

  before(async () => {
    const app = createApp({ dbPath: tempDbPath });
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });

    // Sign in seeded accounts
    const adminLogin = await api('POST', '/api/auth/login', {
      email: 'admin@rietjaipur.ac.in',
      password: 'RietAdmin@2026',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.json.data.token;

    const tpoLogin = await api('POST', '/api/auth/login', {
      email: 'tpo@rietjaipur.ac.in',
      password: 'RietTpo@2026',
    });
    assert.equal(tpoLogin.status, 200);
    tpoToken = tpoLogin.json.data.token;

    const stuLogin = await api('POST', '/api/auth/login', {
      email: 'aarav.cse23@rietjaipur.ac.in',
      password: 'RietStudent@2026',
    });
    assert.equal(stuLogin.status, 200);
    studentToken = stuLogin.json.data.token;

    const stu2Login = await api('POST', '/api/auth/login', {
      email: 'priya.aids23@rietjaipur.ac.in',
      password: 'RietStudent@2026',
    });
    assert.equal(stu2Login.status, 200);
    ineligibleStudentToken = stu2Login.json.data.token;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    closeDb();
    for (const suffix of ['', '-wal', '-shm']) {
      try {
        if (fs.existsSync(tempDbPath + suffix)) {
          fs.unlinkSync(tempDbPath + suffix);
        }
      } catch {
        // Ignore transient Windows file lock on temp cleanup
      }
    }
  });

  it('returns health & counselling codes', async () => {
    const { status, json } = await api('GET', '/api/health');
    assert.equal(status, 200);
    assert.equal(json.ok, true);
    assert.equal(json.counsellingCodes.REAP, '1025');
    assert.ok(json.departmentsLoaded >= 13);
  });

  it('enforces auth & RBAC boundaries', async () => {
    const unauth = await api('GET', '/api/admin/dashboard');
    assert.equal(unauth.status, 401);

    const forbidden = await api('GET', '/api/admin/dashboard', null, studentToken);
    assert.equal(forbidden.status, 403);

    const allowed = await api('GET', '/api/admin/dashboard', null, adminToken);
    assert.equal(allowed.status, 200);
    assert.ok(allowed.json.data.counts.departments >= 13);
  });

  it('registers new student & returns profile via /me', async () => {
    const reg = await api('POST', '/api/auth/register', {
      fullName: 'Kabir Meena',
      email: 'kabir.ece24@rietjaipur.ac.in',
      phone: '9829112233',
      password: 'Password123',
      departmentSlug: 'electronics-communication-engineering',
      rollNumber: '24ERIEC005',
      cgpa: 8.1,
      activeBacklogs: 0,
    });
    assert.equal(reg.status, 201);
    const me = await api('GET', '/api/auth/me', null, reg.json.data.token);
    assert.equal(me.status, 200);
    assert.equal(me.json.data.user.roll_number, '24ERIEC005');
  });

  it('serves departments, faculty, programs, and resources accurately', async () => {
    const depts = await api('GET', '/api/academics/departments');
    assert.equal(depts.status, 200);
    assert.equal(depts.json.data.length, 13);

    const aids = await api('GET', '/api/academics/departments/artificial-intelligence-data-science');
    assert.equal(aids.status, 200);
    assert.equal(aids.json.data.short_code, 'AI & DS');
    assert.ok(aids.json.data.faculty.length >= 1);

    const progs = await api('GET', '/api/academics/programs?level=PG');
    assert.equal(progs.status, 200);
    assert.ok(progs.json.data.some((p) => p.code === 'MBA' && p.counselling_code === 'RMAT 278'));
  });

  it('handles admission inquiry, full application with merit tiering, tracking, and admin review', async () => {
    const enq = await api('POST', '/api/admissions/inquiries', {
      fullName: 'Ishika Agarwal',
      nationality: 'India',
      state: 'Rajasthan',
      phone: '9829009988',
      email: 'ishika@example.com',
      qualification: '12th PCM - 93%',
      course: 'B.Tech',
      branchPreference: 'CSE',
      entranceExam: 'JEE Main',
      entranceScore: '94 Percentile',
      heardFrom: 'Internet',
    });
    assert.equal(enq.status, 201);
    assert.match(enq.json.data.inquiry_code, /^RIET-ENQ-/);

    const appRes = await api('POST', '/api/admissions/applications', {
      applicantName: 'Ishika Agarwal',
      fatherName: 'Suresh Agarwal',
      dob: '2008-08-12',
      gender: 'Female',
      category: 'General',
      state: 'Rajasthan',
      city: 'Jaipur',
      phone: '9829009988',
      email: 'ishika@example.com',
      programCode: 'BTECH-CSE',
      branchPref1: 'CSE',
      branchPref2: 'AI & DS',
      tenthPercent: 94.2,
      twelfthOrGradPercent: 93.0,
      entranceExam: 'JEE Main',
      entranceRankOrScore: '94 Percentile',
      tfwRequested: false,
    });
    assert.equal(appRes.status, 201);
    assert.match(appRes.json.data.scholarship_tier, /25% Tuition Waiver/);

    const code = appRes.json.data.application_code;
    const track = await api('GET', `/api/admissions/track/${code}`);
    assert.equal(track.status, 200);
    assert.equal(track.json.data.status, 'submitted');

    const review = await api('PATCH', `/api/admissions/applications/${appRes.json.data.id}/status`, {
      status: 'seat_allotted',
      adminRemarks: 'Seat allotted under REAP 1025 Merit Round-1',
    }, adminToken);
    assert.equal(review.status, 200);
    assert.equal(review.json.data.status, 'seat_allotted');
  });

  it('enforces placement eligibility rules and allows TPO drive creation', async () => {
    // Student 1 (CSE, 8.45 CGPA, 0 backlogs) applies to Drive 1 (Infosys, min 7.0, 0 backlogs) -> OK
    const applyOk = await api('POST', '/api/placements/drives/1/apply', {
      resumeLink: 'https://github.com/aarav-cse',
    }, studentToken);
    assert.equal(applyOk.status, 201);

    // Duplicate apply -> 409
    const dupApply = await api('POST', '/api/placements/drives/1/apply', {}, studentToken);
    assert.equal(dupApply.status, 409);

    // Student 2 (AI&DS, 1 backlog) tries Drive 1 (max 0 backlogs) -> 400
    const applyBlocked = await api('POST', '/api/placements/drives/1/apply', {}, ineligibleStudentToken);
    assert.equal(applyBlocked.status, 400);
    assert.match(applyBlocked.json.error, /backlog/i);

    // TPO creates new drive
    const newDrive = await api('POST', '/api/placements/drives', {
      companyName: 'Juniper Networks',
      roleTitle: 'Cloud Software Engineer',
      sector: 'Networking',
      packageLpa: 18.5,
      location: 'Bengaluru',
      driveDate: '2027-02-05',
      applicationDeadline: '2027-01-29',
      eligibleBranches: ['computer-science-engineering', 'cyber-security'],
      minCgpa: 7.5,
      maxBacklogs: 0,
      selectionProcess: 'Coding + Networking Systems + HR',
      description: 'Campus drive following industry advisory webinar collaboration.',
    }, tpoToken);
    assert.equal(newDrive.status, 201);

    const recInq = await api('POST', '/api/placements/recruiter-inquiry', {
      companyName: 'TechNova India',
      hrName: 'Ritu Verma',
      hrEmail: 'ritu@technova.in',
      hrPhone: '9811223344',
      targetRoles: 'SDE-1, QA Automation',
      targetBranches: 'CSE, IT, AI&DS',
      estimatedHires: 12,
      ctcRange: '7-10 LPA',
      preferredMonth: 'January 2027',
    });
    assert.equal(recInq.status, 201);
  });

  it('publishes notices and handles event RSVPs without duplicates', async () => {
    const notice = await api('POST', '/api/campus/notices', {
      title: 'Semester Break Coding Bootcamp Schedule',
      category: 'Academic',
      summary: 'Mandatory 2-week competitive programming workshop for 2nd and 3rd year CSE/IT.',
      body: 'Classes run 9:30 AM to 3:30 PM in Block A Labs.',
      isPinned: true,
    }, adminToken);
    assert.equal(notice.status, 201);

    const rsvp = await api('POST', '/api/campus/events/1/rsvp', {
      attendeeName: 'Siddharth Jain',
      attendeeEmail: 'siddharth.j@example.com',
      attendeePhone: '9829776655',
      affiliation: 'B.Tech CSE III Year',
    });
    assert.equal(rsvp.status, 201);
    assert.match(rsvp.json.data.pass_code, /^RIET-EVT-/);

    const dupRsvp = await api('POST', '/api/campus/events/1/rsvp', {
      attendeeName: 'Siddharth Jain',
      attendeeEmail: 'siddharth.j@example.com',
      attendeePhone: '9829776655',
    });
    assert.equal(dupRsvp.status, 409);
  });

  it('processes fee UTR submissions and admin receipt verification', async () => {
    const fee = await api('POST', '/api/fees/submissions', {
      studentName: 'Priya Rathore',
      rollOrAppNo: '23ERIAI022',
      programCode: 'BTECH-AIDS',
      semester: 'Sem VII',
      feeCategory: 'Tuition Fee',
      amountInr: 54750,
      paymentMode: 'UPI',
      utrNumber: 'UPI998877665544',
      paymentDate: '2026-12-08',
      email: 'priya.aids23@rietjaipur.ac.in',
      phone: '9828654321',
    });
    assert.equal(fee.status, 201);
    assert.equal(fee.json.data.status, 'pending_verification');

    const dupUtr = await api('POST', '/api/fees/submissions', {
      studentName: 'Priya Rathore',
      rollOrAppNo: '23ERIAI022',
      programCode: 'BTECH-AIDS',
      semester: 'Sem VII',
      feeCategory: 'Tuition Fee',
      amountInr: 54750,
      paymentMode: 'UPI',
      utrNumber: 'UPI998877665544',
      paymentDate: '2026-12-08',
      email: 'priya.aids23@rietjaipur.ac.in',
      phone: '9828654321',
    });
    assert.equal(dupUtr.status, 409);

    const verify = await api('PATCH', `/api/fees/submissions/${fee.json.data.id}/verify`, {
      status: 'verified',
      verifierRemarks: 'Credited to ICICI A/C 361305000963',
    }, adminToken);
    assert.equal(verify.status, 200);
    assert.match(verify.json.data.receipt_number, /^RCPT-/);

    const track = await api('GET', `/api/fees/track/${fee.json.data.ref_code}`);
    assert.equal(track.status, 200);
    assert.equal(track.json.data.status, 'verified');
  });

  it('registers RTU degree & updates convocation pipeline', async () => {
    const deg = await api('POST', '/api/degrees/register', {
      studentName: 'Meera Sharma',
      nameInHindi: 'मीरा शर्मा',
      fatherName: 'Harish Sharma',
      rollNumber: '21ERICS044',
      enrollmentNo: '21E1RICS044',
      passingYear: 2025,
      course: 'B.Tech',
      branch: 'Computer Science & Engineering',
      division: 'First Division with Honours',
      marksObtained: '8.94 CGPA',
      mobile: '9828111999',
      email: 'meera.21@example.com',
      occupation: 'SDE at Synoriq',
      address: 'Malviya Nagar, Jaipur',
    });
    assert.equal(deg.status, 201);
    const track = await api('GET', `/api/degrees/track/${deg.json.data.registration_code}`);
    assert.equal(track.status, 200);
    assert.equal(track.json.data.name_in_hindi, 'मीरा शर्मा');
  });

  it('handles confidential grievances with SLA and structured feedback analytics', async () => {
    const grv = await api('POST', '/api/support/grievances', {
      complainantName: 'Anonymous Student',
      complainantRole: 'Student',
      email: 'anon@rietjaipur.ac.in',
      phone: '9829445566',
      category: 'Anti-Ragging',
      subject: 'Hostel Block Corridor Disturbance',
      description: 'Reporting late-night intimidation near hostel staircase so warden can inspect.',
      isConfidential: true,
    });
    assert.equal(grv.status, 201);
    assert.equal(grv.json.data.priority, 'urgent');

    const adminList = await api('GET', '/api/support/grievances', null, adminToken);
    assert.equal(adminList.status, 200);
    const maskedItem = adminList.json.data.find((g) => g.ticket_code === grv.json.data.ticket_code);
    assert.equal(maskedItem.email, '***@protected');

    const resolve = await api('PATCH', `/api/support/grievances/${grv.json.data.id}`, {
      status: 'resolved',
      committeeNotes: 'Chief Warden & Anti-Ragging Squad inspected and resolved immediately.',
    }, adminToken);
    assert.equal(resolve.status, 200);
    assert.equal(resolve.json.data.status, 'resolved');

    const fb = await api('POST', '/api/support/feedback', {
      respondentName: 'Dr. Rajesh Sharma',
      respondentEmail: 'faculty.cse@rietjaipur.ac.in',
      occupation: 'Faculty',
      departmentSlug: 'computer-science-engineering',
      teachingRating: 5,
      labsRating: 4,
      placementsRating: 5,
      campusRating: 5,
      subject: 'Updated Curriculum Feedback',
      message: 'New AI and Cloud lab electives align strongly with recruiter interviews.',
    });
    assert.equal(fb.status, 201);

    const summary = await api('GET', '/api/support/feedback/summary');
    assert.equal(summary.status, 200);
    assert.ok(summary.json.data.stats.total_responses >= 2);
  });
});
