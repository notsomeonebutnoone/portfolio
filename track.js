import { initSocials } from './socials.js';
import { tracks } from './tracks-data.js';

const $ = id => document.getElementById(id);
const observer = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('active')), {threshold:.08});
const trackSwitcher = document.querySelector('.track-switcher');
const trackSwitcherPill = document.querySelector('.track-switcher-pill');

function positionTrackPill(target, animate = true) {
  if (!trackSwitcher || !trackSwitcherPill || !target) return;
  trackSwitcher.classList.toggle('pill-ready', animate);
  trackSwitcherPill.style.left = `${target.offsetLeft}px`;
  trackSwitcherPill.style.width = `${target.offsetWidth}px`;
  document.querySelectorAll('[data-track-link]').forEach(link => {
    link.classList.toggle('active', link === target);
  });
}

function bindTrackCardEffects() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.capability-card,.timeline-item,.project-card,.education-card').forEach(card => {
    if (card.dataset.cursorFxBound === 'true') return;
    card.dataset.cursorFxBound = 'true';
    let frame = 0;
    card.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.setProperty('--card-glow-x', `${x * 100}%`);
        card.style.setProperty('--card-glow-y', `${y * 100}%`);
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      card.style.setProperty('--card-glow-x', '50%');
      card.style.setProperty('--card-glow-y', '50%');
    });
  });
}

const normalizeTrack = value => value === 'hardware' || value === 'analyst' || value === 'socials' ? value : 'software';
const currentTrack = () => {
  const routeTrack = location.pathname.split('/').filter(Boolean).at(-1);
  return normalizeTrack(['hardware', 'software', 'analyst', 'socials'].includes(routeTrack) ? routeTrack : new URLSearchParams(location.search).get('track'));
};

