import React, { useState } from 'react';
import { Award, ArrowRight, Bell, Calendar, PhoneCall, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api';

export default function HomeSection({ notices, events, placementOverview, onNavigate }) {
  const [form, setForm] = useState({
    fullName: '',
    nationality: 'India',
    state: 'Rajasthan',
    phone: '',
    email: '',
    qualification: '12th PCM',
    course: 'B.Tech',
    branchPreference: 'Computer Science & Engineering',
    entranceExam: 'JEE Main',
    entranceScore: '',
    heardFrom: 'Internet',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function submitInquiry(e) {
    e.preventDefault();
    setError('');
    setResult(null);
    setSubmitting(true);
    try {
      const res = await apiRequest('/admissions/inquiries', { method: 'POST', body: form });
      setResult(res.data);
      setForm({ ...form, fullName: '', phone: '', email: '', entranceScore: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const stats = placementOverview?.institutionalMetrics || {
    highestPackageLpa: 72,
    topPercentileLpa: 14.97,
    fortune500Offers: '1000+',
    totalRecruiters: '800+',
    industryCollaborations: '250+',
  };

  return (
    <div>
      <section className="hero-banner">
        <div>
          <div className="hero-kicker">
            <Award size={14} /> Est. 2000 · AICTE Approved · RTU Kota Affiliated · Ranked #1 RTU Electrical
          </div>
          <h1 className="hero-title">
            Rajasthan Institute of Engineering & Technology, Jaipur
          </h1>
          <p style={{ color: '#e2e8f0', fontSize: 15, margin: '0 0 18px', maxWidth: 620 }}>
            Bhankrota, Ajmer Road — Next-generation digital campus unifying REAP/CAM/RMCAAP/RMAT admissions,
            live placement eligibility drives, fee UTR verification, RTU degree tracking, and AICTE grievance redressal.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn btn-primary" onClick={() => onNavigate('admissions')}>
              Apply for Admission 2026 <ArrowRight size={15} />
            </button>
            <button className="btn btn-outline" onClick={() => onNavigate('placements')}>
              Explore Live Placement Drives
            </button>
            <button className="btn btn-outline" onClick={() => onNavigate('fees')}>
              Fee Calculator & Receipt Portal
            </button>
          </div>

          <div className="hero-metrics">
            <div className="metric-box">
              <div className="metric-val">{stats.highestPackageLpa} LPA</div>
              <div className="metric-lbl">Highest Package</div>
            </div>
            <div className="metric-box">
              <div className="metric-val">{stats.topPercentileLpa} LPA</div>
              <div className="metric-lbl">Top Percentile</div>
            </div>
            <div className="metric-box">
              <div className="metric-val">{stats.totalRecruiters}</div>
              <div className="metric-lbl">Total Recruiters</div>
            </div>
            <div className="metric-box">
              <div className="metric-val">{stats.fortune500Offers}</div>
              <div className="metric-lbl">Fortune-500 Offers</div>
            </div>
          </div>
        </div>

        <div className="inquiry-panel">
          <h3 style={{ margin: '0 0 4px', color: '#0b192c', display: 'flex', alignItems: 'center', gap: 8 }}>
            <PhoneCall size={18} color="#b91c1c" /> Quick Admission Callback
          </h3>
          <p style={{ margin: '0 0 12px', fontSize: 12, color: '#475569' }}>
            REAP Code: <strong>1025</strong> · CAM: <strong>1025</strong> · RMCAAP: <strong>225</strong> · RMAT: <strong>278</strong>
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {result && (
            <div className="alert alert-success">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                <CheckCircle2 size={16} /> Inquiry Registered: {result.inquiry_code}
              </div>
              <div>Our Jaipur counselling desk will call {result.phone} shortly.</div>
            </div>
          )}

          <form onSubmit={submitInquiry} className="grid" style={{ gap: 9 }}>
            <input
              required
              placeholder="Student Full Name *"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <input
                required
                placeholder="10-Digit Mobile *"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <input
                type="email"
                required
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                <option>B.Tech</option>
                <option>B.Tech (Lateral Entry)</option>
                <option>B.Arch</option>
                <option>BCA</option>
                <option>BBA</option>
                <option>M.Tech</option>
                <option>MBA</option>
                <option>MCA</option>
                <option>Ph.D</option>
              </select>
              <select value={form.branchPreference} onChange={(e) => setForm({ ...form, branchPreference: e.target.value })}>
                <option>Computer Science & Engineering</option>
                <option>Artificial Intelligence & Data Science</option>
                <option>Cyber Security</option>
                <option>Computer Science & Design</option>
                <option>Internet of Things</option>
                <option>Information Technology</option>
                <option>Electronics & Communication</option>
                <option>Electrical Engineering</option>
                <option>Mechanical Engineering</option>
                <option>Civil Engineering</option>
                <option>MBA / Management</option>
                <option>MCA / BCA</option>
              </select>
            </div>
            <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <input
                placeholder="State (e.g. Rajasthan)"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
              <input
                placeholder="JEE / GATE / CMAT Score"
                value={form.entranceScore}
                onChange={(e) => setForm({ ...form, entranceScore: e.target.value })}
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Request Counselling Callback'}
            </button>
          </form>
        </div>
      </section>

      <div className="grid grid-2">
        <div className="card">
          <div className="section-head">
            <div>
              <h2 style={{ fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={18} color="#b91c1c" /> Live Notice Board
              </h2>
              <p>Latest RTU circulars, admission notices, and placement alerts</p>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('campus')}>View All</button>
          </div>
          <div className="grid" style={{ gap: 10 }}>
            {notices.slice(0, 4).map((n) => (
              <div key={n.id} style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 10, background: n.is_pinned ? '#fffbeb' : '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                  <span className="badge badge-navy">{n.category}</span>
                  <span style={{ fontSize: 11, color: '#64748b' }}>{n.reference_no}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0b192c' }}>{n.title}</div>
                <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>{n.summary}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="section-head">
            <div>
              <h2 style={{ fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calendar size={18} color="#0b192c" /> Upcoming Campus Events
              </h2>
              <p>Conferences (ICCCT), Hackathons, Bootcamps & Fests</p>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('campus')}>RSVP Now</button>
          </div>
          <div className="grid" style={{ gap: 10 }}>
            {events.slice(0, 4).map((ev) => (
              <div key={ev.id} style={{ padding: 12, border: '1px solid #e2e8f0', borderRadius: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                  <span className="badge badge-green">{ev.category}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#b91c1c' }}>{ev.event_date}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{ev.title}</div>
                <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>
                  {ev.venue} · <strong>{ev.seats_remaining}</strong> / {ev.capacity} seats open
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
