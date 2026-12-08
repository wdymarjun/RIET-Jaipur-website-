import React, { useEffect, useState } from 'react';
import { apiRequest, formatInr } from '../lib/api';

/**
 * Section 5.3 from DESIGN.md:
 * Splits a paragraph into word spans and updates each word's opacity (0.2 -> 1.0)
 * proportionally to scroll position inside the viewport. Respects prefers-reduced-motion.
 */
function LightParagraph({ text }) {
  const words = text.trim().split(/\s+/);
  return (
    <p className="light">
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span>{w}</span>{' '}
        </React.Fragment>
      ))}
    </p>
  );
}

const HIGHLIGHTS = [
  {
    src: '/images/campus/10-riet-campus-building.png',
    alt: 'RIET Jaipur Main Academic Building in Bhankrota',
    title: 'Bhankrota Campus.',
    body: 'Established in 2000 on Ajmer Road, Jaipur under Chandrawati Education Society.',
  },
  {
    src: '/images/campus/06-riet-ai-innovation-lab.webp',
    alt: 'AI and Data Science laboratory workstation at RIET Jaipur',
    title: 'AI, Cyber & IoT.',
    body: 'Dedicated computing departments alongside core CSE, ECE, EE, Mechanical, and Civil streams.',
  },
  {
    src: '/images/campus/09-riet-campus-hackathon.jpg',
    alt: 'Students collaborating during a national hackathon at RIET Jaipur',
    title: 'Learn by building.',
    body: 'National hackathons, Truechip VLSI workshops, and AICTE-ISTE microgrid programs.',
  },
  {
    src: '/images/campus/02-riet-falcon-2k25-stage.webp',
    alt: 'RIET Jaipur Falcon 2K25 annual campus event',
    title: 'Falcon & ICCCT.',
    body: 'Annual sports, cultural fests, and the ICCCT international technical conference.',
  },
  {
    src: '/images/campus/01-riet-campus-main.webp',
    alt: 'RIET Jaipur athletics, swimming pool, library, and computer labs',
    title: 'Campus infrastructure.',
    body: 'Library, computer centers, basketball court, and swimming complex on campus.',
  },
];

const LAB_BLOCKS = [
  {
    src: '/images/campus/06-riet-ai-innovation-lab.webp',
    alt: 'AI and Data Science GPU computing workstation',
    title: 'AI & Cyber Security Labs.',
    body: 'GPU deep-learning workstations, SOC packet inspection, and cloud container environments for B.Tech CSE, AI & DS, and Cyber Security.',
  },
  {
    src: '/images/campus/07-riet-mechanical-lab.webp',
    alt: 'Mechanical engineering CAD/CAM and thermal laboratory',
    title: 'Mechanical & 3D Prototyping.',
    body: 'Live IC engine rigs, SolidWorks CAD/CAM workstations, and additive manufacturing workshops for core manufacturing readiness.',
  },
  {
    src: '/images/campus/08-riet-civil-engineering.webp',
    alt: 'Civil engineering structural testing and BIM laboratory',
    title: 'Civil & BIM Studio.',
    body: 'Concrete testing, surveying, and AutoCAD/Revit structural modeling aligned with AEC industry workflows.',
  },
  {
    src: '/images/campus/09-riet-campus-hackathon.jpg',
    alt: 'Student engineering team presenting hackathon project',
    title: 'National Hackathon Teams.',
    body: '24-hour smart campus prototyping sprints and Rank 1 recognition at SoftTech-HACK as reported on rietjaipur.ac.in.',
  },
];

const STUDENT_LIFE_GALLERY = [
  {
    src: '/images/campus/02-riet-falcon-2k25-stage.webp',
    alt: 'RIET Jaipur Falcon 2K25 dignitaries and faculty',
    title: 'Falcon 2K25 Inauguration.',
    body: 'Faculty, leadership, and student organizers kicking off RIET’s annual sports and cultural meet.',
  },
  {
    src: '/images/campus/04-riet-falcon-2k25-highlight.webp',
    alt: 'Annual sports event Falcon 2K25 stage at RIET Jaipur',
    title: 'Annual Sports Conclave.',
    body: 'Inter-department cricket league, athletics, and campus esports competitions.',
  },
  {
    src: '/images/campus/03-riet-falcon-2k25-crowd.webp',
    alt: 'Students welcoming guests at RIET Jaipur campus',
    title: 'Student Hospitality & Clubs.',
    body: 'Active student councils hosting industry experts, alumni, and NSS community drives.',
  },
  {
    src: '/images/campus/01-riet-campus-main.webp',
    alt: 'RIET Jaipur campus sports pool, library and labs',
    title: 'Life Beyond Lectures.',
    body: 'Swimming complex, basketball courts, central library, and student study lounges.',
  },
  {
    src: '/images/campus/09-riet-campus-hackathon.jpg',
    alt: 'Students collaborating at national hackathon at RIET Jaipur',
    title: 'Innovation & Hackathons.',
    body: '24-hour student coding sprints and Rank 1 recognition at SoftTech-HACK.',
  },
];

