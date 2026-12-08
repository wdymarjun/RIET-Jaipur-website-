import React, { useEffect, useState } from 'react';
import { ShieldAlert, Star, Phone, Mail, MapPin } from 'lucide-react';
import { apiRequest } from '../lib/api';

export default function SupportSection({ departments }) {
  const [grvForm, setGrvForm] = useState({
    complainantName: '',
    complainantRole: 'Student',
    email: '',
    phone: '',
    rollOrEmpId: '',
    category: 'Academic',
    subject: '',
    description: '',
    isConfidential: false,
  });
  const [grvRes, setGrvRes] = useState(null);
  const [grvErr, setGrvErr] = useState('');
  const [grvTrackCode, setGrvTrackCode] = useState('GRV-2026-7721');
  const [grvTracked, setGrvTracked] = useState(null);
  const [grvTrackErr, setGrvTrackErr] = useState('');

  const [fbForm, setFbForm] = useState({
    respondentName: '',
    respondentEmail: '',
    occupation: 'Student',
    departmentSlug: departments[0]?.slug || 'computer-science-engineering',
    teachingRating: 5,
    labsRating: 5,
    placementsRating: 4,
    campusRating: 5,
    subject: '',
    message: '',
  });
  const [fbSummary, setFbSummary] = useState(null);
  const [fbMsg, setFbMsg] = useState('');
  const [fbErr, setFbErr] = useState('');

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    channel: 'Admission',
    subject: '',
    message: '',
  });
  const [contactRes, setContactRes] = useState(null);
  const [contactErr, setContactErr] = useState('');

  function loadFeedbackSummary() {
    apiRequest('/support/feedback/summary').then((r) => setFbSummary(r.data)).catch(() => {});
  }

  useEffect(() => {
    loadFeedbackSummary();
  }, []);

  async function submitGrievance(e) {
    e.preventDefault();
    setGrvErr('');
    setGrvRes(null);
    try {
      const res = await apiRequest('/support/grievances', { method: 'POST', body: grvForm });
      setGrvRes(res.data);
      setGrvTrackCode(res.data.ticket_code);
      setGrvForm({ ...grvForm, subject: '', description: '' });
    } catch (err) {
      setGrvErr(err.message);
    }
  }

  async function trackGrievance(e) {
    e.preventDefault();
    setGrvTrackErr('');
    setGrvTracked(null);
    try {
      const res = await apiRequest(`/support/grievances/track/${encodeURIComponent(grvTrackCode.trim())}`);
      setGrvTracked(res.data);
    } catch (err) {
      setGrvTrackErr(err.message);
    }
  }

  async function submitFeedback(e) {
    e.preventDefault();
    setFbErr('');
    setFbMsg('');
    try {
      await apiRequest('/support/feedback', { method: 'POST', body: fbForm });
      setFbMsg('Thank you! Your structured feedback has been recorded.');
      setFbForm({ ...fbForm, subject: '', message: '' });
      loadFeedbackSummary();
    } catch (err) {
      setFbErr(err.message);
    }
  }

  async function submitContact(e) {
    e.preventDefault();
    setContactErr('');
    setContactRes(null);
    try {
      const res = await apiRequest('/support/contact', { method: 'POST', body: contactForm });
      setContactRes(res.data);
      setContactForm({ ...contactForm, subject: '', message: '' });
    } catch (err) {
      setContactErr(err.message);
    }
  }

  return (
    <div className="grid" style={{ gap: 22 }}>
      <div className="grid grid-2">
        <div className="card">
          <div className="section-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldAlert size={20} color="#b91c1c" /> AICTE Grievance Redressal & ICC Portal
              </h2>
              <p>Confidential ticketing with automatic 48-hour SLA for Anti-Ragging & ICC complaints</p>
            </div>
          </div>

          {grvErr && <div className="alert alert-error">{grvErr}</div>}
          {grvRes && (
            <div className="alert alert-success">
              <strong>Ticket Filed: {grvRes.ticket_code}</strong> · Priority: {grvRes.priority.toUpperCase()} · SLA Due: {grvRes.sla_due_date}
            </div>
          )}

          <form onSubmit={submitGrievance} className="grid" style={{ gap: 10 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input
                type="checkbox"
                style={{ width: 'auto' }}
                checked={grvForm.isConfidential}
                onChange={(e) => setGrvForm({ ...grvForm, isConfidential: e.target.checked })}
              />
              File Confidentially (mask name, email & phone in committee dashboard)
            </label>
            {!grvForm.isConfidential && (
              <input required placeholder="Complainant Name *" value={grvForm.complainantName} onChange={(e) => setGrvForm({ ...grvForm, complainantName: e.target.value })} />
            )}
            <div className="form-grid">
              <select value={grvForm.complainantRole} onChange={(e) => setGrvForm({ ...grvForm, complainantRole: e.target.value })}>
                <option>Student</option>
                <option>Parent</option>
                <option>Faculty</option>
                <option>Staff</option>
              </select>
              <select value={grvForm.category} onChange={(e) => setGrvForm({ ...grvForm, category: e.target.value })}>
                <option>Academic</option>
                <option>Examination</option>
                <option>Hostel & Mess</option>
                <option>Anti-Ragging</option>
                <option>ICC / Harassment</option>
                <option>Fee & Scholarship</option>
                <option>Infrastructure</option>
              </select>
            </div>
            <div className="form-grid">
              <input type="email" required placeholder="Email (for ticket updates) *" value={grvForm.email} onChange={(e) => setGrvForm({ ...grvForm, email: e.target.value })} />
              <input required placeholder="10-Digit Mobile *" value={grvForm.phone} onChange={(e) => setGrvForm({ ...grvForm, phone: e.target.value })} />
            </div>
            <input required placeholder="Grievance Subject *" value={grvForm.subject} onChange={(e) => setGrvForm({ ...grvForm, subject: e.target.value })} />
            <textarea rows={3} required placeholder="Describe the issue clearly (min 15 chars) *" value={grvForm.description} onChange={(e) => setGrvForm({ ...grvForm, description: e.target.value })} />
            <button className="btn btn-primary" type="submit">Lodge Grievance Ticket</button>
          </form>
        </div>

        <div className="card">
          <div className="section-head">
            <div>
              <h2>Track Grievance Ticket</h2>
              <p>Sample: <code>GRV-2026-7721</code></p>
            </div>
          </div>
          <form onSubmit={trackGrievance} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input value={grvTrackCode} onChange={(e) => setGrvTrackCode(e.target.value)} placeholder="GRV-2026-XXXX" />
            <button className="btn btn-navy" type="submit">Track</button>
          </form>
          {grvTrackErr && <div className="alert alert-error">{grvTrackErr}</div>}
          {grvTracked && (
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 10, padding: 14, background: '#f8fafc', fontSize: 13, marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <strong>{grvTracked.ticket_code}</strong>
                <span className="badge badge-amber">{grvTracked.status.toUpperCase()}</span>
              </div>
              <div><strong>Category:</strong> {grvTracked.category} · <strong>Priority:</strong> {grvTracked.priority.toUpperCase()}</div>
              <div><strong>Subject:</strong> {grvTracked.subject}</div>
              <div><strong>SLA Target Date:</strong> {grvTracked.sla_due_date}</div>
              {grvTracked.committee_notes && (
                <div className="alert alert-info" style={{ marginTop: 8, marginBottom: 0 }}>
                  <strong>Committee Notes:</strong> {grvTracked.committee_notes}
                </div>
              )}
            </div>
          )}

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 14 }}>
            <h3 style={{ marginTop: 0, fontSize: 16 }}>Official RIET Jaipur Contact Channels</h3>
            <div className="grid" style={{ gap: 8, fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><MapPin size={15} color="#b91c1c" /> Bhankrota, Ajmer Road, Jaipur, Rajasthan</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Phone size={15} color="#b91c1c" /> Admissions: 9257111214, 9257111215 · TPO: 9001099902 · Media: 9001099903</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Mail size={15} color="#b91c1c" /> inquiry@rietjaipur.ac.in · tpo@rietjaipur.ac.in · chairman@rietjaipur.ac.in</div>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback & Direct Contact */}
      <div className="grid grid-2">
        <div className="card">
          <div className="section-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Star size={20} color="#d97706" /> Faculty & Student Feedback Analytics
              </h2>
              <p>Structured 5-star institutional quality feedback</p>
            </div>
          </div>

          {fbSummary?.stats && (
            <div className="grid grid-4" style={{ marginBottom: 14 }}>
              <div style={{ background: '#f8fafc', padding: 10, borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: '#0b192c' }}>{fbSummary.stats.avg_teaching || '—'}/5</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Teaching</div>
              </div>
              <div style={{ background: '#f8fafc', padding: 10, borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: '#0b192c' }}>{fbSummary.stats.avg_labs || '—'}/5</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Labs</div>
              </div>
              <div style={{ background: '#f8fafc', padding: 10, borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: '#0b192c' }}>{fbSummary.stats.avg_placements || '—'}/5</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Placements</div>
              </div>
              <div style={{ background: '#f8fafc', padding: 10, borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: '#0b192c' }}>{fbSummary.stats.avg_campus || '—'}/5</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Campus ({fbSummary.stats.total_responses})</div>
              </div>
            </div>
          )}

          {fbErr && <div className="alert alert-error">{fbErr}</div>}
          {fbMsg && <div className="alert alert-success">{fbMsg}</div>}
          <form onSubmit={submitFeedback} className="grid" style={{ gap: 10 }}>
            <div className="form-grid">
              <input required placeholder="Your Name *" value={fbForm.respondentName} onChange={(e) => setFbForm({ ...fbForm, respondentName: e.target.value })} />
              <input type="email" required placeholder="Your Email *" value={fbForm.respondentEmail} onChange={(e) => setFbForm({ ...fbForm, respondentEmail: e.target.value })} />
              <select value={fbForm.occupation} onChange={(e) => setFbForm({ ...fbForm, occupation: e.target.value })}>
                <option>Student</option>
                <option>Faculty</option>
                <option>Parent</option>
                <option>Alumni</option>
              </select>
              <select value={fbForm.departmentSlug} onChange={(e) => setFbForm({ ...fbForm, departmentSlug: e.target.value })}>
                {departments.map((d) => <option key={d.slug} value={d.slug}>{d.short_code}</option>)}
              </select>
            </div>
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              {[['teachingRating', 'Teaching'], ['labsRating', 'Labs'], ['placementsRating', 'T&P'], ['campusRating', 'Campus']].map(([key, lbl]) => (
                <div key={key}>
                  <label className="field-label">{lbl} (1-5)</label>
                  <select value={fbForm[key]} onChange={(e) => setFbForm({ ...fbForm, [key]: Number(e.target.value) })}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                  </select>
                </div>
              ))}
            </div>
            <input required placeholder="Feedback Subject *" value={fbForm.subject} onChange={(e) => setFbForm({ ...fbForm, subject: e.target.value })} />
            <textarea rows={2} required placeholder="Your feedback *" value={fbForm.message} onChange={(e) => setFbForm({ ...fbForm, message: e.target.value })} />
            <button className="btn btn-navy" type="submit">Submit Feedback</button>
          </form>
        </div>

        <div className="card">
          <div className="section-head">
            <div>
              <h2>Direct Office & Chairman Desk Inquiry</h2>
              <p>Route messages directly to Admissions, TPO, Media Cell, or Chairman Office</p>
            </div>
          </div>
          {contactErr && <div className="alert alert-error">{contactErr}</div>}
          {contactRes && (
            <div className="alert alert-success">
              Message Sent! Ticket: <strong>{contactRes.ticket_code}</strong> (Routed to {contactRes.channel})
            </div>
          )}
          <form onSubmit={submitContact} className="grid" style={{ gap: 10 }}>
            <div className="form-grid">
              <input required placeholder="Your Name *" value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} />
              <input type="email" required placeholder="Email *" value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} />
            </div>
            <div className="form-grid">
              <input required placeholder="10-Digit Mobile *" value={contactForm.phone} onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} />
              <select value={contactForm.channel} onChange={(e) => setContactForm({ ...contactForm, channel: e.target.value })}>
                <option>Admission</option>
                <option>Placement</option>
                <option>Media</option>
                <option>Chairman Office</option>
                <option>General</option>
              </select>
            </div>
            <input required placeholder="Subject *" value={contactForm.subject} onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })} />
            <textarea rows={3} required placeholder="Message *" value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} />
            <button className="btn btn-primary" type="submit">Send Message</button>
          </form>
        </div>
      </div>
    </div>
  );
}
