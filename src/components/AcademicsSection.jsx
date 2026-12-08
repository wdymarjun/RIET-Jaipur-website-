import React, { useEffect, useState } from 'react';
import { BookOpen, Building2, FileText, Users, Cpu } from 'lucide-react';
import { apiRequest, formatInr } from '../lib/api';

export default function AcademicsSection({ departments, programs }) {
  const [levelFilter, setLevelFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(departments[0]?.slug || 'computer-science-engineering');
  const [deptDetail, setDeptDetail] = useState(null);
  const [resources, setResources] = useState([]);
  const [progFilter, setProgFilter] = useState('');

  useEffect(() => {
    if (!selectedSlug) return;
    apiRequest(`/academics/departments/${selectedSlug}`).then((r) => setDeptDetail(r.data)).catch(() => {});
  }, [selectedSlug]);

  useEffect(() => {
    apiRequest('/academics/resources').then((r) => setResources(r.data)).catch(() => {});
  }, []);

  const filteredDepts = departments.filter((d) => {
    const okLevel = !levelFilter || d.level === levelFilter;
    const q = search.trim().toLowerCase();
    const okQ = !q || d.name.toLowerCase().includes(q) || d.short_code.toLowerCase().includes(q);
    return okLevel && okQ;
  });

  const filteredProgs = programs.filter((p) => !progFilter || p.degree_level === progFilter);

  return (
    <div className="grid" style={{ gap: 22 }}>
      <div className="card">
        <div className="section-head">
          <div>
            <h2>Academic Departments & Faculty Directory</h2>
            <p>13 specialized departments including fixed routing for AI & Data Science, Cyber Security, CS & Design, and IoT</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              style={{ width: 220 }}
              placeholder="Search department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select style={{ width: 190 }} value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
              <option value="">All Streams</option>
              <option value="Engineering">Engineering</option>
              <option value="Computing & Design">Computing & Design</option>
              <option value="Management & Arch">Management & Arch</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
          <div className="grid" style={{ gap: 8, alignContent: 'start' }}>
            {filteredDepts.map((d) => (
              <button
                key={d.slug}
                onClick={() => setSelectedSlug(d.slug)}
                style={{
                  textAlign: 'left',
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: selectedSlug === d.slug ? '2px solid #b91c1c' : '1px solid #e2e8f0',
                  background: selectedSlug === d.slug ? '#fef2f2' : '#fff',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#0b192c' }}>{d.name}</span>
                  <span className="badge badge-navy">{d.short_code}</span>
                </div>
                <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                  HOD: {d.hod_name} · Intake: {d.intake_capacity} · {d.lab_count} Labs
                </div>
              </button>
            ))}
          </div>

          {deptDetail && (
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 12, padding: 20, background: '#f8fafc' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <span className="badge badge-red">{deptDetail.level}</span>
                  <h3 style={{ margin: '8px 0 4px', color: '#0b192c' }}>{deptDetail.name}</h3>
                  <div style={{ fontSize: 13, color: '#475569' }}>
                    Est. {deptDetail.established_year} · HOD: <strong>{deptDetail.hod_name}</strong> ({deptDetail.hod_email})
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: 13 }}>
                  <div><strong>{deptDetail.intake_capacity}</strong> Intake</div>
                  <div><strong>{deptDetail.faculty_count}</strong> Faculty · <strong>{deptDetail.lab_count}</strong> Labs</div>
                </div>
              </div>

              <p style={{ fontSize: 14, marginTop: 12 }}>{deptDetail.summary}</p>

              <div className="grid grid-2" style={{ marginTop: 14 }}>
                <div style={{ background: '#fff', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: '0 0 8px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Cpu size={15} color="#b91c1c" /> Specialized Laboratories
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
                    {deptDetail.key_labs.map((lab) => <li key={lab}>{lab}</li>)}
                  </ul>
                </div>

                <div style={{ background: '#fff', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: '0 0 8px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Building2 size={15} color="#0b192c" /> Department Highlights
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
                    {deptDetail.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                </div>
              </div>

              {deptDetail.faculty?.length > 0 && (
                <div style={{ marginTop: 14, background: '#fff', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: '0 0 8px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={15} color="#047857" /> Core Faculty
                  </h4>
                  <div className="grid" style={{ gap: 8 }}>
                    {deptDetail.faculty.map((f) => (
                      <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', fontSize: 13, paddingBottom: 6, borderBottom: '1px dashed #e2e8f0' }}>
                        <div>
                          <strong>{f.name}</strong> — {f.designation} ({f.qualification})
                          <div style={{ fontSize: 12, color: '#64748b' }}>Specialization: {f.specialization} · {f.experience_years} yrs exp</div>
                        </div>
                        <span style={{ fontSize: 12, color: '#0b192c' }}>{f.email}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="section-head">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={20} color="#b91c1c" /> Programs, Fee Matrix & Eligibility
            </h2>
            <p>UG, PG, and Doctoral programs affiliated to Rajasthan Technical University (RTU), Kota</p>
          </div>
          <div className="subtabs" style={{ marginBottom: 0 }}>
            {['', 'UG', 'PG', 'Doctoral'].map((lvl) => (
              <button
                key={lvl || 'ALL'}
                className={`btn btn-sm ${progFilter === lvl ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setProgFilter(lvl)}
              >
                {lvl || 'All Programs'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                <th style={{ padding: '10px 8px' }}>Program</th>
                <th style={{ padding: '10px 8px' }}>Level</th>
                <th style={{ padding: '10px 8px' }}>Duration</th>
                <th style={{ padding: '10px 8px' }}>Counselling</th>
                <th style={{ padding: '10px 8px' }}>Intake</th>
                <th style={{ padding: '10px 8px' }}>Annual Fee</th>
                <th style={{ padding: '10px 8px' }}>Eligibility</th>
              </tr>
            </thead>
            <tbody>
              {filteredProgs.map((p) => (
                <tr key={p.code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 600 }}>{p.name}</td>
                  <td style={{ padding: '10px 8px' }}><span className="badge badge-navy">{p.degree_level}</span></td>
                  <td style={{ padding: '10px 8px' }}>{p.duration_years} Yrs</td>
                  <td style={{ padding: '10px 8px' }}><span className="badge badge-amber">{p.counselling_code}</span></td>
                  <td style={{ padding: '10px 8px' }}>{p.intake}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 700 }}>
                    {formatInr(p.annual_tuition_inr + p.development_fee_inr + p.exam_fee_inr)}
                  </td>
                  <td style={{ padding: '10px 8px', color: '#475569' }}>{p.eligibility}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="section-head">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={20} color="#0b192c" /> Statutory Approvals, Academic Calendars & Lab Manuals
            </h2>
            <p>Verified AICTE EOA, RTU Kota EOAA orders, Institutional Policies, and Department Lab Manuals</p>
          </div>
        </div>
        <div className="grid grid-3">
          {resources.map((r) => (
            <div key={r.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span className="badge badge-green">{r.category}</span>
                <span style={{ fontSize: 12, color: '#64748b' }}>{r.session_year}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{r.title}</div>
              <p style={{ fontSize: 13, color: '#475569', margin: '6px 0 10px' }}>{r.description}</p>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Published by {r.published_by} · {r.semester}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