export default function ScrollStoryHome({ programs, departments, notices, events, sweepKey = 1, onNavigate }) {
  const [inquiry, setInquiry] = useState({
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
    heardFrom: 'Website',
  });
  const [submitting, setSubmitting] = useState(false);
  const [inqResult, setInqResult] = useState(null);
  const [inqError, setInqError] = useState('');

  // Attach Section 5.1 (.js-reveal fallback) & Section 5.3 (.light word-by-word scroll lighting)
  useEffect(() => {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    // 5.1 Blur-in reveal fallback for browsers without CSS animation-timeline: view()
    let io;
    if (!calm && typeof CSS !== 'undefined' && !CSS.supports?.('animation-timeline: view()')) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('in');
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      document.querySelectorAll('.reveal').forEach((el) => {
        el.classList.add('js-reveal');
        io.observe(el);
      });
    }

    // 5.3 Scroll-driven word-by-word lighting on .light paragraphs
    const lightParagraphs = Array.from(document.querySelectorAll('.light'));
    function updateLight() {
      const vh = window.innerHeight || 800;
      lightParagraphs.forEach((p) => {
        const spans = p.querySelectorAll('span');
        if (!spans.length) return;
        if (calm) {
          spans.forEach((s) => { s.style.opacity = '1'; });
          return;
        }
        const top = p.getBoundingClientRect().top;
        // 0 when the paragraph is 85% down the screen, 1 when it is 35% down
        const t = Math.min(1, Math.max(0, (vh * 0.85 - top) / (vh * 0.5)));
        spans.forEach((s, i) => {
          s.style.opacity = i < t * spans.length ? '1' : '0.2';
        });
      });
    }

    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateLight);
    }

    updateLight();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io?.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  async function submitInquiry(e) {
    e.preventDefault();
    setInqError('');
    setInqResult(null);
    setSubmitting(true);
    try {
      const res = await apiRequest('/admissions/inquiries', { method: 'POST', body: inquiry });
      setInqResult(res.data);
      setInquiry({ ...inquiry, fullName: '', phone: '', email: '', entranceScore: '' });
    } catch (err) {
      setInqError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {/* 1. HERO: "RIET Jaipur", one-line tagline, full-screen campus photo + subtle Hawa Mahal heritage backdrop */}
      <section className="story-hero heritage-band">
        <div className="heritage-bg heritage-bg--hero" aria-hidden="true">
          <img src="/images/rajasthan/01-jaipur-hawa-mahal.jpg" alt="" />
        </div>
        <div className="container">
          <p className="eyebrow">Bhankrota · Ajmer Road · Jaipur · Est. 2000</p>
          <div className="hero-headline-wrap">
            <div className="hero-riet-crest-bg" aria-hidden="true">
              <img src="/gear.webp" alt="" className="hero-crest-gear" />
              <svg viewBox="0 0 200 200" className="hero-crest-inner">
                <defs>
                  <clipPath id="rietHeroInnerClip">
                    <circle cx="100" cy="100" r="62.5" />
                  </clipPath>
                </defs>
                {/* Low-brightened inner seal backing sized to the exact 63% inner aperture of gear.webp */}
                <circle
                  cx="100"
                  cy="100"
                  r="63"
                  fill="rgba(255, 240, 232, 0.14)"
                  stroke="rgba(35, 22, 22, 0.78)"
                  strokeWidth="2.5"
                />
                <g clipPath="url(#rietHeroInnerClip)">
                  {/* Twin curved divider arcs from the official RIET logo */}
                  <path d="M 35,71 Q 100,90 165,71" fill="none" stroke="rgba(45, 34, 34, 0.85)" strokeWidth="2.8" />
                  <path d="M 35,129 Q 100,110 165,129" fill="none" stroke="rgba(45, 34, 34, 0.85)" strokeWidth="2.8" />
                  {/* Upper dome: diya oil lamp & flame */}
                  <path d="M 86,65 Q 100,72 114,65 L 110,72 Q 100,77 90,72 Z" fill="#b42025" />
                  <path d="M 94,65 Q 100,59 106,65" fill="none" stroke="#b42025" strokeWidth="1.6" />
                  <path d="M 100,46 C 104.5,53 104.5,59.5 100,62.5 C 95.5,59.5 95.5,53 100,46 Z" fill="#d94e1f" />
                  {/* Center crimson RIET lettering */}
                  <text
                    x="100"
                    y="112"
                    textAnchor="middle"
                    fill="#b42025"
                    fontFamily="Inter, Arial, sans-serif"
                    fontWeight="800"
                    fontSize="35"
                    letterSpacing="2"
                  >
                    RIET
                  </text>
                  {/* Lower dome: 3-orbit atomic emblem */}
                  <g transform="translate(100, 142)" fill="none" stroke="#b42025" strokeWidth="1.8">
                    <ellipse rx="14" ry="5.5" transform="rotate(0)" />
                    <ellipse rx="14" ry="5.5" transform="rotate(60)" />
                    <ellipse rx="14" ry="5.5" transform="rotate(-60)" />
                    <circle cx="0" cy="0" r="2.6" fill="#b42025" stroke="none" />
                  </g>
                </g>
              </svg>
            </div>
            <h1 className="sweep" key={`sweep-${sweepKey}`}>
              <span className="line" data-text="RIET Jaipur">RIET Jaipur</span>
            </h1>
          </div>
          <p className="muted-copy" style={{ marginTop: '1rem' }}>
            <strong>Rajasthan Institute of Engineering and Technology</strong> — AICTE approved and affiliated to Rajasthan Technical University, Kota.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.75rem' }}>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('admissions')}>
              Apply for Admissions
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('academics')}>
              Explore Programmes
            </button>
            <button type="button" className="btn" onClick={() => onNavigate('fees')}>
              Fees &amp; Degree Portal
            </button>
          </div>

          <div className="story-hero-media" data-hide-gear>
            <img
              src="/images/campus/10-riet-campus-building.png"
              alt="RIET Jaipur main academic building"
            />
          </div>
        </div>
      </section>

      {/* 2. HIGHLIGHTS: 5 cards, horizontal scroll-snap (.gallery) */}
      <section className="story-section">
        <div className="container" style={{ marginBottom: '2.5rem' }}>
          <p className="eyebrow reveal">Highlights</p>
          <h2 className="headline reveal">Built for engineers, leaders, and builders.</h2>
        </div>

        <div className="gallery" data-hide-gear>
          {HIGHLIGHTS.map((item) => (
            <article key={item.title}>
              <img className="gallery-card-img" src={item.src} alt={item.alt} loading="lazy" />
              <div className="gallery-card-body">
                <h3 className="title" style={{ marginBottom: '0.4rem' }}>{item.title}</h3>
                <p className="muted-copy" style={{ fontSize: '0.95rem' }}>{item.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. CAMPUS: Pinned photo, text passes over it (Section 5.2) */}
      <section className="pin" aria-label="Campus story" data-hide-gear>
        <img
          className="pin-media"
          src="/images/campus/05-riet-campus-panorama.webp"
          alt="Aerial panorama of RIET Jaipur campus"
          loading="lazy"
        />
        <div className="pin-copy">
          <p className="reveal">Twenty-five years of technical education on Ajmer Road.</p>
          <p className="reveal">Ranked #1 in RTU Electrical Engineering rankings.</p>
          <p className="reveal">Where classrooms connect directly to laboratories and industry.</p>
        </div>
      </section>

      {/* 4. PROGRAMMES: Feature blocks + 50-word .light intro + subtle Patrika Gate backdrop */}
      <section className="story-section heritage-band">
        <div className="heritage-bg heritage-bg--subtle" aria-hidden="true">
          <img src="/images/rajasthan/03-jaipur-patrika-gate.jpg" alt="" loading="lazy" />
        </div>
        <div className="container">
          <p className="eyebrow reveal">Programmes</p>
          <h2 className="headline reveal">Four academic levels from undergraduate to doctoral.</h2>

        <div className="story-intro-wrap">
          <LightParagraph
            text="RIET Jaipur offers AICTE-approved undergraduate B.Tech, B.Arch, BBA, and BCA degrees alongside postgraduate M.Tech, MBA, MCA, and RTU doctoral research tracks. Students choose between core engineering disciplines and emerging computing streams including Artificial Intelligence, Cyber Security, Internet of Things, and Computer Science and Design."
          />
        </div>

        <div className="feature-grid">
          {departments.slice(0, 6).map((d) => (
            <div key={d.slug} className="feature-block reveal" style={{ padding: '1.5rem' }}>
              <p className="eyebrow" style={{ marginBottom: '0.4rem' }}>{d.short_code} · {d.level}</p>
              <h3 className="title" style={{ marginBottom: '0.5rem' }}>{d.name}</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9375rem', margin: '0 0 1rem' }}>{d.summary}</p>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                HOD: <strong style={{ color: 'var(--text)' }}>{d.hod_name}</strong> · Intake {d.intake_capacity} · {d.lab_count} Labs
              </div>
            </div>
          ))}
        </div>

          <div style={{ marginTop: '2rem' }}>
            <button type="button" className="btn" onClick={() => onNavigate('academics')}>
              View All {departments.length} Departments &amp; Lab Manuals
            </button>
          </div>
        </div>
      </section>

      {/* 5. LABS AND PROJECTS: Feature blocks with real campus/lab photography */}
      <section className="story-section container">
        <p className="eyebrow reveal">Labs &amp; Projects</p>
        <h2 className="headline reveal">Learn by building inside real engineering labs.</h2>

        <div className="story-intro-wrap">
          <LightParagraph
            text="Every department pairs RTU Kota theory with dedicated studio hours. From NVIDIA deep-learning workstations and security operations labs to VLSI Verilog simulation, IC engines, and BIM structural modeling, students test prototypes and compete in national engineering hackathons across India."
          />
        </div>

        <div className="feature-grid" data-hide-gear>
          {LAB_BLOCKS.map((lab) => (
            <article key={lab.title} className="feature-block reveal reveal-media">
              <img src={lab.src} alt={lab.alt} loading="lazy" />
              <div className="feature-block-body">
                <h3>{lab.title}</h3>
                <p>{lab.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. PLACEMENTS: Stat callouts with explicit footnote citations + subtle Amer Fort backdrop */}
      <section className="story-section heritage-band">
        <div className="heritage-bg heritage-bg--subtle" aria-hidden="true">
          <img src="/images/rajasthan/02-jaipur-amber-fort.jpg" alt="" loading="lazy" />
        </div>
        <div className="container">
          <p className="eyebrow reveal">Placements</p>
          <h2 className="headline reveal">Training and campus drives for every graduating batch.</h2>

        <div className="story-intro-wrap">
          <LightParagraph
            text="The Training and Placement Cell coordinates pre-placement talks, aptitude bootcamps, and technical interviews with IT services, semiconductor verification, FinTech SaaS, and core manufacturing companies. Student applications are verified automatically against branch eligibility, CGPA, and backlog requirements."
          />
        </div>

        <div className="stat-grid">
          <div className="stat-callout reveal">
            <div className="stat-num">72 LPA<sup>1</sup></div>
            <div className="stat-label">Highest Salary Package reported</div>
          </div>
          <div className="stat-callout reveal">
            <div className="stat-num">14.97 LPA<sup>2</sup></div>
            <div className="stat-label">Top Percentile Package reported</div>
          </div>
          <div className="stat-callout reveal">
            <div className="stat-num">800+<sup>3</sup></div>
            <div className="stat-label">Total Recruiters reported</div>
          </div>
          <div className="stat-callout reveal">
            <div className="stat-num">1000+<sup>4</sup></div>
            <div className="stat-label">Fortune 500 Offers reported</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('placements')}>
            Open Live Placement Drives &amp; Eligibility Portal
          </button>
          <button type="button" className="btn" onClick={() => onNavigate('placements')}>
            Recruiter Drive Booking
          </button>
        </div>

          <div className="footnotes">
            <div><sup>1–4</sup> Figures published directly on rietjaipur.ac.in/admission-form/ (retrieved Dec 2026). Batch year breakdown: [NEEDS DATA: audited NIRF/T&amp;P batch-wise placement report].</div>
          </div>
        </div>
      </section>

      {/* 7. STUDENT LIFE: Horizontal gallery + warm camel heritage backdrop */}
      <section className="story-section heritage-band">
        <div className="heritage-bg heritage-bg--subtle" aria-hidden="true">
          <img src="/images/rajasthan/10-rajasthan-pushkar-camels.jpg" alt="" loading="lazy" />
        </div>
        <div className="container" style={{ marginBottom: '2.5rem' }}>
          <p className="eyebrow reveal">Student Life</p>
          <h2 className="headline reveal">Falcon sports, cultural nights, and campus circulars.</h2>
        </div>

        <div className="gallery" data-hide-gear>
          {STUDENT_LIFE_GALLERY.map((item) => (
            <article key={item.title}>
              <img className="gallery-card-img" src={item.src} alt={item.alt} loading="lazy" />
              <div className="gallery-card-body">
                <h3 className="title" style={{ marginBottom: '0.4rem' }}>{item.title}</h3>
                <p className="muted-copy" style={{ fontSize: '0.95rem' }}>{item.body}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="container" style={{ marginTop: '2rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn" onClick={() => onNavigate('campus')}>
            View {notices.length} Notices &amp; {events.length} Upcoming Events
          </button>
        </div>
      </section>

      {/* 8. COMPARE PROGRAMMES: Table powered by live /api/academics/programs */}
      <section className="story-section container">
        <p className="eyebrow reveal">Compare Programmes</p>
        <h2 className="headline reveal" style={{ marginBottom: '2rem' }}>Find the right degree track.</h2>

        <div className="compare-table-wrap reveal" data-hide-gear>
          <table className="compare-table">
            <thead>
              <tr>
                <th>Programme</th>
                <th>Level</th>
                <th>Duration</th>
                <th>Counselling Code</th>
                <th>Intake</th>
                <th>Annual Fee</th>
                <th>Eligibility</th>
              </tr>
            </thead>
            <tbody>
              {programs.slice(0, 10).map((p) => (
                <tr key={p.code}>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.degree_level}</td>
                  <td>{p.duration_years} Yrs</td>
                  <td>{p.counselling_code}</td>
                  <td>{p.intake}</td>
                  <td>{formatInr(p.annual_tuition_inr + p.development_fee_inr + p.exam_fee_inr)}</td>
                  <td style={{ color: 'var(--muted)' }}>{p.eligibility}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 9. ADMISSIONS: Dates, fees, apply link, contact + subtle Jal Mahal dusk backdrop */}
      <section id="admissions-anchor" className="story-section heritage-band">
        <div className="heritage-bg heritage-bg--subtle" aria-hidden="true">
          <img src="/images/rajasthan/04-jaipur-jal-mahal.jpg" alt="" loading="lazy" />
        </div>
        <div className="container">
          <p className="eyebrow reveal">Admissions</p>
          <h2 className="headline reveal">REAP Code 1025. Direct &amp; counselling entry.</h2>

        <div className="grid grid-2" style={{ marginTop: '2.5rem', alignItems: 'start' }}>
          <div className="surface-block reveal">
            <h3 className="title" style={{ marginBottom: '0.75rem' }}>Counselling Codes &amp; Contacts</h3>
            <p className="muted-copy" style={{ fontSize: '0.95rem', marginBottom: '1rem' }}>
              Official counselling identifiers: <strong>REAP 1025</strong> (B.Tech), <strong>CAM 1025</strong> (M.Tech), <strong>RMCAAP 225</strong> (MCA), and <strong>RMAT 278</strong> (MBA).
            </p>
            <p className="muted-copy" style={{ fontSize: '0.95rem', marginBottom: '1rem' }}>
              Admission Dates: <strong>[NEEDS DATA: official 2026–27 REAP/RTU round dates]</strong>.
            </p>
            <p className="muted-copy" style={{ fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Admissions Helpline: <strong>9257111214, 9257111215</strong> · Email: <strong>inquiry@rietjaipur.ac.in</strong> · Placement Desk: <strong>9001099902</strong>.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate('admissions')}>
                Full Application &amp; Tracker
              </button>
              <button type="button" className="btn" onClick={() => onNavigate('fees')}>
                Fee Calculator &amp; UTR Receipt
              </button>
              <button type="button" className="btn" onClick={() => onNavigate('support')}>
                Grievance &amp; Feedback
              </button>
            </div>
          </div>

          <div className="surface-block reveal">
            <h3 className="title" style={{ marginBottom: '0.75rem' }}>Request Counselling Callback</h3>
            {inqError && <div className="alert alert-error">{inqError}</div>}
            {inqResult && (
              <div className="alert alert-success">
                Inquiry Registered: <strong>{inqResult.inquiry_code}</strong>. Our admissions desk will contact {inqResult.phone}.
              </div>
            )}
            <form onSubmit={submitInquiry} className="grid" style={{ gap: '0.75rem' }}>
              <input
                required
                placeholder="Full Name *"
                value={inquiry.fullName}
                onChange={(e) => setInquiry({ ...inquiry, fullName: e.target.value })}
              />
              <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <input
                  required
                  placeholder="10-Digit Mobile *"
                  value={inquiry.phone}
                  onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                />
                <input
                  type="email"
                  required
                  placeholder="Email *"
                  value={inquiry.email}
                  onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                />
              </div>
              <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <select value={inquiry.course} onChange={(e) => setInquiry({ ...inquiry, course: e.target.value })}>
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
                <input
                  placeholder="Preferred Branch"
                  value={inquiry.branchPreference}
                  onChange={(e) => setInquiry({ ...inquiry, branchPreference: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Inquiry'}
              </button>
            </form>
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
