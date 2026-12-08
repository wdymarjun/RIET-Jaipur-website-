import React, { useState } from 'react';
import { ShieldCheck, UserPlus, LogIn, X } from 'lucide-react';
import { apiRequest } from '../lib/api';

const DEMO_ACCOUNTS = [
  { label: 'Admin (Principal Office)', email: 'admin@rietjaipur.ac.in', password: 'RietAdmin@2026', role: 'admin' },
  { label: 'TPO Officer', email: 'tpo@rietjaipur.ac.in', password: 'RietTpo@2026', role: 'tpo' },
  { label: 'Faculty (CSE HOD)', email: 'faculty.cse@rietjaipur.ac.in', password: 'RietFaculty@2026', role: 'faculty' },
  { label: 'Student (CSE · 8.45 CGPA)', email: 'aarav.cse23@rietjaipur.ac.in', password: 'RietStudent@2026', role: 'student' },
  { label: 'Student (AI&DS · 1 Backlog)', email: 'priya.aids23@rietjaipur.ac.in', password: 'RietStudent@2026', role: 'student' },
];

export default function AuthModal({ onClose, onAuthSuccess, departments }) {
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    departmentSlug: 'computer-science-engineering',
    rollNumber: '',
    cgpa: '8.0',
    activeBacklogs: '0',
  });

  async function handleLogin(email, password) {
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
        token: '',
      });
      onAuthSuccess(res.data.token, res.data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          password: form.password,
          departmentSlug: form.departmentSlug,
          rollNumber: form.rollNumber,
          cgpa: Number(form.cgpa),
          activeBacklogs: Number(form.activeBacklogs),
        },
        token: '',
      });
      onAuthSuccess(res.data.token, res.data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={20} color="#b91c1c" />
            RIET Campus Unified Portal
          </h3>
          <button className="btn btn-outline btn-sm" onClick={onClose}><X size={15} /></button>
        </div>

        <div className="subtabs">
          <button className={`btn btn-sm ${mode === 'login' ? 'btn-navy' : 'btn-outline'}`} onClick={() => setMode('login')}>
            <LogIn size={14} /> Sign In
          </button>
          <button className={`btn btn-sm ${mode === 'register' ? 'btn-navy' : 'btn-outline'}`} onClick={() => setMode('register')}>
            <UserPlus size={14} /> Student Registration
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {mode === 'login' ? (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLogin(form.email, form.password);
              }}
              className="grid"
              style={{ gap: 10 }}
            >
              <div>
                <label className="field-label">Institutional Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@rietjaipur.ac.in"
                />
              </div>
              <div>
                <label className="field-label">Password</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter password"
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 8 }}>
                Quick Role Demo Sign-In (Test RBAC & Workflows):
              </div>
              <div className="grid" style={{ gap: 6 }}>
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    className="btn btn-outline btn-sm"
                    style={{ justifyContent: 'space-between' }}
                    onClick={() => handleLogin(acc.email, acc.password)}
                  >
                    <span>{acc.label}</span>
                    <span className="badge badge-navy">{acc.role.toUpperCase()}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={handleRegister} className="grid" style={{ gap: 10 }}>
            <div>
              <label className="field-label">Full Name</label>
              <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="form-grid">
              <div>
                <label className="field-label">Email</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="field-label">10-Digit Mobile</label>
                <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="form-grid">
              <div>
                <label className="field-label">Department</label>
                <select value={form.departmentSlug} onChange={(e) => setForm({ ...form, departmentSlug: e.target.value })}>
                  {departments.map((d) => (
                    <option key={d.slug} value={d.slug}>{d.short_code} — {d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="field-label">RTU Roll Number</label>
                <input value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} placeholder="e.g. 24ERICS012" />
              </div>
            </div>
            <div className="form-grid">
              <div>
                <label className="field-label">Current CGPA (0–10)</label>
                <input type="number" step="0.01" min="0" max="10" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Active Backlogs</label>
                <input type="number" min="0" max="20" value={form.activeBacklogs} onChange={(e) => setForm({ ...form, activeBacklogs: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="field-label">Password (min 6 chars)</label>
              <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating Account...' : 'Register Student Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
