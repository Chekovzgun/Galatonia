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
const nations = ["nations-and-civilisations","daelilai","lorelei-conclaves","loretician-empire","arkos-empire","archon-sphere","misan-republic","cradle-parliament","league-of-principalities","algonian-tri-city-kingdom","dwarven-city-states","council-of-city-elders","mesomaic-matriarchy","thalassian-concord"];
const geography = ["geography-of-the-known-world","atlas-of-the-known-world","the-cradle","misantha-river","the-wall","direwolf-forests","aglecian-mountain-range","archon-territories","rukia","sodono","revitide","mesomaic-coastal-territories"];
routes.push(...[...foundational, ...peoples, ...nations, ...geography].map(id => 'articles/' + id + '/'));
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
assert.equal((history.match(/class="event-detail"/g) || []).length, 12);
assert.match(history, /c\. 567 A\.Di\./);
assert.match(history, /676 A\.Di\./);
assert.match(history, /c\. 1127 A\.Di\./);
const search = await readFile(new URL('search/index.html', root), 'utf8');
assert.match(search, /\/Galatonia\/pagefind\/pagefind-ui\.js/);
await access(new URL('pagefind/pagefind-entry.json', root));
console.log('Verified ' + routes.length + ' static routes, project-site links, article layout and search assets.');


// Validate the reciprocal relationship graph for all four migrated batches.
const articleIds = [...foundational, ...peoples, ...nations, ...geography];
assert.equal(articleIds.length, 53);
const graph = new Map();
for (const id of articleIds) {
  const source = await readFile(new URL('../src/content/articles/' + id + '.md', import.meta.url), 'utf8');
  const frontmatter = source.split('---\n')[1];
  assert.ok(frontmatter, 'Missing frontmatter: ' + id);
  const related = frontmatter.match(/^related:\n(?:  - [^\n]+\n)+/m);
  assert.ok(related, 'Missing related articles: ' + id);
  const targets = related[0].trimEnd().split('\n').slice(1).map(line => line.trim().slice(2));
  assert.equal(new Set(targets).size, targets.length, 'Duplicate related link: ' + id);
  graph.set(id, targets);
}
for (const [id, targets] of graph) {
  for (const target of targets) {
    assert.notEqual(target, id, 'Self-link: ' + id);
    assert.ok(graph.has(target), 'Unknown related article: ' + target);
    assert.ok(graph.get(target).includes(id), 'Missing reciprocal link: ' + target + ' -> ' + id);
  }
}
console.log('Verified ' + [...graph.values()].reduce((n, targets) => n + targets.length, 0) + ' reciprocal related-article references.');
