import React, { useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';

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
 * Animation: Circular iris clip-path expands from the center while the 20-tooth gear ring
 * rotates into lock position, rendered in monochrome #161617 / #f5f5f7 to match DESIGN.md.
 */
export function RietGearCrest({ size = 44, animateKey = 0 }) {
  const gearPath = useMemo(() => buildGearPath(100, 100, 96, 85, 20), []);
  const uid = `riet-${animateKey}`;

  return (
    <svg
      key={animateKey}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className="riet-gear-svg"
      aria-label="RIET Jaipur Gear Crest"
    >
      <defs>
        <path id={`${uid}-top-arc`} d="M 30,100 A 70,70 0 1,1 170,100" />
        <path id={`${uid}-bot-arc`} d="M 40,115 A 66,66 0 0,0 160,115" />
        <clipPath id={`${uid}-iris`}>
          <circle cx="100" cy="100" r="88" className="riet-iris-circle" />
        </clipPath>
      </defs>

      <g className="riet-gear-wheel">
        <path d={gearPath} fill="none" stroke="#f5f5f7" strokeWidth="4" />
        <circle cx="100" cy="100" r="82" fill="#161617" stroke="rgba(245,245,247,0.35)" strokeWidth="1.5" />
      </g>

      <g clipPath={`url(#${uid}-iris)`}>
        <circle cx="100" cy="100" r="78" fill="#161617" stroke="rgba(245,245,247,0.28)" strokeWidth="1.2" />
        <text fill="#86868b" fontSize="9.2" fontWeight="600" letterSpacing="1.15">
          <textPath href={`#${uid}-top-arc`} startOffset="50%" textAnchor="middle">
            RAJASTHAN INSTITUTE OF ENGINEERING &amp; TECH.
          </textPath>
        </text>
        <text fill="#f5f5f7" fontSize="10" fontWeight="600" letterSpacing="2.4">
          <textPath href={`#${uid}-bot-arc`} startOffset="50%" textAnchor="middle">
            • JAIPUR •
          </textPath>
        </text>

        <circle cx="100" cy="100" r="56" fill="#000000" stroke="rgba(245,245,247,0.4)" strokeWidth="2" />

        <g transform="translate(100, 68)" className="riet-emblem-pop">
          <path d="M -14,6 Q 0,13 14,6 L 10,12 Q 0,16 -10,12 Z" fill="#f5f5f7" />
          <path d="M 0,-7 C 4,-2 4,4 0,6 C -4,4 -4,-2 0,-7 Z" fill="#4da3ff" />
        </g>

        <text
          x="100"
          y="108"
          textAnchor="middle"
          fill="#f5f5f7"
          fontFamily="Georgia, serif"
          fontWeight="700"
          fontSize="31"
          letterSpacing="1.5"
          className="riet-inner-letters"
        >
          RIET
        </text>

        <g transform="translate(100, 131)" className="riet-emblem-pop">
          <circle cx="0" cy="0" r="9" fill="none" stroke="#86868b" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="0" cy="0" r="3" fill="#f5f5f7" />
        </g>
      </g>
    </svg>
  );
}

const RIET_LETTERS = ['R', 'I', 'E', 'T'];

/**
 * Header lockup: monochrome animated gear crest + letter-by-letter spell reveal of R-I-E-T.
 */
export function RietHeaderLockup({ onReplayIntro, onNavigateHome }) {
  const [playId, setPlayId] = useState(1);
  const [letterClips, setLetterClips] = useState(['clip-iris', 'clip-diagonal', 'clip-diamond', 'clip-shutter-v']);

  function replay() {
    setLetterClips(RIET_LETTERS.map(() => pickRandomClip()));
    setPlayId((k) => k + 1);
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <div
        className="riet-lockup"
        onClick={() => {
          onNavigateHome();
          replay();
        }}
        title="Click to return Home & replay RIET crest reveal"
      >
        <RietGearCrest size={42} animateKey={playId} />
        <div className="riet-spell-wordmark" key={`word-${playId}`} aria-label="RIET">
          {RIET_LETTERS.map((ch, idx) => (
            <span
              key={`${ch}-${playId}`}
              className={`riet-spell-char ${letterClips[idx]}`}
              style={{ animationDelay: `${220 + idx * 120}ms` }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-sm"
        onClick={() => {
          replay();
          onReplayIntro?.();
        }}
        title="Play circular iris & letter spell reveal"
      >
        <Play size={11} /> Intro
      </button>
    </div>
  );
}

/**
 * Opening sequence overlay: opens the circular gear aperture first,
 * then spells R -> I -> E -> T letter by letter with randomized clip-path wipes.
 */
export function RietLogoIntroOverlay({ open, onClose }) {
  const [clips] = useState(() => RIET_LETTERS.map(() => pickRandomClip()));

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, 2800);
    return () => clearTimeout(t);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="riet-intro-overlay" onClick={onClose}>
      <div className="riet-intro-stage" onClick={(e) => e.stopPropagation()}>
        <div className="riet-intro-crest-wrap">
          <RietGearCrest size={124} animateKey={99} />
        </div>

        <div className="riet-intro-spell-row" aria-label="RIET">
          {RIET_LETTERS.map((ch, i) => (
            <span
              key={ch}
              className={`riet-intro-letter ${clips[i]}`}
              style={{ animationDelay: `${480 + i * 160}ms` }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div className="riet-intro-sub">
          RAJASTHAN INSTITUTE OF ENGINEERING &amp; TECHNOLOGY · JAIPUR
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            Enter Campus
          </button>
        </div>
      </div>
    </div>
  );
}