function renderTrack(key) {
  const isSocials = key === 'socials';
  document.documentElement.dataset.track = key;
  document.body.classList.toggle('socials-page', isSocials);
  $('career-view').hidden = isSocials;
  $('socials-view').hidden = !isSocials;
  if (isSocials) {
    if (!$('socials-view').dataset.mounted) {
      $('socials-view').append($('socials-template').content.cloneNode(true));
      $('socials-view').dataset.mounted = 'true';
      initSocials($('socials-view'));
    }
    document.title = 'Chirag Venkatesh | Socials';
    document.querySelector('meta[name="description"]').content = 'Videos, reels, and building in public by Chirag Venkatesh across YouTube, Instagram, and Twitter.';
    document.querySelectorAll('[data-track-link]').forEach(link => {
      link.classList.toggle('active', link.dataset.trackLink === key);
      if (link.dataset.trackLink === key) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const animate = trackSwitcher?.classList.contains('pill-initialized');
    requestAnimationFrame(() => positionTrackPill(document.querySelector('[data-track-link="socials"]'), animate));
    trackSwitcher?.classList.add('pill-initialized');
    return;
  }
  const data = tracks[key];
  const isAnalyst = key === 'analyst';
  document.documentElement.dataset.track = key;
  document.title = `Chirag Venkatesh | ${data.label}`;
  document.querySelector('meta[name="description"]').content = `Chirag Venkatesh — ${data.summary}`;
  const numeral = { hardware: 'I', software: 'II', analyst: 'III' }[key];
  $('track-eyebrow').textContent = `Sphere ${numeral} · ${data.label}`;
  $('plate-no').textContent = `Plate ${numeral}`;
  $('track-title').textContent = data.title;
  $('track-summary').textContent = data.summary;
  $('resume-link').href = data.resume;
  $('track-profile-image').src = data.profile;
  $('track-profile-image').alt = data.profileAlt;
  $('track-badges').innerHTML = data.badges.map(x => `<span>${x}</span>`).join('');
  $('track-metrics').innerHTML = data.metrics.map(([value,label]) => `<div class="metric-card"><span class="metric-value">${value}</span><span class="metric-label">${label}</span></div>`).join('');
  $('skills-grid').innerHTML = data.skills.map(([title,items], i) => `<article class="capability-card"><span class="capability-number">0${i+1}</span><h3>${title}</h3><div>${items.map(x=>`<span>${x}</span>`).join('')}</div></article>`).join('');
  $('experience-list').innerHTML = data.experience.map(x => `<article class="timeline-item"><div class="timeline-header"><div><h3>${x.role}</h3><p class="company">${x.company}</p></div><span class="timeline-date">${x.date}</span></div><ul>${x.bullets.map(b=>`<li>${b}</li>`).join('')}</ul></article>`).join('');
  document.querySelector('#experience h2').textContent = `${key === 'analyst' ? 'Analyst / GTM' : key === 'hardware' ? 'Hardware' : 'Software'} work experience`;
  $('projects-grid').innerHTML = data.projects.map(([title,desc,tech,url], index) => `${url?`<a href="${url}" target="_blank" rel="noopener noreferrer" class="project-link">`:''}<article class="project-card"><div class="project-topline"><span>Fig. ${index + 1}</span>${url?'<span>↗</span>':''}</div><h3>${title}</h3><p>${desc}</p><div class="project-tech">${tech}</div></article>${url?'</a>':''}`).join('');
  $('projects-grid').hidden = false;
  $('work-kicker').textContent = isAnalyst ? '§ III · Products & research' : '§ III · Selected builds';
  $('work-title').textContent = isAnalyst ? 'Projects & reports' : 'Projects';
  $('work-nav-label').textContent = isAnalyst ? 'Projects & reports' : 'Projects';
  $('analyst-reports').hidden = !isAnalyst;
  $('creator').hidden = !isAnalyst;
  $('creator-nav').hidden = !isAnalyst;
  if (isAnalyst) {
    $('report-grid').innerHTML = data.reports.map(([company,title,subtitle,desc,tags,file,logo], index) => `<article class="report-card project-card"><div class="project-topline"><span>0${index + 1} / Report</span><span>↓</span></div><div class="report-company"><img src="${logo}" alt=""><span>${company}</span></div><h3>${title}</h3><p class="report-subtitle">${subtitle}</p><p>${desc}</p><div class="project-tech">${tags}</div><a class="report-card-download" href="${file}" download>Download report ↓</a></article>`).join('');
    renderRecentArticles();
  }
  $('github-activity').hidden = key !== 'software';
  if (key === 'software') renderGithubActivity();
  document.querySelectorAll('[data-track-link]').forEach(link => {
    link.classList.toggle('active', link.dataset.trackLink === key);
    if (link.dataset.trackLink === key) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const animatePill = trackSwitcher?.classList.contains('pill-initialized');
  requestAnimationFrame(() => positionTrackPill(document.querySelector(`[data-track-link="${key}"]`), animatePill));
  trackSwitcher?.classList.add('pill-initialized');
  document.querySelectorAll('.capability-card,.timeline-item,.project-card,.education-card').forEach(el => {el.classList.add('reveal');observer.observe(el)});
  bindTrackCardEffects();
}

async function renderRecentArticles() {
  const grid = $('article-grid');
  if (!grid || grid.dataset.loaded) return;
  grid.dataset.loaded = 'true';
  try {
    const response = await fetch('/api/x-articles');
    if (!response.ok) throw new Error('Article feed unavailable');
    let feed = await response.json();
    if (feed.available === false) {
      const snapshot = await fetch('/data/x-articles.json');
      if (snapshot.ok) feed = await snapshot.json();
    }
    const {articles = []} = feed;
    if (!articles.length) {
      grid.innerHTML = '<p class="article-status">No recent linked articles found. New posts from @wo0tz0 will appear here automatically.</p>';
      return;
    }
    const escapeHtml = value => String(value).replace(/[&<>'"]/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[character]));
    grid.innerHTML = articles.map(article => `<a class="article-card" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(article.date)}</span><h4>${escapeHtml(article.title)}</h4><p>${escapeHtml(article.source)}</p><b>Read article ↗</b></a>`).join('');
  } catch {
    grid.innerHTML = '<p class="article-status">Recent articles are temporarily unavailable. View @wo0tz0 on X ↗</p>';
  }
}

async function renderGithubActivity() {
  const heatmap = $('github-heatmap');
  if (!heatmap || heatmap.dataset.loaded) return;
  heatmap.dataset.loaded = 'true';

  try {
    const response = await fetch('https://github-contributions-api.jogruber.de/v4/notsomeonebutnoone?y=last');
    if (!response.ok) throw new Error('Contribution data unavailable');
    const {contributions = []} = await response.json();
    const byDate = new Map(contributions.map(day => [day.date, day]));
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() - (52 * 7));

    const weeks = Array.from({length: 53}, (_, week) => Array.from({length: 7}, (_, day) => {
      const date = new Date(start);
      date.setDate(start.getDate() + (week * 7) + day);
      const iso = date.toISOString().slice(0, 10);
      const activity = byDate.get(iso) || {count: 0, level: 0};
      return {...activity, date, iso};
    }));

    const monthLabels = weeks.map((week, index) => {
      const currentMonth = week[0].date.getMonth();
      const previousMonth = index ? weeks[index - 1][0].date.getMonth() : -1;
      return currentMonth !== previousMonth
        ? week[0].date.toLocaleDateString('en', {month: 'short'})
        : '';
    });

    heatmap.innerHTML = `<div class="github-months"><span></span>${monthLabels.map(month => `<span>${month}</span>`).join('')}</div><div class="github-chart"><div class="github-days"><span>Mon</span><span>Wed</span><span>Fri</span></div><div class="github-weeks">${weeks.map(week => `<div class="github-week">${week.map(day => `<span class="github-day" data-level="${Math.min(day.level || 0, 4)}" title="${day.count} contribution${day.count === 1 ? '' : 's'} on ${day.iso}"></span>`).join('')}</div>`).join('')}</div></div><div class="github-legend"><span>Less</span>${[0,1,2,3,4].map(level => `<i class="github-day" data-level="${level}"></i>`).join('')}<span>Many</span></div>`;
    const total = weeks.flat().reduce((sum, day) => sum + day.count, 0);
    heatmap.setAttribute('aria-label', `${total} GitHub contributions in the last year`);
  } catch {
    heatmap.innerHTML = '<span class="github-heatmap-status">Contribution activity available on GitHub ↗</span>';
    heatmap.removeAttribute('role');
  }
}

renderTrack(currentTrack());

// Each track is a dedicated URL; links use normal browser navigation.

// atlas.js owns the theme toggle on every page.
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.querySelector(a.getAttribute('href'))?.scrollIntoView({behavior:'smooth'}); }));
