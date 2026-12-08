import React, { useEffect, useId, useRef } from 'react';

/**
 * Shared authentic RIET crest emblem:
 * - Outer gear ring uses the exact supplied /gear.webp image rotating continuously & slowly.
 * - Inner circular seal matches the original RIET banner emblem and stays stationary/upright.
 */
export function RietOriginalCrest({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  const clipId = `rietInnerClip-${uid}`;

  return (
    <div className={`riet-original-crest ${className}`.trim()} aria-hidden="true">
      <img src="/gear.webp" alt="" className="hero-crest-gear" />
      <svg viewBox="0 0 200 200" className="hero-crest-inner">
        <defs>
          <clipPath id={clipId}>
            <circle cx="100" cy="100" r="62.5" />
          </clipPath>
        </defs>
        <circle
          cx="100"
          cy="100"
          r="63"
          fill="rgba(255, 240, 232, 0.14)"
          stroke="rgba(35, 22, 22, 0.78)"
          strokeWidth="2.5"
        />
        <g clipPath={`url(#${clipId})`}>
          <path d="M 35,71 Q 100,90 165,71" fill="none" stroke="rgba(45, 34, 34, 0.85)" strokeWidth="2.8" />
          <path d="M 35,129 Q 100,110 165,129" fill="none" stroke="rgba(45, 34, 34, 0.85)" strokeWidth="2.8" />
          <path d="M 86,65 Q 100,72 114,65 L 110,72 Q 100,77 90,72 Z" fill="#b42025" />
          <path d="M 94,65 Q 100,59 106,65" fill="none" stroke="#b42025" strokeWidth="1.6" />
          <path d="M 100,46 C 104.5,53 104.5,59.5 100,62.5 C 95.5,59.5 95.5,53 100,46 Z" fill="#d94e1f" />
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
          <g transform="translate(100, 142)" fill="none" stroke="#b42025" strokeWidth="1.8">
            <ellipse rx="14" ry="5.5" transform="rotate(0)" />
            <ellipse rx="14" ry="5.5" transform="rotate(60)" />
            <ellipse rx="14" ry="5.5" transform="rotate(-60)" />
            <circle cx="0" cy="0" r="2.6" fill="#b42025" stroke="none" />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Top Masthead using the exact uploaded original RIET Jaipur banner image
 * (/images/riet-original-banner.png), blended cleanly onto the dark #000 UI background.
 */
export function RietHeaderBanner({ onNavigateHome }) {
  return (
    <div className="riet-photo-banner-wrap" onClick={onNavigateHome} title="RIET Jaipur — Home">
      <img
        src="/images/riet-original-banner.png"
        alt="RIET — Rajasthan Institute of Engineering and Technology, Jaipur"
        className="riet-photo-banner-img"
      />
      <div className="riet-photo-banner-blend" aria-hidden="true" />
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
