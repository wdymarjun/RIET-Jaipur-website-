import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Bell, Calendar, PhoneCall, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  RiveStateOrb,
  AnimatedCounter,
  SpotlightCard,
  StripePipelineStory,
} from './MotionPrimitives';
import { ApplePhotoStack, ScrollBlurReveal } from './AppleShowcase';

export default function HomeSection({ notices, events, onNavigate }) {
  const heroStageRef = useRef(null);
  const [heroScroll, setHeroScroll] = useState({ blur: 0, scale: 1, opacity: 1 });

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

  // Apple iPhone-style scroll-based receding blur on the Hero image frame
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    let raf = 0;
    function update() {
      const el = heroStageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Start blurring gently once the hero top scrolls above y=40
      const scrolledPast = Math.max(0, 40 - rect.top);
      const p = Math.min(1, scrolledPast / 420);
      setHeroScroll({
        blur: Number((p * 12).toFixed(2)),
        scale: Number((1 - p * 0.045).toFixed(4)),
        opacity: Number((1 - p * 0.38).toFixed(3)),
      });
    }
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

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

  const orbState = submitting ? 'loading' : error ? 'error' : result ? 'success' : 'idle';
  const orbLabel = submitting ? 'SYNCING' : error ? 'CHECK' : result ? 'BOOKED' : 'LIVE';

  return (
    <div className="grid" style={{ gap: 36 }}>
      {/* 80% Apple Minimal Editorial Hero + 20% MIT/IITB Institutional Authority */}
      <section className="apple-hero">
        <span className="mit-eyebrow">
          RAJASTHAN INSTITUTE OF ENGINEERING &amp; TECHNOLOGY · EST. 2000 · AICTE &amp; RTU KOTA
        </span>
        <h1 className="apple-hero-title">
          Engineering <em>clarity</em>. Built in Jaipur.
        </h1>
        <p className="apple-hero-sub">
          25 years of technical rigor, #1 RTU Electrical ranking, and 800+ recruiters — unified in a minimal digital campus.
        </p>
        <div className="apple-hero-actions">
          <button className="btn btn-primary" onClick={() => onNavigate('admissions')}>
            Apply for 2026–27 <ArrowRight size={15} />
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('academics')}>
            Explore 13 Departments
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('fees')}>
            Fee Calculator &amp; Receipts
          </button>
        </div>

        {/* Full-Bleed Campus Hero Frame with Real Scroll-Based Blur */}
        <div
          ref={heroStageRef}
          className="apple-hero-stage"
          style={{
            filter: heroScroll.blur > 0.2 ? `blur(${heroScroll.blur}px)` : 'none',
            transform: `scale(${heroScroll.scale})`,
            opacity: heroScroll.opacity,
          }}
        >
          <img
            src="/images/campus/10-riet-campus-building.png"
            alt="Rajasthan Institute of Engineering and Technology, Jaipur Campus"
          />
          <div className="apple-hero-overlay">
            <div>
              <span className="apple-glass-badge">Bhankrota, Ajmer Road · REAP Code 1025</span>
              <div style={{ fontSize: 22, fontWeight: 700, marginTop: 10 }}>
                Empower &amp; Excel Academic Blocks
              </div>
              <div style={{ fontSize: 13.5, color: '#e5e7eb' }}>
                B.Tech · M.Tech · B.Arch · MBA · MCA · BBA · BCA · Ph.D
              </div>
            </div>
            <button className="apple-pill-btn apple-pill-light" onClick={() => onNavigate('placements')}>
              72 LPA Placement Highlights →
            </button>
          </div>
        </div>

        {/* Minimal Apple KPI Strip */}
        <div className="apple-kpi-strip">
          <div className="apple-kpi-tile">
            <div className="apple-kpi-num"><AnimatedCounter value={72} suffix=" LPA" /></div>
            <div className="apple-kpi-lbl">Highest Salary Package</div>
          </div>
          <div className="apple-kpi-tile">
            <div className="apple-kpi-num"><AnimatedCounter value={14.97} decimals={2} suffix=" LPA" /></div>
            <div className="apple-kpi-lbl">Top Percentile Package</div>
          </div>
          <div className="apple-kpi-tile">
            <div className="apple-kpi-num"><AnimatedCounter value={800} suffix="+" /></div>
            <div className="apple-kpi-lbl">Campus Recruiters</div>
          </div>
          <div className="apple-kpi-tile">
            <div className="apple-kpi-num"><AnimatedCounter value={1000} suffix="+" /></div>
            <div className="apple-kpi-lbl">Fortune-500 Offers</div>
          </div>
        </div>
      </section>

      {/* Apple iPhone-Style 3D Photo Stack of 10 HD RIET Jaipur Photos with Upcoming Blur */}
      <ScrollBlurReveal>
        <ApplePhotoStack onNavigate={onNavigate} />
      </ScrollBlurReveal>

      {/* Scroll-Blur Bento: Quick Counselling Callback + Interactive Workflow Pipeline */}
      <ScrollBlurReveal>
        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          <div className="inquiry-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <PhoneCall size={18} color="#a31f34" /> Quick Admission Callback
              </h3>
              <RiveStateOrb state={orbState} label={orbLabel} />
            </div>
            <p style={{ margin: '0 0 14px', fontSize: 12.5, color: '#6e6e73' }}>
              REAP: <strong>1025</strong> · CAM: <strong>1025</strong> · RMCAAP: <strong>225</strong> · RMAT: <strong>278</strong>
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

            <form onSubmit={submitInquiry} className="grid" style={{ gap: 10 }}>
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

          <StripePipelineStory onNavigate={onNavigate} />
        </div>
      </ScrollBlurReveal>

      {/* Scroll-Blur Notices & Events Feed */}
      <ScrollBlurReveal>
        <div className="grid grid-2">
          <SpotlightCard delay={40}>
            <div className="section-head">
              <div>
                <h2 style={{ fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Bell size={18} color="#a31f34" /> Live Notice Board
                </h2>
                <p>Latest RTU circulars, admission notices, and placement alerts</p>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => onNavigate('campus')}>View All</button>
            </div>
            <div className="grid" style={{ gap: 10 }}>
              {notices.slice(0, 4).map((n) => (
                <div key={n.id} style={{ padding: 13, border: '1px solid rgba(0,0,0,0.06)', borderRadius: 14, background: n.is_pinned ? '#fffbeb' : '#f5f5f7' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                    <span className="badge badge-navy">{n.category}</span>
                    <span style={{ fontSize: 11, color: '#6e6e73', fontFamily: 'JetBrains Mono, monospace' }}>{n.reference_no}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{n.title}</div>
                  <div style={{ fontSize: 13, color: '#6e6e73', marginTop: 4 }}>{n.summary}</div>
                </div>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard delay={100}>
            <div className="section-head">
              <div>
                <h2 style={{ fontSize: 19, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={18} color="#1d1d1f" /> Upcoming Campus Events
                </h2>
                <p>Conferences (ICCCT), Hackathons, Bootcamps &amp; Fests</p>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => onNavigate('campus')}>RSVP Now</button>
            </div>
            <div className="grid" style={{ gap: 10 }}>
              {events.slice(0, 4).map((ev) => (
                <div key={ev.id} style={{ padding: 13, border: '1px solid rgba(0,0,0,0.06)', borderRadius: 14, background: '#f5f5f7' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                    <span className="badge badge-green">{ev.category}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#a31f34' }}>{ev.event_date}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{ev.title}</div>
                  <div style={{ fontSize: 12, color: '#6e6e73', marginTop: 3 }}>
                    {ev.venue} · <strong>{ev.seats_remaining}</strong> / {ev.capacity} seats open
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </ScrollBlurReveal>
    </div>
  );
}
