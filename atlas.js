// Atlas behaviour shared by every page: theme, engraved star fields, the homepage orrery and catalogue.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* Theme: night by default, "carte" (sepia paper) when light. */
const toggle = document.getElementById('theme-toggle');
function labelToggle() {
  if (!toggle) return;
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  toggle.setAttribute('aria-label', `Switch to ${next} mode`);
  toggle.title = `Switch to ${next} mode`;
}
toggle?.addEventListener('click', () => {
  const light = document.documentElement.dataset.theme === 'light';
  if (light) delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = 'light';
  try { localStorage.setItem('theme', light ? 'dark' : 'light'); } catch {}
  labelToggle();
  drawAllStarfields();
});
labelToggle();

/* Star fields: deterministic, drawn once per size, like an engraved plate. */
function prng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function gauss(rand) {
  return (rand() + rand() + rand() + rand() - 2) / 2;
}
function drawStarfield(canvas) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width, h = rect.height;
  const rand = prng(Number(canvas.dataset.seed || 3));
  const color = getComputedStyle(canvas.closest('.plate-inner') || document.body).getPropertyValue('--plate-ink').trim() || '#ece3cd';
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (canvas.hasAttribute('data-milkyway')) {
    // A sinuous band of fine stipple, as on a celestial globe.
    const count = Math.round(w * h / 70);
    for (let i = 0; i < count; i++) {
      const t = rand();
      const x = t * (w + 200) - 100;
      const mid = h * .28 + t * h * .5 + Math.sin(t * Math.PI * 2.2) * h * .12;
      const spread = h * (.05 + .05 * Math.sin(t * Math.PI * 3 + 1) ** 2);
      const y = mid + gauss(rand) * spread * 2;
      ctx.globalAlpha = .12 + rand() * .35;
      ctx.beginPath();
      ctx.arc(x, y, .35 + rand() * .55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const stars = Math.round(w * h / 1900 * Number(canvas.dataset.density || 1));
  for (let i = 0; i < stars; i++) {
    const x = rand() * w, y = rand() * h, roll = rand();
    if (roll > .955) {
      // Engraved four-point star with a cross.
      const r = 2.2 + rand() * 3.2;
      ctx.globalAlpha = .85;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.6); ctx.lineTo(x + r * .32, y - r * .32); ctx.lineTo(x + r * 1.6, y);
      ctx.lineTo(x + r * .32, y + r * .32); ctx.lineTo(x, y + r * 1.6); ctx.lineTo(x - r * .32, y + r * .32);
      ctx.lineTo(x - r * 1.6, y); ctx.lineTo(x - r * .32, y - r * .32); ctx.closePath();
      ctx.fill();
    } else {
      ctx.globalAlpha = .3 + rand() * .6;
      ctx.beginPath();
      ctx.arc(x, y, roll > .85 ? 1.1 + rand() * .6 : .4 + rand() * .6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
const fields = new Set();
function drawAllStarfields() { fields.forEach(drawStarfield); }
let pendingDraw = 0;
const resizer = new ResizeObserver(() => { cancelAnimationFrame(pendingDraw); pendingDraw = requestAnimationFrame(drawAllStarfields); });
// Track pages mount the socials plate after this script runs, so look again once the page has loaded.
function scanStarfields() {
  document.querySelectorAll('canvas[data-starfield]').forEach(canvas => {
    if (fields.has(canvas)) return;
    fields.add(canvas);
    resizer.observe(canvas);
  });
}
scanStarfields();
document.addEventListener('DOMContentLoaded', scanStarfields);
document.fonts?.ready.then(drawAllStarfields);

/* Orrery: planets travel their orbits; hovering one pauses the chart and names it. */
const orrery = document.getElementById('orrery');
if (orrery) {
  const legend = document.getElementById('orrery-legend');
  const defaultLegend = legend.innerHTML;
  const planets = [...orrery.querySelectorAll('.planet')].map(link => ({
    link,
    group: link.querySelector('.planet-g'),
    labels: [...link.querySelectorAll('.label')],
    orbit: orrery.querySelector(`[data-orbit-for="${link.dataset.key}"]`),
    r: Number(link.dataset.r),
    angle: Number(link.dataset.angle),
    period: Number(link.dataset.period),
    size: Number(link.dataset.size),
    gap: link.querySelector('.planet-ring') ? Number(link.dataset.size) * 2.2 + 6 : Number(link.dataset.size) + 12,
  }));
  const place = p => {
    const t = p.angle * Math.PI / 180;
    const x = 500 + p.r * Math.cos(t), y = 500 + p.r * Math.sin(t);
    p.group.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const flip = x > 720;
    for (const label of p.labels) {
      const num = label.classList.contains('label-num');
      label.setAttribute('text-anchor', flip ? 'end' : 'start');
      label.setAttribute('x', (flip ? x - p.gap : x + p.gap).toFixed(1));
      label.setAttribute('y', (y + (num ? 13 : 7)).toFixed(1));
    }
  };
  planets.forEach(place);

  let paused = false, visible = true, last = performance.now(), frame = 0;
  const tick = now => {
    const dt = Math.min(now - last, 100) / 1000;
    last = now;
    if (!paused) for (const p of planets) { p.angle = (p.angle + dt * 360 / p.period) % 360; place(p); }
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (reducedMotion.matches || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(orrery);
  document.addEventListener('visibilitychange', run);
  reducedMotion.addEventListener?.('change', run);

  const focus = p => {
    paused = true;
    planets.forEach(q => { q.link.classList.toggle('is-active', q === p); q.orbit?.classList.toggle('is-active', q === p); });
    legend.innerHTML = `<b>${p.link.dataset.num}. ${p.link.dataset.role}</b>${p.link.dataset.desc}`;
  };
  const blur = () => {
    paused = false;
    planets.forEach(q => { q.link.classList.remove('is-active'); q.orbit?.classList.remove('is-active'); });
    legend.innerHTML = defaultLegend;
  };
  for (const p of planets) {
    p.link.addEventListener('pointerenter', () => focus(p));
    p.link.addEventListener('focus', () => focus(p));
    p.link.addEventListener('pointerleave', blur);
    p.link.addEventListener('blur', blur);
  }
}

/* Catalogue: every project from the track data, numbered like a lunar legend. */
const catalogue = document.getElementById('catalogue-list');
if (catalogue) {
  const { tracks } = await import('./tracks-data.js');
  const numerals = { hardware: 'I', software: 'II', analyst: 'III' };
  const names = { hardware: 'Hardware', software: 'Software', analyst: 'Analyst / GTM' };
  const escape = value => String(value).replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
  const seen = new Map();
  for (const key of ['software', 'hardware', 'analyst']) {
    for (const [title, , tech, url] of tracks[key].projects) {
      if (!seen.has(title)) seen.set(title, { title, tech, url, keys: [] });
      seen.get(title).keys.push(key);
    }
  }
  catalogue.innerHTML = [...seen.values()].map(({ title, tech, url, keys }) => {
    const name = url ? `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a>` : `<span class="name">${escape(title)}</span>`;
    const where = keys.map(k => `<abbr class="where" title="${names[k]}">${numerals[k]}</abbr>`).join('');
    return `<li><span>${name}${where}<span class="what">${escape(tech)}</span></span></li>`;
  }).join('');
  const reports = document.getElementById('catalogue-reports');
  reports.innerHTML = tracks.analyst.reports.map(([company, title, subtitle, , , file]) =>
    `<li><span><a href="${escape(file)}" download>${escape(company)}: ${escape(title)}</a><span class="what">${escape(subtitle)} (PDF)</span></span></li>`
  ).join('');
}
