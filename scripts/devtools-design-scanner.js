// Run in Chrome DevTools Console on the page to study. Reads styles only; sends nothing anywhere.
// Do not touch the page while it scrolls. Downloads design-report.json at the end.
(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const name = el => el.tagName.toLowerCase() + [...el.classList].slice(0, 3).map(c => '.' + c).join('');
  const type = {}, colors = {}, sticky = {}, motion = new Map();
  const count = (o, k) => o[k] = (o[k] || 0) + 1;
  const seen = new WeakSet();
  const root = document.scrollingElement;
  const step = Math.round(innerHeight / 4);
  root.style.scrollBehavior = 'auto';
  scrollTo(0, 0); await wait(800);
  for (let y = 0, n = 0; y < root.scrollHeight && n < 600; y += step, n++) {
    scrollTo(0, y); await wait(180);
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
      const s = getComputedStyle(el);
      if (!seen.has(el)) {
        seen.add(el);
        if ([...el.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) {
          count(type, [s.fontFamily.split(',')[0], s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing, s.color].join(' | '));
        }
        if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') count(colors, s.backgroundColor);
      }
      if (s.position === 'sticky') sticky[name(el)] = { top: s.top, height: Math.round(r.height) };
      const state = [(+s.opacity).toFixed(2), s.filter, s.transform].join(' | ');
      let m = motion.get(el);
      if (!m) motion.set(el, m = { el: name(el), transition: s.transition.slice(0, 160), states: [] });
      if (m.states.at(-1)?.state !== state && m.states.length < 12)
        m.states.push({ scrollY: y, topInViewport: Math.round(r.top), state });
    }
  }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
  const animated = [...motion.values()].filter(m => m.states.length > 1)
    .sort((a, b) => b.states.some(x => x.state.includes('blur')) - a.states.some(x => x.state.includes('blur')))
    .slice(0, 120);
  const report = { url: location.href, viewport: [innerWidth, innerHeight],
    typeColumns: 'family | size | weight | line-height | letter-spacing | color',
    type: top(type, 40), backgrounds: top(colors, 20), sticky, animated };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 1)], { type: 'application/json' }));
  a.download = 'design-report.json';
  a.click();
  console.log('Done', report);
})();
