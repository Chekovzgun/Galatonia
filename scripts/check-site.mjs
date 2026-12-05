import { access, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const root = new URL('../dist/', import.meta.url);
const base = '/Galatonia/';
const routes = ['', 'history/', 'peoples/', 'nations/', 'geography/', 'military/', 'magic-technology/',
  'religion/', 'calendar/', 'organisations/', 'archives/', 'search/', 'articles/history-index/'];
for (const route of routes) {
  const html = await readFile(new URL(route + 'index.html', root), 'utf8');
  assert.match(html, /<h1[\s>]/);
  assert.match(html, /href="\/Galatonia\/"/);
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    assert.ok(url.startsWith(base), 'URL missing project-site base: ' + url);
    const path = url.slice(base.length).split(/[?#]/)[0];
    await access(new URL(path.endsWith('/') || !path ? path + 'index.html' : path, root));
  }
}
const article = await readFile(new URL('articles/history-index/index.html', root), 'utf8');
assert.match(article, /href="#timeline-records"/);
assert.match(article, /class="infobox article-side"/);
const search = await readFile(new URL('search/index.html', root), 'utf8');
assert.match(search, /\/Galatonia\/pagefind\/pagefind-ui\.js/);
await access(new URL('pagefind/pagefind-entry.json', root));
console.log('Verified ' + routes.length + ' static routes, project-site links, article layout and search assets.');
