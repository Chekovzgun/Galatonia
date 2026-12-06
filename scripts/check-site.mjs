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
const chronology = ["concordant-calendar","months-of-the-year","days-of-the-week","dating-conventions","historical-eras","elven-historical-chronology","human-historical-chronology","gnomish-historical-chronology","dwarven-historical-chronology","mermaid-historical-chronology","master-historical-chronology"];
routes.push(...[...foundational, ...peoples, ...nations, ...geography, ...chronology].map(id => 'articles/' + id + '/'));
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


// Validate the reciprocal relationship graph for all five migrated batches.
const articleIds = [...foundational, ...peoples, ...nations, ...geography, ...chronology];
assert.equal(articleIds.length, 64);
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


// Proposed calendar data must remain documentary, not active.
const calendar = JSON.parse(await readFile(new URL('../src/data/calendar.json', import.meta.url), 'utf8'));
assert.deepEqual(calendar, {configured:false, months:Array(12).fill(null), weekdays:[], epoch:null, leapRule:null, yearZero:false});
const sourceArticle = id => readFile(new URL('../src/content/articles/' + id + '.md', import.meta.url), 'utf8');
const monthSource = await sourceArticle('months-of-the-year');
const months = [...monthSource.matchAll(/^\| (\d+) \| ([A-Za-z]+) \| (\d+) \| (\d+) \|$/gm)]
  .map(([, n, name, ordinary, leap]) => [Number(n),name,Number(ordinary),Number(leap)]);
assert.equal(months.length, 12);
assert.deepEqual(months.map(m=>m[0]), Array.from({length:12}, (_,i)=>i+1));
assert.deepEqual(months.map(m=>m[1]), ['Aurelis','Vaelis','Thalen','Elaris','Sylven','Lumeris','Solanis','Avaris','Serath','Velaris','Morven','Nivaris']);
assert.deepEqual(months.map(m=>m[2]), [31,28,31,30,31,30,31,31,30,31,30,31]);
assert.deepEqual(months.map(m=>m[3]), [31,29,31,30,31,30,31,31,30,31,30,31]);
assert.equal(months.reduce((n,m)=>n+m[2],0),365);
assert.equal(months.reduce((n,m)=>n+m[3],0),366);
const weekdays = [...(await sourceArticle('days-of-the-week')).matchAll(/^\| (?:First|Second|Third|Fourth|Fifth|Sixth|Seventh) \| ([A-Za-z]+) \|$/gm)].map(m=>m[1]);
assert.deepEqual(weekdays,['Dawneday','Earthday','Forgeday','Tideday','Starday','Hearthday','Restday']);
assert.equal(weekdays.length*24,168);
assert.equal(7000+1762-1,8761);
assert.equal(1762-1127,635);
for (const id of chronology) assert.match(await sourceArticle(id), /^status: placeholder$/m);
const timeline = JSON.parse(await readFile(new URL('../src/data/timeline.json', import.meta.url),'utf8'));
assert.equal(timeline.events.length,12);
assert.deepEqual(timeline.events.map(e=>e.date.kind==='dated'?e.date.year:e.date.label),['7000 B.A.','3000 B.A.','650 B.A.','30 B.A.','2 B.A.','1 B.A.',1,567,676,761,1127,1762]);
assert.deepEqual(timeline.events.filter(e=>e.date.approximate).map(e=>e.id),['amalgamation','dwarven-emergence','loretician-empire','gunpowder']);
const master = await sourceArticle('master-historical-chronology');
assert.match(master, /Additional provisional dated developments": "17"/);
assert.equal((master.match(/^\| .* \| Provisional \|$/gm)||[]).length,13);
assert.equal((master.match(/^\| c\. \d+–\d+ B\.A\. \| .* \|$/gm)||[]).length,3);
assert.match(master,/c\. 4000 B\.A\. — Mermaid multi-pack formations/);
console.log('Verified proposed calendar arithmetic, unconfigured active calendar, unchanged dated milestones, 17 provisional developments and draft designations.');
