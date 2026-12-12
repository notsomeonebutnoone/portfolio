// Terminal launcher behaviour shared by every page: theme, opening animation, clock,
// pixel skyline, halftone prints, catalogue, report player and small text effects.
import { tracks } from './tracks-data.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const escape = value => String(value).replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
const cssVar = name => getComputedStyle(document.body).getPropertyValue(name).trim();
const redraws = new Set();

/* Theme: dark by default, "print" when light. */
const themeButtons = [...document.querySelectorAll('[data-theme-set]')];
function syncTheme() {
  const current = root.dataset.theme === 'light' ? 'light' : 'dark';
  themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeSet === current)));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', current === 'light' ? '#efede6' : '#000000');
}
themeButtons.forEach(button => button.addEventListener('click', () => {
  const light = button.dataset.themeSet === 'light';
  if (light) root.dataset.theme = 'light';
  else delete root.dataset.theme;
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {}
  syncTheme();
  redraws.forEach(fn => fn());
}));
syncTheme();

/* Tiles come in one after another. */
document.querySelectorAll('.tile').forEach((tile, index) => tile.style.setProperty('--i', index));

/* Project list shared by the boot log and the catalogue. */
const names = { hardware: 'hardware', software: 'software', analyst: 'analyst' };
const projects = new Map();
for (const key of ['software', 'hardware', 'analyst']) {
  for (const [title, , tech, url] of tracks[key].projects) {
    if (!projects.has(title)) projects.set(title, { title, tech, url, keys: [] });
    projects.get(title).keys.push(key);
  }
}
const reports = tracks.analyst.reports;

