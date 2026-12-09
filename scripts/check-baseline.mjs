// Phase II R09: compare editorial provenance and relationships to the production baseline.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
const baseline = '1ca4737195b4be92e7cf30fe0763f6002f322ea1';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const original = path => git('show', baseline + ':' + path);
const ledger = JSON.parse(read('sources/editorial/refinement-ledger.json')).articles;
const expansion = JSON.parse(read('sources/editorial/expansion-ledger.json')).articles;
const canonical = JSON.parse(read('sources/master-timeline/records.json'));
const byEvent = new Map(canonical.events.map(event => [event.id, event]));
const pathFor = id => 'src/content/articles/' + id + '.md';
const list = git('ls-tree', '-r', '--name-only', baseline, 'src/content/articles/').trim().split('\n').filter(path => path.endsWith('.md'));
const current = readdirSync(new URL('../src/content/articles/', import.meta.url)).filter(name => name.endsWith('.md')).map(name => 'src/content/articles/' + name);
assert.deepEqual(current.sort(), [...list, ...Object.keys(expansion).map(pathFor)].sort(), 'Article file roster must match baseline plus registered additions');
assert.deepEqual(Object.keys(ledger).map(pathFor).sort(), list.filter(path => path !== pathFor('history-index')).sort());
assert.equal(Object.keys(ledger).length, 144);
const frontmatter = source => {
  const match = source.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  assert.ok(match, 'Missing frontmatter');
  return match[1];
};
const scalar = (source, key) => frontmatter(source).split('\n').find(line => line.startsWith(key + ':'));
const related = source => {
  const lines = frontmatter(source).split('\n');
  const start = lines.indexOf('related:');
  assert.ok(start >= 0, 'Missing relationship block');
  const targets = [];
  for (let i = start + 1; i < lines.length && /^  - /.test(lines[i]); i++) targets.push(lines[i].slice(4));
  assert.equal(targets.length, new Set(targets).size);
  return targets.sort();
};
const historicalRows = source => [...source.matchAll(/^\| ([^|\n]+) \| \[([^\]\n]+)\]\(\/Galatonia\/history\/#(event-\d{3})\) \|$/gm)].map(m => ({ date:m[1], title:m[2], id:m[3] }));
let references = 0, relationships = 0;
for (const [id, record] of Object.entries(ledger)) {
  const path = pathFor(id), before = original(path), after = read(path);
  assert.equal(record.sourcePath, path);
  assert.equal(record.baselineCommit, baseline);
  assert.equal(record.sourceBlob, git('rev-parse', baseline + ':' + path).trim(), id + ': original blob');
  const beforeRows = historicalRows(before);
  assert.deepEqual(record.historicalReferences, beforeRows, id + ': original event rows');
  for (const row of beforeRows) {
    const event = byEvent.get(row.id);
    assert.ok(event, id + ': missing event ' + row.id);
    assert.equal(row.title, event.title);
    assert.equal(row.date, event.date.label);
    references++;
  }
  assert.equal(scalar(before,'section'), scalar(after,'section'), id + ': section');
  assert.equal(scalar(before,'status'), scalar(after,'status'), id + ': internal status');
  const baselineRelated = related(before);
  const added = Object.entries(expansion).filter(([,record]) => record.related.includes(id)).map(([newId])=>newId);
  assert.deepEqual(related(after), [...baselineRelated,...added].sort(), id + ': original links plus registered additions');
  relationships += baselineRelated.length;
}
for (const [id, record] of Object.entries(expansion)) {
  assert.ok(!list.includes(pathFor(id)), id + ': addition cannot replace baseline');
  const article = read(pathFor(id));
  assert.equal(scalar(article,'section'), 'section: '+record.section);
  assert.equal(scalar(article,'status'), 'status: '+record.status);
  assert.deepEqual(related(article), [...record.related].sort());
  assert.ok(record.sources.length && record.withheld.length, id + ': missing expansion provenance');
  for (const target of record.related) assert.ok(related(read(pathFor(target))).includes(id));
}
assert.equal(references, 1347);
assert.equal(relationships, 2380);
assert.equal(canonical.events.length, 200);
assert.equal(canonical.eras.length, 15);
for (const path of ['sources/master-timeline/records.json','src/data/timeline.json','src/data/gallery.json']) {
  assert.equal(read(path), original(path), path + ': unchanged baseline bytes');
}
console.log('Verified 144 original blobs, 1347 exact historical rows, 2380 unchanged relationship references, article roster plus registered expansions, sections and statuses, and original chronology/gallery data.');
