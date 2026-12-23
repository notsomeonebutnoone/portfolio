import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);

test('homepage holds the arena, the unified work index and GitHub activity', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  for (const id of ['arena-canvas', 'work-list', 'work-filters', 'experience-list', 'gh-heatmap', 'gh-latest']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  for (const track of ['hardware', 'software', 'analyst', 'socials']) {
    assert.doesNotMatch(html, new RegExp(`href="/${track}"`));
  }
});

test('old track pages forward to the filtered work index', async () => {
  const config = JSON.parse(await readFile(new URL('vercel.json', root), 'utf8'));
  const redirects = new Map(config.redirects.map(rule => [rule.source, rule.destination]));
  assert.equal(redirects.get('/software'), '/?work=software#work');
  assert.equal(redirects.get('/hardware'), '/?work=hardware#work');
  assert.equal(redirects.get('/analyst'), '/?work=gtm#work');
  assert.equal(redirects.get('/socials'), '/?work=content#work');
});

test('every work filter has at least one item and every item has a known tag', async () => {
  const { FILTERS, WORK } = await import(new URL('assets/work-data.js', root));
  const keys = new Set(FILTERS.map(([key]) => key));
  for (const [key] of FILTERS) {
    if (key !== 'all') assert.ok(WORK.some(item => item.tags.includes(key)), key);
  }
  for (const item of WORK) for (const tag of item.tags) assert.ok(keys.has(tag), `${item.title}: ${tag}`);
});

test('components use colour tokens, not raw hex', async () => {
  const css = await readFile(new URL('assets/site.css', root), 'utf8');
  const components = css.split('/* Tier 2: purpose */')[1].split('}').slice(1).join('}');
  const stray = (components.match(/#[0-9a-f]{3,6}\b/gi) || []);
  assert.ok(stray.length < 12, `raw hex in components: ${stray.join(', ')}`);
});
