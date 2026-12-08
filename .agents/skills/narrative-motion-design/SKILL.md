---
name: narrative-motion-design
description: >-
  Use this skill when designing or upgrading web UIs with attention-guiding motion,
  interactive storytelling, reactive canvas backgrounds, state-machine micro-interactions,
  and scroll choreography synthesized from Lusion (lusion.co), Rive (rive.app),
  Active Theory (activetheory.net), and Stripe (stripe.com).
---

# Narrative Motion Design (Lusion · Rive · Active Theory · Stripe)

Choreograph web interfaces where every animation guides user attention, clarifies system state, and tells a cohesive story rather than acting as decorative noise.

Read [studio-patterns.md](./references/studio-patterns.md) for the full technical taxonomy of each studio's motion language before implementing.

## Four-Pillar Motion Workflow

1. **Establish the Narrative Beat (Lusion & Active Theory)**:
   - Open hero surfaces with a lightweight, GPU-friendly reactive `<canvas>` field (e.g., Stripe-style living mesh gradient nodes + Lusion/Active Theory pointer-reactive constellation/flow particles).
   - Sequence above-the-fold typography with masked line reveals (`clip-path` + `translateY`) and staggered timing (`70–110ms` cadence) so the eye lands on the primary value proposition and CTA in order.
2. **Drive UI with State-Machine Motion (Rive)**:
   - Model interactive cards, nav tabs, gauges, and forms with explicit visual states (`idle`, `hover`, `focus`, `loading`, `verified/success`, `error`).
   - Bind cursor coordinates (`--mx`, `--my` normalized `-1..1` or px) to subtle 3D tilt, spotlight borders, and interactive SVG telemetry indicators so components feel alive on pointer movement.
3. **Explain Complex Systems Visually (Stripe)**:
   - Add animated data-flow/pipeline diagrams (e.g., glowing pulse packets along SVG paths) to turn invisible backend workflows (admissions -> scholarship -> allotment, UTR -> receipt verification, eligibility checks) into scannable stories.
   - Use tactile spring easing (`cubic-bezier(0.22, 1, 0.36, 1)` for deceleration, `cubic-bezier(0.34, 1.56, 0.64, 1)` for micro-feedback) and sliding active-pill indicators across tabs.
4. **Choreograph Scroll & Verify Performance**:
   - Use `IntersectionObserver` scroll-reveal hooks (`data-reveal`) with staggered grid delays and animated numeric count-ups for KPIs (`72 LPA`, `14.97 LPA`, `800+`).
   - Animate only compositor-friendly properties (`transform`, `opacity`, `clip-path`), cap canvas `devicePixelRatio` at `2`, pause offscreen `requestAnimationFrame` loops, and honor `@media (prefers-reduced-motion: reduce)`.

## Validation Checklist
- Production build passes (`npm run build`) with zero CSS/JS syntax errors.
- Reduced-motion media query disables ambient loops and transforms cleanly.
- Interactive state transitions (`idle -> loading -> success/error`), scroll reveals, and canvas loops do not block clicks or layout.
