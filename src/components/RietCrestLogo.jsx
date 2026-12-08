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
 * Animation: Circular iris clip-path expands from the center while the 20-tooth gear ring
 * rotates into lock position, rendered in monochrome #161617 / #f5f5f7 to match DESIGN.md.
 */
export function RietGearCrest({ size = 42, animateKey = 0 }) {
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
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
      <div
        className="riet-lockup"
        onClick={() => {
          onNavigateHome();
          replay();
        }}
        title="Click to return Home & replay RIET crest reveal"
      >
        <RietGearCrest size={40} animateKey={playId} />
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
        title="Play RIET intro video & blur-in transition"
      >
        <Play size={11} /> Intro
      </button>
    </div>
  );
}

/**
 * Startup Video Intro Overlay:
 * - Plays /media/riet-intro.mp4 muted & inline across desktop, laptop, tablet, and mobile.
 * - Keeps the 16:9 circular crest centered while feathering the bottom-right corner & edges
 *   into #000 so the Gemini AI watermark is completely hidden across all screen sizes.
 * - Sets playbackRate = 0.8x and triggers a slow 1.6s blur-out of the video paired with a
 *   simultaneous blur-in of the entire website behind it.
 */
export function RietVideoIntro({ open, exiting, onBeginExit, onFinish }) {
  const videoRef = useRef(null);
  const exitTimerRef = useRef(null);
  const [progress, setProgress] = useState(0);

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
      setProgress(0);
      return;
    }

    // Immediately skip overlay when user prefers reduced motion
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
        // If browser blocks autoplay, gracefully blur-reveal website right away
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
    setProgress(Math.min(100, (vid.currentTime / vid.duration) * 100));
    // Begin slow blur-out during the golden spark bloom near the end of the video
    if (vid.currentTime >= vid.duration - 1.45) {
      triggerExit();
    }
  }

  return (
    <div
      className={`riet-video-overlay ${exiting ? 'is-exiting' : ''}`}
      aria-label="RIET Jaipur opening sequence"
    >
      <div className="riet-video-stage">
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
          {/* Corner & outer vignette mask hides the bottom-right AI watermark seamlessly on all devices */}
          <div className="riet-video-watermark-mask" aria-hidden="true" />
        </div>
      </div>

      <div className="riet-video-controls">
        <div className="riet-video-progress-track" aria-hidden="true">
          <div className="riet-video-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <button type="button" className="btn btn-sm" onClick={triggerExit}>
          Skip Intro →
        </button>
      </div>
    </div>
  );
}
