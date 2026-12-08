import React, { useEffect, useMemo, useState } from 'react';
import { CreditCard, GraduationCap, Calculator, CheckCircle2 } from 'lucide-react';
import { apiRequest, formatInr } from '../lib/api';

export default function FeesDegreeSection({ programs }) {
  const [feeData, setFeeData] = useState(null);
  const [calcProgram, setCalcProgram] = useState('BTECH-CSE');
  const [includeHostel, setIncludeHostel] = useState(false);
  const [includeTransport, setIncludeTransport] = useState(false);
  const [waiverPct, setWaiverPct] = useState(0);

  const [payForm, setPayForm] = useState({
    studentName: '',
    rollOrAppNo: '',
    programCode: 'BTECH-CSE',
    semester: 'Sem I',
    feeCategory: 'Tuition Fee',
    amountInr: '53250',
    paymentMode: 'UPI',
    utrNumber: '',
    paymentDate: '2026-12-08',
    email: '',
    phone: '',
  });
  const [payRes, setPayRes] = useState(null);
  const [payErr, setPayErr] = useState('');
  const [payTrackCode, setPayTrackCode] = useState('RIET-PAY-2026-4401');
  const [payTracked, setPayTracked] = useState(null);
  const [payTrackErr, setPayTrackErr] = useState('');

  const [degForm, setDegForm] = useState({
    studentName: '',
    nameInHindi: '',
    fatherName: '',
    rollNumber: '',
    enrollmentNo: '',
    passingYear: '2025',
    course: 'B.Tech',
    branch: 'Computer Science & Engineering',
    division: 'First Division with Honours',
    marksObtained: '',
    mobile: '',
    email: '',
    occupation: '',
    address: '',
    marksheetRef: '',
  });
  const [degRes, setDegRes] = useState(null);
  const [degErr, setDegErr] = useState('');
  const [degTrackCode, setDegTrackCode] = useState('RIET-DEG-2026-210');
  const [degTracked, setDegTracked] = useState(null);
  const [degTrackErr, setDegTrackErr] = useState('');

  useEffect(() => {
    apiRequest('/fees/structure').then((r) => setFeeData(r.data)).catch(() => {});
  }, []);

  const calcTotals = useMemo(() => {
    const p = programs.find((pr) => pr.code === calcProgram) || programs[0];
    if (!p) return null;
    const tuitionAfterWaiver = Math.round(p.annual_tuition_inr * (1 - waiverPct / 100));
    const hostel = includeHostel ? (feeData?.bankDetails?.optionalFees?.hostelAnnualInr || 78000) : 0;
    const transport = includeTransport ? (feeData?.bankDetails?.optionalFees?.transportAnnualJaipurInr || 22000) : 0;
    const total = tuitionAfterWaiver + p.development_fee_inr + p.exam_fee_inr + hostel + transport;
    return { p, tuitionAfterWaiver, hostel, transport, total };
  }, [programs, calcProgram, waiverPct, includeHostel, includeTransport, feeData]);

  async function submitFee(e) {
    e.preventDefault();
    setPayErr('');
    setPayRes(null);
    try {
      const res = await apiRequest('/fees/submissions', {
        method: 'POST',
        body: { ...payForm, amountInr: Number(payForm.amountInr) },
      });
      setPayRes(res.data);
      setPayTrackCode(res.data.ref_code);
    } catch (err) {
      setPayErr(err.message);
    }
  }

  async function trackFee(e) {
    e.preventDefault();
    setPayTrackErr('');
    setPayTracked(null);
    try {
      const res = await apiRequest(`/fees/track/${encodeURIComponent(payTrackCode.trim())}`);
      setPayTracked(res.data);
    } catch (err) {
      setPayTrackErr(err.message);
    }
  }

  async function submitDegree(e) {
    e.preventDefault();
    setDegErr('');
    setDegRes(null);
    try {
      const res = await apiRequest('/degrees/register', {
        method: 'POST',
        body: { ...degForm, passingYear: Number(degForm.passingYear) },
      });
      setDegRes(res.data);
      setDegTrackCode(res.data.registration_code);
    } catch (err) {
      setDegErr(err.message);
    }
  }

  async function trackDegree(e) {
    e.preventDefault();
    setDegTrackErr('');
    setDegTracked(null);
    try {
      const res = await apiRequest(`/degrees/track/${encodeURIComponent(degTrackCode.trim())}`);
      setDegTracked(res.data);
    } catch (err) {
      setDegTrackErr(err.message);
    }
  }

  const bank = feeData?.bankDetails;

  return (
    <div className="grid" style={{ gap: 22 }}>
      {/* Fee Calculator & Official Bank Details */}
      <div className="grid grid-2">
        <div className="card">
          <div className="section-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calculator size={20} color="#b91c1c" /> Interactive Fee Structure Calculator
              </h2>
              <p>Compute annual academic, scholarship, hostel, and Jaipur bus fees</p>
            </div>
          </div>

          <div className="grid" style={{ gap: 10 }}>
            <div>
              <label className="field-label">Select Program</label>
              <select value={calcProgram} onChange={(e) => setCalcProgram(e.target.value)}>
                {programs.map((p) => (
                  <option key={p.code} value={p.code}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Scholarship / Waiver Tier</label>
              <select value={waiverPct} onChange={(e) => setWaiverPct(Number(e.target.value))}>
                <option value={0}>Standard RTU / REAP Fee (0% Waiver)</option>
                <option value={15}>RIET Merit Tier-2 — 80%+ Marks (15% Tuition Waiver)</option>
                <option value={25}>Chancellors Merit Tier-1 — 90%+ Marks (25% Tuition Waiver)</option>
                <option value={100}>AICTE Tuition Fee Waiver / TFW (100% Tuition Waived)</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: 'auto' }} checked={includeHostel} onChange={(e) => setIncludeHostel(e.target.checked)} />
                Campus Hostel & Mess (+₹78,000/yr)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: 'auto' }} checked={includeTransport} onChange={(e) => setIncludeTransport(e.target.checked)} />
                Jaipur Bus Transport (+₹22,000/yr)
              </label>
            </div>

            {calcTotals && (
              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 10, padding: 14, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Net Tuition Fee:</span><strong>{formatInr(calcTotals.tuitionAfterWaiver)}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Development Fee:</span><strong>{formatInr(calcTotals.p.development_fee_inr)}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>RTU Exam & Lab Fee:</span><strong>{formatInr(calcTotals.p.exam_fee_inr)}</strong></div>
                {includeHostel && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Hostel & Mess:</span><strong>{formatInr(calcTotals.hostel)}</strong></div>}
                {includeTransport && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Jaipur Transport:</span><strong>{formatInr(calcTotals.transport)}</strong></div>}
                <div style={{ borderTop: '1px solid #cbd5e1', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: 16, color: '#0b192c' }}>
                  <strong>Estimated Annual Total:</strong>
                  <strong style={{ color: '#b91c1c' }}>{formatInr(calcTotals.total)}</strong>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="section-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CreditCard size={20} color="#0b192c" /> Official RIET Bank & UPI Details
              </h2>
              <p>Verified institutional account for NEFT / RTGS / UPI fee transfers</p>
            </div>
          </div>
          {bank && (
            <div style={{ background: '#0b192c', color: '#f8fafc', borderRadius: 12, padding: 18, fontSize: 13, marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700, marginBottom: 6 }}>OFFICIAL BENEFICIARY ACCOUNT</div>
              <div><strong>Account Name:</strong> {bank.accountName}</div>
              <div><strong>Bank & Branch:</strong> {bank.bankName} — {bank.branchName}</div>
              <div><strong>Account No:</strong> {bank.accountNumber} · <strong>IFSC:</strong> {bank.ifscCode}</div>
              <div><strong>MICR:</strong> {bank.micrCode} · <strong>UPI ID:</strong> {bank.upiId}</div>
            </div>
          )}

          <h4 style={{ margin: '0 0 8px' }}>Verify Fee Receipt (Sample: <code>RIET-PAY-2026-4401</code>)</h4>
          <form onSubmit={trackFee} style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <input value={payTrackCode} onChange={(e) => setPayTrackCode(e.target.value)} placeholder="Reference Code or UTR" />
            <button className="btn btn-navy" type="submit">Verify</button>
          </form>
          {payTrackErr && <div className="alert alert-error">{payTrackErr}</div>}
          {payTracked && (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{payTracked.ref_code}</strong>
                <span className="badge badge-green">{payTracked.status.replaceAll('_', ' ').toUpperCase()}</span>
              </div>
              <div>Student: {payTracked.student_name} ({payTracked.roll_or_app_no}) · {formatInr(payTracked.amount_inr)}</div>
              <div>UTR: {payTracked.utr_number} {payTracked.receipt_number ? `· Official Receipt: ${payTracked.receipt_number}` : ''}</div>
            </div>
          )}
        </div>
      </div>

      {/* UTR Submission Form */}
      <div className="card">
        <div className="section-head">
          <div>
            <h2>Submit Fee Payment Proof (UTR / Transaction Verification)</h2>
            <p>Replaces external payment detail forms with instant Reference ID and accounts verification workflow</p>
          </div>
        </div>
        {payErr && <div className="alert alert-error">{payErr}</div>}
        {payRes && (
          <div className="alert alert-success">
            <CheckCircle2 size={15} /> Payment Proof Recorded! Tracking Ref: <strong>{payRes.ref_code}</strong> (Status: Pending Accounts Verification)
          </div>
        )}
        <form onSubmit={submitFee} className="form-grid">
          <input required placeholder="Student Name *" value={payForm.studentName} onChange={(e) => setPayForm({ ...payForm, studentName: e.target.value })} />
          <input required placeholder="RTU Roll / Application No *" value={payForm.rollOrAppNo} onChange={(e) => setPayForm({ ...payForm, rollOrAppNo: e.target.value })} />
          <select value={payForm.feeCategory} onChange={(e) => setPayForm({ ...payForm, feeCategory: e.target.value })}>
            <option>Tuition Fee</option>
            <option>Hostel Fee</option>
            <option>Transport Fee</option>
            <option>Exam Fee</option>
            <option>Degree Fee</option>
          </select>
          <input type="number" min="100" required placeholder="Amount Paid (INR) *" value={payForm.amountInr} onChange={(e) => setPayForm({ ...payForm, amountInr: e.target.value })} />
          <select value={payForm.paymentMode} onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })}>
            <option>UPI</option>
            <option>NEFT</option>
            <option>RTGS</option>
            <option>IMPS</option>
            <option>NetBanking</option>
          </select>
          <input required placeholder="Unique UTR / Transaction ID *" value={payForm.utrNumber} onChange={(e) => setPayForm({ ...payForm, utrNumber: e.target.value })} />
          <input type="date" required value={payForm.paymentDate} onChange={(e) => setPayForm({ ...payForm, paymentDate: e.target.value })} />
          <input type="email" required placeholder="Student Email *" value={payForm.email} onChange={(e) => setPayForm({ ...payForm, email: e.target.value })} />
          <input required placeholder="10-Digit Mobile *" value={payForm.phone} onChange={(e) => setPayForm({ ...payForm, phone: e.target.value })} />
          <button className="btn btn-primary" type="submit">Submit UTR for Receipt</button>
        </form>
      </div>

      {/* RTU Degree & Convocation Portal */}
      <div className="grid grid-2">
        <div className="card">
          <div className="section-head">
            <div>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <GraduationCap size={20} color="#b91c1c" /> RTU Degree & Convocation Registration
              </h2>
              <p>Upgrades /degree-registration/ with Hindi name verification & RTU dispatch tracking</p>
            </div>
          </div>
          {degErr && <div className="alert alert-error">{degErr}</div>}
          {degRes && (
            <div className="alert alert-success">
              Degree Registration Submitted! Code: <strong>{degRes.registration_code}</strong>
            </div>
          )}
          <form onSubmit={submitDegree} className="form-grid">
            <input required placeholder="Student Name (English) *" value={degForm.studentName} onChange={(e) => setDegForm({ ...degForm, studentName: e.target.value })} />
            <input required placeholder="Name in Hindi (देवनागरी) *" value={degForm.nameInHindi} onChange={(e) => setDegForm({ ...degForm, nameInHindi: e.target.value })} />
            <input required placeholder="Father's Name *" value={degForm.fatherName} onChange={(e) => setDegForm({ ...degForm, fatherName: e.target.value })} />
            <input required placeholder="RTU Roll Number *" value={degForm.rollNumber} onChange={(e) => setDegForm({ ...degForm, rollNumber: e.target.value })} />
            <input required placeholder="Enrollment No *" value={degForm.enrollmentNo} onChange={(e) => setDegForm({ ...degForm, enrollmentNo: e.target.value })} />
            <input type="number" min="2004" max="2027" required placeholder="Passing Year *" value={degForm.passingYear} onChange={(e) => setDegForm({ ...degForm, passingYear: e.target.value })} />
            <select value={degForm.course} onChange={(e) => setDegForm({ ...degForm, course: e.target.value })}>
              <option>B.Tech</option>
              <option>M.Tech</option>
              <option>MBA</option>
              <option>MCA</option>
              <option>B.Arch</option>
              <option>BBA</option>
              <option>BCA</option>
            </select>
            <input required placeholder="Branch *" value={degForm.branch} onChange={(e) => setDegForm({ ...degForm, branch: e.target.value })} />
            <input required placeholder="Marks / CGPA Obtained *" value={degForm.marksObtained} onChange={(e) => setDegForm({ ...degForm, marksObtained: e.target.value })} />
            <input required placeholder="10-Digit Mobile *" value={degForm.mobile} onChange={(e) => setDegForm({ ...degForm, mobile: e.target.value })} />
            <input type="email" required placeholder="Email *" value={degForm.email} onChange={(e) => setDegForm({ ...degForm, email: e.target.value })} />
            <input required placeholder="Current Occupation *" value={degForm.occupation} onChange={(e) => setDegForm({ ...degForm, occupation: e.target.value })} />
            <input required placeholder="Postal Address *" value={degForm.address} onChange={(e) => setDegForm({ ...degForm, address: e.target.value })} />
            <button className="btn btn-primary" type="submit">Register for Degree</button>
          </form>
        </div>

        <div className="card">
          <div className="section-head">
            <div>
              <h2>Track RTU Degree Dispatch</h2>
              <p>Sample: <code>RIET-DEG-2026-210</code> or Roll No <code>20ERICS009</code></p>
            </div>
          </div>
          <form onSubmit={trackDegree} style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input value={degTrackCode} onChange={(e) => setDegTrackCode(e.target.value)} placeholder="Registration Code or Roll Number" />
            <button className="btn btn-navy" type="submit">Check</button>
          </form>
          {degTrackErr && <div className="alert alert-error">{degTrackErr}</div>}
          {degTracked && (
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 10, padding: 16, background: '#f8fafc', fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <strong>{degTracked.registration_code}</strong>
                <span className="badge badge-green">{degTracked.status.replaceAll('_', ' ').toUpperCase()}</span>
              </div>
              <div><strong>Name:</strong> {degTracked.student_name} ({degTracked.name_in_hindi})</div>
              <div><strong>RTU Roll / Enrollment:</strong> {degTracked.roll_number} / {degTracked.enrollment_no}</div>
              <div><strong>Program:</strong> {degTracked.course} ({degTracked.branch}) · Batch {degTracked.passing_year}</div>
              <div><strong>Division & Marks:</strong> {degTracked.division} ({degTracked.marks_obtained})</div>
              {degTracked.remarks && <div className="alert alert-info" style={{ marginTop: 10, marginBottom: 0 }}>{degTracked.remarks}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