/* Opening animation: a terminal session that opens the portfolio. */
const GLYPHS = {
  C: ['#####', '#    ', '#    ', '#    ', '#####'],
  H: ['#   #', '#   #', '#####', '#   #', '#   #'],
  I: ['#####', '  #  ', '  #  ', '  #  ', '#####'],
  R: ['#### ', '#   #', '#### ', '#  # ', '#   #'],
  A: [' ### ', '#   #', '#####', '#   #', '#   #'],
  G: ['#####', '#    ', '# ###', '#   #', '#####'],
  V: ['#   #', '#   #', '#   #', ' # # ', '  #  ']
};
function banner(word) {
  return GLYPHS.C.map((_, row) => [...word].map(ch => GLYPHS[ch][row].replace(/#/g, '██').replace(/ /g, '  ')).join('  '));
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function boot() {
  const overlay = document.getElementById('boot');
  if (!overlay || !root.classList.contains('booting')) return;
  let skipped = false;
  const finish = () => {
    if (overlay.classList.contains('is-leaving')) return;
    skipped = true;
    try { sessionStorage.setItem('portfolio:booted', '1'); } catch {}
    overlay.classList.add('is-leaving');
    root.classList.remove('booting');
    setTimeout(() => overlay.remove(), 600);
  };
  overlay.addEventListener('click', finish);
  document.getElementById('boot-skip')?.addEventListener('click', finish);
  addEventListener('keydown', function onKey() { removeEventListener('keydown', onKey); finish(); });

  const cmd = document.getElementById('boot-cmd');
  for (const ch of 'open chiragvenkatesh.com') {
    if (skipped) return;
    cmd.textContent += ch;
    await sleep(26 + Math.random() * 30);
  }
  await sleep(220);

  const logo = document.getElementById('boot-logo');
  const lines = banner('CHIRAG');
  const width = lines[0].length;
  const noise = '░▒▓█#%&@*+=';
  const steps = 22;
  for (let step = 0; step <= steps && !skipped; step++) {
    const cut = Math.round(width * step / steps);
    logo.innerHTML = lines.map(line => [...line].map((ch, i) => {
      if (ch === ' ') return ' ';
      if (i < cut) return ch;
      return i < cut + 6 ? `<span class="hot">${noise[(Math.random() * noise.length) | 0]}</span>` : (Math.random() < .5 ? '░' : ' ');
    }).join('')).join('\n');
    await sleep(28);
  }

  const log = document.getElementById('boot-log');
  const entries = [
    ...['hardware', 'software', 'analyst', 'socials'].map(key => `<span class="ok">[ ok ]</span> mounted ~/${key}`),
    `<span class="ok">[ ok ]</span> indexed ${projects.size} projects`,
    `<span class="ok">[ ok ]</span> loaded ${reports.length} reports`,
    `<span class="ok">[ ok ]</span> status: open to opportunities`,
    '<span class="dim">launching…</span>'
  ];
  for (const entry of entries) {
    if (skipped) return;
    const li = document.createElement('li');
    li.innerHTML = entry;
    log.append(li);
    await sleep(95);
  }
  await sleep(380);
  finish();
}
boot();

/* Clock: Bangalore time, ticking every second. */
const clock = document.getElementById('clock');
const fetchLocal = document.getElementById('fetch-local');
const clockDate = document.getElementById('clock-date');
if (clock || fetchLocal) {
  const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const dateFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' });
  let shown = '';
  const tick = () => {
    const now = new Date();
    const [h, m] = timeFmt.format(now).split(':');
    const key = h + m;
    if (key !== shown) {
      shown = key;
      if (clock) {
        clock.innerHTML = `${h}<span class="colon">:</span>${m}`;
        clock.dateTime = now.toISOString();
      }
      if (fetchLocal) fetchLocal.textContent = `${h}:${m} IST`;
      if (clockDate) clockDate.textContent = dateFmt.format(now).replace(',', '').toUpperCase();
    }
  };
  tick();
  setInterval(tick, 1000);
}

/* Shared helpers for canvases. */
function prng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function hexToRgb(color) {
  const probe = document.createElement('span');
  probe.style.color = color;
  document.body.append(probe);
  const [r, g, b] = getComputedStyle(probe).color.match(/\d+/g).map(Number);
  probe.remove();
  return [r, g, b];
}
function whenVisible(el, onChange) {
  new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), { rootMargin: '80px' }).observe(el);
}

/* Pixel skyline: a 1-bit city with dithered sky, flickering windows and drifting clouds. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const sky = document.getElementById('skyline');
if (sky) {
  const P = 3;
  let cols = 0, rows = 0, img, ctx, buildings = [], windows = [], stars = [], beacons = [], t = 0;
  const off = document.createElement('canvas');
  const setup = () => {
    const rect = sky.getBoundingClientRect();
    cols = Math.max(40, Math.ceil(rect.width / P));
    rows = Math.max(30, Math.ceil(rect.height / P));
    sky.width = cols; sky.height = rows;
    off.width = cols; off.height = rows;
    ctx = sky.getContext('2d');
    img = ctx.createImageData(cols, rows);
    const rand = prng(42);
    buildings = []; windows = []; stars = []; beacons = [];
    const ground = rows - 2;
    // Back row: short, dithered towers.
    for (let x = -4; x < cols;) {
      const w = 5 + ((rand() * 9) | 0);
      buildings.push({ x, w, top: ground - Math.round(rows * (.18 + rand() * .3)), back: true });
      x += w + ((rand() * 2) | 0);
    }
    // Front row: solid towers with lit windows.
    for (let x = -2; x < cols;) {
      const w = 7 + ((rand() * 13) | 0);
      const top = ground - Math.round(rows * (.12 + rand() * (rand() < .25 ? .55 : .32)));
      const b = { x, w, top, back: false };
      buildings.push(b);
      for (let wy = top + 3; wy < ground - 2; wy += 3) {
        for (let wx = x + 2; wx < x + w - 1; wx += 2) windows.push({ x: wx, y: wy, on: rand() < .38 });
      }
      if (rand() < .35 && top < rows * .55) {
        const ax = x + (w >> 1);
        b.antenna = { x: ax, h: 3 + ((rand() * 6) | 0) };
        beacons.push({ x: ax, y: top - b.antenna.h - 1, phase: rand() * 10 });
      }
      x += w + 1 + ((rand() * 3) | 0);
    }
    const starCount = Math.round(cols * rows / 90);
    for (let i = 0; i < starCount; i++) stars.push({ x: (rand() * cols) | 0, y: (rand() * rows * .55) | 0, tw: rand() < .25 });
  };
  const draw = () => {
    if (!ctx) return;
    const [fr, fg, fb] = hexToRgb(cssVar('--fg') || '#fff');
    const [br, bgc, bb] = hexToRgb(cssVar('--bg') || '#000');
    const [rr, rg, rb] = hexToRgb(cssVar('--red') || '#f44');
    const data = img.data;
    const px = new Uint8Array(cols * rows); // 0 bg, 1 fg, 2 red
    const set = (x, y, v = 1) => { if (x >= 0 && y >= 0 && x < cols && y < rows) px[y * cols + x] = v; };
    const ground = rows - 2;
    const moon = { x: Math.round(cols * .8), y: Math.round(rows * .2), r: Math.max(5, Math.round(rows * .07)) };
    // Sky glow towards the horizon, ordered-dithered.
    for (let y = 0; y < rows; y++) {
      const glow = Math.max(0, (y / rows - .35) / .65) ** 1.6 * .5;
      for (let x = 0; x < cols; x++) {
        const dm = Math.hypot(x - moon.x, (y - moon.y) * 1.1);
        const halo = dm < moon.r * 3.2 ? (1 - dm / (moon.r * 3.2)) * .32 : 0;
        if (glow + halo > BAYER[(y & 3) * 4 + (x & 3)]) set(x, y);
      }
    }
    // Clouds drifting slowly.
    for (let c = 0; c < 3; c++) {
      const cy = Math.round(rows * (.12 + c * .13));
      const cx = ((c * 53 + t * (.12 + c * .05)) % (cols + 60)) - 30;
      for (let y = cy - 4; y <= cy + 4; y++) for (let x = Math.floor(cx - 22); x <= cx + 22; x++) {
        const d = ((x - cx) / 22) ** 2 + ((y - cy) / 4) ** 2;
        if (d < 1 && (1 - d) * .55 > BAYER[(y & 3) * 4 + (x & 3)]) set(x, y);
      }
    }
    // Stars, some twinkling.
    for (const s of stars) if (!s.tw || ((t + s.x) % 23) > 5) set(s.x, s.y);
    // Moon with a crescent shadow.
    for (let y = -moon.r; y <= moon.r; y++) for (let x = -moon.r; x <= moon.r; x++) {
      if (x * x + y * y <= moon.r * moon.r) set(moon.x + x, moon.y + y, ((x + moon.r * .55) ** 2 + (y - 1) ** 2 < (moon.r * .85) ** 2) ? 0 : 1);
    }
    // Buildings.
    for (const b of buildings) {
      for (let y = b.top; y < ground; y++) for (let x = b.x; x < b.x + b.w; x++) {
        if (b.back) set(x, y, ((x + y) & 1) && (y & 1) ? 1 : 0);
        else set(x, y, (x === b.x || x === b.x + b.w - 1 || y === b.top) ? 1 : 0);
      }
      if (b.antenna) for (let y = 1; y <= b.antenna.h; y++) set(b.antenna.x, b.top - y);
    }
    for (const w of windows) if (w.on) set(w.x, w.y);
    for (const b of beacons) if (((t + b.phase * 3) % 16) < 8) set(b.x, b.y, 2);
    for (let x = 0; x < cols; x++) { set(x, ground); set(x, ground + 1, x & 1); }
    for (let i = 0; i < px.length; i++) {
      const v = px[i], o = i * 4;
      data[o] = v === 2 ? rr : v ? fr : br;
      data[o + 1] = v === 2 ? rg : v ? fg : bgc;
      data[o + 2] = v === 2 ? rb : v ? fb : bb;
      data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  };
  setup();
  draw();
  redraws.add(draw);
  let timer = 0, visible = true;
  const loop = () => {
    clearInterval(timer);
    if (!visible || reducedMotion.matches || document.hidden) return;
    timer = setInterval(() => {
      t++;
      for (let i = 0; i < 3; i++) { const w = windows[(Math.random() * windows.length) | 0]; if (w) w.on = !w.on; }
      draw();
    }, 140);
  };
  whenVisible(sky, v => { visible = v; loop(); });
  document.addEventListener('visibilitychange', loop);
  let resizeFrame = 0;
  new ResizeObserver(() => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(() => { setup(); draw(); }); }).observe(sky);
}

/* Halftone prints: images redrawn as dot screens that swell under the pointer. */
document.querySelectorAll('canvas.halftone').forEach(canvas => {
  const image = new Image();
  image.src = canvas.dataset.src;
  const cell = Number(canvas.dataset.cell || 5);
  const gamma = Number(canvas.dataset.gamma || 1);
  const focusY = Number(canvas.dataset.focusY ?? .5);
  let lum = null, gcols = 0, grows = 0, reveal = reducedMotion.matches ? 1 : 0, pointer = null, started = false;
  const sample = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height || !image.naturalWidth) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    gcols = Math.ceil(rect.width / cell);
    grows = Math.ceil(rect.height / cell);
    const tmp = document.createElement('canvas');
    tmp.width = gcols; tmp.height = grows;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    const scale = Math.max(gcols / image.naturalWidth, grows / image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    tctx.drawImage(image, (gcols - w) / 2, (grows - h) * focusY, w, h);
    const px = tctx.getImageData(0, 0, gcols, grows).data;
    lum = new Float32Array(gcols * grows);
    let min = 1, max = 0;
    for (let i = 0; i < lum.length; i++) {
      const v = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255;
      lum[i] = v; min = Math.min(min, v); max = Math.max(max, v);
    }
    for (let i = 0; i < lum.length; i++) lum[i] = ((lum[i] - min) / (max - min || 1)) ** gamma;
    return true;
  };
  const draw = () => {
    if (!lum) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const dpr = canvas.width / canvas.getBoundingClientRect().width || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const light = root.dataset.theme === 'light';
    ctx.fillStyle = cssVar('--bg');
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = cssVar('--fg');
    ctx.beginPath();
    const limit = reveal * (grows + 8);
    for (let y = 0; y < grows; y++) {
      if (y > limit) break;
      const fade = Math.min(1, (limit - y) / 8);
      for (let x = 0; x < gcols; x++) {
        let v = lum[y * gcols + x];
        if (light) v = 1 - v;
        let r = cell * .62 * Math.sqrt(v) * fade;
        if (pointer) {
          const d = Math.hypot(x * cell - pointer.x, y * cell - pointer.y);
          if (d < 70) r *= 1 + (1 - d / 70) * .9;
        }
        if (r < .35) continue;
        const cx = x * cell + cell / 2, cy = y * cell + cell / 2;
        r = Math.min(r, cell * .78);
        ctx.moveTo(cx + r, cy);
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  };
  const start = () => {
    if (started || !sample()) return;
    started = true;
    if (reveal >= 1) { draw(); return; }
    const t0 = performance.now();
    const step = now => { reveal = Math.min(1, (now - t0) / 1100); draw(); if (reveal < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  image.addEventListener('load', () => whenVisible(canvas, v => v && start()));
  redraws.add(draw);
  new ResizeObserver(() => { if (started && sample()) draw(); }).observe(canvas);
  if (!reducedMotion.matches) {
    let frame = 0;
    canvas.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      cancelAnimationFrame(frame); frame = requestAnimationFrame(draw);
    });
    canvas.addEventListener('pointerleave', () => { pointer = null; cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); });
  }
});

/* Catalogue: every project, listed like a news front page. */
const catalogue = document.getElementById('catalogue-list');
if (catalogue) {
  const domain = url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const items = [...projects.values()].map(({ title, tech, url, keys }) => {
    const name = url
      ? `<a class="title" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a><span class="domain">(${escape(domain(url))})</span>`
      : `<span class="title">${escape(title)}</span>`;
    const where = keys.map(k => `<a href="/${k}">${names[k]}</a>`).join(' · ');
    return `<li>${name}<span class="meta">${escape(tech)} | ${where}</span></li>`;
  });
  const papers = reports.map(([company, title, subtitle, , , file]) =>
    `<li><a class="title" href="${escape(file)}" download>${escape(company)}: ${escape(title)}</a><span class="domain">(pdf)</span><span class="meta">${escape(subtitle)} | <a href="/analyst">analyst</a></span></li>`);
  catalogue.innerHTML = [...items, ...papers].join('');
}

/* Report player: cycles the research reports like a music widget. */
const player = document.getElementById('player');
if (player) {
  const els = ['logo', 'company', 'title-text', 'sub', 'count', 'progress', 'download', 'play', 'prev', 'next'].reduce((acc, k) => ({ ...acc, [k]: document.getElementById(`player-${k}`) }), {});
  const tile = player.closest('.tile');
  const DURATION = 7000;
  let index = 0, elapsed = 0, last = 0, playing = !reducedMotion.matches, hovering = false, frame = 0;
  const show = i => {
    index = (i + reports.length) % reports.length;
    const [company, title, subtitle, , , file, logo] = reports[index];
    player.classList.add('is-swapping');
    setTimeout(() => {
      els.logo.src = logo;
      els.company.textContent = company;
      els['title-text'].textContent = title;
      els.sub.textContent = subtitle;
      els.download.href = file;
      els.download.setAttribute('aria-label', `Download the ${company} report (PDF)`);
      els.count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(reports.length).padStart(2, '0')}`;
      player.classList.remove('is-swapping');
    }, 180);
    elapsed = 0;
    els.progress.style.width = '0%';
  };
  const setPlaying = value => {
    playing = value;
    tile.classList.toggle('player-paused', !playing);
    els.play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  };
  const tick = now => {
    const dt = Math.min(now - last, 100);
    last = now;
    if (playing && !hovering) {
      elapsed += dt;
      if (elapsed >= DURATION) show(index + 1);
      els.progress.style.width = `${Math.min(100, elapsed / DURATION * 100)}%`;
    }
    frame = requestAnimationFrame(tick);
  };
  els.prev.addEventListener('click', () => show(index - 1));
  els.next.addEventListener('click', () => show(index + 1));
  els.play.addEventListener('click', () => setPlaying(!playing));
  tile.addEventListener('pointerenter', () => { hovering = true; });
  tile.addEventListener('pointerleave', () => { hovering = false; });
  tile.addEventListener('focusin', () => { hovering = true; });
  tile.addEventListener('focusout', () => { hovering = false; });
  show(0);
  setPlaying(playing);
  whenVisible(tile, v => { cancelAnimationFrame(frame); if (v) { last = performance.now(); frame = requestAnimationFrame(tick); } });
}

/* Text decode on hover, like a terminal redrawing a label. */
if (!reducedMotion.matches) {
  const noise = '#%&@*+=<>/\\|01';
  document.querySelectorAll('.app-name, .seg-nav > a, .track-switcher > a').forEach(el => {
    const target = el.querySelector(':scope > :not(b)') ? null : el;
    if (!target) return;
    const original = target.textContent;
    let timer = 0;
    el.addEventListener('pointerenter', () => {
      let step = 0;
      clearInterval(timer);
      timer = setInterval(() => {
        step++;
        target.textContent = [...original].map((ch, i) => (i < step / 2 || ch === ' ') ? ch : noise[(Math.random() * noise.length) | 0]).join('');
        if (step / 2 >= original.length) { clearInterval(timer); target.textContent = original; }
      }, 24);
    });
  });
}
