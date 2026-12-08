import React, { useEffect, useState } from 'react';
import { BookOpen, Building2, FileText, Users, Cpu } from 'lucide-react';
import { apiRequest, formatInr } from '../lib/api';
import { RietOriginalCrest } from './RietCrestLogo';

export default function AcademicsSection({ departments, programs }) {
  const [levelFilter, setLevelFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedSlug, setSelectedSlug] = useState(departments[0]?.slug || 'computer-science-engineering');
  const [deptDetail, setDeptDetail] = useState(null);
  const [resources, setResources] = useState([]);
  const [progFilter, setProgFilter] = useState('');

  useEffect(() => {
    if (!selectedSlug && departments.length > 0) {
      setSelectedSlug(departments[0].slug);
    }
  }, [departments, selectedSlug]);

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

        <div className="academics-split">
          <div className="academics-left-rail">
            <div className="dept-list-scroll">
              {filteredDepts.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => setSelectedSlug(d.slug)}
                  className={`dept-item-btn ${selectedSlug === d.slug ? 'is-active' : ''}`}
                >
                  <div className="dept-item-top">
                    <span className="dept-item-name">{d.name}</span>
                    <span className="badge badge-navy">{d.short_code}</span>
                  </div>
                  <div className="dept-item-meta">
                    HOD: {d.hod_name} · Intake: {d.intake_capacity} · {d.lab_count} Labs
                  </div>
                </button>
              ))}
              {filteredDepts.length === 0 && (
                <div className="dept-empty-note">
                  No departments match the current search filter.
                </div>
              )}
            </div>

            {/* Low-brightened RIET logo on the left side: outer gear rotates slowly while inner RIET stays fixed */}
            <div className="academics-left-crest-slot" aria-hidden="true">
              <RietOriginalCrest className="academics-left-crest" />
            </div>
          </div>

          {deptDetail && (
            <div className="dept-detail-panel">
              <div className="dept-detail-head">
                <div>
                  <span className="badge badge-red">{deptDetail.level}</span>
                  <h3 className="dept-detail-title">{deptDetail.name}</h3>
                  <div className="dept-detail-meta">
                    Est. {deptDetail.established_year} · HOD: <strong>{deptDetail.hod_name}</strong> ({deptDetail.hod_email})
                  </div>
                </div>
                <div className="dept-detail-stats">
                  <div><strong>{deptDetail.intake_capacity}</strong> Intake</div>
                  <div><strong>{deptDetail.faculty_count}</strong> Faculty · <strong>{deptDetail.lab_count}</strong> Labs</div>
                </div>
              </div>

              <p className="dept-detail-summary">{deptDetail.summary}</p>

              <div className="grid grid-2" style={{ marginTop: 14 }}>
                <div className="dept-subcard">
                  <h4>
                    <Cpu size={15} color="#ff5c57" /> Specialized Laboratories
                  </h4>
                  <ul>
                    {deptDetail.key_labs.map((lab) => <li key={lab}>{lab}</li>)}
                  </ul>
                </div>

                <div className="dept-subcard">
                  <h4>
                    <Building2 size={15} color="#4da3ff" /> Department Highlights
                  </h4>
                  <ul>
                    {deptDetail.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                </div>
              </div>

              {deptDetail.faculty?.length > 0 && (
                <div className="dept-subcard" style={{ marginTop: 14 }}>
                  <h4>
                    <Users size={15} color="#34d399" /> Core Faculty
                  </h4>
                  <div className="grid" style={{ gap: 10 }}>
                    {deptDetail.faculty.map((f) => (
                      <div key={f.id} className="dept-faculty-row">
                        <div>
                          <div className="dept-faculty-name">
                            <strong>{f.name}</strong> — {f.designation} ({f.qualification})
                          </div>
                          <div className="dept-faculty-spec">
                            Specialization: {f.specialization} · {f.experience_years} yrs exp
                          </div>
                        </div>
                        <span className="dept-faculty-email">{f.email}</span>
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
              <BookOpen size={20} color="#ff5c57" /> Programs, Fee Matrix & Eligibility
            </h2>
            <p>UG, PG, and Doctoral programs affiliated to Rajasthan Technical University (RTU), Kota</p>
          </div>
          <div className="subtabs" style={{ marginBottom: 0 }}>
            {['', 'UG', 'PG', 'Doctoral'].map((lvl) => (
              <button
                key={lvl || 'ALL'}
                type="button"
                className={`btn btn-sm ${progFilter === lvl ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setProgFilter(lvl)}
              >
                {lvl || 'All Programs'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="portal-table">
            <thead>
              <tr>
                <th>Program</th>
                <th>Level</th>
                <th>Duration</th>
                <th>Counselling</th>
                <th>Intake</th>
                <th>Annual Fee</th>
                <th>Eligibility</th>
              </tr>
            </thead>
            <tbody>
              {filteredProgs.map((p) => (
                <tr key={p.code}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td><span className="badge badge-navy">{p.degree_level}</span></td>
                  <td>{p.duration_years} Yrs</td>
                  <td><span className="badge badge-amber">{p.counselling_code}</span></td>
                  <td>{p.intake}</td>
                  <td style={{ fontWeight: 700 }}>
                    {formatInr(p.annual_tuition_inr + p.development_fee_inr + p.exam_fee_inr)}
                  </td>
                  <td style={{ color: 'var(--muted)' }}>{p.eligibility}</td>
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
              <FileText size={20} color="#4da3ff" /> Statutory Approvals, Academic Calendars & Lab Manuals
            </h2>
            <p>Verified AICTE EOA, RTU Kota EOAA orders, Institutional Policies, and Department Lab Manuals</p>
          </div>
        </div>
        <div className="grid grid-3">
          {resources.map((r) => (
            <div key={r.id} className="dept-subcard">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span className="badge badge-green">{r.category}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>{r.session_year}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{r.title}</div>
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: '6px 0 10px' }}>{r.description}</p>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                Published by {r.published_by} · {r.semester}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
