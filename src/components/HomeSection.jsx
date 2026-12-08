import React, { useState } from 'react';
import { Award, ArrowRight, Bell, Calendar, PhoneCall, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  HeroMotionCanvas,
  RiveStateOrb,
  AnimatedCounter,
  SpotlightCard,
  StripePipelineStory,
} from './MotionPrimitives';
import { RandomClipShowcase } from './RietCrestLogo';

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

  const orbState = submitting ? 'loading' : error ? 'error' : result ? 'success' : 'idle';
  const orbLabel = submitting ? 'SYNCING' : error ? 'CHECK INPUT' : result ? 'BOOKED' : 'LIVE DESK';

  return (
    <div className="grid" style={{ gap: 22 }}>
      <section className="hero-banner">
        <HeroMotionCanvas />

        <div>
          <div className="hero-kicker">
            <Award size={14} /> Est. 2000 · AICTE Approved · RTU Kota Affiliated · Ranked #1 RTU Electrical
          </div>
          <h1 className="hero-title">
            <span className="mask-line"><span>Rajasthan Institute of</span></span>
            <span className="mask-line mask-line--delay"><span>Engineering &amp; Technology, Jaipur</span></span>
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
              Fee Calculator &amp; Receipt Portal
            </button>
          </div>

          <div className="hero-metrics">
            <div className="metric-box">
              <div className="metric-val"><AnimatedCounter value={72} suffix=" LPA" /></div>
              <div className="metric-lbl">Highest Package</div>
            </div>
            <div className="metric-box">
              <div className="metric-val"><AnimatedCounter value={14.97} decimals={2} suffix=" LPA" /></div>
              <div className="metric-lbl">Top Percentile</div>
            </div>
            <div className="metric-box">
              <div className="metric-val"><AnimatedCounter value={800} suffix="+" /></div>
              <div className="metric-lbl">Total Recruiters</div>
            </div>
            <div className="metric-box">
              <div className="metric-val"><AnimatedCounter value={1000} suffix="+" /></div>
              <div className="metric-lbl">Fortune-500 Offers</div>
            </div>
          </div>
        </div>

        <div className="inquiry-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h3 style={{ margin: 0, color: '#0b192c', display: 'flex', alignItems: 'center', gap: 8 }}>
              <PhoneCall size={18} color="#b91c1c" /> Quick Admission Callback
            </h3>
            <RiveStateOrb state={orbState} label={orbLabel} />
          </div>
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
                <option>Computer Science &amp; Engineering</option>
                <option>Artificial Intelligence &amp; Data Science</option>
                <option>Cyber Security</option>
                <option>Computer Science &amp; Design</option>
                <option>Internet of Things</option>
                <option>Information Technology</option>
                <option>Electronics &amp; Communication</option>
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

      {/* Random Clip-Path Motion Showcase Reel */}
      <RandomClipShowcase onNavigate={onNavigate} />

      {/* Stripe-Style Interactive System Storytelling Diagram */}
      <StripePipelineStory onNavigate={onNavigate} />

      <div className="grid grid-2">
        <SpotlightCard delay={40}>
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
        </SpotlightCard>

        <SpotlightCard delay={120}>
          <div className="section-head">
            <div>
              <h2 style={{ fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calendar size={18} color="#0b192c" /> Upcoming Campus Events
              </h2>
              <p>Conferences (ICCCT), Hackathons, Bootcamps &amp; Fests</p>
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
        </SpotlightCard>
      </div>
    </div>
  );
}
