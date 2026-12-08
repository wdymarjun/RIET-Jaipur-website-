import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Play, Shuffle, Award } from 'lucide-react';

const CLIP_VARIANTS = [
  'clip-iris',
  'clip-diagonal',
  'clip-diamond',
  'clip-shutter-v',
  'clip-shutter-h',
  'clip-corner',
  'clip-hex',
  'clip-skew',
];

export function pickRandomClip(exclude = '') {
  const pool = CLIP_VARIANTS.filter((c) => c !== exclude);
  return pool[Math.floor(Math.random() * pool.length)] || CLIP_VARIANTS[0];
}

/**
 * Generates SVG path for a 20-tooth engineering gear ring faithfully matching the original RIET Jaipur crest.
 */
function buildGearPath(cx, cy, outerR, innerR, teeth = 20) {
  const pts = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const coords = [
      [cx + innerR * Math.cos(a0), cy + innerR * Math.sin(a0)],
      [cx + innerR * Math.cos(a1), cy + innerR * Math.sin(a1)],
      [cx + outerR * Math.cos(a2), cy + outerR * Math.sin(a2)],
      [cx + outerR * Math.cos(a3), cy + outerR * Math.sin(a3)],
      [cx + innerR * Math.cos(a4), cy + innerR * Math.sin(a4)],
    ];
    for (const [x, y] of coords) {
      pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
    }
  }
  return `M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;
}

/**
 * Vector recreation of the original RIET Jaipur Gear Crest:
 * - 20-tooth crimson gear rim
 * - Curved white circular text ("RAJASTHAN INSTITUTE OF ENGINEERING AND TECHNOLOGY" + "JAIPUR")
 * - Inner circle aperture opening animation + Diya/Book + bold RIET + inner emblem
 */
export function RietGearCrest({ size = 54, animateKey = 0, showInnerText = true }) {
  const gearPath = useMemo(() => buildGearPath(100, 100, 96, 85, 20), []);
  const uid = `riet-${animateKey}`;

  return (
    <svg
      key={animateKey}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className="riet-gear-svg"
      aria-label="RIET Jaipur Official Gear Crest"
    >
      <defs>
        <path id={`${uid}-top-arc`} d="M 30,100 A 70,70 0 1,1 170,100" />
        <path id={`${uid}-bot-arc`} d="M 40,115 A 66,66 0 0,0 160,115" />
        <clipPath id={`${uid}-iris`}>
          <circle cx="100" cy="100" r="88" className="riet-iris-circle" />
        </clipPath>
      </defs>

      {/* Outer Rotating 20-Tooth Crimson Gear */}
      <g className="riet-gear-wheel">
        <path d={gearPath} fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="82" fill="#991b1b" />
      </g>

      {/* Iris-Opening Inner Sanctuary */}
      <g clipPath={`url(#${uid}-iris)`}>
        {/* Crimson ring band holding institutional curved typography */}
        <circle cx="100" cy="100" r="79" fill="#b91c1c" stroke="#fde68a" strokeWidth="1.4" />
        <text fill="#ffffff" fontSize="9.3" fontWeight="800" letterSpacing="1.15">
          <textPath href={`#${uid}-top-arc`} startOffset="50%" textAnchor="middle">
            RAJASTHAN INSTITUTE OF ENGINEERING &amp; TECH.
          </textPath>
        </text>
        <text fill="#fde68a" fontSize="10" fontWeight="800" letterSpacing="2.4">
          <textPath href={`#${uid}-bot-arc`} startOffset="50%" textAnchor="middle">
            • JAIPUR •
          </textPath>
        </text>

        {/* Inner white disc */}
        <circle cx="100" cy="100" r="57" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.5" />

        {/* Top Diya / Open Book of Knowledge */}
        <g transform="translate(100, 68)" className="riet-emblem-pop">
          <path d="M -14,6 Q 0,13 14,6 L 10,12 Q 0,16 -10,12 Z" fill="#b91c1c" />
          <path d="M 0,-7 C 4,-2 4,4 0,6 C -4,4 -4,-2 0,-7 Z" fill="#f59e0b" />
          <path d="M -22,12 Q -10,8 0,13 Q 10,8 22,12" fill="none" stroke="#991b1b" strokeWidth="1.6" />
        </g>

        {/* Center RIET Letters */}
        {showInnerText && (
          <text
            x="100"
            y="108"
            textAnchor="middle"
            fill="#b91c1c"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="900"
            fontSize="31"
            letterSpacing="1.5"
            className="riet-inner-letters"
          >
            RIET
          </text>
        )}

        {/* Bottom Heritage Sun/Gear Motif */}
        <g transform="translate(100, 131)" className="riet-emblem-pop">
          <circle cx="0" cy="0" r="10" fill="none" stroke="#b91c1c" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="0" cy="0" r="4" fill="#d97706" />
          <line x1="-18" y1="0" x2="-12" y2="0" stroke="#b91c1c" strokeWidth="1.6" />
          <line x1="12" y1="0" x2="18" y2="0" stroke="#b91c1c" strokeWidth="1.6" />
        </g>
      </g>
    </svg>
  );
}

