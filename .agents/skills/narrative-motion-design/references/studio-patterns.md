# Studio Motion Taxonomy: Lusion · Rive · Active Theory · Stripe

## 1. Lusion (`lusion.co`) — Sculptural Fluidity & Magnetic Attention
- **Signature**: Organic, tactile momentum where cursor proximity subtly bends fields, typography slices into view via masked baselines, and sections transition with deliberate inertia.
- **Web Implementation Patterns**:
  - **Masked Kinetic Reveals**: Wrap hero titles in `overflow: hidden` spans and animate `transform: translateY(110%) -> 0` with `cubic-bezier(0.16, 1, 0.3, 1)`.
  - **Magnetic CTA & Card Tilt**: Track pointer offset relative to element bounds to apply subtle `perspective(900px) rotateX(...) rotateY(...)` and magnetic button pull (`<= 6px`).
  - **Fluid Reactive Field**: Smooth damped interpolation (`lerp`) on pointer coordinates inside `<canvas>` so trails/forces glide with mass instead of snapping linearly.

## 2. Rive (`rive.app`) — State-Machine Vector Interactivity
- **Signature**: Graphics are live state machines (`idle -> hover -> active -> complete`) rather than one-shot timelines.
- **Web Implementation Patterns**:
  - **Interactive SVG / Vector Telemetry**: Build inline SVGs whose stroke-dashoffset, orbital rings, eye/reticle tracking, and state badges respond directly to React state and pointer position.
  - **State Transition Feedback**: Form submissions, eligibility checks, and verification actions animate smoothly between `idle`, `processing` (pulse/orbit), `verified` (spring check), and `blocked` (micro-shake).

## 3. Active Theory (`activetheory.net`) — Atmospheric Craft & Spatial Precision
- **Signature**: High-contrast editorial depth, micro-grid HUD coordinates, particle constellations, and deliberate scroll-triggered chapter pacing.
- **Web Implementation Patterns**:
  - **Constellation / Node Mesh Canvas**: Connected ambient particles that gently repel or brighten near the cursor, suggesting engineering/network intelligence.
  - **Precision HUD Metadata**: Monospace micro-labels, live status dots (pulsing beacon), and hairline borders that illuminate via radial pointer-spotlight gradients (`radial-gradient(280px circle at var(--x) var(--y), ...)`).
  - **Scroll Progress & Chapter Reveal**: Top hairline scroll-progress bar + `IntersectionObserver` stagger reveals (`fade-up`, `scale-in`).

## 4. Stripe (`stripe.com`) — Living Mesh Gradients & Functional Storytelling
- **Signature**: Motion clarifies complex backend infrastructure—animated multi-node mesh gradients paired with crisp isometric/node pipeline diagrams and buttery UI continuity.
- **Web Implementation Patterns**:
  - **Living Mesh Gradient**: 3–5 slowly drifting radial color nodes (e.g., deep navy, crimson, amber-gold, indigo) blended softly behind the hero canvas.
  - **Animated System-Flow Diagrams**: SVG connectors with `stroke-dasharray` traveling pulses showing real-time backend state transitions (e.g., *Apply -> Merit Tier -> Seat Allotted* or *UTR -> Accounts Verify -> Receipt*).
  - **Spring Micro-Feedback**: Shared tab/filter highlight transitions, KPI counter roll-ups, and reassuring checkmark springs on completed actions.
