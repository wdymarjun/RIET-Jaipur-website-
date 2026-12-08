import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Search, Sparkles } from 'lucide-react';
import { apiRequest, formatInr } from '../lib/api';
import { RiveStateOrb, SpotlightCard } from './MotionPrimitives';

export default function AdmissionsSection({ programs }) {
  const [form, setForm] = useState({
    applicantName: '',
    fatherName: '',
    dob: '2008-06-15',
    gender: 'Male',
    category: 'General',
    nationality: 'India',
    state: 'Rajasthan',
    city: 'Jaipur',
    phone: '',
    email: '',
    programCode: programs[0]?.code || 'BTECH-CSE',
    branchPref1: 'Computer Science & Engineering',
    branchPref2: 'Artificial Intelligence & Data Science',
    tenthPercent: '88',
    twelfthOrGradPercent: '86',
    entranceExam: 'JEE Main',
    entranceRankOrScore: '',
    tfwRequested: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdApp, setCreatedApp] = useState(null);
  const [error, setError] = useState('');

  const [trackCode, setTrackCode] = useState('RIET-APP-2026-1001');
  const [tracked, setTracked] = useState(null);
  const [trackError, setTrackError] = useState('');

  const selectedProgram = useMemo(
    () => programs.find((p) => p.code === form.programCode) || programs[0],
    [programs, form.programCode]
  );

  // Real-time preview matching backend scholarship calculation
  const preview = useMemo(() => {
    if (!selectedProgram) return null;
    const pct = Number(form.twelfthOrGradPercent || 0);
    const base = selectedProgram.annual_tuition_inr + selectedProgram.development_fee_inr + selectedProgram.exam_fee_inr;
    if (form.tfwRequested || form.category === 'TFW') {
      return {
        tier: 'AICTE Tuition Fee Waiver (100% Tuition Waived)',
        netFee: selectedProgram.development_fee_inr + selectedProgram.exam_fee_inr,
      };
    }
    if (pct >= 90) {
      return {
        tier: 'Chancellors Merit Tier-1 (25% Tuition Waiver)',
        netFee: base - Math.round(selectedProgram.annual_tuition_inr * 0.25),
      };
    }
    if (pct >= 80) {
      return {
        tier: 'RIET Merit Tier-2 (15% Tuition Waiver)',
        netFee: base - Math.round(selectedProgram.annual_tuition_inr * 0.15),
      };
    }
    return { tier: 'Standard RTU / REAP Fee Structure', netFee: base };
  }, [selectedProgram, form.twelfthOrGradPercent, form.tfwRequested, form.category]);

  async function submitApplication(e) {
    e.preventDefault();
    setError('');
    setCreatedApp(null);
    setSubmitting(true);
    try {
      const res = await apiRequest('/admissions/applications', {
        method: 'POST',
        body: {
          ...form,
          tenthPercent: Number(form.tenthPercent),
          twelfthOrGradPercent: Number(form.twelfthOrGradPercent),
        },
      });
      setCreatedApp(res.data);
      setTrackCode(res.data.application_code);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(e) {
    e.preventDefault();
    setTrackError('');
    setTracked(null);
    try {
      const res = await apiRequest(`/admissions/track/${encodeURIComponent(trackCode.trim())}`);
      setTracked(res.data);
    } catch (err) {
      setTrackError(err.message);
    }
  }

  return (
    <div className="grid grid-2" style={{ alignItems: 'start' }}>
      <SpotlightCard>
        <div className="section-head">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ClipboardCheck size={20} color="#b91c1c" /> Digital Admission Application 2026–27
            </h2>
            <p>Submit full application for REAP (1025), CAM (1025), RMCAAP (225), or RMAT (278)</p>
          </div>
          <RiveStateOrb
            state={submitting ? 'loading' : error ? 'error' : createdApp ? 'success' : 'idle'}
            label={submitting ? 'SAVING' : error ? 'ERROR' : createdApp ? 'APPLIED' : 'PORTAL'}
          />
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {createdApp && (
          <div className="alert alert-success">
            <strong>Application Submitted! ID: {createdApp.application_code}</strong>
            <div>Assigned Scholarship: {createdApp.scholarship_tier}</div>
            <div>Estimated Net Annual Fee: {formatInr(createdApp.estimated_annual_fee_inr)}</div>
          </div>
        )}

        <form onSubmit={submitApplication} className="grid" style={{ gap: 12 }}>
          <div className="form-grid">
            <div>
              <label className="field-label">Applicant Full Name *</label>
              <input required value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Father's Name *</label>
              <input required value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label className="field-label">Date of Birth *</label>
              <input type="date" required value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="field-label">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>General</option>
                <option>EWS</option>
                <option>OBC-NCL</option>
                <option>SC</option>
                <option>ST</option>
                <option>TFW</option>
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label className="field-label">Mobile (10-digit) *</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Email *</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="field-label">City & State *</label>
              <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Jaipur" />
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label className="field-label">Program Applying For *</label>
              <select value={form.programCode} onChange={(e) => setForm({ ...form, programCode: e.target.value })}>
                {programs.map((p) => (
                  <option key={p.code} value={p.code}>{p.name} ({p.counselling_code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">1st Branch Preference *</label>
              <input required value={form.branchPref1} onChange={(e) => setForm({ ...form, branchPref1: e.target.value })} />
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label className="field-label">10th Percentage *</label>
              <input type="number" step="0.1" min="33" max="100" required value={form.tenthPercent} onChange={(e) => setForm({ ...form, tenthPercent: e.target.value })} />
            </div>
            <div>
              <label className="field-label">12th / Qualifying % *</label>
              <input type="number" step="0.1" min="35" max="100" required value={form.twelfthOrGradPercent} onChange={(e) => setForm({ ...form, twelfthOrGradPercent: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Entrance Exam & Rank/Score *</label>
              <input required placeholder="e.g. JEE 91%ile" value={form.entranceRankOrScore} onChange={(e) => setForm({ ...form, entranceRankOrScore: e.target.value })} />
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              style={{ width: 'auto' }}
              checked={form.tfwRequested}
              onChange={(e) => setForm({ ...form, tfwRequested: e.target.checked })}
            />
            Apply under AICTE Tuition Fee Waiver (TFW) Scheme
          </label>

          {preview && (
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: 12, borderRadius: 10, fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#1e3a8a' }}>
                <Sparkles size={15} /> Live Eligibility & Scholarship Estimate
              </div>
              <div style={{ marginTop: 4 }}>Tier: <strong>{preview.tier}</strong></div>
              <div>Estimated Annual Fee: <strong>{formatInr(preview.netFee)}</strong></div>
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Submitting Application...' : 'Submit Admission Application'}
          </button>
        </form>
      </SpotlightCard>

      <SpotlightCard delay={90}>
        <div className="section-head">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Search size={20} color="#0b192c" /> Track Application Status
            </h2>
            <p>Check counselling round, scholarship tier, and seat allotment status (Sample: <code>RIET-APP-2026-1001</code>)</p>
          </div>
        </div>

        <form onSubmit={handleTrack} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            placeholder="Enter Application ID (e.g. RIET-APP-2026-1001)"
          />
          <button className="btn btn-navy" type="submit">Track</button>
        </form>

        {trackError && <div className="alert alert-error">{trackError}</div>}

        {tracked && (
          <div style={{ border: '1px solid #cbd5e1', borderRadius: 10, padding: 16, background: '#f8fafc' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: 16 }}>{tracked.application_code}</strong>
              <span className="badge badge-green">{tracked.status.replaceAll('_', ' ').toUpperCase()}</span>
            </div>
            <div className="grid" style={{ gap: 6, fontSize: 13 }}>
              <div><strong>Applicant:</strong> {tracked.applicant_name}</div>
              <div><strong>Program:</strong> {tracked.program_name || tracked.program_code} ({tracked.counselling_code})</div>
              <div><strong>Branch Preferences:</strong> {tracked.branch_pref_1}{tracked.branch_pref_2 ? ` / ${tracked.branch_pref_2}` : ''}</div>
              <div><strong>Entrance:</strong> {tracked.entrance_exam} ({tracked.entrance_rank_or_score})</div>
              <div><strong>Scholarship Tier:</strong> {tracked.scholarship_tier}</div>
              <div><strong>Net Estimated Annual Fee:</strong> {formatInr(tracked.estimated_annual_fee_inr)}</div>
              {tracked.admin_remarks && (
                <div className="alert alert-info" style={{ marginTop: 8, marginBottom: 0 }}>
                  <strong>Admissions Remarks:</strong> {tracked.admin_remarks}
                </div>
              )}
            </div>
          </div>
        )}
      </SpotlightCard>
    </div>
  );
}