const RIET_LETTERS = ['R', 'I', 'E', 'T'];

/**
 * Interactive Header Brand Lockup matching the uploaded banner photo:
 * Animated Gear Crest + Spell-by-Spell Serif "RIET" + Divider + Full Name + 25th Year & REAP 1025 Badges.
 */
export function RietHeaderLockup({ onReplayIntro, onNavigateHome }) {
  const [playId, setPlayId] = useState(1);
  const [letterClips, setLetterClips] = useState(['clip-iris', 'clip-diagonal', 'clip-diamond', 'clip-shutter-v']);

  function triggerSpellReplay(e) {
    e?.stopPropagation?.();
    setLetterClips(RIET_LETTERS.map(() => pickRandomClip()));
    setPlayId((k) => k + 1);
  }

  return (
    <div
      className="riet-lockup"
      onClick={() => {
        onNavigateHome();
        triggerSpellReplay();
      }}
      onMouseEnter={() => {
        // Subtle replay on explicit button, keep click responsive
      }}
      title="Click to return Home & replay the RIET Logo Animation"
    >
      <div className="riet-lockup-crest">
        <RietGearCrest size={54} animateKey={playId} />
      </div>

      <div className="riet-spell-wordmark" key={`word-${playId}`} aria-label="RIET">
        {RIET_LETTERS.map((ch, idx) => (
          <span
            key={`${ch}-${playId}`}
            className={`riet-spell-char ${letterClips[idx]}`}
            style={{ animationDelay: `${260 + idx * 120}ms` }}
          >
            {ch}
          </span>
        ))}
      </div>

      <div className="riet-lockup-divider" aria-hidden="true" />

      <div className="riet-lockup-text">
        <div className="riet-lockup-title">
          RAJASTHAN INSTITUTE OF ENGINEERING &amp; TECHNOLOGY
        </div>
        <div className="riet-lockup-sub">
          Est. 2000 · RTU QIV Ranked A · Approved by AICTE &amp; Affiliated to RTU, Kota
        </div>
      </div>

      <div className="riet-seals-strip">
        <span className="seal-25yr" title="25th Years Experience (Est. 2000)">
          <Award size={12} /> 25th YRS
        </span>
        <span className="seal-reap" title="REAP Code 1025">
          REAP 1025
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          style={{ padding: '4px 9px', fontSize: 11 }}
          onClick={(e) => {
            e.stopPropagation();
            triggerSpellReplay();
            onReplayIntro?.();
          }}
          title="Play Full-Screen Logo Opening Cinema"
        >
          <Play size={11} /> Intro
        </button>
      </div>
    </div>
  );
}

/**
 * Full Cinematic Intro Overlay:
 * 1) Dark Active-Theory aperture stage
 * 2) Circular gear opens outward from center seed
 * 3) "R" -> "I" -> "E" -> "T" spells out letter-by-letter with randomized geometric clips
 * 4) Institutional subtitle + 25 Years / RTU / REAP 1025 locks in, then dissolves cleanly.
 */
