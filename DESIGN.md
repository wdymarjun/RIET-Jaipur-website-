# DESIGN.md: RIET Jaipur website (scroll-story style)

## 0. Instructions for the coding agent
- Build with plain HTML, CSS and JavaScript unless the repo already uses a framework.
- Build ONE section at a time. Stop after each so the developer can review it.
- Do not invent college facts (placements, packages, rankings, fees, accreditation, dates).
  Write `[NEEDS DATA: ...]` where a fact is missing.
- Do not use Apple's logo, images, video, copy, headlines or SF Pro font files.
- Footer text until the college approves the site: "Student project. Not the official RIET website."
- Explain each animation in a short code comment.

## 1. Where this comes from
Reference: apple.com/in/iphone-18-pro/ (text copy retrieved 4 Dec 2026).

- VERIFIED (page text): sections open with a short name and a 4-8 word tagline. Many then use an
  intro of about 50-60 words, large stat callouts with footnote markers, and feature blocks
  (short heading, 10-45 words, one image).
- VERIFIED (page text): order starts with a hero and a "highlights" set, then deep-dive sections
  (design, camera, video, battery, performance), then upgrade/compare and shopping help.
- INFERENCE: paired start-frame / end-frame images suggest animated sequences.
- UNKNOWN: Apple's real font sizes, spacing, colours, easing, blur radius and scroll distances.
- Every number in sections 2-4 is OUR OWN design choice, not measured from Apple.

## 2. Tokens
```css
:root {
  --bg: #000;  --surface: #161617;  --text: #f5f5f7;  --muted: #86868b;
  --accent: #4da3ff;            /* replace with RIET's official colour */
  --font: "Inter", system-ui, sans-serif;   /* Inter: SIL Open Font License */
  --display: 700 clamp(3rem, 9vw, 7rem)/1.02 var(--font);
  --headline: 600 clamp(2rem, 5vw, 4rem)/1.08 var(--font);
  --title: 600 clamp(1.25rem, 2vw, 1.75rem)/1.2 var(--font);
  --body: 500 clamp(1.0625rem, 1.3vw, 1.3125rem)/1.45 var(--font);
  --small: 400 .75rem/1.4 var(--font);
  --gap: clamp(1rem, 2vw, 2rem);
  --section: clamp(6rem, 14vh, 11rem);
  --radius: 28px;
  --wide: 1200px;  --text-col: 680px;
}
```
Display and headline use `letter-spacing: -0.02em; text-wrap: balance;`.

## 3. Layout rules
- One idea per screen. Large empty space around headlines.
- Body copy is `--muted`; the key phrase inside it is `--text` and bold.
- Media is large and edge to edge or inside `--wide`, with `--radius` corners.
- No box shadows, no gradients on text, no more than one accent colour.
- Mobile first. Check 360px, 768px and 1440px widths.

## 4. Page order
1. Hero: "RIET Jaipur", one-line tagline, full-screen campus photo.
2. Highlights: 4-5 cards, horizontal scroll-snap.
3. Campus (pinned photo, text passes over it).
4. Programmes (feature blocks).
5. Labs and projects (feature blocks with real student work).
6. Placements (stat callouts, each with a footnote giving source and year).
7. Student life (horizontal gallery).
8. Compare programmes (table).
9. Admissions: dates, fees, apply link, contact. Reachable from the top nav at all times.
