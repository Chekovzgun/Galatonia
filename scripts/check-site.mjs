import { access, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const root = new URL('../dist/', import.meta.url);
const base = '/Galatonia/';
const routes = ['', 'history/', 'peoples/', 'nations/', 'geography/', 'military/', 'magic-technology/',
  'religion/', 'calendar/', 'organisations/', 'archives/', 'search/', 'articles/history-index/'];
const foundational = ['galatonia', 'book-of-all-things', 'the-amalgamation',
  'racial-interpretations-of-the-amalgamation', 'pre-recorded-history', 'age-of-catastrophe',
  'aurora', 'beginning-of-recorded-history', 'age-of-gunpowder', 'galatonia-in-1762'];
const peoples = ['races-and-peoples', 'elves', 'high-elves', 'world-tree', 'humans',
  'great-human-diaspora', 'lumos', 'paradisians', 'sofogos', 'gnomes', 'dwarves',
  'ozimanthus', 'forusins', 'lekoa', 'mermaids', 'oceanic-mermaids', 'river-mermaids'];
routes.push(...[...foundational, ...peoples].map(id => 'articles/' + id + '/'));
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
const history = await readFile(new URL('history/index.html', root), 'utf8');
assert.equal((history.match(/class="event-detail"/g) || []).length, 11);
assert.match(history, /676 A\.Di\./);
assert.match(history, /c\. 1127 A\.Di\./);
const search = await readFile(new URL('search/index.html', root), 'utf8');
assert.match(search, /\/Galatonia\/pagefind\/pagefind-ui\.js/);
await access(new URL('pagefind/pagefind-entry.json', root));
console.log('Verified ' + routes.length + ' static routes, project-site links, article layout and search assets.');
