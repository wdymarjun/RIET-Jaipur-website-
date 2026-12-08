import React, { useEffect, useRef, useState } from 'react';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
}

/**
 * Stripe + Lusion + Active Theory Hero Canvas:
 * Combines drifting living mesh gradient nodes with a damped pointer-reactive
 * particle constellation. Caps DPR <= 2 and pauses when offscreen.
 */
export function HeroMotionCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let animId = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;

    const pointer = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4, active: false };

    const particles = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00045,
      vy: (Math.random() - 0.5) * 0.00045,
      r: 1.3 + (i % 3) * 0.75,
    }));

    const meshNodes = [
      { bx: 0.18, by: 0.28, r: 0.55, color: 'rgba(185, 28, 28, 0.42)', sx: 0.35, sy: 0.25 },
      { bx: 0.78, by: 0.25, r: 0.52, color: 'rgba(217, 119, 6, 0.24)', sx: -0.25, sy: 0.3 },
      { bx: 0.52, by: 0.78, r: 0.62, color: 'rgba(30, 64, 175, 0.34)', sx: 0.22, sy: -0.22 },
      { bx: 0.85, by: 0.82, r: 0.48, color: 'rgba(127, 29, 29, 0.38)', sx: -0.3, sy: -0.18 },
    ];

    function resize() {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    function onMove(e) {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointer.ty = (e.clientY - rect.top) / Math.max(1, rect.height);
      pointer.active = true;
    }
    function onLeave() {
      pointer.active = false;
      pointer.tx = 0.5;
      pointer.ty = 0.45;
    }

    const host = canvas.parentElement;
    host?.addEventListener('pointermove', onMove);
    host?.addEventListener('pointerleave', onLeave);

    let start = performance.now();

    function drawFrame(now) {
      if (isVisible) {
        const t = (now - start) * 0.001;
        // Lusion-style damped pointer inertia
        pointer.x += (pointer.tx - pointer.x) * 0.06;
        pointer.y += (pointer.ty - pointer.y) * 0.06;

        ctx.clearRect(0, 0, width, height);

        // Base deep navy canvas
        ctx.fillStyle = '#091526';
        ctx.fillRect(0, 0, width, height);

        // Stripe living mesh gradient blobs
        for (const node of meshNodes) {
          const nx = (node.bx + Math.sin(t * node.sx) * 0.08 + (pointer.x - 0.5) * 0.06) * width;
          const ny = (node.by + Math.cos(t * node.sy) * 0.08 + (pointer.y - 0.5) * 0.06) * height;
          const rad = Math.max(width, height) * node.r;
          const grad = ctx.createRadialGradient(nx, ny, 0, nx, ny, rad);
          grad.addColorStop(0, node.color);
          grad.addColorStop(1, 'rgba(9, 21, 38, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        }

        // Active Theory constellation particles
        const px = pointer.x * width;
        const py = pointer.y * height;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          if (!reduced) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > 1) p.vx *= -1;
            if (p.y < 0 || p.y > 1) p.vy *= -1;
          }

          let x = p.x * width;
          let y = p.y * height;

          // Subtle magnetic deflection near pointer
          const dx = x - px;
          const dy = y - py;
          const dist = Math.hypot(dx, dy);
          if (pointer.active && dist < 140 && dist > 1) {
            const push = (1 - dist / 140) * 16;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          }

          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = dist < 160 ? 'rgba(251, 191, 36, 0.72)' : 'rgba(226, 232, 240, 0.35)';
          ctx.fill();

          for (let j = i + 1; j < particles.length; j += 1) {
            const q = particles[j];
            const qx = q.x * width;
            const qy = q.y * height;
            const d2 = Math.hypot(x - qx, y - qy);
            if (d2 < 120) {
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(qx, qy);
              ctx.strokeStyle = `rgba(148, 163, 184, ${(1 - d2 / 120) * 0.18})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
      }

      if (!reduced) {
        animId = requestAnimationFrame(drawFrame);
      }
    }

    drawFrame(start);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      host?.removeEventListener('pointermove', onMove);
      host?.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}

/**
 * Rive-inspired interactive SVG state-machine indicator:
 * Tracks pointer tilt in 'idle', spins telemetry rings in 'loading',
 * and springs into a verified emblem in 'success' or alert pulse in 'error'.
 */
export function RiveStateOrb({ state = 'idle', label = 'READY' }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMove(e) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setTilt({ x: nx, y: ny });
  }

  return (
    <div
      className={`rive-orb rive-orb--${state}`}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      title={`Interactive State: ${label}`}
    >
      <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
        <circle className="rive-ring-outer" cx="32" cy="32" r="27" fill="none" strokeWidth="2" />
        <circle className="rive-ring-inner" cx="32" cy="32" r="19" fill="none" strokeWidth="2" strokeDasharray="10 6" />
        {state === 'success' ? (
          <path
            className="rive-check"
            d="M21 33 L29 41 L44 24"
            fill="none"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : state === 'error' ? (
          <path
            d="M24 24 L40 40 M40 24 L24 40"
            fill="none"
            stroke="#dc2626"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ) : (
          <g style={{ transform: `translate(${tilt.x}px, ${tilt.y}px)`, transition: 'transform 140ms ease-out' }}>
            <circle cx="32" cy="32" r="8" className="rive-core" />
            <circle cx="34.5" cy="29.5" r="2.2" fill="#ffffff" />
          </g>
        )}
      </svg>
      <span className="rive-orb-label">{label}</span>
    </div>
  );
}

/**
 * Stripe-inspired animated KPI counter using easeOutExpo.
 */
export function AnimatedCounter({ value, decimals = 0, suffix = '' }) {
  const [display, setDisplay] = useState(prefersReducedMotion() ? value : 0);

  useEffect(() => {
    const target = Number(value);
    if (!Number.isFinite(target)) {
      setDisplay(value);
      return;
    }
    if (prefersReducedMotion()) {
      setDisplay(target);
      return;
    }
    let raf = 0;
    const duration = 950;
    const start = performance.now();

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setDisplay(target * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  if (typeof display !== 'number') return <>{display}{suffix}</>;
  return (
    <>
      {decimals > 0 ? display.toFixed(decimals) : Math.round(display)}
      {suffix}
    </>
  );
}

/**
 * Active Theory + Lusion Spotlight Card:
 * Illuminates radial spotlight border/sheen under cursor and reveals smoothly on scroll.
 */
export function SpotlightCard({ children, className = '', style = {}, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(prefersReducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visible]);

  function onPointerMove(e) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      className={`card spotlight-card ${visible ? 'is-revealed' : 'pre-reveal'} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}

/**
 * Top hairline scroll progress bar (Active Theory precision HUD).
 */
export function ScrollProgressBar() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const current = window.scrollY;
      setPct(total > 0 ? Math.min(100, Math.max(0, (current / total) * 100)) : 0);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div className="scroll-progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

/**
 * Stripe-inspired animated architecture storytelling flow:
 * Interactive node pipeline visualizing RIET's live backend state machines.
 */
const PIPELINES = [
  {
    id: 'admissions',
    tab: 'admissions',
    title: 'Admissions & Merit Engine',
    badge: 'REAP 1025 · CAM · RMCAAP · RMAT',
    steps: [
      { label: 'Digital Application', sub: 'RIET-APP-2026-*' },
      { label: 'Merit & TFW Tiering', sub: 'Auto 15% / 25% / TFW' },
      { label: 'Seat Allotment', sub: 'Audit-logged status' },
    ],
  },
  {
    id: 'placements',
    tab: 'placements',
    title: 'Placement Eligibility Gate',
    badge: 'CGPA & Backlog Engine',
    steps: [
      { label: 'Scholar Profile', sub: 'Branch · CGPA · Backlogs' },
      { label: 'Live Rule Verification', sub: 'Server-enforced filter' },
      { label: 'Drive Shortlist', sub: '1-click TPO tracking' },
    ],
  },
  {
    id: 'fees',
    tab: 'fees',
    title: 'Fee UTR & Receipt Pipeline',
    badge: 'ICICI · UPI · Accounts',
    steps: [
      { label: 'Bank / UPI Transfer', sub: 'Unique UTR validation' },
      { label: 'Accounts Verification', sub: 'Duplicate-UTR guard' },
      { label: 'Official Receipt', sub: 'RCPT-2026-* issued' },
    ],
  },
  {
    id: 'support',
    tab: 'support',
    title: 'AICTE Grievance & ICC SLA',
    badge: '48h Urgent · 7d Standard',
    steps: [
      { label: 'Confidential Ticket', sub: 'GRV-2026-* masked' },
      { label: 'SLA Auto-Routing', sub: 'Urgent Anti-Ragging/ICC' },
      { label: 'Committee Resolution', sub: 'Live remarks tracker' },
    ],
  },
];

export function StripePipelineStory({ onNavigate }) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PIPELINES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const current = PIPELINES[activeIdx];

  return (
    <SpotlightCard className="pipeline-story-card">
      <div className="section-head" style={{ marginBottom: 14 }}>
        <div>
          <div className="hud-kicker">LIVE SYSTEM ARCHITECTURE · INTERACTIVE WORKFLOWS</div>
          <h2 style={{ fontSize: 19, marginTop: 4 }}>How RIET’s New-Edge Backend Powers Every Campus Journey</h2>
        </div>
        <div className="subtabs" style={{ marginBottom: 0 }}>
          {PIPELINES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              className={`btn btn-sm ${idx === activeIdx ? 'btn-navy' : 'btn-outline'}`}
              onClick={() => setActiveIdx(idx)}
            >
              {p.title.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="pipeline-stage" key={current.id}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <strong style={{ color: '#0b192c', fontSize: 15 }}>{current.title}</strong>
          <span className="badge badge-amber">{current.badge}</span>
        </div>

        <div className="pipeline-nodes">
          {current.steps.map((st, idx) => (
            <React.Fragment key={st.label}>
              <div className="pipeline-node" style={{ animationDelay: `${idx * 90}ms` }}>
                <div className="pipeline-node-index">0{idx + 1}</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0b192c' }}>{st.label}</div>
                <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{st.sub}</div>
              </div>
              {idx < current.steps.length - 1 && (
                <div className="pipeline-connector" aria-hidden="true">
                  <svg viewBox="0 0 80 20" width="80" height="20">
                    <line x1="2" y1="10" x2="78" y2="10" stroke="#cbd5e1" strokeWidth="2" />
                    <line x1="2" y1="10" x2="78" y2="10" className="pipeline-pulse-line" strokeWidth="2.5" />
                    <circle r="3.5" cy="10" className="pipeline-packet" />
                  </svg>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate(current.tab)}>
            Open {current.title} →
          </button>
        </div>
      </div>
    </SpotlightCard>
  );
}
