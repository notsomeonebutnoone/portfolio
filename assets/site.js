import { FILTERS, WORK, EXPERIENCE, SKILLS, LINKS } from './work-data.js';
import { icon, hydrateIcons } from './icons.js';

const $ = sel => document.querySelector(sel);
const esc = v => String(v ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
const nf = new Intl.NumberFormat('en');
const GH_USER = 'notsomeonebutnoone';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Work index ----------
const filterNames = Object.fromEntries(FILTERS);
let activeFilter = 'all';

function renderFilters() {
  const bar = $('#work-filters');
  bar.innerHTML = FILTERS.map(([key, label]) => {
    const count = key === 'all' ? WORK.length : WORK.filter(w => w.tags.includes(key)).length;
    return `<button type="button" class="filter" data-filter="${key}" aria-pressed="${key === activeFilter}">${label}<span class="filter-count">${count}</span></button>`;
  }).join('');
  bar.addEventListener('click', e => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    setFilter(btn.dataset.filter, true);
  });
}

function setFilter(key, push) {
  activeFilter = filterNames[key] ? key : 'all';
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === activeFilter)));
  renderWork();
  renderExperience();
  if (push) {
    const url = new URL(location.href);
    if (activeFilter === 'all') url.searchParams.delete('work'); else url.searchParams.set('work', activeFilter);
    history.replaceState(null, '', url);
  }
}

function renderWork() {
  const list = $('#work-list');
  const items = WORK.filter(w => activeFilter === 'all' || w.tags.includes(activeFilter));
  list.innerHTML = items.map((w, i) => {
    const tag = w.url ? 'a' : 'div';
    const attrs = w.url
      ? `href="${esc(w.url)}" ${w.download ? 'download' : 'target="_blank" rel="noopener noreferrer"'}`
      : '';
    const end = w.url ? icon(w.download ? 'download' : 'arrowUpRight', 18) : '<span class="row-private">Private</span>';
    return `<li><${tag} class="work-row" ${attrs}>
      <span class="row-index">${String(i + 1).padStart(2, '0')}</span>
      <span class="row-main"><span class="row-title">${esc(w.title)}</span><span class="row-desc">${esc(w.desc)}</span></span>
      <span class="row-meta"><span class="row-kind">${esc(w.kind)}</span><span class="row-tech">${esc(w.tech)}</span></span>
      <span class="row-chips">${w.tags.map(t => `<span class="chip">${esc(filterNames[t])}</span>`).join('')}</span>
      <span class="row-go">${end}</span>
    </${tag}></li>`;
  }).join('');
  $('#work-count').textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
}

