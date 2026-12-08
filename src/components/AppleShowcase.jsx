import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';

export const RIET_HD_PHOTOS = [
  {
    id: 'campus-building',
    src: '/images/campus/10-riet-campus-building.png',
    eyebrow: 'MAIN ACADEMIC COMPLEX · BHANKROTA, JAIPUR',
    title: 'An architectural landmark engineered for focused learning.',
    caption: 'RIET Jaipur Academic & Administrative Block on Ajmer Road — smart classrooms, central atrium, and green lawns.',
    tab: 'academics',
    cta: 'Explore 13 Departments',
  },
  {
    id: 'campus-facilities',
    src: '/images/campus/01-riet-campus-main.webp',
    eyebrow: 'CAMPUS INFRASTRUCTURE · SPORTS, LIBRARY & LABS',
    title: 'Olympic-grade athletics, central library, and 24×7 compute studios.',
    caption: 'Swimming complex, basketball courts, indoor sports, central library, and modern computer laboratories.',
    tab: 'campus',
    cta: 'View Campus Events',
  },
  {
    id: 'ai-lab',
    src: '/images/campus/06-riet-ai-innovation-lab.webp',
    eyebrow: 'DEPT. OF AI & DATA SCIENCE · CYBER & CLOUD',
    title: 'Built for generative AI, cybersecurity, and real-world software.',
    caption: 'Dedicated GPU deep-learning workstations, full-stack dev studios, and industry API capstones.',
    tab: 'academics',
    cta: 'Inspect AI & CSE Labs',
  },
  {
    id: 'falcon-stage',
    src: '/images/campus/02-riet-falcon-2k25-stage.webp',
    eyebrow: 'FALCON 2K25 · LEADERSHIP & COMMUNITY',
    title: 'Where technical rigor meets vibrant campus culture.',
    caption: 'Dignitaries, faculty leadership, and student organizers welcoming guests at RIET Falcon 2K25.',
    tab: 'campus',
    cta: 'Register for Upcoming Events',
  },
  {
    id: 'falcon-highlight',
    src: '/images/campus/04-riet-falcon-2k25-highlight.webp',
    eyebrow: 'ANNUAL SPORTS & CULTURAL MEET · FALCON 2K25',
    title: 'Celebrating teamwork, sportsmanship, and student leadership.',
    caption: 'Annual RIET Falcon flagship sports & cultural conclave hosted at the Jaipur campus.',
    tab: 'campus',
    cta: 'Open Notice & Event Board',
  },
  {
    id: 'mechanical-lab',
    src: '/images/campus/07-riet-mechanical-lab.webp',
    eyebrow: 'MECHANICAL & AUTOMATION ENGINEERING',
    title: 'Precision CAD/CAM, 3D printing, and core industrial workshops.',
    caption: 'Hands-on IC engines, CNC simulation, and Daikin / Asahi India core-sector placement preparation.',
    tab: 'placements',
    cta: 'View Core Placements',
  },
  {
    id: 'civil-lab',
    src: '/images/campus/08-riet-civil-engineering.webp',
    eyebrow: 'CIVIL ENGINEERING & BIM ARCHITECTURE',
    title: 'Designing resilient smart-city structures and sustainable concrete.',
    caption: 'Structural testing, surveying, and Pinnacle Infotech BIM automation workflows.',
    tab: 'academics',
    cta: 'View Civil & B.Arch',
  },
  {
    id: 'hackathon',
    src: '/images/campus/09-riet-campus-hackathon.jpg',
    eyebrow: 'NATIONAL HACKATHON & INNOVATION CELL',
    title: 'From 24-hour code sprints to Rank 1 national victories.',
    caption: 'RIET innovators building Smart Campus, IoT, and FinTech prototypes under faculty mentorship.',
    tab: 'placements',
    cta: 'Explore T&P Drives',
  },
  {
    id: 'falcon-arrival',
    src: '/images/campus/03-riet-falcon-2k25-crowd.webp',
    eyebrow: 'STUDENT LIFE · HOSPITALITY & CONCLAVES',
    title: 'An active student council connecting academia and industry.',
    caption: 'Student coordinators welcoming corporate leaders, alumni, and keynote speakers to Bhankrota.',
    tab: 'support',
    cta: 'Student & Faculty Feedback',
  },
  {
    id: 'campus-aerial',
    src: '/images/campus/05-riet-campus-panorama.webp',
    eyebrow: 'AERIAL VIEW · AJMER ROAD CAMPUS',
    title: '25+ years of institutional trust under RTU Kota & AICTE.',
    caption: 'Panoramic aerial view of RIET Empower & Excel academic blocks in Jaipur.',
    tab: 'admissions',
    cta: 'Apply for 2026–27',
  },
];

/**
 * Apple-style scroll-based upcoming blur reveal:
 * Continuously computes element position in viewport and interpolates
 * blur(16px -> 0px), scale(0.95 -> 1), and opacity(0.18 -> 1) as it enters focus.
 */
