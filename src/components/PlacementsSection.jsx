import React, { useEffect, useState } from 'react';
import { Briefcase, Building, CheckCircle, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { SpotlightCard } from './MotionPrimitives';

export default function PlacementsSection({ user, overview, onOpenAuth }) {
  const [drives, setDrives] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');
  const [hrForm, setHrForm] = useState({
    companyName: '',
    hrName: '',
    hrEmail: '',
    hrPhone: '',
    targetRoles: '',
    targetBranches: 'CSE, AI & DS, IT',
    estimatedHires: '10',
    ctcRange: '7–12 LPA',
    preferredMonth: 'January 2027',
    notes: '',
  });
  const [hrSaved, setHrSaved] = useState(null);
  const [hrErr, setHrErr] = useState('');

  async function loadDrives() {
    try {
      const res = await apiRequest('/placements/drives');
      setDrives(res.data);
      if (user) {
        const my = await apiRequest('/placements/my-applications');
        setMyApps(my.data);
      } else {
        setMyApps([]);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadDrives();
  }, [user]);

  async function applyDrive(driveId) {
    setActionMsg('');
    setActionErr('');
    try {
      await apiRequest(`/placements/drives/${driveId}/apply`, { method: 'POST', body: {} });
      setActionMsg('Successfully applied to campus placement drive!');
      loadDrives();
    } catch (err) {
      setActionErr(err.message);
    }
  }

  async function submitRecruiter(e) {
    e.preventDefault();
    setHrErr('');
    setHrSaved(null);
    try {
      const res = await apiRequest('/placements/recruiter-inquiry', {
        method: 'POST',
        body: { ...hrForm, estimatedHires: Number(hrForm.estimatedHires) },
      });
      setHrSaved(res.data);
      setHrForm({ ...hrForm, companyName: '', hrName: '', hrEmail: '', hrPhone: '', targetRoles: '', notes: '' });
    } catch (err) {
      setHrErr(err.message);
    }
  }

  return (
    <div className="grid" style={{ gap: 22 }}>
      <div className="grid grid-2">
        <SpotlightCard>
          <div className="section-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Briefcase size={20} color="#b91c1c" /> Department Placement Performance
              </h2>
              <p>Live Training & Placement Cell metrics (TPO: 9001099902 · tpo@rietjaipur.ac.in)</p>
            </div>
          </div>
          {(overview?.departmentPlacementRate || []).map((row) => (
            <div key={row.branch} className="bar-row">
              <strong>{row.branch}</strong>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${row.rate}%` }} />
              </div>
              <span style={{ textAlign: 'right', fontWeight: 600 }}>{row.rate}% · {row.avgLpa} LPA</span>
            </div>
          ))}
        </SpotlightCard>

        <SpotlightCard delay={90}>
          <div className="section-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building size={20} color="#0b192c" /> Regular Key Recruiters
              </h2>
              <p>800+ recruiters & 1000+ Fortune-500 offers across IT, Core, VLSI & Management</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {(overview?.keyRecruiters || []).map((r) => (
              <span key={r} className="badge badge-navy" style={{ padding: '6px 12px', fontSize: 12 }}>{r}</span>
            ))}
          </div>
          {!user && (
            <div className="alert alert-info">
              <strong>Student Eligibility Engine:</strong>{' '}
              <button className="btn btn-navy btn-sm" style={{ marginLeft: 8 }} onClick={onOpenAuth}>
                Sign in as Student
              </button>{' '}
              to view live CGPA/branch/backlog eligibility and apply to drives in 1 click.
            </div>
          )}
          {user && user.role === 'student' && (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              Signed in as <strong>{user.full_name}</strong> ({user.roll_number || 'Student'}) · CGPA: <strong>{user.cgpa}</strong> · Active Backlogs: <strong>{user.active_backlogs}</strong> · Applied Drives: <strong>{myApps.length}</strong>
            </div>
          )}
        </SpotlightCard>
      </div>

      <div className="card">
        <div className="section-head">
          <div>
            <h2>Active Campus Recruitment Drives</h2>
            <p>Server-verified eligibility checks enforce branch, minimum CGPA, and maximum active backlog limits</p>
          </div>
        </div>

        {actionMsg && <div className="alert alert-success">{actionMsg}</div>}
        {actionErr && <div className="alert alert-error">{actionErr}</div>}

        <div className="grid grid-2">
          {drives.map((d) => (
            <div key={d.id} style={{ border: '1px solid #cbd5e1', borderRadius: 12, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 8 }}>
                <div>
                  <span className="badge badge-amber">{d.sector}</span>
                  <h3 style={{ margin: '6px 0 2px' }}>{d.company_name} — {d.role_title}</h3>
                  <div style={{ fontSize: 13, color: '#475569' }}>
                    {d.location} · Drive Date: <strong>{d.drive_date}</strong> · Deadline: {d.application_deadline}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#047857' }}>{d.package_lpa} LPA</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{d.applicant_count} applied</div>
                </div>
              </div>

              <p style={{ fontSize: 13, margin: '10px 0' }}>{d.description}</p>
              <div style={{ fontSize: 12, color: '#334155', marginBottom: 10 }}>
                <strong>Criteria:</strong> Min {d.min_cgpa} CGPA · Max {d.max_backlogs} Backlogs · Branches: {d.eligible_branches.join(', ')}
              </div>

              {d.eligibility && (
                <div style={{ marginBottom: 10 }}>
                  {d.eligibility.alreadyApplied ? (
                    <span className="badge badge-green"><CheckCircle size={12} /> Applied</span>
                  ) : d.eligibility.eligible ? (
                    <span className="badge badge-green"><CheckCircle size={12} /> Eligible to Apply</span>
                  ) : (
                    <span className="badge badge-red"><AlertTriangle size={12} /> {d.eligibility.reasons[0]}</span>
                  )}
                </div>
              )}

              {user?.role === 'student' ? (
                <button
                  className="btn btn-primary btn-sm"
                  disabled={d.status !== 'open' || d.eligibility?.alreadyApplied || !d.eligibility?.eligible}
                  onClick={() => applyDrive(d.id)}
                >
                  {d.eligibility?.alreadyApplied ? 'Already Applied' : d.status !== 'open' ? `Drive ${d.status}` : 'Apply Now'}
                </button>
              ) : (
                <span className="badge badge-navy">Status: {d.status.toUpperCase()}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-head">
          <div>
            <h2>Corporate Recruiter Drive Booking</h2>
            <p>HR partners can schedule campus / pool recruitment drives directly with RIET T&P Cell</p>
          </div>
        </div>
        {hrErr && <div className="alert alert-error">{hrErr}</div>}
        {hrSaved && (
          <div className="alert alert-success">
            Recruiter Drive Inquiry Registered! Reference: <strong>{hrSaved.inquiry_code}</strong>
          </div>
        )}
        <form onSubmit={submitRecruiter} className="form-grid">
          <input required placeholder="Company Name *" value={hrForm.companyName} onChange={(e) => setHrForm({ ...hrForm, companyName: e.target.value })} />
          <input required placeholder="HR Contact Name *" value={hrForm.hrName} onChange={(e) => setHrForm({ ...hrForm, hrName: e.target.value })} />
          <input type="email" required placeholder="HR Email *" value={hrForm.hrEmail} onChange={(e) => setHrForm({ ...hrForm, hrEmail: e.target.value })} />
          <input required placeholder="HR Phone (10-digit) *" value={hrForm.hrPhone} onChange={(e) => setHrForm({ ...hrForm, hrPhone: e.target.value })} />
          <input required placeholder="Target Roles (e.g. SDE, GET) *" value={hrForm.targetRoles} onChange={(e) => setHrForm({ ...hrForm, targetRoles: e.target.value })} />
          <input required placeholder="Target Branches *" value={hrForm.targetBranches} onChange={(e) => setHrForm({ ...hrForm, targetBranches: e.target.value })} />
          <input type="number" min="1" required placeholder="Estimated Hires" value={hrForm.estimatedHires} onChange={(e) => setHrForm({ ...hrForm, estimatedHires: e.target.value })} />
          <input required placeholder="CTC Range (e.g. 7-12 LPA)" value={hrForm.ctcRange} onChange={(e) => setHrForm({ ...hrForm, ctcRange: e.target.value })} />
          <button className="btn btn-navy" type="submit">Book Campus Drive</button>
        </form>
      </div>
    </div>
  );
}
