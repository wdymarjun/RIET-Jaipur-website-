import React, { useEffect, useMemo, useRef, useState } from 'react';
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
 * Authentic vector recreation of the original RIET Jaipur crimson gear crest
 * matching the uploaded banner photo:
 * - Deep crimson (#b51f24) 20-tooth engineering gear ring
 * - White curved text: "RAJASTHAN INSTITUTE OF ENGINEERING AND TECHNOLOGY" + "JAIPUR"
 * - Inner white disc with diya lamp of knowledge, bold crimson RIET, and lower gear motif
 * - Circular iris opening + gear rotation reveal
 */
export function RietGearCrest({ size = 64, animateKey = 0 }) {
  const gearPath = useMemo(() => buildGearPath(100, 100, 96, 84, 20), []);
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

      <g className="riet-gear-wheel">
        <path d={gearPath} fill="#b51f24" stroke="#8f171b" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="82" fill="#a81c21" />
      </g>

      <g clipPath={`url(#${uid}-iris)`}>
        <circle cx="100" cy="100" r="79" fill="#b51f24" stroke="#ffffff" strokeWidth="1.2" />
        <text fill="#ffffff" fontSize="8.8" fontWeight="700" letterSpacing="0.9">
          <textPath href={`#${uid}-top-arc`} startOffset="50%" textAnchor="middle">
            RAJASTHAN INSTITUTE OF ENGINEERING AND TECH.
          </textPath>
        </text>
        <text fill="#ffffff" fontSize="10" fontWeight="800" letterSpacing="2.2">
          <textPath href={`#${uid}-bot-arc`} startOffset="50%" textAnchor="middle">
            • JAIPUR •
          </textPath>
        </text>

        <circle cx="100" cy="100" r="56" fill="#ffffff" stroke="#b51f24" strokeWidth="2.5" />

        {/* Diya lamp of knowledge */}
        <g transform="translate(100, 68)" className="riet-emblem-pop">
          <path d="M -14,6 Q 0,13 14,6 L 10,12 Q 0,16 -10,12 Z" fill="#b51f24" />
          <path d="M 0,-7 C 4,-2 4,4 0,6 C -4,4 -4,-2 0,-7 Z" fill="#f59e0b" />
          <path d="M -22,12 Q -10,8 0,13 Q 10,8 22,12" fill="none" stroke="#b51f24" strokeWidth="1.5" />
        </g>

        <text
          x="100"
          y="109"
          textAnchor="middle"
          fill="#b51f24"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="900"
          fontSize="32"
          letterSpacing="1.2"
          className="riet-inner-letters"
        >
          RIET
        </text>

        <g transform="translate(100, 132)" className="riet-emblem-pop">
          <circle cx="0" cy="0" r="9" fill="none" stroke="#b51f24" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="0" cy="0" r="3.5" fill="#b51f24" />
        </g>
      </g>
    </svg>
  );
}

const RIET_LETTERS = ['R', 'I', 'E', 'T'];

/**
 * Original RIET Jaipur White Masthead Lockup matching the uploaded banner photo:
 * [Crimson Gear Crest] + [Black Serif RIET] + [|] + [RAJASTHAN INSTITUTE OF ENGINEERING AND TECHNOLOGY]
 * + [25th Years Experience Gold Seal] + [RTU Kota Crest] + [REAP CODE 1025 Medallion]
 */