export function ScrollBlurReveal({ children, className = '', style = {} }) {
  const ref = useRef(null);
  const [metrics, setMetrics] = useState({ blur: 0, scale: 1, opacity: 1, y: 0 });

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    function update() {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Progress = 0 when top is below 96% vh; 1 when top reaches 68% vh (sharp focus)
      const enterStart = vh * 0.98;
      const enterEnd = vh * 0.68;
      let p = (enterStart - rect.top) / Math.max(1, enterStart - enterEnd);
      p = Math.max(0, Math.min(1, p));

      // Gentle exit blur when scrolling way past the top
      let exitBlur = 0;
      let exitOpacity = 1;
      if (rect.bottom < vh * 0.22) {
        const ep = Math.max(0, Math.min(1, (vh * 0.22 - rect.bottom) / (vh * 0.35)));
        exitBlur = ep * 10;
        exitOpacity = 1 - ep * 0.45;
      }

      const enterBlur = (1 - p) * 14;
      const totalBlur = Number((enterBlur + exitBlur).toFixed(2));
      const scale = Number((0.96 + p * 0.04).toFixed(4));
      const opacity = Number(Math.min(exitOpacity, 0.22 + p * 0.78).toFixed(3));
      const y = Number(((1 - p) * 20).toFixed(1));

      setMetrics({ blur: totalBlur, scale, opacity, y });
    }

    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`scroll-blur-frame ${className}`}
      style={{
        filter: metrics.blur > 0.2 ? `blur(${metrics.blur}px)` : 'none',
        transform: `translate3d(0, ${metrics.y}px, 0) scale(${metrics.scale})`,
        opacity: metrics.opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Apple iPhone-inspired Layered Photo Stack with Scroll-Linked Depth & Blur:
 * - Displays all 10 downloaded HD RIET Jaipur photos in a clean 3D depth stack.
 * - Background cards sit scaled down with progressive Apple glass blur.
 * - Includes scroll-wheel / chapter scrubbing + Apple paddlenav controls + frosted glass captions.
 */
export function ApplePhotoStack({ onNavigate }) {
  const [active, setActive] = useState(0);
  const stackRef = useRef(null);

  const total = RIET_HD_PHOTOS.length;

  function go(delta) {
    setActive((prev) => (prev + delta + total) % total);
  }

  // Subtle scroll-linked chapter progression when user scrolls across the photo stack section
  useEffect(() => {
    function onScroll() {
      const el = stackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.top < vh * 0.5 && rect.bottom > vh * 0.35) {
        // Expose subtle parallax offset on CSS var without hijacking manual selection
        const progress = Math.max(0, Math.min(1, (vh * 0.7 - rect.top) / (rect.height + vh * 0.3)));
        el.style.setProperty('--stack-scroll', progress.toFixed(3));
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const current = RIET_HD_PHOTOS[active];

  return (
    <section ref={stackRef} className="apple-stack-section">
      <div className="apple-stack-header">
        <div>
          <span className="mit-eyebrow">CAMPUS PHOTOGRAPHY ARCHIVE · 10 HD VIEWS</span>
          <h2 className="apple-section-title">Get to know RIET Jaipur.</h2>
        </div>
        <div className="apple-paddlenav">
          <span className="apple-counter-pill">
            {String(active + 1).padStart(2, '0')} / {total}
          </span>
          <button type="button" className="apple-paddle-btn" onClick={() => go(-1)} aria-label="Previous photo">
            <ChevronLeft size={18} />
          </button>
          <button type="button" className="apple-paddle-btn" onClick={() => go(1)} aria-label="Next photo">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* 3D Layered Apple Photo Deck */}
      <div className="apple-deck-stage">
        {RIET_HD_PHOTOS.map((photo, idx) => {
          // Compute cyclic forward distance from active card (0 = front, 1 = 2nd, 2 = 3rd, etc.)
          const offset = (idx - active + total) % total;
          const isFront = offset === 0;
          const isBehind = offset > 0 && offset <= 3;
          const isExiting = offset === total - 1;

          let transform = 'translate3d(0, 60px, 0) scale(0.84)';
          let opacity = 0;
          let blur = 18;
          let zIndex = 1;

          if (isFront) {
            transform = 'translate3d(0, 0, 0) scale(1)';
            opacity = 1;
            blur = 0;
            zIndex = 20;
          } else if (isBehind) {
            transform = `translate3d(${offset * 14}px, ${offset * 16}px, 0) scale(${1 - offset * 0.045})`;
            opacity = Math.max(0.25, 0.92 - offset * 0.24);
            blur = offset * 4.5;
            zIndex = 20 - offset;
          } else if (isExiting) {
            transform = 'translate3d(-36px, -12px, 0) scale(0.95)';
            opacity = 0;
            blur = 14;
            zIndex = 5;
          }

          return (
            <div
              key={photo.id}
              className={`apple-stack-card ${isFront ? 'is-front' : ''}`}
              style={{
                transform,
                opacity,
                filter: blur > 0 ? `blur(${blur}px)` : 'none',
                zIndex,
                pointerEvents: isFront ? 'auto' : 'none',
              }}
              onClick={() => isFront && go(1)}
            >
              <img src={photo.src} alt={photo.title} loading="lazy" />
              <div className="apple-stack-scrim" />
              <div className="apple-stack-caption">
                <div className="apple-stack-eyebrow">{photo.eyebrow}</div>
                <h3>{photo.title}</h3>
                <p>{photo.caption}</p>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="apple-pill-btn apple-pill-light"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate(photo.tab);
                    }}
                  >
                    {photo.cta} <ArrowUpRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="apple-pill-btn apple-pill-glass"
                    onClick={(e) => {
                      e.stopPropagation();
                      go(1);
                    }}
                  >
                    Next Photo →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Horizontal Thumbnail Strip */}
      <div className="apple-thumb-strip" role="tablist" aria-label="Campus photo selector">
        {RIET_HD_PHOTOS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`apple-thumb-pill ${idx === active ? 'is-active' : ''}`}
            onClick={() => setActive(idx)}
          >
            <img src={p.src} alt="" />
            <span>{String(idx + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
