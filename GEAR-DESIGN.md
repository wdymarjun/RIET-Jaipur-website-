# GEAR-DESIGN.md: faded RIET gear that turns on scroll

## Instructions for the coding agent
Add the gear to the existing page. Use the supplied `gear.webp` (cut from the RIET logo).
Do NOT redraw the logo, retype its lettering or generate a new gear.
Put `gear.webp` next to `index.html` (or fix the path). Change nothing else on the page except
the three integration points below.

## Behaviour
- Fixed to the right edge. Only the left slice of the gear shows (about 23% of its width).
- Very faint and blurred: a background watermark, never competing with text.
- Scrolling down turns it clockwise, so the visible teeth and lettering travel UP.
  Scrolling up reverses it. It eases slowly to a stop.
- It fades out while any element marked `data-hide-gear` (photo stack, gallery, table)
  is in the middle of the screen, then fades back.
- Content always sits above it. It never blocks clicks.

## Integration points
1. Paste the `<img>` as the first thing inside `<body>`.
2. Wrap the page content in `<main>`.
3. Add `data-hide-gear` to photo stacks and other busy blocks.