export function RietHeaderLockup({ onReplayIntro, onNavigateHome }) {
  const [playId, setPlayId] = useState(1);
  const [letterClips, setLetterClips] = useState(['clip-iris', 'clip-diagonal', 'clip-diamond', 'clip-shutter-v']);

  function replay() {
    setLetterClips(RIET_LETTERS.map(() => pickRandomClip()));
    setPlayId((k) => k + 1);
  }

  return (
    <div className="riet-original-masthead-row">
      <div
        className="riet-original-lockup"
        onClick={() => {
          onNavigateHome();
          replay();
        }}
        title="Click to return Home & replay RIET crest reveal"
      >
        <div className="riet-original-left">
          <RietGearCrest size={62} animateKey={playId} />
          <div className="riet-original-brand-col">
            <div className="riet-original-wordmark" key={`word-${playId}`} aria-label="RIET">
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
            <div className="riet-original-est">
              Established in year 2000- RTU QIV RANKED A
            </div>
          </div>
        </div>

        <div className="riet-original-divider" aria-hidden="true" />

        <div className="riet-original-name-col">
          <div className="riet-original-fullname">
            RAJASTHAN INSTITUTE OF
            <br />
            ENGINEERING AND TECHNOLOGY
          </div>
          <div className="riet-original-affiliation">
            Approved by AICTE and Affiliated to Rajasthan Technical University, Kota
          </div>
        </div>
      </div>

      {/* Right-Side 3 Original Seals from the Uploaded Photo */}
      <div className="riet-original-seals">
        {/* 1. 25th Years Experience Gold Seal */}
        <div className="seal-badge-25" title="25th Years Experience (Established 2000)">
          <div className="seal-25-num">25<sup>th</sup></div>
          <div className="seal-25-sub">YEARS</div>
          <div className="seal-25-ribbon">Experience</div>
        </div>

        {/* 2. RTU Kota Emblem */}
        <div className="seal-badge-rtu" title="Affiliated to Rajasthan Technical University, Kota">
          <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
            <circle cx="32" cy="32" r="29" fill="#ffffff" stroke="#e07a16" strokeWidth="4" />
            <circle cx="32" cy="32" r="22" fill="#1d4ed8" />
            <path d="M22,20 L38,18 L45,28 L40,42 L26,45 L18,32 Z" fill="#f5d090" />
            <text x="32" y="36" textAnchor="middle" fill="#b51f24" fontSize="9.5" fontWeight="900">RTU</text>
          </svg>
        </div>

        {/* 3. REAP CODE 1025 Crimson & Gold Medallion */}
        <div className="seal-badge-reap" title="REAP Counselling Code 1025">
          <div className="seal-reap-top">REAP CODE</div>
          <div className="seal-reap-code">1025</div>
        </div>

        <button
          type="button"
          className="riet-intro-replay-btn"
          onClick={() => {
            replay();
            onReplayIntro?.();
          }}
          title="Play Intro Video"
        >
          <Play size={11} /> Intro
        </button>
      </div>
    </div>
  );
}

/**
 * Startup Video Intro Overlay:
 * - Plays /media/riet-intro.mp4 muted & inline across desktop, laptop, tablet, and mobile.
 * - Full-screen stretched with multi-layer black edge & corner feather hiding AI watermark.
 * - Plays at 0.8x and triggers slow 1.65s blur-out paired with whole-website blur-in.
 */
export function RietVideoIntro({ open, exiting, onBeginExit, onFinish }) {
  const videoRef = useRef(null);
  const exitTimerRef = useRef(null);

  function triggerExit() {
    if (exitTimerRef.current) return;
    onBeginExit();
    exitTimerRef.current = setTimeout(() => {
      onFinish();
    }, 1650);
  }

  useEffect(() => {
    if (!open) {
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      return;
    }

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      onBeginExit();
      onFinish();
      return;
    }

    const vid = videoRef.current;
    if (!vid) return;

    vid.currentTime = 0;
    vid.playbackRate = 0.8;
    const playPromise = vid.play();
    if (playPromise?.catch) {
      playPromise.catch(() => {
        triggerExit();
      });
    }

    return () => {
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [open]);

  if (!open) return null;

  function handleTimeUpdate() {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    if (vid.currentTime >= vid.duration - 1.45) {
      triggerExit();
    }
  }

  return (
    <div
      className={`riet-video-overlay ${exiting ? 'is-exiting' : ''}`}
      aria-label="RIET Jaipur opening sequence"
      onClick={triggerExit}
    >
      <div className="riet-video-frame">
        <video
          ref={videoRef}
          className="riet-intro-video"
          src="/media/riet-intro.mp4"
          muted
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          onLoadedMetadata={() => {
            if (videoRef.current) videoRef.current.playbackRate = 0.8;
          }}
          onTimeUpdate={handleTimeUpdate}
          onEnded={triggerExit}
          onError={triggerExit}
        />
        <div className="riet-video-black-layers" aria-hidden="true" />
      </div>
    </div>
  );
}
