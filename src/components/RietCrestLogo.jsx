import React, { useEffect, useRef } from 'react';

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
