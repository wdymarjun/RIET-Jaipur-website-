import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Check, X, PlusCircle, Shield } from 'lucide-react';
import { apiRequest, formatInr } from '../lib/api';

export default function AdminDashboardSection({ user, onGlobalRefresh }) {
  const [dashboard, setDashboard] = useState(null);
  const [applications, setApplications] = useState([]);
  const [fees, setFees] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    category: 'Academic',
    summary: '',
    body: '',
    isPinned: false,
  });

  const [driveForm, setDriveForm] = useState({
    companyName: '',
    roleTitle: '',
    sector: 'IT / Software',
    packageLpa: '10.5',
    location: 'Jaipur / Bengaluru',
    driveDate: '2027-02-10',
    applicationDeadline: '2027-02-04',
    minCgpa: '7.0',
    maxBacklogs: '0',
    selectionProcess: 'Coding Test -> Tech Interview -> HR',
    description: '',
  });

  async function loadAll() {
    if (!user || !['admin', 'tpo', 'faculty'].includes(user.role)) return;
    setErr('');
    try {
      const dash = await apiRequest('/admin/dashboard');
      setDashboard(dash.data);

      if (user.role === 'admin' || user.role === 'faculty') {
        const [apps, grvs] = await Promise.all([
          apiRequest('/admissions/applications'),
          apiRequest('/support/grievances'),
        ]);
        setApplications(apps.data);
        setGrievances(grvs.data);
      }
      if (user.role === 'admin') {
        const feeRes = await apiRequest('/fees/submissions');
        setFees(feeRes.data);
      }
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, [user]);

  async function updateAdmission(id, status) {
    setMsg('');
    setErr('');
    try {
      await apiRequest(`/admissions/applications/${id}/status`, {
        method: 'PATCH',
        body: { status, adminRemarks: `Updated to ${status} by ${user.full_name}` },
      });
      setMsg(`Admission #${id} marked as ${status}.`);
      loadAll();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function verifyFee(id, status) {
    setMsg('');
    setErr('');
    try {
      await apiRequest(`/fees/submissions/${id}/verify`, {
        method: 'PATCH',
        body: { status, verifierRemarks: `Verified by ${user.full_name}` },
      });
      setMsg(`Fee submission #${id} marked as ${status}.`);
      loadAll();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function resolveGrievance(id, status) {
    setMsg('');
    setErr('');
    try {
      await apiRequest(`/support/grievances/${id}`, {
        method: 'PATCH',
        body: { status, committeeNotes: `Actioned by ${user.full_name}` },
      });
      setMsg(`Grievance #${id} updated to ${status}.`);
      loadAll();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function publishNotice(e) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiRequest('/campus/notices', { method: 'POST', body: noticeForm });
      setMsg('New official notice published.');
      setNoticeForm({ title: '', category: 'Academic', summary: '', body: '', isPinned: false });
      loadAll();
      onGlobalRefresh();
    } catch (e2) {
      setErr(e2.message);
    }
  }

  async function createDrive(e) {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await apiRequest('/placements/drives', {
        method: 'POST',
        body: {
          ...driveForm,
          packageLpa: Number(driveForm.packageLpa),
          minCgpa: Number(driveForm.minCgpa),
          maxBacklogs: Number(driveForm.maxBacklogs),
          eligibleBranches: ['computer-science-engineering', 'artificial-intelligence-data-science', 'information-technology', 'cyber-security'],
        },
      });
      setMsg('New campus placement drive published.');
      setDriveForm({ ...driveForm, companyName: '', roleTitle: '', description: '' });
      loadAll();
      onGlobalRefresh();
    } catch (e2) {
      setErr(e2.message);
    }
  }

  if (!user || !['admin', 'tpo', 'faculty'].includes(user.role)) {
    return (
      <div className="card">
        <div className="alert alert-info" style={{ marginBottom: 0 }}>
          Sign in with an <strong>Admin</strong>, <strong>TPO</strong>, or <strong>Faculty</strong> demo account using the top-right Sign In button to access the live Campus Command Center.
        </div>
      </div>
    );
  }

  const c = dashboard?.counts;

  return (
    <div className="grid" style={{ gap: 22 }}>
      {msg && <div className="alert alert-success">{msg}</div>}
      {err && <div className="alert alert-error">{err}</div>}

      {c && (
        <div className="grid grid-4">
          <div className="card">
            <div style={{ fontSize: 12, color: '#64748b' }}>Admission Applications</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0b192c' }}>{c.admissionApplications}</div>
            <div style={{ fontSize: 12, color: '#b91c1c' }}>{c.pendingAdmissions} pending review</div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12, color: '#64748b' }}>Verified Fee Collections</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#047857' }}>{formatInr(c.verifiedFeeTotalInr)}</div>
            <div style={{ fontSize: 12, color: '#d97706' }}>{c.pendingFeeVerifications} UTRs pending</div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12, color: '#64748b' }}>Open Placement Drives</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#0b192c' }}>{c.openPlacementDrives}</div>
            <div style={{ fontSize: 12, color: '#475569' }}>{c.placementApplications} student applications</div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12, color: '#64748b' }}>Open Grievances</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#b91c1c' }}>{c.openGrievances}</div>
            <div style={{ fontSize: 12, color: '#475569' }}>{c.degreeRegistrations} degree requests</div>
          </div>
        </div>
      )}

      {/* Publish Notice & Drive Forms */}
      <div className="grid grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <PlusCircle size={18} color="#b91c1c" /> Publish Official Notice
          </h3>
          <form onSubmit={publishNotice} className="grid" style={{ gap: 10 }}>
            <input required placeholder="Notice Title *" value={noticeForm.title} onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })} />
            <select value={noticeForm.category} onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}>
              <option>Academic</option>
              <option>Examination</option>
              <option>Placement</option>
              <option>Admission</option>
              <option>Approval/RTU</option>
              <option>Scholarship</option>
            </select>
            <input required placeholder="Short Summary *" value={noticeForm.summary} onChange={(e) => setNoticeForm({ ...noticeForm, summary: e.target.value })} />
            <textarea rows={2} required placeholder="Full Circular Body *" value={noticeForm.body} onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })} />
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <input type="checkbox" style={{ width: 'auto' }} checked={noticeForm.isPinned} onChange={(e) => setNoticeForm({ ...noticeForm, isPinned: e.target.checked })} />
              Pin to top of Notice Board
            </label>
            <button className="btn btn-primary" type="submit">Publish Notice</button>
          </form>
        </div>

        {['admin', 'tpo'].includes(user.role) && (
          <div className="card">
            <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <LayoutDashboard size={18} color="#0b192c" /> Create Placement Drive
            </h3>
            <form onSubmit={createDrive} className="grid" style={{ gap: 10 }}>
              <div className="form-grid">
                <input required placeholder="Company Name *" value={driveForm.companyName} onChange={(e) => setDriveForm({ ...driveForm, companyName: e.target.value })} />
                <input required placeholder="Role Title *" value={driveForm.roleTitle} onChange={(e) => setDriveForm({ ...driveForm, roleTitle: e.target.value })} />
              </div>
              <div className="form-grid">
                <input type="number" step="0.1" required placeholder="Package LPA *" value={driveForm.packageLpa} onChange={(e) => setDriveForm({ ...driveForm, packageLpa: e.target.value })} />
                <input type="number" step="0.1" required placeholder="Min CGPA *" value={driveForm.minCgpa} onChange={(e) => setDriveForm({ ...driveForm, minCgpa: e.target.value })} />
                <input type="number" required placeholder="Max Backlogs *" value={driveForm.maxBacklogs} onChange={(e) => setDriveForm({ ...driveForm, maxBacklogs: e.target.value })} />
              </div>
              <textarea rows={2} required placeholder="Drive Description *" value={driveForm.description} onChange={(e) => setDriveForm({ ...driveForm, description: e.target.value })} />
              <button className="btn btn-navy" type="submit">Launch Drive</button>
            </form>
          </div>
        )}
      </div>

      {/* Operations Queues */}
      {user.role === 'admin' && (
        <div className="grid grid-2">
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Admissions Review Queue</h3>
            <div className="grid" style={{ gap: 10 }}>
              {applications.map((a) => (
                <div key={a.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{a.application_code} · {a.applicant_name}</strong>
                    <span className="badge badge-amber">{a.status}</span>
                  </div>
                  <div style={{ color: '#475569', margin: '4px 0 8px' }}>
                    {a.program_code} · {a.twelfth_or_grad_percent}% · {a.scholarship_tier}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-navy btn-sm" onClick={() => updateAdmission(a.id, 'shortlisted')}>Shortlist</button>
                    <button className="btn btn-primary btn-sm" onClick={() => updateAdmission(a.id, 'seat_allotted')}>Allot Seat</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Fee UTR Verification Queue</h3>
            <div className="grid" style={{ gap: 10 }}>
              {fees.map((f) => (
                <div key={f.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{f.ref_code} · {f.student_name}</strong>
                    <span className={`badge ${f.status === 'verified' ? 'badge-green' : 'badge-amber'}`}>{f.status}</span>
                  </div>
                  <div style={{ color: '#475569', margin: '4px 0 8px' }}>
                    {formatInr(f.amount_inr)} ({f.payment_mode}) · UTR: <code>{f.utr_number}</code>
                  </div>
                  {f.status === 'pending_verification' && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-navy btn-sm" onClick={() => verifyFee(f.id, 'verified')}><Check size={13} /> Verify & Issue Receipt</button>
                      <button className="btn btn-outline btn-sm" onClick={() => verifyFee(f.id, 'rejected')}><X size={13} /> Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {['admin', 'faculty'].includes(user.role) && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Grievance Redressal Committee Queue</h3>
          <div className="grid grid-2">
            {grievances.map((g) => (
              <div key={g.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{g.ticket_code} · {g.category}</strong>
                  <span className={`badge ${g.priority === 'urgent' ? 'badge-red' : 'badge-amber'}`}>{g.status} ({g.priority})</span>
                </div>
                <div style={{ fontWeight: 600, marginTop: 4 }}>{g.subject}</div>
                <div style={{ color: '#475569', margin: '4px 0 8px' }}>By {g.complainant_name} · SLA: {g.sla_due_date}</div>
                {g.status !== 'resolved' && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => resolveGrievance(g.id, 'investigating')}>Investigate</button>
                    <button className="btn btn-navy btn-sm" onClick={() => resolveGrievance(g.id, 'resolved')}>Mark Resolved</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {dashboard?.recentAuditLogs && (
        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={18} color="#0b192c" /> Recent Institutional Audit Logs
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: 8 }}>Timestamp</th>
                  <th style={{ padding: 8 }}>Actor</th>
                  <th style={{ padding: 8 }}>Action</th>
                  <th style={{ padding: 8 }}>Entity</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentAuditLogs.map((l) => (
                  <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: 8, color: '#64748b' }}>{l.created_at}</td>
                    <td style={{ padding: 8 }}>{l.actor_email} ({l.actor_role})</td>
                    <td style={{ padding: 8 }}><span className="badge badge-navy">{l.action}</span></td>
                    <td style={{ padding: 8 }}>{l.entity_type} · {l.entity_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