export function RietLogoIntroOverlay({ open, onClose }) {
  const [clips] = useState(() => RIET_LETTERS.map(() => pickRandomClip()));

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      onClose();
    }, 3100);
    return () => clearTimeout(t);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="riet-intro-overlay" onClick={onClose}>
      <div className="riet-intro-stage" onClick={(e) => e.stopPropagation()}>
        <div className="riet-intro-ring-halo" />

        <div className="riet-intro-crest-wrap">
          <RietGearCrest size={136} animateKey={99} />
        </div>

        <div className="riet-intro-spell-row" aria-label="RIET">
          {RIET_LETTERS.map((ch, i) => (
            <span
              key={ch}
              className={`riet-intro-letter ${clips[i]}`}
              style={{ animationDelay: `${550 + i * 180}ms` }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div className="riet-intro-sub">
          RAJASTHAN INSTITUTE OF ENGINEERING &amp; TECHNOLOGY · JAIPUR
        </div>

        <div className="riet-intro-badges">
          <span className="seal-25yr">25th YEARS OF EXCELLENCE (EST. 2000)</span>
          <span className="seal-reap">RTU KOTA AFFILIATED · REAP 1025</span>
        </div>

        <button type="button" className="btn btn-outline btn-sm riet-intro-skip" onClick={onClose}>
          Enter Campus →
        </button>
      </div>
    </div>
  );
}

const STORY_CLIPS = [
  {
    id: 'legacy',
    tag: 'CLIP 01 · HERITAGE & RANKING',
    title: '25+ Years of Engineering Excellence in Jaipur',
    metric: 'Est. 2000 · RTU QIV Ranked A · #1 Electrical',
    detail: 'Approved by AICTE New Delhi & affiliated to Rajasthan Technical University, Kota under Chandrawati Education Society.',
    accent: 'linear-gradient(135deg, #0b192c 0%, #7f1d1d 100%)',
    ctaTab: 'academics',
    ctaLabel: 'Explore 13 Departments',
  },
  {
    id: 'placements',
    tag: 'CLIP 02 · GLOBAL PLACEMENTS',
    title: '72 LPA Highest Package & 800+ Campus Recruiters',
    metric: '1000+ Fortune-500 Offers · 14.97 LPA Top Percentile',
    detail: 'Infosys, Truechip, Synoriq, Daikin, and Pinnacle Infotech recruit through our live CGPA & branch eligibility engine.',
    accent: 'linear-gradient(135deg, #1e1b4b 0%, #b91c1c 100%)',
    ctaTab: 'placements',
    ctaLabel: 'View Live Drives',
  },
  {
    id: 'emerging',
    tag: 'CLIP 03 · NEXT-GEN COMPUTING',
    title: 'AI & Data Science, Cyber Security, CS & Design & IoT',
    metric: 'NVIDIA GPU Lab · SOC Cyber Arena · Edge IoT',
    detail: 'Industry-integrated B.Tech, M.Tech, MBA, MCA, B.Arch, BBA, BCA, and Ph.D programs at Bhankrota, Ajmer Road.',
    accent: 'linear-gradient(135deg, #0f172a 0%, #047857 100%)',
    ctaTab: 'academics',
    ctaLabel: 'Inspect Labs & Faculty',
  },
  {
    id: 'admissions',
    tag: 'CLIP 04 · ADMISSIONS 2026–27',
    title: 'REAP Code 1025 · CAM 1025 · RMCAAP 225 · RMAT 278',
    metric: 'Up to 100% AICTE TFW & 25% Merit Scholarships',
    detail: 'Instant online application tracking, automatic scholarship tier calculation, and verified fee receipt generation.',
    accent: 'linear-gradient(135deg, #451a03 0%, #b91c1c 100%)',
    ctaTab: 'admissions',
    ctaLabel: 'Apply & Track Status',
  },
];

/**
 * Interactive Random Clip-Path Showcase Reel:
 * Every transition picks a random geometric clip-path (iris, diamond, diagonal slash,
 * shutter, hex-aperture, corner unfold) to tell RIET Jaipur's campus story dynamically.
 */
export function RandomClipShowcase({ onNavigate }) {
  const [idx, setIdx] = useState(0);
  const [clipClass, setClipClass] = useState('clip-diagonal');
  const [nonce, setNonce] = useState(0);

  function goToClip(nextIdx) {
    setClipClass((prev) => pickRandomClip(prev));
    setIdx(nextIdx);
    setNonce((n) => n + 1);
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setClipClass((prev) => pickRandomClip(prev));
      setIdx((prev) => (prev + 1) % STORY_CLIPS.length);
      setNonce((n) => n + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const clip = STORY_CLIPS[idx];

  return (
    <div className="clip-reel-shell">
      <div className="clip-reel-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={15} color="#fbbf24" />
          <span className="hud-kicker" style={{ color: '#fde68a' }}>
            RANDOM CLIP-PATH MOTION REEL · ACTIVE: {clipClass.replace('clip-', '').toUpperCase()}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {STORY_CLIPS.map((c, i) => (
            <button
              key={c.id}
              type="button"
              className={`clip-dot-btn ${i === idx ? 'is-active' : ''}`}
              onClick={() => goToClip(i)}
            >
              0{i + 1}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.24)' }}
            onClick={() => goToClip((idx + 1) % STORY_CLIPS.length)}
          >
            <Shuffle size={13} /> Random Clip
          </button>
        </div>
      </div>

      <div
        key={`${clip.id}-${nonce}`}
        className={`clip-reel-stage ${clipClass}`}
        style={{ background: clip.accent }}
      >
        <div className="clip-reel-grid">
          <div>
            <div className="badge badge-amber" style={{ marginBottom: 8 }}>{clip.tag}</div>
            <h3 style={{ margin: '0 0 8px', fontSize: 23, color: '#ffffff', lineHeight: 1.2 }}>{clip.title}</h3>
            <p style={{ margin: '0 0 12px', color: '#e2e8f0', fontSize: 14, maxWidth: 640 }}>{clip.detail}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate(clip.ctaTab)}>
              {clip.ctaLabel} →
            </button>
          </div>

          <div className="clip-reel-statbox">
            <div style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', letterSpacing: '0.06em' }}>VERIFIED CAMPUS METRIC</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#fff', marginTop: 6 }}>{clip.metric}</div>
            <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 8 }}>
              Transition Geometry: <code>{clipClass}</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