function renderExperience() {
  const list = $('#experience-list');
  list.innerHTML = EXPERIENCE.map(x => {
    const dim = activeFilter !== 'all' && !x.tags.includes(activeFilter);
    return `<li class="exp${dim ? ' is-dim' : ''}">
      <div class="exp-head"><span class="exp-date">${esc(x.date)}</span><h3>${esc(x.role)}</h3><p class="exp-co">${esc(x.company)}</p></div>
      ${x.points.length ? `<ul class="exp-points">${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
    </li>`;
  }).join('');
}

function renderSkills() {
  $('#skills').innerHTML = SKILLS.map(([group, items]) => `<div class="skill-group"><p class="eyebrow">${esc(group)}</p><p class="skill-items">${items.map(esc).join(' · ')}</p></div>`).join('');
}

function renderLinks() {
  const html = LINKS.map(([key, label, url]) => `<a class="link-pill" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${icon(key, 16)}<span>${esc(label)}</span></a>`).join('');
  document.querySelectorAll('[data-links]').forEach(el => { el.innerHTML = html; });
}

// ---------- GitHub ----------
async function cachedJson(url, key, maxAge = 10 * 60 * 1000) {
  try {
    const hit = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (hit && Date.now() - hit.at < maxAge) return hit.data;
  } catch {}
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`${url} ${res.status}`);
  const data = await res.json();
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch {}
  return data;
}

async function renderHeatmap() {
  const el = $('#gh-heatmap');
  try {
    const { contributions = [] } = await cachedJson(`https://github-contributions-api.jogruber.de/v4/${GH_USER}?y=last`, 'gh-heat');
    const byDate = new Map(contributions.map(d => [d.date, d]));
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() - 52 * 7);
    const weeks = Array.from({ length: 53 }, (_, w) => Array.from({ length: 7 }, (_, d) => {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      const iso = date.toISOString().slice(0, 10);
      return { ...(byDate.get(iso) || { count: 0, level: 0 }), iso, date, future: date > today };
    }));
    const months = weeks.map((w, i) => (i && w[0].date.getMonth() === weeks[i - 1][0].date.getMonth()) ? '' : w[0].date.toLocaleDateString('en', { month: 'short' }));
    const days = weeks.flat().filter(d => !d.future);
    const total = days.reduce((s, d) => s + d.count, 0);
    let streak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) streak++;
      else if (i === days.length - 1) continue; // today may still be empty
      else break;
    }
    const best = days.reduce((m, d) => Math.max(m, d.count), 0);
    el.innerHTML = `<div class="heat-scroll"><div class="heat">
      <div class="heat-months">${months.map(m => `<span>${m}</span>`).join('')}</div>
      <div class="heat-grid">${weeks.map(w => `<div class="heat-week">${w.map(d => `<span class="heat-day" data-level="${d.future ? 'x' : Math.min(d.level || 0, 4)}" title="${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.iso}"></span>`).join('')}</div>`).join('')}</div>
    </div></div>
    <div class="heat-foot"><span class="heat-legend">Less ${[0, 1, 2, 3, 4].map(l => `<i class="heat-day" data-level="${l}"></i>`).join('')} More</span></div>`;
    el.setAttribute('aria-label', `${total} GitHub contributions in the last year`);
    $('#gh-total').textContent = nf.format(total);
    $('#gh-streak').textContent = nf.format(streak);
    $('#gh-best').textContent = nf.format(best);
    document.querySelectorAll('[data-gh-total]').forEach(n => { n.textContent = nf.format(total); });
  } catch {
    el.innerHTML = `<a class="empty" href="https://github.com/${GH_USER}" target="_blank" rel="noopener noreferrer">Contribution graph is on GitHub ${icon('arrowUpRight', 16)}</a>`;
  }
}

function ago(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

async function renderContributions() {
  const list = $('#gh-latest');
  try {
    const q = encodeURIComponent(`author:${GH_USER} is:pr`);
    const data = await cachedJson(`https://api.github.com/search/issues?q=${q}&sort=created&order=desc&per_page=6`, 'gh-prs');
    const items = (data.items || []).slice(0, 6);
    if (!items.length) throw new Error('none');
    list.innerHTML = items.map(pr => {
      const repo = pr.repository_url.split('/repos/')[1] || '';
      const merged = pr.pull_request?.merged_at;
      const state = merged ? 'Merged' : pr.state === 'open' ? 'Open' : 'Closed';
      return `<li><a class="pr-row" href="${esc(pr.html_url)}" target="_blank" rel="noopener noreferrer">
        <span class="pr-icon">${icon(merged ? 'gitBranch' : 'pullRequest', 16)}</span>
        <span class="pr-main"><span class="pr-title">${esc(pr.title)}</span><span class="pr-repo">${esc(repo)} #${pr.number}</span></span>
        <span class="pill pill-${state.toLowerCase()}">${state}</span>
        <span class="pr-time">${ago(pr.created_at)}</span>
      </a></li>`;
    }).join('');
  } catch {
    list.innerHTML = `<li><a class="empty" href="https://github.com/${GH_USER}?tab=overview" target="_blank" rel="noopener noreferrer">Latest pull requests are on GitHub ${icon('arrowUpRight', 16)}</a></li>`;
  }
}

// ---------- Writing and videos (only shown when the feeds answer) ----------
async function renderWriting() {
  const list = $('#writing-list');
  try {
    let feed = await fetch('/api/x-articles').then(r => r.ok ? r.json() : { available: false });
    if (feed.available === false) feed = await fetch('/data/x-articles.json').then(r => r.ok ? r.json() : {});
    const articles = (feed.articles || []).slice(0, 4);
    if (!articles.length) return;
    list.innerHTML = articles.map(a => `<li><a class="feed-row" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer"><span class="feed-date">${esc(a.date)}</span><span class="feed-title">${esc(a.title)}</span><span class="feed-src">${esc(a.source)}</span>${icon('arrowUpRight', 16)}</a></li>`).join('');
    $('#writing').hidden = false;
  } catch {}
}

async function renderVideos() {
  const grid = $('#video-grid');
  try {
    const res = await fetch('/api/socials?platform=youtube');
    if (!res.ok) return;
    const data = await res.json();
    const videos = (data.recent || []).slice(0, 3);
    if (!videos.length) return;
    const safe = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
    grid.innerHTML = videos.map(v => `<a class="video" href="${esc(safe(v.url) || 'https://www.youtube.com/@creyn1um')}" target="_blank" rel="noopener noreferrer">
      <span class="video-thumb">${safe(v.thumbnail) ? `<img src="${esc(safe(v.thumbnail))}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}</span>
      <span class="video-title">${esc(v.title)}</span>
      <span class="video-meta">${Number.isFinite(v.views) ? `${nf.format(v.views)} views` : ''}</span>
    </a>`).join('');
    $('#videos').hidden = false;
  } catch {}
}

// ---------- Arena ----------
async function startArena() {
  const canvas = $('#arena-canvas');
  const stage = $('#arena');
  const toggle = $('#arena-toggle');
  const caption = $('#arena-caption');
  const chips = [...document.querySelectorAll('.roster-chip')];
  let captionTimer = 0;
  try {
    const { mountArena, ROSTER, arenaDebug } = await import('./arena.js');
    window.__arenaDebug = arenaDebug;
    const arena = await mountArena(canvas, {
      reducedMotion,
      onAbility(index, override) {
        const f = ROSTER[index];
        chips.forEach((c, i) => c.classList.toggle('is-active', i === index));
        caption.textContent = `${f.name} · ${override || f.ability}`;
        caption.classList.add('is-on');
        clearTimeout(captionTimer);
        captionTimer = setTimeout(() => { caption.classList.remove('is-on'); chips[index]?.classList.remove('is-active'); }, 1400);
      }
    });
    stage.classList.add('is-live');
    $('#arena-status').textContent = 'Live';
    const sync = () => {
      toggle.innerHTML = icon(arena.running ? 'pause' : 'play', 16);
      toggle.setAttribute('aria-label', arena.running ? 'Pause the arena' : 'Play the arena');
      $('#arena-status').textContent = arena.running ? 'Live' : 'Paused';
      stage.classList.toggle('is-paused', !arena.running);
    };
    toggle.addEventListener('click', () => { arena.running ? arena.pause() : arena.play(); sync(); });
    sync();
  } catch (err) {
    console.warn('Arena unavailable', err);
    stage.classList.add('is-fallback');
    if (new URLSearchParams(location.search).has('debug')) $('.arena-fallback').textContent = `Arena error: ${err && err.message} (models loaded: ${window.__arenaDebug?.loaded ?? 'n/a'})`;
    $('#arena-status').textContent = 'Offline';
  }
}

// ---------- Header ----------
function header() {
  const bar = $('.site-header');
  const hero = $('#top');
  const io = new IntersectionObserver(([e]) => bar.classList.toggle('is-solid', !e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' });
  io.observe(hero);
}

hydrateIcons();
renderFilters();
setFilter(new URLSearchParams(location.search).get('work') || 'all', false);
renderSkills();
renderLinks();
header();
startArena();
renderHeatmap();
renderContributions();
renderWriting();
renderVideos();
$('#year').textContent = new Date().getFullYear();
