import { visualCaption } from '../src/lib/visual-captions.mjs';
import { checkInWorldCaptions } from './check-in-world-captions.mjs';
import {createHash} from 'node:crypto';
import {historicalSource} from './phase-viii-approved-snapshot.mjs';
import { access, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { presentHistoricalEvent, presentMasterBody } from '../src/lib/history-presentation.mjs';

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
const religion = ['religion-and-pantheons', 'world-tree-worship', 'gorgonian-faith', 'paradisian-pantheon', 'seleminism', 'tidal-pantheon', 'church-of-the-one-eyed-serpent'];
const magic = ['magic-and-mana', 'mana', 'incantation-magic', 'formulaic-magic', 'inked-magic', 'faith-magic', 'mana-containers', 'ley-lines'];
const technology = ['science-and-technology', 'gnomish-magi-technology', 'golems', 'aux-letter-sender', 'aux-computer', 'aux-communications-networks', 'radio-communications', 'dwarven-manufacturing-and-metallurgy', 'dwarven-railways', 'automobiles', 'powered-aviation', 'volume-engine', 'mermaid-biological-technology', 'industrial-development-and-technical-exchange'];
const military = ['military-institutions', 'archon-armed-forces', 'archon-general-headquarters', 'archon-military-ranks-and-uniforms', 'archon-infantry-doctrine', 'archon-standard-infantry-platoon', 'archon-heavy-gun-teams', 'archon-infantry-company', 'archon-company-headquarters-element', 'archon-specialist-platoon', 'archon-infantry-battalion', 'archon-battalion-headquarters-company', 'archon-combat-support-company', 'archon-logistics-company', 'archon-regiment', 'archon-division', 'archon-corps-and-field-army-headquarters', 'archon-military-communications', 'loretician-military-institutions', 'misan-military-institutions', 'gnomish-military-institutions', 'dwarven-communal-militias', 'algonian-military-institutions', 'mesomaic-military-institutions', 'thalassian-military-institutions'];
const equipment = ['military-technology-and-equipment', 'firearms-of-the-known-world', 'artillery-of-the-known-world', 'military-transport-and-mechanisation', 'archon-military-equipment', 'ka12-rica', 'ka279-raw', 'ka7-rha', 'ra9-reap', 'ka17-b-amr', 'ka350-c-tmfg', 'ka36-t-pas', 'ka48-rudmig', 'ka10-carbine', 'archon-standard-rifleman-equipment', 'loretician-firearms', 'loretician-magical-ammunition', 'loretician-artillery-and-military-magic', 'loretician-military-detection-systems', 'misan-military-equipment', 'gnomish-military-golems', 'dwarven-defensive-equipment', 'algonian-military-equipment', 'mermaid-aquatic-military-equipment'];
const expansion = JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json', import.meta.url),'utf8')).articles;
const addedArticles = Object.keys(expansion);
const figures = ['characters-and-historical-figures', 'algion'];
routes.push(...[...foundational, ...peoples, ...nations, ...geography, ...chronology, ...religion, ...magic, ...technology, ...military, ...equipment, ...figures, ...addedArticles].map(id => 'articles/' + id + '/'));
for (const route of routes) {
  const html = await readFile(new URL(route + 'index.html', root), 'utf8');
  assert.match(html, /<h1[\s>]/);
  // Shared shell: skip target, accessible navigation and progressively enabled theme control.
  assert.match(html, /href="#main"/);
  assert.match(html, /<main\b[^>]*\bid="main"[^>]*\btabindex="-1"/);
  assert.match(html, /<nav\b[^>]*aria-label="Encyclopaedia"/);
  assert.match(html, /<button\b[^>]*class="theme"[^>]*aria-label="Toggle dark reading mode"/);
  if (!route.startsWith('articles/')) {
    assert.doesNotMatch(html, /· Placeholder<\/span>|Placeholder\. Canonical articles for this section are pending\./);
  }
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
assert.equal((history.match(/class="event-detail"/g) || []).length, 200);
assert.equal((history.match(/data-era="era-\d{2}"/g) || []).length, 15);
assert.match(history, /25–5 B\.A\./);
assert.match(history, /1274–1282 A\.Di\./);
assert.match(history, /1368 A\.Di\./);
assert.match(history, /Before 7000 B\.A\./);
assert.match(history, /1762 A\.Di\./);
assert.match(history, /The Known World in 1762 A\.Di\./);
assert.doesNotMatch(history, /The Beginning of the Storyline|Earth's late 1920s|enters the storyline/);
assert.match(history, /data-chronological-view/);
for (let i=1; i<=200; i++) {
  const id = 'event-' + String(i).padStart(3, '0');
  assert.match(history, new RegExp('id="' + id + '"'));
}
const search = await readFile(new URL('search/index.html', root), 'utf8');
assert.match(search, /\/Galatonia\/pagefind\/pagefind-ui\.js/);
await access(new URL('pagefind/pagefind-entry.json', root));
console.log('Verified ' + routes.length + ' static routes, project-site links, article layout and search assets.');


// Validate the reciprocal relationship graph for all migrated batches.
const articleIds = [...foundational, ...peoples, ...nations, ...geography, ...chronology, ...religion, ...magic, ...technology, ...military, ...equipment, ...figures, ...addedArticles];
assert.equal(articleIds.length, 144 + addedArticles.length);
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


// Author-approved A.Di. calendar mechanics; no epoch weekday or retrospective leap rule inferred.
const calendar = JSON.parse(await readFile(new URL('../src/data/calendar.json', import.meta.url), 'utf8'));
const approvedMonthNames = ["Aurelis","Vaelis","Thalen","Elaris","Sylven","Lumeris","Solanis","Avaris","Serath","Velaris","Morven","Nivaris"];
const approvedMonthLengths = [31,28,31,30,31,30,31,31,30,31,30,31];
const approvedWeekdays = ["Dawneday","Earthday","Forgeday","Tideday","Starday","Hearthday","Restday"];
assert.deepEqual(calendar, {configured:true, months:approvedMonthNames.map((name,i)=>({name,days:approvedMonthLengths[i]})), weekdays:approvedWeekdays, epoch:{year:1,month:1,day:1,weekday:null}, leapRule:{every:4,offset:0,month:2,extraDays:1,exceptEvery:100,includeEvery:400,basis:'adi'}, yearZero:false,hoursPerDay:24});
const sourceArticle = id => readFile(new URL('../src/content/articles/' + id + '.md', import.meta.url), 'utf8');
const monthSource = await sourceArticle('months-of-the-year');
const months = [...monthSource.matchAll(/^\| (\d+) \| ([A-Za-z]+) \| (\d+) \| (\d+) \|$/gm)].map(([,n,name,ordinary,leap])=>[Number(n),name,Number(ordinary),Number(leap)]);
assert.equal(months.length, 12);
assert.deepEqual(months.map(m=>m[0]), Array.from({length:12}, (_,i)=>i+1));
assert.deepEqual(months.map(m=>m[1]), approvedMonthNames);
assert.deepEqual(months.map(m=>m[2]), approvedMonthLengths);
assert.equal(months.reduce((n,m)=>n+m[2],0),365);
const calendarProposalRecords = JSON.parse(await readFile(new URL('../sources/editorial/refinement-ledger.json', import.meta.url), 'utf8')).articles;
const proposalMonths = [...calendarProposalRecords['months-of-the-year'].originalProposal.matchAll(/^\| (\d+) \| ([A-Za-z]+) \| (\d+) \| (\d+) \|$/gm)].map(([,n,name,ordinary,leap])=>[Number(n),name,Number(ordinary),Number(leap)]);
assert.deepEqual(proposalMonths, months);
assert.deepEqual(proposalMonths.map(m=>m[3]), [31,29,31,30,31,30,31,31,30,31,30,31]);
assert.equal(proposalMonths.reduce((n,m)=>n+m[3],0),366);
const weekdays = [...(await sourceArticle('days-of-the-week')).matchAll(/^\| (?:First|Second|Third|Fourth|Fifth|Sixth|Seventh) \| ([A-Za-z]+) \|$/gm)].map(m=>m[1]);
assert.deepEqual(weekdays,approvedWeekdays);
assert.equal(weekdays.length*24,168);
assert.equal(7000+1762-1,8761);
assert.equal(1762-1127,635);
const canonicalChronologyArticles = ["master-historical-chronology","historical-eras","dating-conventions","elven-historical-chronology","human-historical-chronology","gnomish-historical-chronology","dwarven-historical-chronology","mermaid-historical-chronology"];
for (const id of canonicalChronologyArticles) assert.match(await sourceArticle(id), /^status: canon$/m);
for (const id of ['concordant-calendar','months-of-the-year','days-of-the-week']) assert.match(await sourceArticle(id), /^status: placeholder$/m);
const timeline = JSON.parse(await readFile(new URL('../src/data/timeline.json', import.meta.url),'utf8'));
const canonical = JSON.parse(await readFile(new URL('../sources/master-timeline/records.json', import.meta.url),'utf8'));
assert.deepEqual(timeline, canonical);
assert.equal(timeline.events.length, 200);
assert.equal(timeline.eras.length, 15);
console.log('Verified approved calendar reference, approved leap arithmetic and A.Di. year-length calculations, all 200 canonical events and 15 eras.');

const sourceText = (await Promise.all(canonical.sourceFiles.map(f => readFile(new URL('../' + f.path, import.meta.url), 'utf8'))))
  .map(s => s.trimEnd()).join('\n\n') + '\n';
const expectedMasterBody = sourceText.replace(/^# The Definitive Historical Timeline of the Amalgamated World\n\n/,'').replace(/^### ([IVXLCDM]+\. The .+)$/gm,'## $1');
const masterArticle = await sourceArticle('master-historical-chronology');
const originalFinalEvent = canonical.events.find(event => event.id === 'event-200');
assert.equal(originalFinalEvent.title, 'The Beginning of the Storyline');
assert.match(originalFinalEvent.description, /Earth's late 1920s through mid-1930s/);
assert.equal(masterArticle.slice(masterArticle.indexOf('\n---\n',4)+5), presentMasterBody(expectedMasterBody, originalFinalEvent));
assert.equal((masterArticle.match(/^### .* — /gm)||[]).length,200);
assert.equal((masterArticle.match(/^## [IVXLCDM]+\. The /gm)||[]).length,15);
const eraArticle = await sourceArticle('historical-eras');
for (const era of canonical.eras) {
  assert.ok(eraArticle.includes('| ' + era.number + '. ' + era.title + ' | ' + era.period + ' |'));
}
assert.match(await sourceArticle('dating-conventions'),/B\.A\. — Before Aurora's Disappearance/);
assert.match(await sourceArticle('dating-conventions'),/A\.Di\. — Anno Discessionis/);
assert.match(await sourceArticle('age-of-gunpowder'),/1127–1282 A\.Di\./);
assert.match(await sourceArticle('age-of-catastrophe'),/650–1 B\.A\./);
console.log('Verified full master article fidelity, fifteen canonical eras and dating conventions.');

const racialIndex = JSON.parse(await readFile(new URL('../sources/master-timeline/racial-selections.json', import.meta.url), 'utf8'));
const seenSourceEvents = new Set();
for (const [id, expectedIds] of Object.entries(racialIndex.articles)) {
  const article = await sourceArticle(id);
  const eventLinks = [...article.matchAll(/\[View event in the master timeline\]\(\/Galatonia\/history\/#(event-\d{3})\)/g)].map(m=>m[1]);
  assert.deepEqual(eventLinks, expectedIds);
  assert.equal(new Set(eventLinks).size,eventLinks.length);
  assert.equal((article.match(/^## [IVXLCDM]+\. The /gm)||[]).length,15);
  assert.equal((article.match(/^### .* — /gm)||[]).length,expectedIds.length);
  assert.equal((article.match(/^### .*provisional.*$/gim)||[]).length,0);
  for (const eventId of expectedIds) {
    const event = canonical.events.find(e=>e.id===eventId);
    assert.ok(event, 'Unknown racial chronology source event ' + eventId);
    const presented = presentHistoricalEvent(event);
    const expected = '### ' + presented.date.label + ' — ' + presented.title + '\n\n' + presented.description +
      '\n\n[View event in the master timeline](/Galatonia/history/#' + event.id + ')';
    assert.ok(article.includes(expected), id + ': source text differs for ' + event.id);
    seenSourceEvents.add(event.id);
  }
}
assert.equal(seenSourceEvents.size,200);
assert.equal(Object.keys(racialIndex.articles).length,5);
console.log('Verified exact source descriptions and dates for all five racial chronologies and union coverage of 200 canonical events.');


// Refined articles retain the original canonical mappings in non-rendered editorial records.
const refinementLedger = JSON.parse(await readFile(new URL('../sources/editorial/refinement-ledger.json', import.meta.url), 'utf8')).articles;
function historicalRows(id, article) {
  const publicRows = [...article.matchAll(/^\| ([^|\n]+) \| \[([^\]\n]+)\]\(\/Galatonia\/history\/#(event-\d{3})\) \|$/gm)];
  const record = refinementLedger[id];
  if (!record) return publicRows;
  assert.equal(record.sourcePath, 'src/content/articles/' + id + '.md');
  assert.equal(record.baselineCommit, '1ca4737195b4be92e7cf30fe0763f6002f322ea1');
  assert.match(record.sourceBlob, /^[a-f0-9]{40}$/);
  assert.ok(record.editorialRecord.trim() && record.withheld.length);
  const rows = record.historicalReferences.map(row => ['',row.date,row.title,row.id]);
  assert.equal(new Set(rows.map(row => row[3])).size, rows.length);
  for (const row of publicRows) assert.ok(rows.some(r => r[1]===row[1] && r[2]===row[2] && r[3]===row[3]));
  return rows;
}
for (const [id, expectedCount] of [['ka12-rica',5],['archon-sphere',24],['galatonia',18],['book-of-all-things',2],['the-amalgamation',4],['racial-interpretations-of-the-amalgamation',3],['pre-recorded-history',18],['age-of-catastrophe',15],['aurora',12],['beginning-of-recorded-history',0],['age-of-gunpowder',10],['galatonia-in-1762',14],['dating-conventions',0],['historical-eras',0],['master-historical-chronology',0],['elven-historical-chronology',0],['human-historical-chronology',0],['gnomish-historical-chronology',0],['dwarven-historical-chronology',0],['mermaid-historical-chronology',0],['races-and-peoples',7],['elves',14],['high-elves',9],['humans',20],['gnomes',24],['dwarves',23],['mermaids',20],['concordant-calendar',0],['months-of-the-year',0],['days-of-the-week',0],['world-tree',5],['great-human-diaspora',18],['lumos',4],['paradisians',7],['sofogos',14],['ozimanthus',4],['forusins',4],['lekoa',4],['oceanic-mermaids',27],['river-mermaids',22],['nations-and-civilisations',20],['daelilai',6],['lorelei-conclaves',6],['loretician-empire',17],['arkos-empire',11],['misan-republic',13],['cradle-parliament',19],['league-of-principalities',13],['algonian-tri-city-kingdom',14],['dwarven-city-states',23],['council-of-city-elders',10],['mesomaic-matriarchy',35],['thalassian-concord',21],['geography-of-the-known-world',9],['atlas-of-the-known-world',4],['the-cradle',20],['the-wall',11],['misantha-river',14],['direwolf-forests',3],['aglecian-mountain-range',3],['archon-territories',8],['mesomaic-coastal-territories',24],['rukia',6],['sodono',5],['revitide',5],['religion-and-pantheons',8],['world-tree-worship',7],['gorgonian-faith',5],['paradisian-pantheon',6],['seleminism',9],['tidal-pantheon',7],['church-of-the-one-eyed-serpent',9],['magic-and-mana',5],['mana',2],['incantation-magic',2],['formulaic-magic',2],['inked-magic',5],['faith-magic',5],['mana-containers',2],['ley-lines',2],['science-and-technology',14],['gnomish-magi-technology',15],['golems',11],['aux-letter-sender',10],['aux-computer',8],['aux-communications-networks',8],['radio-communications',4],['dwarven-manufacturing-and-metallurgy',10],['dwarven-railways',12],['automobiles',11],['powered-aviation',9],['volume-engine',4],['mermaid-biological-technology',16],['industrial-development-and-technical-exchange',24],['military-institutions',18],['archon-armed-forces',14],['archon-general-headquarters',9],['archon-military-ranks-and-uniforms',3],['archon-infantry-doctrine',8],['archon-standard-infantry-platoon',5],['archon-heavy-gun-teams',5],['archon-infantry-company',5],['archon-company-headquarters-element',5],['archon-specialist-platoon',5],['archon-infantry-battalion',6],['archon-battalion-headquarters-company',5],['archon-combat-support-company',5],['archon-logistics-company',6],['archon-regiment',6],['archon-division',6],['archon-corps-and-field-army-headquarters',6],['archon-military-communications',5],['loretician-military-institutions',11],['misan-military-institutions',11],['gnomish-military-institutions',5],['dwarven-communal-militias',6],['algonian-military-institutions',10],['mesomaic-military-institutions',18],['thalassian-military-institutions',18],['military-technology-and-equipment',22],['firearms-of-the-known-world',12],['artillery-of-the-known-world',17],['military-transport-and-mechanisation',17],['archon-military-equipment',12],['ka279-raw',5],['ka7-rha',5],['ra9-reap',6],['ka17-b-amr',5],['ka350-c-tmfg',6],['ka36-t-pas',5],['ka48-rudmig',5],['ka10-carbine',5],['archon-standard-rifleman-equipment',5],['loretician-firearms',9],['loretician-magical-ammunition',6],['loretician-artillery-and-military-magic',13],['loretician-military-detection-systems',7],['misan-military-equipment',12],['gnomish-military-golems',13],['dwarven-defensive-equipment',13],['algonian-military-equipment',13],['mermaid-aquatic-military-equipment',15],['characters-and-historical-figures',9],['algion',6]]) {
  assert.equal(refinementLedger[id].historicalReferences.length, expectedCount);
  const publicArticle = await sourceArticle(id);
  const html = await readFile(new URL('articles/' + id + '/index.html', root), 'utf8');
  for (const value of [publicArticle,html]) assert.doesNotMatch(value, /references and editorial scope|earlier migration summaries|recovered source material|pending independent verification|reserved for further elaboration|the author specified|storyline year|Earth's late 1920s/i);
}

// Retrospective article audit: all 53 prior lore articles have a canonical
// source reference. Every linked event row must preserve the exact source date
// and title, and no previously unconfirmed date may survive in those tables.
const auditedArticles = [...foundational, ...peoples, ...nations, ...geography];
assert.equal(auditedArticles.length,53);
let auditedReferences = 0;
for (const id of auditedArticles) {
  const article = await sourceArticle(id);
  if (!refinementLedger[id]) assert.match(article, /\/Galatonia\/articles\/master-historical-chronology\//, id);
  for (const [, date, title, eventId] of historicalRows(id, article)) {
    const event = canonical.events.find(e => e.id === eventId);
    assert.ok(event,id + ': unknown event ' + eventId);
    assert.equal(date,event.date.label,id + ': source date mismatch for ' + eventId);
    assert.equal(title,event.title,id + ': source title mismatch for ' + eventId);
    auditedReferences++;
  }
}
assert.ok(auditedReferences > 400);
assert.match(await sourceArticle('rukia'), /"Capital status": "Capital of the Algonian Tri-City Kingdom"/);
assert.match(await sourceArticle('the-wall'), /"Construction period": "25–5 B\.A\."/);
assert.match(await sourceArticle('galatonia-in-1762'), /"Historical era": "The Modern Age \(1701–1762 A\.Di\.\)"/);
assert.match(await sourceArticle('loretician-empire'), /hereditary Imperial Matriarch/);
assert.match(await sourceArticle('misan-republic'), /751–760 A\.Di\./);
assert.match(await sourceArticle('archon-sphere'), /"Established": "852 A\.Di\."/);
assert.match(await sourceArticle('thalassian-concord'), /Confluence Assembly/);
assert.match(await sourceArticle('dwarven-city-states'), /3000 B\.A\./);
assert.match(await sourceArticle('cradle-parliament'), /1476 A\.Di\./);
console.log('Verified ' + auditedReferences + ' canonical event mappings across 53 retrospective lore articles, including internal refinement records.');

// Religion migration: preserve draft status and canonical historical citations.
const religionReferenceCounts = [8, 7, 5, 6, 9, 7, 9];
let religionReferences = 0;
for (const [index, id] of religion.entries()) {
  const article = await sourceArticle(id);
  assert.match(article, /^section: religion$/m);
  assert.match(article, /^status: placeholder$/m);
  if (!refinementLedger[id]) assert.match(article, /\/Galatonia\/articles\/master-historical-chronology\//);
  let count = 0;
  for (const [, date, title, eventId] of historicalRows(id, article)) {
    const event = canonical.events.find(e => e.id === eventId);
    assert.ok(event, id + ': unknown event ' + eventId);
    assert.equal(date, event.date.label);
    assert.equal(title, event.title);
    count++;
  }
  assert.equal(count, religionReferenceCounts[index], id + ': historical reference count');
  religionReferences += count;
}
assert.equal(religionReferences, 51);
const religiousOverview = await sourceArticle('religion-and-pantheons');
for (const id of religion.slice(1)) assert.ok(religiousOverview.includes('/Galatonia/articles/' + id + '/'), 'Missing overview link: ' + id);
console.log('Verified ' + religionReferences + ' canonical event mappings across ' + religion.length + ' religion articles, draft status and overview links.');

// Magic migration: source fidelity and draft status.
const magicReferenceCounts = [5, 2, 2, 2, 5, 5, 2, 2];
let magicReferences = 0;
for (const [index, id] of magic.entries()) {
  const article = await sourceArticle(id);
  assert.match(article, /^section: magic-technology$/m);
  assert.match(article, /^status: placeholder$/m);
  if (!refinementLedger[id]) assert.match(article, /\/Galatonia\/articles\/master-historical-chronology\//);
  let count = 0;
  for (const [, date, title, eventId] of historicalRows(id, article)) {
    const event = canonical.events.find(e => e.id === eventId);
    assert.ok(event, id + ': unknown event ' + eventId);
    assert.equal(date, event.date.label);
    assert.equal(title, event.title);
    count++;
  }
  assert.equal(count, magicReferenceCounts[index], id + ': historical reference count');
  magicReferences += count;
}
assert.equal(magicReferences, 25);
const magicOverview = await sourceArticle('magic-and-mana');
for (const id of magic.slice(1)) assert.ok(magicOverview.includes('/Galatonia/articles/' + id + '/'), 'Missing magic overview link: ' + id);
assert.match(await sourceArticle('formulaic-magic'), /Developed after the Amalgamation/);
assert.match(await sourceArticle('inked-magic'), /Feeding mana into the same prepared inked word immediately recreates its effect/);
assert.match(await sourceArticle('inked-magic'), /roughly equivalent to that of Incantation Magic/);
assert.match(await sourceArticle('ley-lines'), /equivalent quantity of mana all at once/);
console.log('Verified ' + magicReferences + ' canonical event rows across ' + magic.length + ' magic articles, draft status, overview links and key mechanics.');

// Technology migration: canonical citations and editorial status.
const technologyReferenceCounts = [14, 15, 11, 10, 8, 8, 4, 10, 12, 11, 9, 4, 16, 24];
let technologyReferences = 0;
for (const [index, id] of technology.entries()) {
  const article = await sourceArticle(id);
  assert.match(article, /^section: magic-technology$/m);
  assert.match(article, /^status: placeholder$/m);
  if (!refinementLedger[id]) assert.match(article, /\/Galatonia\/articles\/master-historical-chronology\//);
  let count = 0;
  for (const [, date, title, eventId] of historicalRows(id, article)) {
    const event = canonical.events.find(e => e.id === eventId);
    assert.ok(event, id + ': unknown event ' + eventId);
    assert.equal(date, event.date.label);
    assert.equal(title, event.title);
    count++;
  }
  assert.equal(count, technologyReferenceCounts[index], id + ': historical reference count');
  technologyReferences += count;
}
assert.equal(technology.length, 14);
assert.equal(technologyReferences, 156);
// Dwarven manufacturing reconciliation: distinguish mechanical assistance from specialised smithing.
assert.match(await sourceArticle('dwarven-manufacturing-and-metallurgy'), /three arts are integral to Dwarven manufacturing/);
assert.match(await sourceArticle('dwarven-manufacturing-and-metallurgy'), /Conventional mechanical production comprises supporting stages within Dwarven manufacturing, not a separate manufacturing tradition independent of the three arts/);
assert.match(await sourceArticle('automobiles'), /machinery can perform supporting stages/);
assert.match(await sourceArticle('science-and-technology'), /These arts constitute ordinary Dwarven manufacturing practice/);
const technologyOverview = await sourceArticle('science-and-technology');
for (const id of technology.slice(1)) assert.ok(technologyOverview.includes('/Galatonia/articles/' + id + '/'), 'Missing technology overview link: ' + id);
for (const id of technology) {
  const article = await sourceArticle(id);
  const refs = historicalRows(id, article).map(m=>m[3]);
  assert.equal(refs.length, new Set(refs).size, id + ': duplicate canonical event row');
}
console.log('Verified ' + technologyReferences + ' canonical event rows across ' + technology.length + ' technology articles, draft status and overview links.');

// Military migration: source-matched history, editorial status and overview links.
const militaryReferenceCounts = [18, 14, 9, 3, 8, 5, 5, 5, 5, 5, 6, 5, 5, 6, 6, 6, 6, 5, 11, 11, 5, 6, 10, 18, 18];
let militaryReferences = 0;
const militaryOverview = await sourceArticle('military-institutions');
for (const [index, id] of military.entries()) {
  const article = await sourceArticle(id);
  assert.match(article, /^section: military$/m);
  assert.match(article, /^status: placeholder$/m);
  if (!refinementLedger[id]) assert.match(article, /\/Galatonia\/articles\/master-historical-chronology\//);
  if (index) assert.ok(militaryOverview.includes('/Galatonia/articles/' + id + '/'), 'Missing military overview link: ' + id);
  const rows = historicalRows(id, article);
  assert.equal(rows.length, militaryReferenceCounts[index], id + ': historical reference count');
  assert.equal(new Set(rows.map(m=>m[3])).size, rows.length, id + ': duplicate historical row');
  for (const [, date, title, eventId] of rows) {
    const event = canonical.events.find(e => e.id === eventId);
    assert.ok(event, id + ': unknown event ' + eventId);
    assert.equal(date, event.date.label);
    assert.equal(title, event.title);
  }
  militaryReferences += rows.length;
}
assert.equal(military.length, 25);
assert.equal(militaryReferences, 201);
console.log('Verified ' + militaryReferences + ' canonical event rows across ' + military.length + ' military articles, draft status and overview links.');

// Preserve the definitive enlisted chart rather than earlier artwork revisions.
const rankSource = await sourceArticle('archon-military-ranks-and-uniforms');
assert.ok(rankSource.includes('| Corporal | Cpl | 2 | Yes | 0 |'));
assert.ok(rankSource.includes('| Second Sergeant | 2SG | 3 | Yes | 1 |'));
assert.ok(rankSource.includes('| First Sergeant | 1SG | 3 | Yes | 2 |'));
assert.ok(rankSource.includes('| Master Sergeant | M.Sgt | 3 | Yes | 3 |'));
assert.ok(rankSource.includes('| Company Sergeant Major | CSM | 3 | Yes | 3 | Separate CSM pin worn on the tunic |'));
assert.ok(rankSource.includes('| Sergeant Major of the Army | SMA | 3 | No | 0 | Star with oak-leaf wreath |'));
assert.match(rankSource, /All enlisted chevrons point downwards/);
// Preserve the definitive commissioned officer chart supplied on 7 December 2026.
assert.ok(rankSource.includes("| Junior Officers | Second Lieutenant | 2LT | One horizontal bar |"));
assert.ok(rankSource.includes("| Junior Officers | First Lieutenant | 1LT | Two horizontal bars |"));
assert.ok(rankSource.includes("| Junior Officers | Lieutenant | LT | Three horizontal bars |"));
assert.ok(rankSource.includes("| Junior Officers | Captain | CPT | Four horizontal bars |"));
assert.ok(rankSource.includes("| Field Officers | Major | MAJ | One star |"));
assert.ok(rankSource.includes("| Field Officers | Lieutenant Colonel | LTC | Two horizontal stars |"));
assert.ok(rankSource.includes("| Field Officers | Colonel | COL | Three stars arranged in a triangle |"));
assert.ok(rankSource.includes("| General Officers | Brigadier General | BGEN | One star with oak leaves |"));
assert.ok(rankSource.includes("| General Officers | Major General | MGEN | Two horizontal stars with oak leaves |"));
assert.ok(rankSource.includes("| General Officers | Lieutenant General | LTGEN | Three stars arranged in a triangle with oak leaves |"));
assert.ok(rankSource.includes("| General Officers | General | GEN | Four stars arranged in a diamond with oak leaves |"));
assert.match(rankSource, /three grade groups/);
assert.match(rankSource, /common golden fastening button/);

// Preserve the established formal organisational level and doctrinal identity.
const infantryDoctrine = await sourceArticle('archon-infantry-doctrine');
assert.match(infantryDoctrine, /platoon constitutes the smallest formally recognised tactical unit/);
assert.match(infantryDoctrine, /two Riflemen Teams and two Heavy Gun Teams/);
assert.match(infantryDoctrine, /volume of fire and movement/);

// Verify the recovered standard platoon establishment and appointments.
const platoonSource = await sourceArticle('archon-standard-infantry-platoon');
assert.ok(platoonSource.includes('| HQ Riflemen Team | 10 | Lieutenant (LT), platoon commander |'));
assert.ok(platoonSource.includes('| Riflemen Team | 9 | Platoon Sergeant, usually First Sergeant (1SG) |'));
assert.ok(platoonSource.includes('| Senior Heavy Gun Team | 4 | Second Sergeant (2SG) |'));
assert.ok(platoonSource.includes('| Junior Heavy Gun Team | 4 | Corporal (Cpl) |'));
assert.equal([10, 9, 4, 4].reduce((sum, n) => sum + n, 0), 27);
assert.ok(platoonSource.includes('| **Total** | **27** |'));

// Verify the documented HG Team establishment.
const hgSource = await sourceArticle('archon-heavy-gun-teams');
for (const row of ['| Gunner | 1 |', '| Assistant gunner | 1 |', '| Riflemen | 2 |', '| **Total per team** | **4** |', '| Senior Heavy Gun Team | 4 | Second Sergeant (2SG) |', '| Junior Heavy Gun Team | 4 | Corporal (Cpl) |', '| **Combined establishment** | **8** |']) assert.ok(hgSource.includes(row), 'Missing HG establishment row: ' + row);
assert.equal(1 + 1 + 2, 4);
assert.equal(2 * 4, 8);

// Verify the standard company establishment, including headquarters appointments.
const infantryCompanySource = await sourceArticle('archon-infantry-company');
for (const row of ['| Headquarters Element | 1 | 32 | 32 |', '| Assault Element (standard allocation) | 2 | 27 | 54 |', '| Specialist Element | 1 | 27 | 27 |', '| Reserve Element (standard allocation) | 1 | 27 | 27 |', '| **Total** | **5** | — | **140** |', '| Company Commander | Captain (CPT) |', '| Executive Officer | Senior Lieutenant (LT) |', '| Company Sergeant Major (CSM) | Master Sergeant (M.Sgt) |']) assert.ok(infantryCompanySource.includes(row), 'Missing company establishment row: ' + row);
assert.equal(32 + 4 * 27, 140);
assert.match(infantryCompanySource, /included in the headquarters establishment and are not counted again/);

// Preserve the headquarters strength and its unresolved internal allocation.
const companyHQSource = await sourceArticle('archon-company-headquarters-element');
assert.ok(companyHQSource.includes('"Personnel": "32"'));
assert.ok(companyHQSource.includes('| **Total headquarters establishment** | | **32** |'));
assert.match(companyHQSource, /All three command appointments are included in the 32-person strength/);
assert.match(companyHQSource, /Individual strengths not verified/);
assert.match(companyHQSource, /not a confirmed team roster/);
assert.equal(32 + 4 * 27, 140);

// Verify the specialist platoon establishment and distinguish recovered consolidation.
const specialistSource = await sourceArticle('archon-specialist-platoon');
for (const row of ['| HQ Riflemen Team | 10 | Retained standard-platoon allocation |', '| Riflemen Team | 9 | Retained standard-platoon allocation |', '| First Specialist Team | 4 | Established composition |', '| Second Specialist Team | 4 | Established composition |', '| **Total** | **27** | Established strength |', '| Sapper | 1 |', '| Explosives technician | 1 |', '| Anti-armour specialist | 1 |', '| Ammunition bearer | 1 |', '| First Specialist Team leader | Second Sergeant (2SG) |', '| Second Specialist Team leader | Corporal (Cpl) |']) assert.ok(specialistSource.includes(row), 'Missing specialist establishment row: ' + row);
assert.equal(10 + 9 + 4 + 4, 27);
assert.equal([...specialistSource.matchAll(/^\| Riflemen \| 2 \|$/gm)].length, 2);
assert.match(specialistSource, /rather than a separately confirmed specialist establishment/);

// Preserve the accepted standard infantry battalion establishment.
const battalionSource = await sourceArticle('archon-infantry-battalion');
for (const row of ['| Headquarters Company | 1 | 133 | 133 |', '| Infantry Companies | 4 | 140 | 560 |', '| Combat Support Company | 1 | 231 | 231 |', '| Logistics Company | 1 | 194 | 194 |', '| **Total** | **7** | — | **1,118** |', '| Battalion Commander | Lieutenant Colonel (LTC) |', '| Executive Officer | Major (MAJ) |', '| Battalion Sergeant Major | Master Sergeant (M.Sgt) |']) assert.ok(battalionSource.includes(row), 'Missing battalion establishment row: ' + row);
assert.equal(133 + 4 * 140 + 231 + 194, 1118);
assert.match(battalionSource, /exclusion from the military personnel count/);
assert.match(battalionSource, /does not incorporate specialised armour or artillery battalions/);

// Preserve the accepted HQ company establishment and consolidation-level directorate allocation.
const battalionHQSource = await sourceArticle('archon-battalion-headquarters-company');
for (const row of ['| Command and Administration | 36 |', '| Security | 27 |', '| Communications | 30 |', '| Medical | 40 |', '| **Total** | **133** |', '| D-I | 6 |', '| D-II | 6 |', '| D-III | 8 |', '| D-IV | 6 |', '| D-V | 4 |', '| **Directorate subtotal** | **30** |']) assert.ok(battalionHQSource.includes(row), 'Missing battalion HQ row: ' + row);
assert.equal(36 + 27 + 30 + 40, 133);
assert.equal(6 + 6 + 8 + 6 + 4, 30);
assert.match(battalionHQSource, /not a confirmed individual staff roster/);
assert.match(battalionHQSource, /Seconded Faith Healers are excluded from both totals/);

// Verify the accepted combat support company total and recovered component establishment.
const combatSupportSource = await sourceArticle('archon-combat-support-company');
for (const row of ["| Headquarters Element | 29 |","| Reconnaissance Platoon | 38 |","| Light Mortar Platoon | 38 |","| Medium Mortar Platoon | 26 |","| Anti-Material Platoon | 38 |","| Field Gun Platoon | 26 |","| Combat Engineering Platoon | 36 |","| **Total** | **231** |"]) assert.ok(combatSupportSource.includes(row), 'Missing combat support row: ' + row);
assert.equal(29 + 38 + 38 + 26 + 38 + 26 + 36, 231);
assert.match(combatSupportSource, /individual component strengths remain provisional/);
assert.match(refinementLedger['archon-combat-support-company'].editorialRecord, /consolidation-level provenance/);

// Verify the accepted logistics company establishment and preserved provenance.
const logisticsSource = await sourceArticle('archon-logistics-company');
for (const row of ["| Headquarters Element | 24 |","| Supply Element | 40 |","| Transportation Element | 60 |","| Maintenance and Recovery Element | 40 |","| Mana Sustainment Element | 30 |","| **Total** | **194** |"]) assert.ok(logisticsSource.includes(row), 'Missing logistics row: ' + row);
assert.equal(24 + 40 + 60 + 40 + 30, 194);
assert.match(logisticsSource, /planning responsibilities of D-IV/);
assert.match(logisticsSource, /individual element strengths remain provisional/);
assert.match(refinementLedger['archon-logistics-company'].editorialRecord, /consolidation-level provenance/);

// Verify the typical regiment composition and preserve the limits of its establishment.
const regimentSource = await sourceArticle('archon-regiment');
for (const row of ['| Infantry Battalions | 3 |', '| Specialised Battalions | 2 |', '| **Typical battalion total** | **5** |']) assert.ok(regimentSource.includes(row), 'Missing regiment row: ' + row);
assert.equal(3 + 2, 5);
assert.match(regimentSource, /typical rather than a universal establishment/);
assert.match(regimentSource, /headquarters does not possess company status/);
assert.match(regimentSource, /No single strength applies to all complete regiments/);

// Verify the established division structure and limits of its documented establishment.
const divisionSource = await sourceArticle('archon-division');
assert.ok(divisionSource.includes('| Principal regiments | 4 |'));
assert.ok(divisionSource.includes('| Divisional Support Regiment | 1 |'));
assert.match(divisionSource, /battlefront or a wide area of operations/);
assert.match(divisionSource, /in lieu of a corps or field army/);
assert.match(divisionSource, /does not establish a fixed divisional battalion count or personnel total/);

// Preserve the higher-command institutional distinctions and unresolved establishments.
const corpsSource = await sourceArticle('archon-corps-and-field-army-headquarters');
assert.match(corpsSource, /A corps comprises multiple divisions/);
assert.match(corpsSource, /Field Army Headquarters are large institutions composed of staff appointments/);
assert.match(corpsSource, /usually housed within the existing structure of one of its constituent corps/);
assert.match(corpsSource, /personnel from General Headquarters are drafted and reassigned to Field Army positions/);
assert.match(corpsSource, /does not establish a standard number of divisions per corps/);

// Preserve Archon communications roles and their source limitations.
const militaryCommunicationsSource = await sourceArticle('archon-military-communications');
assert.ok(militaryCommunicationsSource.includes('| Conventional radio | Voice communications |'));
assert.ok(militaryCommunicationsSource.includes('| Aux systems | Written communications and administration |'));
assert.match(militaryCommunicationsSource, /Four-person Communications Team \(provisional allocation\)/);
assert.match(militaryCommunicationsSource, /30-person Communications Element/);
assert.match(refinementLedger['archon-military-communications'].withheld.join(' '), /Network separation does not independently establish encryption/);
assert.match(refinementLedger['archon-military-communications'].originalFrontmatter, /Separately inscribed networks/);

// Preserve the documented Loretician military tradition and its editorial limits.
const loreticianMilitarySource = await sourceArticle('loretician-military-institutions');
assert.match(loreticianMilitarySource, /Mage Corps in lieu of infantry mortars/);
assert.match(loreticianMilitarySource, /does not establish the absence of conventional artillery/);
assert.match(loreticianMilitarySource, /personnel establishments remains unconfirmed/);
assert.match(refinementLedger['loretician-military-institutions'].withheld.join(' '), /No Archon organisational arrangements transferred to Loreticia by analogy/);

// Preserve the documented Misan mercenary tradition and limits of institutional knowledge.
const misanMilitarySource = await sourceArticle('misan-military-institutions');
assert.match(misanMilitarySource, /Paradisian mercenary organisations as important military and political institutions/);
assert.match(misanMilitarySource, /precise division of responsibilities between government-controlled forces and contracted formations remains unestablished/);
assert.match(misanMilitarySource, /geographical overlap does not establish political or military subordination/);

const gnomishMilitarySource = await sourceArticle('gnomish-military-institutions');
assert.match(gnomishMilitarySource, /without constituting a sovereign central military authority/);
assert.match(gnomishMilitarySource, /War Bloc coordinated defensive recommendations/);

const dwarvenMilitiaSource = await sourceArticle('dwarven-communal-militias');
assert.match(dwarvenMilitiaSource, /protection of settlements and communities rather than extensive standing expeditionary armies/);
assert.match(dwarvenMilitiaSource, /without imposing absolute neutrality or prohibiting independent commercial relationships/);
assert.match(dwarvenMilitiaSource, /does not establish a central military command/);

// Preserve the documented Algonian specialised military tradition and its limits.
const algonianMilitarySource = await sourceArticle('algonian-military-institutions');
assert.match(algonianMilitarySource, /960–1040 A\.Di\./);
assert.match(algonianMilitarySource, /reconnaissance, difficult-terrain operations and independent missions/);
assert.match(algonianMilitarySource, /does not establish a common military command/);
assert.match(algonianMilitarySource, /personnel establishments and equipment allocations remain unestablished/);

// Preserve the documented Mesomaic institutions and political distinction.
const mesomaicMilitarySource = await sourceArticle('mesomaic-military-institutions');
assert.match(mesomaicMilitarySource, /Coastal Labour Legions were established in 74 A\.Di\./);
assert.match(mesomaicMilitarySource, /preceding the formal foundation of the Matriarchy/);
assert.match(mesomaicMilitarySource, /distinction between delegated military authority and ultimate political sovereignty/);
assert.match(mesomaicMilitarySource, /Doctrine of Established Waters/);
assert.match(mesomaicMilitarySource, /do not independently establish a corresponding modern military rank hierarchy/);

// Preserve Thalassian autonomy and the limits of collective authority.
const thalassianMilitarySource = await sourceArticle('thalassian-military-institutions');
assert.match(thalassianMilitarySource, /forum for negotiation rather than a sovereign military authority/);
assert.match(thalassianMilitarySource, /does not establish a central standing army, a universal mutual-defence obligation/);
assert.match(thalassianMilitarySource, /Geographical overlap does not establish political or military subordination/);
assert.match(thalassianMilitarySource, /not a verified founding date/);

assert.match(algonianMilitarySource, /centralised procurement/);

// Equipment migration: canonical references, editorial status and overview links.
const equipmentReferenceCounts = [22, 12, 17, 17, 12, 5, 5, 5, 6, 5, 6, 5, 5, 5, 5, 9, 6, 13, 7, 12, 13, 13, 13, 15];
let equipmentReferences = 0;
const equipmentOverview = await sourceArticle('military-technology-and-equipment');
for (const [index, id] of equipment.entries()) {
  const article = await sourceArticle(id);
  assert.match(article, /^section: military$/m);
  assert.match(article, /^status: placeholder$/m);
  if (!refinementLedger[id]) assert.ok(article.includes('/Galatonia/articles/master-historical-chronology/'));
  if (index) assert.ok(equipmentOverview.includes('/Galatonia/articles/' + id + '/'), 'Missing equipment overview link: ' + id);
  const rows = historicalRows(id, article);
  assert.equal(rows.length, equipmentReferenceCounts[index], id + ': historical reference count');
  assert.equal(new Set(rows.map(m=>m[3])).size, rows.length, id + ': duplicate historical row');
  for (const [, date, title, eventId] of rows) {
    const event = canonical.events.find(e => e.id === eventId);
    assert.ok(event, id + ': unknown event ' + eventId);
    assert.equal(date, event.date.label);
    assert.equal(title, event.title);
  }
  equipmentReferences += rows.length;
}
console.log('Verified ' + equipmentReferences + ' canonical event mappings across ' + equipment.length + ' equipment articles, internal status and overview links.');
assert.match(equipmentOverview, /invention of gunpowder by Gnomish inventors in 1127 A\.Di\./);
assert.match(equipmentOverview, /did not establish a sovereign Gnomish military procurement authority/);
assert.match(equipmentOverview, /Mesomaic equipment is not automatically assigned to River Mermaid Matriarchies/);

const firearmsSource = await sourceArticle('firearms-of-the-known-world');
assert.match(firearmsSource, /rather than the development of percussion caps/);
assert.match(firearmsSource, /not a universal ammunition standard/);
assert.match(firearmsSource, /Human garrisons in Mesomaic coastal territories/);

const artillerySource = await sourceArticle('artillery-of-the-known-world');
assert.match(artillerySource, /predating the invention of gunpowder/);
assert.match(artillerySource, /does not establish the absence of conventional artillery/);
assert.match(artillerySource, /[Aa] universal Gnomish artillery establishment is not established/);

const militaryTransportSource = await sourceArticle('military-transport-and-mechanisation');
assert.match(militaryTransportSource, /rather than as a specifically military invention/);
assert.match(refinementLedger['military-transport-and-mechanisation'].withheld.join(' '), /detailed internal Volume Engine proposal remains provisional/);
assert.match(militaryTransportSource, /does not establish a corresponding vehicle inventory/);

const archonEquipmentSource = await sourceArticle('archon-military-equipment');
assert.match(archonEquipmentSource, /[Pp]ersonnel establishments alone do not establish weapon quantities/);
assert.match(refinementLedger['archon-military-equipment'].withheld.join(' '), /DSR remains deferred/);
assert.match(refinementLedger['archon-military-equipment'].withheld.join(' '), /acronym expansions and styling are not independently confirmed/);

const ka12Source = await sourceArticle('ka12-rica');
assert.doesNotMatch(ka12Source, /Rudinsger|Introduction date|expansion unverified/);
assert.match(refinementLedger['ka12-rica'].editorialRecord, /expanded Ka12 designation or manufacturer attribution/);
assert.ok(refinementLedger['ka12-rica'].withheld.some(note => note.includes('Rudinsger')));
assert.match(ka12Source, /5\.56 mm calibre with a fixed seven-round magazine/);
assert.match(ka12Source, /low-magnification optical sight/);
assert.match(ka12Source, /preserving the wooden stock, reducing maintenance requirements and assisting with barrel heat management/);
assert.match(ka12Source, /principal rifle of the Riflemen Teams/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ka12-rica/'));

const ka279Source = await sourceArticle('ka279-raw');
assert.match(ka279Source, /Ka279 Rothschild Automatic Weapon/);
assert.match(ka279Source, /does not define a separate permanent specialist appointment/);
assert.match(ka279Source, /development, adoption and production dates of the Ka279 remain unknown/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ka279-raw/'));

const ka7Source = await sourceArticle('ka7-rha');
assert.match(ka7Source, /Ka7 Rothschild Heavy Automatic/);
assert.match(ka7Source, /four-person \[Archon Heavy Gun Teams\]/);
assert.match(ka7Source, /Ka7's design, adoption and introduction dates remain unknown/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ka7-rha/'));

const ra9Source = await sourceArticle('ra9-reap');
assert.match(ra9Source, /Ra9 Reusable Explosive Armour Penetration System/);
assert.match(ra9Source, /explicitly conventional and does not incorporate Inked Magic/);
assert.match(ra9Source, /invention, adoption and introduction dates of the Ra9 remain unknown/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ra9-reap/'));

const ka17Source = await sourceArticle('ka17-b-amr');
assert.match(ka17Source, /Ka17-b Rudinsger Anti-Material Rifle/);
assert.match(ka17Source, /does not incorporate Inked Magic/);
assert.match(ka17Source, /weapon's design, adoption and introduction dates remain unknown/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ka17-b-amr/'));

const ka350Source = await sourceArticle('ka350-c-tmfg');
assert.match(ka350Source, /Ka350-c Tebetlin Multi-Barrel Field Gun/);
assert.match(ka350Source, /fixed-barrel configuration/);
assert.match(refinementLedger['ka350-c-tmfg'].withheld.join(' '), /fixed-barrel configuration was expressly specified by the author/);
assert.match(ka350Source, /Personnel strength alone does not establish the quantity of equipment assigned/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ka350-c-tmfg/'));

const ka36Source = await sourceArticle('ka36-t-pas');
assert.match(ka36Source, /Ka36 Tebetlin Portable Artillery System \(T-PAS\) LIM/);
assert.match(ka36Source, /provisional attribution/);
assert.match(refinementLedger['ka36-t-pas'].withheld.join(' '), /codex-summary provenance level/);
assert.match(ka36Source, /design, adoption and introduction dates of the Ka36 remain unknown/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ka36-t-pas/'));

const ka48Source = await sourceArticle('ka48-rudmig');
assert.match(ka48Source, /Ka48 Rudinsger Medium Infantry Gun \(RUDMIG\) MIM/);
assert.match(ka48Source, /provisional attribution/);
assert.match(refinementLedger['ka48-rudmig'].withheld.join(' '), /codex-summary provenance level/);
assert.match(ka48Source, /design, adoption and introduction dates of the Ka48 remain unknown/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ka48-rudmig/'));
assert.ok(ka36Source.includes('/Galatonia/articles/ka48-rudmig/'));

const ka10Source = await sourceArticle('ka10-carbine');
assert.match(ka10Source, /Ka10 Bolt-Action Carbine/);
assert.match(ka10Source, /Ka10 is principally associated with Reconnaissance Teams/);
assert.match(refinementLedger['ka10-carbine'].editorialRecord, /Codex 22/);
assert.match(ka10Source, /design, adoption and introduction dates of the Ka10 remain unknown/);
assert.ok(archonEquipmentSource.includes('/Galatonia/articles/ka10-carbine/'));

const riflemanEquipmentSource = await sourceArticle('archon-standard-rifleman-equipment');
assert.match(riflemanEquipmentSource, /Steel helmets are standard issue/);
assert.match(refinementLedger['archon-standard-rifleman-equipment'].editorialRecord, /four-grenade \(two pairs\) wording and twelve extra strips/);
assert.match(riflemanEquipmentSource, /not part of the standard rifleman equipment/);
for (const id of equipment.slice(5, 15)) {
  assert.ok(archonEquipmentSource.includes('/Galatonia/articles/' + id + '/'), 'Archon equipment index: ' + id);
}

const loreticianFirearmsSource = await sourceArticle('loretician-firearms');
assert.match(loreticianFirearmsSource, /rather than being restricted to mages/);
assert.match(loreticianFirearmsSource, /This does not establish a universal Loretician standard/);
assert.match(loreticianFirearmsSource, /Named firearm models": "Unknown"/);

const loreticianAmmunitionSource = await sourceArticle('loretician-magical-ammunition');
assert.match(loreticianAmmunitionSource, /not a monopoly over firearms, ammunition manufacture or the magical disciplines themselves/);
assert.match(refinementLedger['loretician-magical-ammunition'].editorialRecord, /their exact wording remains unverified/);
assert.ok(loreticianFirearmsSource.includes('/Galatonia/articles/loretician-magical-ammunition/'));

const loreticianArtillerySource = await sourceArticle('loretician-artillery-and-military-magic');
assert.match(refinementLedger['loretician-artillery-and-military-magic'].editorialRecord, /artillery corps as a subset of the Mage Corps/);
assert.match(loreticianArtillerySource, /artillery corps is a subdivision of the Mage Corps/);
assert.match(loreticianArtillerySource, /in place of conventional infantry mortars/);
assert.match(loreticianArtillerySource, /conventional towed equipment/);
assert.ok(loreticianMilitarySource.includes('/Galatonia/articles/loretician-artillery-and-military-magic/'));
assert.ok(artillerySource.includes('/Galatonia/articles/loretician-artillery-and-military-magic/'));

const loreticianDetectionSource = await sourceArticle('loretician-military-detection-systems');
assert.match(loreticianDetectionSource, /Geographical mapping was the original application/);
assert.match(loreticianDetectionSource, /distinct from conventional radio-wave technology/);
assert.match(loreticianDetectionSource, /four-mage operating arrangement/);
assert.match(loreticianDetectionSource, /precise relationship with the Mage Corps remains unconfirmed/);
for (const id of equipment.slice(15, 19)) {
  assert.ok(equipmentOverview.includes('/Galatonia/articles/' + id + '/'), 'Loretician equipment index: ' + id);
}

const misanEquipmentSource = await sourceArticle('misan-military-equipment');
assert.match(misanEquipmentSource, /compact firearms, boat carbines, tracked vehicles and comparatively small self-propelled artillery/);
assert.match(misanEquipmentSource, /no single comprehensive national inventory is known/);
assert.match(refinementLedger['misan-military-equipment'].editorialRecord, /No newly recovered original conversation passage is claimed/);
assert.ok(misanMilitarySource.includes('/Galatonia/articles/misan-military-equipment/'));

const gnomishMilitaryGolemsSource = await sourceArticle('gnomish-military-golems');
assert.match(gnomishMilitaryGolemsSource, /one operator with each Golem/);
assert.match(refinementLedger['gnomish-military-golems'].withheld.join(' '), /Tracked artillery description remains a summary-level source lead/);
assert.match(gnomishMilitaryGolemsSource, /does not establish central ownership of military Golems/);
assert.ok(gnomishMilitarySource.includes('/Galatonia/articles/gnomish-military-golems/'));
assert.ok((await sourceArticle('golems')).includes('/Galatonia/articles/gnomish-military-golems/'));

const dwarvenEquipmentSource = await sourceArticle('dwarven-defensive-equipment');
assert.match(dwarvenEquipmentSource, /does not establish a separate arts-free Dwarven manufacturing tradition/);
assert.match(dwarvenEquipmentSource, /Equipment manufactured for foreign customers is not necessarily representative/);
assert.ok(dwarvenMilitiaSource.includes('/Galatonia/articles/dwarven-defensive-equipment/'));
assert.ok((await sourceArticle('dwarven-city-states')).includes('/Galatonia/articles/dwarven-defensive-equipment/'));

const algonianEquipmentSource = await sourceArticle('algonian-military-equipment');
assert.match(algonianEquipmentSource, /centralised procurement and equipment commissions/);
assert.match(refinementLedger['algonian-military-equipment'].withheld.join(' '), /Earlier assistant proposals are not independent confirmation of a classified programme/);
assert.ok(algonianMilitarySource.includes('/Galatonia/articles/algonian-military-equipment/'));
assert.ok((await sourceArticle('algonian-tri-city-kingdom')).includes('/Galatonia/articles/algonian-military-equipment/'));

const mermaidEquipmentSource = await sourceArticle('mermaid-aquatic-military-equipment');
assert.match(mermaidEquipmentSource, /centralised Mesomaic equipment tradition is not transferred to the Thalassian Concord/);
assert.match(mermaidEquipmentSource, /civilian and general transport roles must be distinguished/);
assert.ok(mesomaicMilitarySource.includes('/Galatonia/articles/mermaid-aquatic-military-equipment/'));
assert.ok(thalassianMilitarySource.includes('/Galatonia/articles/mermaid-aquatic-military-equipment/'));
assert.equal(equipment.length, 24);
for (const id of equipment.slice(1)) {
  assert.ok(equipmentOverview.includes('/Galatonia/articles/' + id + '/'), 'Complete equipment index: ' + id);
}

assert.equal(equipmentReferences, 233);
assert.equal(routes.length, 157 + addedArticles.length);
assert.equal(new Set(articleIds).size, articleIds.length);

const figuresOverview = await sourceArticle('characters-and-historical-figures');
assert.match(figuresOverview, /^section: history$/m);
assert.match(figuresOverview, /^status: placeholder$/m);
assert.ok(figuresOverview.includes('/Galatonia/articles/aurora/'));
assert.ok(figuresOverview.includes('/Galatonia/articles/algonian-tri-city-kingdom/'));
assert.match(refinementLedger['characters-and-historical-figures'].withheld.join(' '), /No sufficiently sourced contemporary character biographies have been recovered/);
assert.ok((await sourceArticle('galatonia')).includes('/Galatonia/articles/characters-and-historical-figures/'));
const figureReferenceCounts = [9, 6];
let figureReferences = 0;
for (const [index, id] of figures.entries()) {
  const source = await sourceArticle(id);
  assert.match(source, /^section: history$/m);
  assert.match(source, /^status: placeholder$/m);
  const rows = historicalRows(id, source);
  assert.equal(rows.length, figureReferenceCounts[index], id + ': historical reference count');
  assert.equal(new Set(rows.map(m => m[3])).size, rows.length);
  for (const [, date, title, eventId] of rows) {
    const event = canonical.events.find(e => e.id === eventId);
    assert.ok(event);
    assert.equal(date, event.date.label);
    assert.equal(title, event.title);
  }
  figureReferences += rows.length;
}
console.log('Verified ' + figureReferences + ' canonical event rows across ' + figures.length + ' new historical figures articles.');

// FIG002 is an existing article review, not a new article or new historical-row count.
const reviewedAuroraSource = await sourceArticle('aurora');
assert.match(reviewedAuroraSource, /^section: history$/m);
assert.match(reviewedAuroraSource, /^status: placeholder$/m);
assert.match(reviewedAuroraSource, /of 45 B\.A\. preceded the formation of Aurora's alliance/);
assert.match(reviewedAuroraSource, /Its circumstances and her subsequent fate remain unknown/);
assert.ok(reviewedAuroraSource.includes('/Galatonia/articles/characters-and-historical-figures/'));
const auroraReviewRows = historicalRows('aurora', reviewedAuroraSource);
assert.equal(auroraReviewRows.length, 12);
assert.equal(new Set(auroraReviewRows.map(m => m[3])).size, 12);
for (const [, date, title, eventId] of auroraReviewRows) {
  const event = canonical.events.find(e => e.id === eventId);
  assert.ok(event);
  assert.equal(date, event.date.label);
  assert.equal(title, event.title);
}
console.log('Reviewed Aurora: 12 existing canonical historical references preserved; no duplicate article or route.');

const algionSource = await sourceArticle('algion');
assert.match(algionSource, /In 719 A\.Di\., Algion established the Algonian Tri-City Kingdom/);
assert.match(algionSource, /Algion's personal responsibility for later policies and his role during this period remain unconfirmed/);
assert.ok(figuresOverview.includes('/Galatonia/articles/algion/'));
assert.ok((await sourceArticle('algonian-tri-city-kingdom')).includes('/Galatonia/articles/algion/'));
assert.ok((await sourceArticle('league-of-principalities')).includes('/Galatonia/articles/algion/'));
assert.equal(figures.length, 2);
assert.equal(figureReferences, 15);


// Batch 12 — verify archive collection links in both directions.
const visualCollections = JSON.parse(await readFile(new URL('../src/data/visual-collections.json', import.meta.url), 'utf8'));
const visualGallery = JSON.parse(await readFile(new URL('../src/data/gallery.json', import.meta.url), 'utf8'));
const archivePage = await readFile(new URL('archives/index.html', root), 'utf8');
assert.equal(visualCollections.length, 5);
assert.equal(new Set(visualCollections.map(c => c.id)).size, visualCollections.length);
let visualLinks = 0;
for (const collection of visualCollections) {
  assert.match(collection.id, /^[a-z0-9-]+$/);
  assert.ok(collection.title.trim() && collection.description.trim());
  assert.ok(collection.articles.length);
  assert.equal(new Set(collection.articles).size, collection.articles.length);
  assert.ok(archivePage.includes('id="collection-' + collection.id + '"'));
  for (const id of collection.articles) {
    assert.ok(articleIds.includes(id), 'Unknown visual collection article: ' + id);
    assert.ok(archivePage.includes('href="' + base + 'articles/' + id + '/"'));
    const html = await readFile(new URL('articles/' + id + '/index.html', root), 'utf8');
    assert.ok(html.includes('href="' + base + 'archives/#collection-' + collection.id + '"'), 'Missing visual archive backlink: ' + id);
    visualLinks++;
  }
}
assert.equal(visualLinks, 17);
for (const id of articleIds.filter(id => !visualCollections.some(c => c.articles.includes(id)))) {
  const html = await readFile(new URL('articles/' + id + '/index.html', root), 'utf8');
  assert.ok(!html.includes('id="visual-references-heading"'), 'Unexpected visual references section: ' + id);
}
if (!visualGallery.length) {
  assert.ok(!archivePage.includes('class="gallery"'), 'Empty visual gallery must not render image frames');
  assert.ok(!archivePage.includes('awaiting recovery and verification'), 'Public archive must not expose editorial recovery status');
} else {
  for (const image of visualGallery) {
    assert.ok(image.src && image.alt?.trim() && image.caption?.trim());
    assert.ok(archivePage.includes('src="' + base + image.src.replace(/^\/+/, '') + '"'));
    if (image.article) assert.ok(articleIds.includes(image.article));
  }
}
console.log('Verified ' + visualCollections.length + ' visual collections, ' + visualLinks + ' bidirectional article associations and ' + visualGallery.length + ' published gallery images.');


// Phase II: protect contrast of the solid design tokens in both reading modes.
// This is a palette check, not a substitute for browser-based accessibility testing.
const designCss = await readFile(new URL('../src/styles/site.css', import.meta.url), 'utf8');
const palette = selector => Object.assign({}, ...Array.from(designCss.matchAll(selector), m =>
  Object.fromEntries(Array.from(m[1].matchAll(/--([\w-]+):\s*(#[\da-f]{6})\s*;/gi), t => [t[1], t[2]]))));
const lightPalette = palette(/:root\s*\{([^}]+)\}/g);
const darkPalette = {...lightPalette, ...palette(/:root\[data-theme=dark\]\s*\{([^}]+)\}/g)};
function luminance(hex) {
  assert.match(hex, /^#[\da-f]{6}$/i);
  const [r, g, b] = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b;
}
for (const [mode, colours] of Object.entries({light: lightPalette, dark: darkPalette})) {
  for (const [fg, bg, min] of [
    ...['ink', 'muted', 'accent'].flatMap(fg => ['surface', 'paper', 'tint'].map(bg => [fg,bg,4.5])),
    ['on-accent','accent',4.5], ['binding-ink','binding',4.5], ['binding-line','binding',3]
  ]) {
    const [hi, lo] = [luminance(colours[fg]), luminance(colours[bg])].sort((a,b) => b-a);
    assert.ok((hi+.05)/(lo+.05) >= min, mode + ' palette contrast: ' + fg + ' / ' + bg);
  }
}
console.log('Verified light and dark reading palette contrast and shared shell accessibility markers.');


// Phase II homepage: preserve a navigable, content-bearing portal without new routes.
const homePortal = await readFile(new URL('index.html', root), 'utf8');
for (const heading of ['featured-heading','spotlight-heading','facts-heading','peoples-heading','browse-heading']) {
  assert.ok(homePortal.includes('id="' + heading + '"'), 'Missing homepage portal heading: ' + heading);
}
for (const id of ['the-amalgamation','age-of-catastrophe','aurora','age-of-gunpowder','elves','humans','gnomes','dwarves','mermaids']) {
  assert.ok(articleIds.includes(id));
  assert.ok(homePortal.includes('href="' + base + 'articles/' + id + '/"'), 'Missing homepage article link: ' + id);
}
assert.ok(homePortal.includes('href="' + base + 'search/"'));
assert.match(homePortal, /approximately seven millennia before recorded history/i);
assert.match(homePortal, /1127 A\.Di\./);
assert.doesNotMatch(homePortal, /editorial placeholder|awaiting recovery and verification|fictional calendar/i);
console.log('Verified homepage portal sections and canonical featured article links.');


// Phase II shared article template: reading order and navigable contents.
for (const id of [...articleIds, 'history-index']) {
  const html = await readFile(new URL('articles/' + id + '/index.html', root), 'utf8');
  const title = html.indexOf('class="article-top"');
  const lead = html.indexOf('class="article-lead"');
  const body = html.indexOf('class="article-body"');
  assert.ok(title >= 0 && lead > title && body > lead, 'Article reading order: ' + id);
  const contentsNav = html.match(/<nav\b[^>]*class="toc article-contents"[^>]*>([\s\S]*?)<\/nav>/);
  if (contentsNav) {
    const disclosure = contentsNav[1].match(/<details\b[^>]*>/);
    assert.ok(disclosure, 'Missing contents disclosure: ' + id);
    const anchors = [...contentsNav[1].matchAll(/href="#([^"]+)"/g)];
    assert.ok(anchors.length > 0, 'Empty contents: ' + id);
    assert.equal(/\bopen\b/.test(disclosure[0]), anchors.length <= 12, 'Contents default state: ' + id);
    assert.ok(contentsNav[1].includes('>Contents (' + anchors.length + ')</summary>'), 'Contents heading count: ' + id);
    assert.match(contentsNav[1], /<summary\b[^>]*id="contents-heading"/);
    assert.ok(contentsNav.index > lead && contentsNav.index < body, 'Contents placement: ' + id);
    for (const [, anchor] of contentsNav[1].matchAll(/href="#([^"]+)"/g)) {
      assert.ok(html.includes('id="' + anchor + '"'), 'Broken contents link: ' + id + '#' + anchor);
    }
  }
  const side = html.indexOf('class="infobox article-side"');
  if (side >= 0) {
    assert.ok(side > lead && side < body, 'Fact panel placement: ' + id);
    if (contentsNav) assert.ok(side > contentsNav.index, 'Contents must precede fact panel in reading order: ' + id);
    assert.match(html, /<h2\b[^>]*id="article-facts"/);
  }
  assert.doesNotMatch(html, /Editorial placeholder\. Canonical details are pending\./);
}
console.log('Verified shared article reading order, length-aware collapsible contents, heading counts, anchor targets and fact panels.');

const refinedArchon = await sourceArticle('archon-sphere');
assert.match(refinedArchon, /representatives of Elves, Humans, Dwarves and Gnomes/);
assert.match(refinedArchon, /held exclusively by a female High Elf/);
assert.match(refinedArchon, /843–851 A\.Di\./);
assert.match(refinedArchon, /851 A\.Di\. abolished formal racial caste privileges/);
assert.match(refinedArchon, /1274–1282 A\.Di\./);
assert.match(refinedArchon, /1612–1620 A\.Di\./);
assert.match(refinedArchon, /910 years/);
console.log('Verified pilot article canon and preserved internal provenance.');

// Foundational cohort: preserve chronology where it is intrinsically useful.
for (const [id, count] of [['pre-recorded-history',18],['age-of-catastrophe',15]]) {
  const source = await sourceArticle(id);
  const rows = [...source.matchAll(/^\| ([^|\n]+) \| \[([^\]\n]+)\]\(\/Galatonia\/history\/#(event-\d{3})\) \|$/gm)];
  assert.equal(rows.length, count);
  assert.deepEqual(rows.map(row => row[3]), refinementLedger[id].historicalReferences.map(row => row.id));
}
assert.match(await sourceArticle('book-of-all-things'), /The cause of the Closing remains unknown/);
assert.match(await sourceArticle('the-amalgamation'), /c\. 7000 B\.A\./);
assert.match(await sourceArticle('pre-recorded-history'), /no intervening year zero between 1 B\.A\. and 1 A\.Di\./);
assert.match(await sourceArticle('age-of-catastrophe'), /The Great Peace closes the Age of Catastrophe in 1 B\.A\./);
assert.doesNotMatch(await sourceArticle('galatonia'), /storyline begins|Reference year/);
console.log('Verified foundational cohort historical mappings and retained period chronologies.');

// Foundational cohort II: preserve historical chronology and dating without development framing.
const gunpowderPeriodRows = [...(await sourceArticle('age-of-gunpowder')).matchAll(/^\| ([^|\n]+) \| \[([^\]\n]+)\]\(\/Galatonia\/history\/#(event-\d{3})\) \|$/gm)];
assert.deepEqual(gunpowderPeriodRows.map(row => row[3]), refinementLedger['age-of-gunpowder'].historicalReferences.map(row => row.id));
assert.equal(gunpowderPeriodRows.length, 10);
const recordedHistorySource = await sourceArticle('beginning-of-recorded-history');
assert.match(recordedHistorySource, /1–310 A\.Di\./);
assert.match(recordedHistorySource, /There is no year zero/);
assert.match(recordedHistorySource, /The date of her disappearance is 1 Aurelis, 1 A\.Di\./);
const datingSource = await sourceArticle('dating-conventions');
assert.match(datingSource, /add the two year numbers and subtract one/);
assert.match(datingSource, /8,761 years/);
assert.match(datingSource, /There is no year zero/);
const world1762 = await sourceArticle('galatonia-in-1762');
assert.match(world1762, /^title: "The Known World in 1762 A\.Di\."$/m);
assert.match(world1762, /Lumos, Paradisians and Sofogos are Human ethnocultural identities, not sovereign states/);
for (const id of ['aurora','beginning-of-recorded-history','age-of-gunpowder','galatonia-in-1762','dating-conventions','historical-eras']) {
  assert.doesNotMatch(await sourceArticle(id), /storyline|Earth's late 1920s|source-era listing|recovered source material|editorial summaries/i);
}
console.log('Verified foundational cohort II chronology, historical uncertainty and dating conventions.');

// Preserve the underlying chronology while isolating the single non-diegetic final event presentation.
assert.deepEqual(refinementLedger['master-historical-chronology'].chronologyEventIds, canonical.events.map(event => event.id));
for (const [id, ids] of Object.entries(racialIndex.articles)) {
  assert.deepEqual(refinementLedger[id].chronologyEventIds, ids);
}
const finalPresentation = presentHistoricalEvent(originalFinalEvent);
assert.equal(finalPresentation.title, 'The Known World in 1762 A.Di.');
assert.equal(finalPresentation.id, originalFinalEvent.id);
assert.deepEqual(finalPresentation.date, originalFinalEvent.date);
assert.equal(finalPresentation.era, originalFinalEvent.era);
for (const event of canonical.events.filter(e => e.id !== 'event-200')) assert.deepEqual(presentHistoricalEvent(event), event);
for (const id of ['master-historical-chronology', ...Object.keys(racialIndex.articles), 'history-index']) {
  const html = await readFile(new URL('articles/' + id + '/index.html', root), 'utf8');
  assert.doesNotMatch(html, /Source and editorial scope|editorial relevance decision|Consolidated historical canon|Earth's late 1920s|The Beginning of the Storyline|enters the storyline|author's master chronology/i);
}
console.log('Verified unchanged canonical records, chronology selections and reader-facing historical presentation.');

// R05 principal peoples: preserve established distinctions and non-rendered provenance.
for (const id of ["races-and-peoples","elves","high-elves","humans","gnomes","dwarves","mermaids"]) {
  const article = await sourceArticle(id);
  assert.doesNotMatch(article, /## Canonical historical reference|as the encyclopaedia expands|contemporary setting|not specified in this article|not assigned here|reserved for dedicated articles|reserved for separate articles/i);
  assert.match(article, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('races-and-peoples'), /ethnocultural rather than sovereign national classifications/);
assert.match(await sourceArticle('elves'), /approximately one hundred years/);
assert.match(await sourceArticle('high-elves'), /approximately one thousand years/);
assert.match(await sourceArticle('humans'), /ethnocultural identities, not sovereign nations/);
assert.match(await sourceArticle('gnomes'), /forty to sixty years/);
assert.match(await sourceArticle('dwarves'), /Specialised stages require qualified smiths/);
assert.match(await sourceArticle('mermaids'), /They are not separate species/);
console.log('Verified R05 principal peoples distinctions and preserved internal mappings.');

// Approved calendar presentation and retained provenance.
for (const id of ["concordant-calendar","months-of-the-year","days-of-the-week"]) {
 const article = await sourceArticle(id);
 const html = await readFile(new URL('articles/' + id + '/index.html', root), 'utf8');
 for (const value of [article,html]) assert.doesNotMatch(value, /proposed calendar|calendar proposal|pending confirmation|editorial review|further worldbuilding|references and editorial notes|encyclopaedia implementation/i);
 assert.match(refinementLedger[id].approvalRecord, /Just take the proposals for the calendar as canon/);
 assert.ok(refinementLedger[id].originalProposal.includes('## References and editorial notes'));
}
const calendarPage = await readFile(new URL('calendar/index.html',root),'utf8');
assert.match(calendarPage, /data-calendar-year/);
assert.match(calendarPage, /data-calendar-days/);
assert.match(calendarPage, /1 Aurelis, 1 A\.Di\./);
for (const name of [...approvedMonthNames,...approvedWeekdays]) assert.ok(calendarPage.includes(name));
assert.doesNotMatch(calendarPage, /First weekday<\/th>/);
console.log('Verified canonical A.Di. year-length calculator without unsupported weekday calculations.');

// R05 cultural identities: retain distinguishing lore and provenance.
for (const id of ["world-tree","great-human-diaspora","lumos","paradisians","sofogos"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Canonical historical reference|available project context|available material|available lore|reserved for dedicated|reserved for further|not established here|not assigned in this article|in-world stigma|contemporary setting|as established in the definitive chronology|## Unresolved details/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('world-tree'), /Approaching 100 years/);
assert.match(await sourceArticle('great-human-diaspora'), /ethnocultural identities, not sovereign nations/);
assert.match(await sourceArticle('lumos'), /ethnocultural group, not an independent state/);
assert.match(await sourceArticle('paradisians'), /not universal racial abilities/);
assert.match(await sourceArticle('sofogos'), /ethnocultural community rather than a sovereign nation/);
console.log('Verified R05 cultural identities and retained historical mappings.');

// R05 Dwarven and Mermaid peoples: preserve established distinctions and reference mappings.
for (const id of ["ozimanthus","forusins","lekoa","oceanic-mermaids","river-mermaids"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Canonical historical reference|references and editorial scope|reserved for the dedicated|reserved for further|not established here|contemporary setting/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('ozimanthus'), /Functional runic inscriptions require direct qualified Dwarven involvement/);
assert.match(await sourceArticle('forusins'), /finite mana capacity/);
assert.match(await sourceArticle('lekoa'), /cannot be reduced entirely to written formulas/);
assert.match(await sourceArticle('oceanic-mermaids'), /318 A\.Di\./);
assert.match(await sourceArticle('river-mermaids'), /recognised in 1 B\.A\./);
assert.doesNotMatch(await sourceArticle('river-mermaids'), /\n\n\| --- \| --- \|\n\n/);
console.log('Verified Dwarven and Mermaid peoples distinctions and retained historical mappings.');

// R05 early political history: preserve political distinctions, dates and original references.
for (const id of ["nations-and-civilisations","daelilai","lorelei-conclaves","loretician-empire","arkos-empire"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Canonical historical reference|references and editorial scope|reserved for further|reserved for dedicated|available material|contemporary setting|historical verification/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
for (const id of ['daelilai','lorelei-conclaves','loretician-empire','arkos-empire']) assert.match(await sourceArticle(id), /## Historical overview\n\n\| (?:Period|Date) \| (?:Development|Event) \|\n\| --- \| --- \|/);
assert.match(await sourceArticle('nations-and-civilisations'), /Eight principal entities or groups of entities/);
assert.match(await sourceArticle('daelilai'), /external aggression and internal conflict/);
assert.match(await sourceArticle('lorelei-conclaves'), /hereditary imperial government/);
assert.match(await sourceArticle('loretician-empire'), /hereditary Imperial Matriarch/);
assert.match(await sourceArticle('arkos-empire'), /843–851 A\.Di\./);
assert.match(await sourceArticle('arkos-empire'), /852 A\.Di\./);
console.log('Verified R05 early political history and retained historical mappings.');

// R05 continental institutions: retain distinct forms of government and provenance.
for (const id of ["misan-republic","cradle-parliament","league-of-principalities","algonian-tri-city-kingdom"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Canonical historical reference|references and editorial scope|reserved for further|reserved for dedicated|available material|earlier drafts?|earlier geographical draft|working geography|source verification|dedicated equipment reference|dedicated historical biography/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('misan-republic'), /population votes to determine which political party governs/);
assert.match(await sourceArticle('misan-republic'), /does not, by itself, establish political subordination/);
assert.match(await sourceArticle('cradle-parliament'), /individual communities retain the ability to reject a proposal/);
assert.match(await sourceArticle('cradle-parliament'), /not a conventional sovereign nation-state/);
assert.match(await sourceArticle('league-of-principalities'), /Principality of Princes/);
assert.match(await sourceArticle('algonian-tri-city-kingdom'), /Rukia, Sodono and Revitide/);
assert.match(await sourceArticle('algonian-tri-city-kingdom'), /719 A\.Di\./);
console.log('Verified continental institutional distinctions and historical mappings.');

// R05 Dwarven and Mermaid political institutions: preserve distinct governance and provenance.
for (const id of ["dwarven-city-states","council-of-city-elders","mesomaic-matriarchy","thalassian-concord"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Canonical historical reference|references and editorial scope|reserved for further|reserved for dedicated|available historical material|working historical chronology|source verification|subject to further historical documentation|remains unverified/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('dwarven-city-states'), /Individual city-states retain their independence/);
assert.match(await sourceArticle('council-of-city-elders'), /Voluntary attendance must therefore be distinguished from optional compliance/);
assert.match(await sourceArticle('mesomaic-matriarchy'), /A two-thirds majority is required/);
assert.match(await sourceArticle('mesomaic-matriarchy'), /342 A\.Di\./);
assert.match(await sourceArticle('thalassian-concord'), /not a sovereign authority and cannot impose a collective settlement/);
assert.match(await sourceArticle('thalassian-concord'), /Formal diplomatic recognition occurred at the \[Great Peace\]/);
console.log('Verified Dwarven and Mermaid political institutions and historical mappings.');

// R05 geography: preserve relative positions, regional scope and unconfigured map.
for (const id of ["geography-of-the-known-world","atlas-of-the-known-world","the-cradle","the-wall","misantha-river"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Canonical historical reference|references and editorial scope|reserved for further|earlier editorial drafts|working historical chronology|source verification|subject to further documentation|master image not yet available|proposed digital atlas|contemporary setting|relevant to the storyline/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('geography-of-the-known-world'), /does not constitute the entirety of the planet/);
assert.match(await sourceArticle('atlas-of-the-known-world'), /The continent extends beyond the Wall into the demonic territories/);
assert.match(await sourceArticle('atlas-of-the-known-world'), /Grey waterways/);
assert.match(await sourceArticle('atlas-of-the-known-world'), /Gold crosses/);
assert.match(await sourceArticle('the-cradle'), /not constitute a conventional sovereign nation-state|constitutes a conventional sovereign nation-state/);
assert.match(await sourceArticle('the-wall'), /does not extend across the entirety of the continent/);
assert.match(await sourceArticle('misantha-river'), /does not establish exclusive political authority/);
assert.deepEqual(JSON.parse(await readFile(new URL('../src/data/atlas.json', import.meta.url), 'utf8')), {map:null,markers:[]});
console.log('Verified geographical distinctions, retained reference mappings and unconfigured atlas.');

// R05 regional geography: preserve historical relationships and map constraints.
for (const id of ["direwolf-forests","aglecian-mountain-range","archon-territories","mesomaic-coastal-territories"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Canonical historical reference|references and editorial scope|reserved for further|reserved for dedicated|worldbuilding|subject to verification|must conform to the authoritative/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
for (const id of ['direwolf-forests','aglecian-mountain-range']) assert.match(await sourceArticle(id), /491–540 A\.Di\./);
assert.match(await sourceArticle('archon-territories'), /does not extend along the entire eastern boundary/);
assert.match(await sourceArticle('archon-territories'), /mainland coastal possessions south of the Archon Territories/);
assert.match(await sourceArticle('mesomaic-coastal-territories'), /defensive buffer zones/);
assert.match(await sourceArticle('mesomaic-coastal-territories'), /676 A\.Di\./);
console.log('Verified regional geography distinctions and preserved historical mappings.');

// R05 Algonian cities: confirmed geography and distinct capital and settlement dates.
for (const id of ['rukia','sodono','revitide']) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Canonical historical reference|references and editorial scope|working geography|integration audit|middle hill|middle position|central hill|remaining hills|worldbuilding|master chronology/i);
 assert.match(source, /Fortified hilltop city/);
 assert.match(source, /719 A\.Di\./);
 assert.match(source, /\/Galatonia\/history\/#event-104/);
}
assert.match(await sourceArticle('rukia'), /holy city of Selemina/);
assert.match(await sourceArticle('rukia'), /rather than a known date for Rukia's original foundation/);
console.log('Verified Algonian city distinctions and preserved historical mappings.');

// R06 religious traditions: preserve doctrine and distinguish divine powers from other magic.
for (const id of ["religion-and-pantheons","world-tree-worship","gorgonian-faith","paradisian-pantheon"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Historical reference|references and editorial scope|existing lore|reviewed material|reviewed sources|original magic discussion|original account|source material|definitive historical chronology/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('world-tree-worship'), /one thousand years/);
assert.match(await sourceArticle('gorgonian-faith'), /Expansion of intellectual capabilities/);
assert.match(await sourceArticle('gorgonian-faith'), /Acceleration of Human processes/);
for (const row of ['| Urdat | Eagle | Freedom |','| Roson | Snake | Fortune |','| Samithia | Boar | War |']) assert.ok((await sourceArticle('paradisian-pantheon')).includes(row));
console.log('Verified religious traditions and preserved canonical reference mappings.');

// R06 remaining religion: preserve divine capabilities, personal devotion and unresolved origins.
for (const id of ["seleminism","tidal-pantheon","church-of-the-one-eyed-serpent"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Historical reference|references and editorial scope|available lore|available material|available sources|reviewed material|reviewed sources|recovered user-authored|original discussion|existing lore|existing Algonian article|definitive historical chronology|subjects for further documentation/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('seleminism'), /strengthen courage, will and belief among allies within an affected area/);
assert.match(await sourceArticle('seleminism'), /continued prayer and concentration/);
assert.match(await sourceArticle('seleminism'), /distinct from the underlying cosmological account/);
assert.match(await sourceArticle('tidal-pantheon'), /no less religious than a Mermaid who regards planting coral reefs/);
assert.match(await sourceArticle('tidal-pantheon'), /1042 A\.Di\./);
assert.match(await sourceArticle('church-of-the-one-eyed-serpent'), /without apparent previous exposure/);
assert.match(await sourceArticle('church-of-the-one-eyed-serpent'), /The exact date of the deity's appearance remains unknown/);
assert.match(await sourceArticle('church-of-the-one-eyed-serpent'), /not established to be identical to the One-Eyed Serpent/);
console.log('Verified remaining religious traditions and all religion reference mappings.');

// R06 foundational magical mechanics and historical provenance.
for (const id of ["magic-and-mana","mana","incantation-magic","formulaic-magic"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Historical reference|references and editorial scope|available material|available accounts|reviewed material|reviewed sources|recovered source|recovered account|original statement|source inventory|definitive historical chronology|definitive chronology/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('mana'), /finite but renewable/);
assert.match(await sourceArticle('mana'), /Death in cases of sufficiently severe depletion/);
assert.match(await sourceArticle('mana'), /equivalent quantity of mana all at once/);
assert.ok((await sourceArticle('incantation-magic')).includes("| ful'do velia foruiso | Fireball |"));
assert.match(await sourceArticle('formulaic-magic'), /Personal mana expenditure is not eliminated/);
assert.match(await sourceArticle('formulaic-magic'), /Less taxing in this example/);
assert.match(await sourceArticle('formulaic-magic'), /Considerably more complex/);
console.log('Verified foundational magical mechanics and canonical historical mappings.');

// R06 remaining magical disciplines and mana infrastructure.
for (const id of ["inked-magic","faith-magic","mana-containers","ley-lines"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Historical reference|references and editorial scope|available material|available accounts|reviewed material|reviewed sources|recovered source|recovered account|source inventory|definitive historical chronology|definitive chronology/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('inked-magic'), /Feeding mana into the same prepared inked word immediately recreates its effect/);
assert.match(await sourceArticle('inked-magic'), /distinct historical origins and technical practices/);
assert.match(await sourceArticle('faith-magic'), /conduits for the power of surviving deities/);
assert.match(await sourceArticle('faith-magic'), /Continued prayer and concentration are required/);
assert.match(await sourceArticle('mana-containers'), /Fastest method; usually involves multiple mages/);
assert.match(await sourceArticle('mana-containers'), /most popular method/);
assert.match(await sourceArticle('ley-lines'), /equivalent quantity of mana all at once/);
assert.match(await sourceArticle('ley-lines'), /economically impractical/);
console.log('Verified remaining magical mechanics and canonical historical mappings.');

// R06 technology foundations and Gnomish engineering.
for (const id of ["science-and-technology","gnomish-magi-technology","golems","aux-letter-sender"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Historical reference|references and editorial scope|reviewed material|reviewed sources|recovered source|recovered account|recovered technology|source inventory|definitive historical chronology|definitive chronology|earlier project summaries|source limits|provisional status|Earth's late/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.doesNotMatch(await sourceArticle('science-and-technology'), /Earth technology/);
assert.match(await sourceArticle('science-and-technology'), /cannot replace specialised smithing/);
assert.match(await sourceArticle('gnomish-magi-technology'), /engineering tradition rather than a fifth magical discipline/);
assert.match(await sourceArticle('golems'), /one operator to each Golem/);
assert.match(await sourceArticle('golems'), /mana receiver is distinct from the internal mana containers/);
assert.match(await sourceArticle('aux-letter-sender'), /two pieces of paper connected by a magical device/);
assert.match(await sourceArticle('aux-letter-sender'), /260–340 A\.Di\./);
console.log('Verified technology foundations, Gnomish engineering and canonical historical mappings.');

// R06 communication systems and Dwarven manufacturing.
for (const id of ["aux-computer","aux-communications-networks","radio-communications","dwarven-manufacturing-and-metallurgy"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Historical reference|references and editorial scope|earlier project summaries|recovered (technology|discussion|source|user)|source inventory|reviewed material|available sources|available material|definitive chronology|definitive historical chronology|summary-level description|Earth computing|Earth's late/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('aux-computer'), /\| Independent retention \|/);
assert.match(await sourceArticle('aux-computer'), /\| Computation \|/);
assert.match(await sourceArticle('aux-communications-networks'), /written and administrative communications, distinct from conventional voice radio/);
assert.match(refinementLedger['aux-computer'].originalFrontmatter, /Metal table and fixed paper/);
assert.match(refinementLedger['aux-communications-networks'].originalFrontmatter, /Ordinary networks unencrypted by default/);
for (const term of ['universal keys','relay stations','handshake','data centres','vibration interfering with ink']) assert.ok(refinementLedger['aux-communications-networks'].withheld.join(' ').includes(term));
assert.match(await sourceArticle('radio-communications'), /mana-powered radio is economically infeasible/);
assert.match(await sourceArticle('radio-communications'), /1641 and 1665 A\.Di\./);
assert.match(await sourceArticle('dwarven-manufacturing-and-metallurgy'), /Only a Dwarf can exercise the specialised ability/);
console.log('Verified communication distinctions, retained provisional Aux specifications and Dwarven manufacturing principles.');

// R06 transport and propulsion: preserve canonical milestones and approved mechanics.
for (const id of ["dwarven-railways","automobiles","powered-aviation","volume-engine"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /## Historical reference|references and editorial scope|recovered (technology|discussion|source|user|Explore|Dwarven|statements|material)|source inventory|reviewed material|reviewed sources|available sources|available material|definitive chronology|definitive historical chronology|Earth's late|modern Earth|the user explicitly|assistant design proposal/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('dwarven-railways'), /Wheel movement activates the rail inscriptions, while power is supplied externally through mana containers/);
assert.match(await sourceArticle('dwarven-railways'), /817 A\.Di\./);
assert.match(await sourceArticle('automobiles'), /1368 A\.Di\./);
assert.match(await sourceArticle('automobiles'), /machinery can perform supporting stages/);
assert.match(await sourceArticle('powered-aviation'), /approximately twenty passengers/);
assert.match(await sourceArticle('powered-aviation'), /crop dusting is a potential application/);
assert.match(await sourceArticle('volume-engine'), /hybrid aviation propulsion system/);
assert.match(await sourceArticle('volume-engine'), /Propeller-driven/);
assert.doesNotMatch(await sourceArticle('volume-engine'), /Proposed mechanism|mana-assisted airflow/);
assert.match(refinementLedger['volume-engine'].originalFrontmatter, /Conventional combustion with mana-assisted airflow/);
for (const term of ['internal-combustion','atmospheric mana','dedicated mana container','airframe weight reduction']) assert.ok(refinementLedger['volume-engine'].withheld.join(' ').includes(term));
console.log('Verified transport history, approved propulsion principles and retained provisional Volume Engine design.');

// R06 final technology cohort: biological engineering, exchange and autonomy.
for (const id of ["mermaid-biological-technology","industrial-development-and-technical-exchange"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|recovered (Mermaid|original|user|automotive)|source inventory|\breviewed material\b|\breviewed sources\b|\bavailable sources\b|\bavailable material\b|definitive chronology|definitive historical chronology|Earth's late|editorial source reconciliation|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('mermaid-biological-technology'), /long, flat stingrays bred to carry their users/);
assert.match(await sourceArticle('mermaid-biological-technology'), /same species, but are adapted to saltwater and freshwater environments respectively/);
assert.match(await sourceArticle('mermaid-biological-technology'), /These arrangements were not binding upon all Matriarchies/);
assert.match(await sourceArticle('mermaid-biological-technology'), /\| 1438–1460 A\.Di\. \|/);
assert.match(await sourceArticle('industrial-development-and-technical-exchange'), /The three ancestral arts constitute normal Dwarven manufacture/);
assert.match(await sourceArticle('industrial-development-and-technical-exchange'), /Human ethnocultural groups, not sovereign industrial states/);
assert.match(await sourceArticle('industrial-development-and-technical-exchange'), /without diminishing the autonomy of participating cities/);
assert.match(refinementLedger['industrial-development-and-technical-exchange'].originalFrontmatter, /late 1920s through mid-1930s/);
for (const id of [...religion, ...magic, ...technology]) assert.ok(refinementLedger[id], 'Missing R06 reviewed article: ' + id);
console.log('Verified all R06 religion, magic and technology articles, biological engineering and industrial autonomy.');

// R07 national military institutions and confirmed ranks.
for (const id of ["military-institutions","archon-armed-forces","archon-general-headquarters","archon-military-ranks-and-uniforms"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|recovered (Archon|military|rank|source|user|textual)|\breviewed (material|sources|rank)\b|\bavailable material\b|definitive chronology|definitive historical chronology|Earth's late|Batch 12|supplied by the author|the user deferred|editorial migration|## Historical reference|planned military institutional collection/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('archon-armed-forces'), /smallest formal tactical unit/);
assert.match(await sourceArticle('archon-general-headquarters'), /personnel from General Headquarters are drafted and reassigned to Field Army positions/);
assert.match(await sourceArticle('archon-general-headquarters'), /generally housed within the existing structure of one of their constituent corps/);
assert.match(await sourceArticle('archon-military-ranks-and-uniforms'), /Folded field cap without a visor/);
assert.match(refinementLedger['archon-military-ranks-and-uniforms'].withheld.join(' '), /steel helmet/);
console.log('Verified military institutions, GHQ responsibilities and confirmed rank charts.');

// R07 infantry organisation: retain all establishment and appointment checks.
for (const id of ["archon-infantry-doctrine","archon-standard-infantry-platoon","archon-heavy-gun-teams","archon-infantry-company"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|recovered (Archon|user|material|earlier)|retrieved user|fictional doctrine|fictional institutional|earlier user description|source inventory|\bavailable material\b|definitive chronology|Batch 10|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('archon-standard-infantry-platoon'), /No additional headquarters personnel are added to the 27-person total/);
assert.match(await sourceArticle('archon-infantry-company'), /usually contains four to five platoons/);
assert.match(await sourceArticle('archon-infantry-company'), /Senior Lieutenant describes seniority within the Lieutenant grade rather than a separate commissioned rank/);
console.log('Verified infantry organisation and retained source-established personnel tables.');

// R07: headquarters and battalion establishment provenance.
for (const id of ["archon-company-headquarters-element","archon-specialist-platoon","archon-infantry-battalion","archon-battalion-headquarters-company"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|earlier project summaries|recovered (assistant|material|Codex|consolidation)|the user (accepted|established|described)|earlier assistant|definitive chronology|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('archon-company-headquarters-element'), /recorded provisional component breakdown/);
assert.match(await sourceArticle('archon-battalion-headquarters-company'), /Provisional personnel allocation/);
assert.ok(refinementLedger['archon-specialist-platoon'].originalEstablishmentTables.some(row=>row.includes('Earlier consolidated establishment')));
assert.ok(refinementLedger['archon-battalion-headquarters-company'].originalEstablishmentTables.some(row=>row.includes('Personnel in recovered consolidation')));
console.log('Verified headquarters and battalion totals, retained establishment tables and source distinctions.');

// R07 support and higher formations: established totals and source boundaries.
for (const id of ["archon-combat-support-company","archon-logistics-company","archon-regiment","archon-division"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|recovered (assistant|material|table|company|earlier|functional)|the user (accepted|established)|accepted by the user|earlier project summaries|previously inventoried|earlier Codex|definitive chronology|\bavailable (material|source material)\b|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.ok(refinementLedger['archon-logistics-company'].originalEstablishmentTables.some(row=>row.includes('Documented responsibilities')));
assert.match(await sourceArticle('archon-regiment'), /permanent land-force formation/);
assert.match(await sourceArticle('archon-logistics-company'), /Mana Sustainment is a distinct organisational element/);
console.log('Verified support and higher formation establishments and retained source distinctions.');

// R07: higher command, communications and national institutional distinctions.
for (const id of ["archon-corps-and-field-army-headquarters","archon-military-communications","loretician-military-institutions","misan-military-institutions"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|earlier project summaries|earlier project summary|previously inventoried|recovered summary-level|reviewed material|definitive chronology|definitive master chronology|\bavailable (material|sources)\b|Batch 08|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(await sourceArticle('misan-military-institutions'), /Human ethnocultural community, not a sovereign nation/);
assert.match(await sourceArticle('misan-military-institutions'), /dangerous aquatic creatures/);
assert.match(refinementLedger['archon-military-communications'].withheld.join(' '), /sound vibration and ink explanation/);
console.log('Verified higher command, communications source distinctions and national institutions.');

// R07 final military institutions cohort: autonomous communities and distinct political authority.
for (const id of ["gnomish-military-institutions","dwarven-communal-militias","algonian-military-institutions","mesomaic-military-institutions","thalassian-military-institutions"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|definitive chronology|the available (material|record|sources)|reviewed historical material|recovered user-attributed|the existing national article|by analogy|no .* is inferred|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
for (const id of military) assert.ok(refinementLedger[id], 'Missing R07 military institution review: '+id);
assert.match(await sourceArticle('mesomaic-military-institutions'), /preceding the formal foundation of the Matriarchy/);
assert.match(await sourceArticle('thalassian-military-institutions'), /bound only participating Matriarchies/);
console.log('Verified all military institution articles and distinct political and military traditions.');

// R07 equipment overview cohort: preserve source context and historical references.
for (const id of ["military-technology-and-equipment","firearms-of-the-known-world","artillery-of-the-known-world","military-transport-and-mechanisation"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|earlier project summaries|recovered author-attributed|definitive master chronology|the available material|the reviewed sources|worldbuilding characteristic|planned military equipment collection|named fictional|individual fictional|Earth technology|Earth's late|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
assert.match(refinementLedger['military-technology-and-equipment'].originalFrontmatter, /Late 1920s to mid-1930s Earth technology/);
assert.match(refinementLedger['artillery-of-the-known-world'].withheld.join(' '), /provisional Archon towed artillery and Gnomish self-propelled platform/);
console.log('Verified equipment overview historical mappings and retained provisional material.');

// R07 Archon equipment editorial cohort.
for (const id of ["archon-military-equipment","ka279-raw","ka7-rha","ra9-reap"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|earlier consolidated codex|the author (established|described|subsequently)|recovered material|earlier project summaries|Batch 10|definitive chronology|fictional equipment|fictional setting|source verification|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
console.log('Verified Archon catalogue editorial refinement and retained original provenance.');

// R07 continued descriptive equipment refinement.
for (const id of ["ka17-b-amr","ka350-c-tmfg","ka36-t-pas","ka48-rudmig"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|earlier consolidated codex|earlier Codex 20|the author (established|described|supplied)|the author's (designation|earlier discussion)|definitive chronology|fictional (equipment|characteristic|light infantry mortar|medium infantry mortar)|codex-summary provenance level|earlier codex attribution|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
console.log('Verified continued equipment editorial refinement and retained attribution boundaries.');

// R07 Archon completion and Loretician equipment editorial refinement.
for (const id of ["ka10-carbine","archon-standard-rifleman-equipment","loretician-firearms","loretician-magical-ammunition"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|earlier (consolidated|codex|project summaries|source summaries)|Codex 22|the author('s)? (identified|specified|statement|explicitly established|separately described)|Batch 10|definitive chronology|fictional (specialist|military|technology|category|properties|kit)|reviewed material|reviewed sources|codex-summary|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
console.log('Verified Archon completion and Loretician source boundaries.');

// R07 continued national equipment editorial refinement.
for (const id of ["loretician-artillery-and-military-magic","loretician-military-detection-systems","misan-military-equipment","gnomish-military-golems"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|earlier (consolidated|codex|project summaries|source summaries)|the author('s)? (identified|specified|statement|explicitly established|separately described)|Batch 10|definitive chronology|reviewed material|reviewed sources|codex-summary|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
console.log('Verified national equipment editorial refinement and retained source boundaries.');

// R07 final national equipment editorial refinement.
for (const id of ["dwarven-defensive-equipment","algonian-military-equipment","mermaid-aquatic-military-equipment"]) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|earlier (consolidated|codex|project summaries|source summaries|assistant proposals)|the author('s)? (identified|specified|statement|explicitly established|separately described)|Batch \d+|definitive chronology|reviewed material|reviewed sources|codex-summary|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
for (const id of equipment) assert.ok(refinementLedger[id], 'Missing R07 equipment review: '+id);
console.log('Verified all 24 military equipment article editorial records.');

// R08 final article refinement and exact catalogue reconciliation.
assert.deepEqual(Object.keys(refinementLedger).sort(), [...foundational, ...peoples, ...nations, ...geography, ...chronology, ...religion, ...magic, ...technology, ...military, ...equipment, ...figures].sort());
assert.equal(Object.values(refinementLedger).reduce((sum, record) => sum + record.historicalReferences.length, 0), 1347);
for (const id of figures) {
 const source = await sourceArticle(id);
 assert.doesNotMatch(source, /references and editorial scope|editorial limitation|author-supplied|project sources|definitive (historical )?chronology|reviewed sources|storyline|## Historical reference/i);
 assert.match(source, /\/Galatonia\/history\/#event-\d{3}/);
}
console.log('Verified all 144 article editorial records and 1347 historical mappings.');

// R09: audit reader-visible text and search-facing metadata on every built route.
// Exclude executable scripts/styles and markup attributes, not actual visible prose.
function publicText(html) {
  return html.replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:apos|#39|#x27);/gi, "'")
    .replace(/&(?:quot|#34);/gi, '"')
    .replace(/&(?:nbsp|#160);/gi, ' ')
    .replace(/\s+/g, ' ').trim();
}
const prohibitedPublic = [
  /\beditorial placeholder\b/i,
  /\breferences and editorial scope\b/i,
  /\b(?:source and editorial scope|source inventory|earlier migration summaries)\b/i,
  /\b(?:author-attributed|author-supplied|recovered user-authored|worldbuilding|codex-summary)\b/i,
  /\b(?:the beginning of the storyline|enters the storyline|storyline year)\b/i,
  /\bEarth['’]s late 1920s\b/i,
  /\b(?:awaiting recovery and verification|canonical details are pending)\b/i,
  /\ba Archon\b/i,
  /\bfictional\b/i
];
// Ambiguous phrasing is reported separately for contextual review; it is not
// automatically erased, since it may refer to legitimate in-world uncertainty.
const reviewPublic = /\b(?:provisional|unverified|editorial|draft|fictional|repository|source summaries|reviewed sources|earlier accounts|a Elven|a earlier)\b/gi;
let auditedRoutes = 0;
const editorialCandidates = [];
for (const route of routes) {
  const html = await readFile(new URL(route + 'index.html', root), 'utf8');
  const descTag = html.match(/<meta\b[^>]*\bname="description"[^>]*>/i);
  assert.ok(descTag, route + ': missing description metadata');
  const description = descTag[0].match(/\bcontent="([^"]*)"/i);
  assert.ok(description?.[1]?.trim(), route + ': empty description metadata');
  const title = html.match(/<title>([\s\S]*?)<\/title>/i);
  assert.ok(title?.[1]?.trim(), route + ': empty title');
  const text = publicText(html) + ' ' + publicText(description[1]);
  for (const pattern of prohibitedPublic) {
    assert.doesNotMatch(text, pattern, route + ': reader-facing editorial leakage');
  }
  const terms = [...new Set([...text.matchAll(reviewPublic)].map(m => m[0].toLowerCase()))];
  if (terms.length) editorialCandidates.push({route, terms});
  auditedRoutes++;
}
assert.equal(auditedRoutes, 157 + addedArticles.length);
console.log('Verified reader-visible text, titles and description metadata across ' + auditedRoutes + ' routes.');
console.log('R09 contextual language review candidates: ' + JSON.stringify(editorialCandidates));

// R09: all original related links remain available in the rendered article.
let renderedRelatedCount = 0, compactRelatedCount = 0;
for (const id of articleIds) {
  const html = await readFile(new URL('articles/' + id + '/index.html', root), 'utf8');
  const section = html.match(/<section\b[^>]*aria-labelledby="related-heading"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(section, id + ': missing See also section');
  const getLinks = content => [...content.matchAll(/href="\/Galatonia\/articles\/([^/]+)\/"/g)].map(m=>m[1]);
  const primary = section[1].match(/<ul\b[^>]*\bdata-related-primary(?:=""|(?=\s|>))[^>]*>([\s\S]*?)<\/ul>/);
  assert.ok(primary, id + ': missing primary related list');
  const primaryIds = getLinks(primary[1]);
  const allIds = getLinks(section[1]);
  const expected = graph.get(id);
  assert.deepEqual([...allIds].sort(), [...expected].sort(), id + ': full rendered relationship set');
  assert.equal(primaryIds.length, Math.min(8,expected.length), id + ': compact list size');
  if (expected.length > 8) {
    assert.match(section[1], /<details\b[^>]*class="related-more"/);
    assert.match(section[1], new RegExp('More related articles \\(' + (expected.length - 8) + '\\)'));
    compactRelatedCount++;
  } else {
    assert.doesNotMatch(section[1], /class="related-more"/);
  }
  renderedRelatedCount += allIds.length;
}
assert.equal(renderedRelatedCount, 2380 + Object.entries(expansion).reduce((n,[id,r])=>n+r.related.length+r.related.filter(target=>!Object.hasOwn(expansion,target)).length,0));
console.log('Verified all ' + renderedRelatedCount + ' rendered related links; ' + compactRelatedCount + ' article lists use compact disclosure.');

// T01: distinguish voice, written and remote visual transmission.
const communications = await sourceArticle('communications-technology');
assert.match(communications,/Sound transmitted as vibrations through the ink overloads/);
assert.match(communications,/Ordinary external vibration does not/);
assert.match(communications,/Gnomish remote-control equipment includes optical headsets/);
assert.match(communications,/mana would be consumed both to power transmission and to convey the signal/);
assert.match(communications,/handshake with the destination server/);
assert.match(technologyOverview,/\/Galatonia\/articles\/communications-technology\//);
console.log('Verified T01 communications distinctions and overview link.');

// T02: recovered Aux construction, storage, routing and network separation.
const auxComputerT02 = await sourceArticle('aux-computer');
const auxNetworkT02 = await sourceArticle('aux-communications-networks');
assert.match(auxComputerT02,/metal table with a fixed sheet of paper/);
assert.match(auxComputerT02,/remain connected to the metal continuously/);
assert.match(auxComputerT02,/written rather than represented by binary digits/);
assert.match(auxComputerT02,/Reducing the size of the writing allows more information/);
assert.match(auxNetworkT02,/universal keys to identify destinations/);
assert.match(auxNetworkT02,/destination server performs a handshake/);
assert.match(auxNetworkT02,/distance or information volume/);
assert.match(auxNetworkT02,/generally unencrypted/);
assert.match(auxNetworkT02,/Military Aux networks are separated from the wider network/);
assert.match(await sourceArticle('archon-military-communications'),/isolated from the ordinary interconnected Aux network/);
const expansionProvenanceT02 = JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8')).workPackages.T02;
assert.equal(expansionProvenanceT02.sources.length,4);
assert.equal(expansionProvenanceT02.revisedArticles.length,5);
console.log('Verified T02 Aux hardware, memory, routing, security and expansion provenance.');

// T03: magical visual transmission and the limited civilian scope.
const visualTransmissionT03 = await sourceArticle('magical-visual-transmission');
assert.match(visualTransmissionT03,/Magical visual receptors capture images/);
assert.match(visualTransmissionT03,/optical headset/);
assert.match(visualTransmissionT03,/Mana signals have a finite transmission range/);
assert.match(visualTransmissionT03,/Civilian use remains limited/);
assert.match(visualTransmissionT03,/remote machinery, industrial operations and scientific work/);
assert.match(visualTransmissionT03,/Voice is transmitted separately/);
assert.match(communications,/limited civilian applications in remote machinery/);
assert.match(await sourceArticle('gnomish-military-golems'),/magical-visual-transmission/);
console.log('Verified T03 visual reception, range, relays, Golem control and limited civilian applications.');

// T04: comparative firearms history, industrial traditions and national distinctions.
assert.match(firearmsSource,/predominantly mechanical weapons using conventional chemical propellants/);
assert.match(firearmsSource,/Rifle designers commonly converge around 7\.62 mm calibres/);
assert.match(firearmsSource,/nominal convergence concerns rifles specifically/);
assert.match(misanEquipmentSource,/single-load bolt-action rifles/);
assert.match(algonianEquipmentSource,/classified programme investigating modular firearms has not produced a successful design/);
assert.match(dwarvenEquipmentSource,/ground-based defence of their surface cities/);
assert.match(archonEquipmentSource,/pioneered the use of scoped weapons/);
assert.match(await sourceArticle('gnomish-military-golems'),/directly controlled Golems and mobile weapon platforms/);
assert.match(await sourceArticle('dwarven-manufacturing-and-metallurgy'),/recognised for the quality of their firearms and ammunition/);
const provenanceT04 = JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8')).workPackages.T04;
assert.equal(provenanceT04.revisedArticles.length,9);
assert.equal(provenanceT04.sources.length,6);
console.log('Verified T04 firearms history, national distinctions, manufacturing and rifle calibre convergence.');

// T05: magical firearm engineering, supply and industrial distinctions.
const magicalFirearmsT05 = await sourceArticle('magical-firearm-engineering');
assert.match(magicalFirearmsT05,/Smaller cartridges draw on ambient mana/);
assert.match(magicalFirearmsT05,/separate mana power packs/);
assert.match(magicalFirearmsT05,/Proponents of conventional firearms and ammunition exist/);
assert.match(magicalFirearmsT05,/Inked Magic and Formulaic Magic/);
assert.match(magicalFirearmsT05,/monopoly over this particular technology/);
assert.match(loreticianFirearmsSource,/established industrial interests/);
assert.match(loreticianAmmunitionSource,/Enhanced projectile velocity/);
assert.match(firearmsSource,/magical-firearm-engineering/);
console.log('Verified T05 magical-industrial distinctions and source-based mana requirements.');

// T06: recovered artillery classifications and Loretician institutional relationship.
assert.match(artillerySource,/Archon land forces principally employ towed artillery/);
assert.match(artillerySource,/limited number of compact tracked self-propelled artillery platforms resembling mortars/);
assert.match(artillerySource,/self-propelled artillery mounted on Golems/);
assert.match(artillerySource,/guns and howitzers are mounted on the fortified walls of surface cities/);
assert.match(artillerySource,/small number of wheeled towed howitzers supplied by Dwarven manufacturers/);
assert.match(loreticianMilitarySource,/artillery corps forms part of the Mage Corps/);
assert.match(gnomishMilitaryGolemsSource,/Self-propelled artillery mounted on Golems/);
assert.match(algonianEquipmentSource,/favours man-portable field guns/);
const provenanceT06 = JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8')).workPackages.T06;
assert.equal(provenanceT06.revisedArticles.length,9);
assert.equal(provenanceT06.sources.length,4);
console.log('Verified T06 national artillery traditions and Mage Corps relationship.');

// T07: distinguish magical ammunition supply and specialist institutions.
const shellsT07 = await sourceArticle('magical-artillery-ammunition');
const armourT07 = await sourceArticle('anti-armour-technology');
assert.match(shellsT07,/conventional artillery shells remain more common/);
assert.match(shellsT07,/individual \[mana containers\]/);
assert.match(armourT07,/anti-armour magic and heavy anti-materiel rifles operated by two personnel/);
assert.match(armourT07,/Anti-Material Platoon/);
assert.match(armourT07,/Field Gun Platoon/);
assert.match(artillerySource,/magical-artillery-ammunition/);
assert.match(archonEquipmentSource,/anti-armour-technology/);
console.log('Verified T07 ammunition distinctions and specialist equipment associations.');

// T08: continuous mana supply and regulation.
const weightReductionT08 = await sourceArticle('weight-reduction-technology');
assert.match(weightReductionT08,/widely used throughout the Known World/);
assert.match(weightReductionT08,/require constant mana input/);
assert.match(weightReductionT08,/effectiveness varies between civilisations/);
assert.match(weightReductionT08,/Inked Magic and Dwarven-made mechanical systems/);
assert.match(await sourceArticle('mana-containers'),/Mana flow from containers is controlled through Inked Magic and Dwarven-made mechanical systems/);
assert.match(await sourceArticle('powered-aviation'),/Weight-reduction technology/);
assert.match(await sourceArticle('science-and-technology'),/weight-reduction-technology/);
console.log('Verified T08 weight reduction, continuous mana requirement and mana flow regulation.');

// T09: distinguish practitioner-directed computation from Aux information processing.
const formulaicComputationT09 = await sourceArticle('formulaic-computation');
assert.match(formulaicComputationT09,/mana serves as a computational medium/);
assert.match(formulaicComputationT09,/originated in the academic institutions of the Archon Sphere/);
assert.match(formulaicComputationT09,/Incorrect information supplied to the computational process can produce incorrect results/);
assert.match(formulaicComputationT09,/does not independently know facts, reason about questions or exercise judgement/);
assert.match(formulaicComputationT09,/permanent magical inscriptions/);
assert.match(await sourceArticle('formulaic-magic'),/formulaic-computation/);
assert.match(await sourceArticle('aux-computer'),/formulaic-computation/);
assert.match(await sourceArticle('science-and-technology'),/formulaic-computation/);
console.log('Verified T09 formulaic computation, academic origin, limitations and Aux distinction.');

// T10: remote machinery, operator control and civilian uses.
const remoteMachineryT10 = await sourceArticle('remote-machinery-and-control');
assert.match(remoteMachineryT10,/hazardous operations, subterranean exploration and observation/);
assert.match(remoteMachineryT10,/haptic gloves to issue instructions/);
assert.match(remoteMachineryT10,/receiver serves the communications function/);
assert.match(remoteMachineryT10,/one operator to each Golem/);
assert.match(remoteMachineryT10,/balance and step movement/);
assert.match(gnomishMilitaryGolemsSource,/tank-like tracked platforms/);
assert.match(gnomishMilitaryGolemsSource,/internally stored ammunition/);
assert.match(visualTransmissionT03,/subterranean exploration/);
assert.match(artillerySource,/remote-machinery-and-control/);
console.log('Verified T10 remote machinery, control and power distinctions, civilian uses and Golem classifications.');

// T11: mana density mapping and confirmed Loretician military operating arrangement.
const mappingT11 = await sourceArticle('mana-density-mapping');
assert.match(mappingT11,/Mana density|mana density/);
assert.match(mappingT11,/density varies between these environments/);
assert.match(mappingT11,/four Formulaic Magic practitioners/);
assert.match(loreticianDetectionSource,/Four Formulaic Magic practitioners operate the detection spell/);
assert.match(loreticianDetectionSource,/filters it into readable text/);
assert.match(loreticianDetectionSource,/impractically large apparatus/);
assert.match(loreticianDetectionSource,/rather than independently casting the detection spell/);
assert.match(await sourceArticle('mana'),/Mana density differs between the air and ground/);
assert.match(await sourceArticle('aux-computer'),/mana-density-mapping/);
console.log('Verified T11 mapping origin, environmental mana, four-mage staffing and separate Aux interpretation.');

// T12: transportation propulsion, coexistence and confirmed airship lore.
const railT12 = await sourceArticle('dwarven-railways');
const carsT12 = await sourceArticle('automobiles');
const aviationT12 = await sourceArticle('powered-aviation');
assert.match(railT12,/Ordinary trains continue to employ combustion engines/);
assert.match(railT12,/mana-powered locomotives represent a more expensive alternative/);
assert.match(railT12,/Runic Conduction Railways/);
assert.match(railT12,/electricity for the train motors/);
assert.match(carsT12,/miniaturised locomotive engines/);
assert.match(aviationT12,/up to approximately twenty passengers/);
assert.match(aviationT12,/Airships coexist with powered aircraft/);
assert.match(aviationT12,/airships use conventional lifting gases/);
const ledgerT12=JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8'));
assert.equal(ledgerT12.workPackages.T12.revisedArticles.length,8);
assert.equal(ledgerT12.workPackages.T12.sources.length,6);
console.log('Verified T12 railway propulsion, automobiles, hybrid flight and conventional airships.');

// E01 A02 — historical continuity, institutional reconstruction and approved equipment dates.
const archonHistoryA02 = await sourceArticle('archon-armed-forces');
assert.match(archonHistoryA02,/dismantled Imperial Formations/);
assert.match(archonHistoryA02,/Browncoats/);
assert.match(archonHistoryA02,/Purchased commissions were abolished/);
assert.match(archonHistoryA02,/No racial bars restrict entry into service branches or commissioned ranks/);
assert.match(archonHistoryA02,/Pattern 1178/);
assert.match(archonHistoryA02,/In 1236 A\.Di\., Archon introduced the Rekia Pattern Rifle/);
assert.match(archonHistoryA02,/designation Ka1 was assigned retrospectively/);
assert.match(await sourceArticle('archon-general-headquarters'),/committee championed by the Archon and her Human advisor/);
assert.match(await sourceArticle('archon-general-headquarters'),/rather than through fixed racial quotas/);
assert.match(await sourceArticle('arkos-empire'),/Browncoats/);
assert.match(await sourceArticle('archon-infantry-doctrine'),/shield- and spear-bearing infantry/);
assert.match(await sourceArticle('archon-military-equipment'),/first domestically developed Archon rifle/);
console.log('Verified E01 A02 imperial heritage, Browncoats, professionalisation, GHQ origins and early firearms chronology.');

// E01 A03 — constitutional authority and GHQ responsibilities.
const archonAuthorityA03 = await sourceArticle('archon-armed-forces');
const ghqA03 = await sourceArticle('archon-general-headquarters');
assert.match(archonAuthorityA03,/Constitutional authority over national defence rests with the Matriarch Council/);
assert.match(archonAuthorityA03,/Archon does not hold military rank by virtue of her civil office/);
assert.match(ghqA03,/appointed by the Matriarch Council on the Archon's recommendation/);
assert.match(ghqA03,/Financial administration/);
assert.match(ghqA03,/Administrative inspection/);
assert.match(ghqA03,/rather than through fixed racial quotas/);
assert.match(await sourceArticle('archon-sphere'),/Council determines defence policy, authorises war and approves military resources/);
assert.match(await sourceArticle('archon-corps-and-field-army-headquarters'),/GHQ retains accountability to the Matriarch Council/);
console.log('Verified E01 A03 constitutional authority, appointment distinction and GHQ administration.');

// E01 A04 — land-force institutional hierarchy and conditional establishment arithmetic.
const archonLandA04 = await sourceArticle('archon-armed-forces');
assert.match(archonLandA04,/\| Infantry Platoon \| Two Riflemen Teams and two Heavy Gun Teams \| 27 \|/);
assert.match(archonLandA04,/\| Infantry Company \| Headquarters Element and four subordinate platoons \| 140 \|/);
assert.match(archonLandA04,/\| Infantry Battalion \| Headquarters, four Infantry, Combat Support and Logistics Companies \| 1,118 \|/);
assert.match(await sourceArticle('archon-regiment'),/3,354 military personnel, excluding seconded Faith Healers/);
assert.match(await sourceArticle('archon-division'),/13,416 military personnel, excluding seconded Faith Healers/);
assert.match(archonLandA04,/conditional arithmetic subtotals, not standard regimental or divisional strengths/);
assert.match(await sourceArticle('archon-infantry-battalion'),/three other companies account for 558/);
console.log('Verified E01 A04 land-force hierarchy and conditional establishment subtotals.');

// E01 A05 — aerial-service institutional scope and chronological continuity.
const aerialA05 = await sourceArticle('archon-aerial-forces');
assert.match(aerialA05,/Air War.*1616 A\.Di\./);
assert.match(aerialA05,/Squadrons constitute the principal flying formations/);
assert.match(aerialA05,/distinct service rather than a collection of aircraft/);
assert.match(aerialA05,/Racial bars do not restrict service or commissioned rank/);
assert.match(aerialA05,/hybrid propeller-driven/);
assert.match(await sourceArticle('archon-armed-forces'),/## Aerial forces/);
console.log('Verified E01 A05 aerial-service history and institutional organisation.');

// E01 A06 — inland maritime service and geographic reconciliation.
const maritimeA06 = await sourceArticle('archon-maritime-forces');
assert.match(maritimeA06,/The Sphere has no sovereign coastline/);
assert.match(maritimeA06,/inland-waterway service branch/);
assert.match(maritimeA06,/Mesomaic buffer zone/);
assert.match(maritimeA06,/Any foreign port access or passage through foreign waters depends upon the arrangements/);
assert.match(maritimeA06,/No racial bars restrict entry to the Maritime Forces/);
assert.match(await sourceArticle('archon-armed-forces'),/## Maritime forces/);
for (const id of ['archon-sphere','archon-territories','atlas-of-the-known-world','geography-of-the-known-world','mesomaic-coastal-territories']) assert.match(await sourceArticle(id),/landlocked/);
console.log('Verified E01 A06 inland maritime service and landlocked geographical consistency.');

// E01 A07 — contractual recruitment and Richvern officer education.
const personnelA07 = await sourceArticle('archon-military-personnel-and-recruitment');
const richvernA07 = await sourceArticle('richvern-military-academy');
assert.match(personnelA07,/Enlisted personnel sign an initial five-year service contract/);
assert.match(personnelA07,/apply to recontract for further service/);
assert.match(personnelA07,/Signing bonuses, educational opportunities and welfare benefits/);
assert.match(personnelA07,/Completion of that education adds a further three years to their service bond/);
assert.match(richvernA07,/bonded to the military for five years of service/);
assert.match(richvernA07,/Direct-entry officers constitute another recruitment pathway/);
assert.match(await sourceArticle('archon-armed-forces'),/## Personnel and recruitment/);
console.log('Verified E01 A07 contractual personnel service, officer education and additional bond.');

// E01 A08 — institutional education and training standards.
const educationA08 = await sourceArticle('archon-military-training-and-education');
assert.match(educationA08,/Initial recruit education/);
assert.match(educationA08,/Occupational preparation/);
assert.match(educationA08,/Leadership education/);
assert.match(educationA08,/Continuing professional development/);
assert.match(educationA08,/Richvern Military Academy/);
assert.match(educationA08,/additional three years of bonded service/);
assert.match(educationA08,/rather than a universal timetable/);
assert.match(await sourceArticle('archon-armed-forces'),/## Training and education/);
console.log('Verified E01 A08 professional education and institutional doctrinal oversight.');

// E01 A09 — common support institutions and existing establishments.
const supportA09 = await sourceArticle('archon-military-support-institutions');
assert.match(supportA09,/194-person component/);
assert.match(supportA09,/40-person Medical Element/);
assert.match(supportA09,/30 military personnel/);
assert.match(supportA09,/two to three Faith Healers per medical element/);
assert.match(supportA09,/excluded from the military personnel establishment/);
assert.match(supportA09,/conventional voice radio from written Aux communications/);
assert.match(supportA09,/rather than constituting additional independent service branches/);
assert.match(await sourceArticle('archon-armed-forces'),/## Military support institutions/);
console.log('Verified E01 A09 institutional support and retained personnel and communications distinctions.');

// E01 A09.1 — support establishments.
const dsrA091 = await sourceArticle('archon-divisional-support-regiment');
const csrA091 = await sourceArticle('archon-corps-sustainment-regiment');
const sbA091 = await sourceArticle('archon-specialised-support-battalions');
assert.match(dsrA091,/\*\*2,300\*\*/);
assert.match(csrA091,/\*\*3,160\*\*/);
assert.match(sbA091,/\*\*2,140\*\*/);
assert.match(sbA091,/\*\*3,000\*\*/);
assert.equal(160+420+620+440+360+300,2300);
assert.equal(160+600+800+600+500+500,3160);
assert.equal(3+12+12+16+12+8+27+40+30,160);
assert.equal(3+96+96+128+96+64+140+240+137,1000);
assert.equal(13416+4*160+600+2300,16956);
assert.match(await sourceArticle('archon-division'),/16,956 military personnel/);
assert.match(await sourceArticle('archon-corps-and-field-army-headquarters'),/45 peacetime staff appointments and 963 wartime staff appointments/);

// A09.2 historical groundwork: armoured-vehicle genealogy and Loretician terminology.
const armourHistoryA092=await sourceArticle('military-transport-and-mechanisation');
assert.match(armourHistoryA092,/War Munition Bloc/);
assert.match(armourHistoryA092,/bipedal and quadrupedal locomotion proved inefficient/);
assert.match(armourHistoryA092,/Vaelthir/);
assert.match(armourHistoryA092,/event-171\) in 1617 A\.Di\./);
assert.match(await sourceArticle('gnomish-military-institutions'),/rather than constituting the entry of the entire Cradle/);

// E01 A09.2 — indigenous Archon armoured vehicle tradition.
const archonArmourA092 = await sourceArticle('archon-armoured-vehicles');
assert.match(archonArmourA092,/Armoured vehicles receive the F designation/);
assert.doesNotMatch(archonArmourA092,/\bTFCs?\b|Tracked Fighting Carriage/i);
assert.match(archonArmourA092,/War Munition Bloc/);
assert.match(archonArmourA092,/event-171\) in 1617 A\.Di\./);
assert.match(archonArmourA092,/crewed mechanical vehicles/);
assert.match(archonArmourA092,/did not displace infantry/);
assert.match(await sourceArticle('archon-military-equipment'),/## Armoured vehicles/);

// A09.2 — author-established specialised weapon-platform organisation.
const platformsA092=await sourceArticle('archon-armoured-vehicles');
assert.match(platformsA092,/Three vehicles constitute one vehicle team, accompanied by at least one Riflemen Team/);
assert.match(platformsA092,/Lieutenant \(LT\), is always assigned to the leading vehicle/);
assert.match(platformsA092,/Platoon Sergeant or Executive Officer \(XO\), as applicable, is always assigned to the Riflemen Team/);
assert.match(await sourceArticle('archon-specialist-platoon'),/vehicle-based specialised weapon-platform platoons/);

// A09.2 — author-confirmed team count.
assert.match(await sourceArticle('archon-armoured-vehicles'),/two vehicle teams, for a total of six vehicles/);
assert.match(await sourceArticle('archon-armed-forces'),/two vehicle teams, for a total of six vehicles/);

// A09.2 specialised formation frameworks.
const armourBattalionA092 = await sourceArticle('archon-armoured-battalion');
const artilleryBattalionA092 = await sourceArticle('archon-artillery-battalion');
assert.match(armourBattalionA092,/three armoured platoons/);
assert.match(armourBattalionA092,/two vehicle teams, with three vehicles per team/);
assert.match(artilleryBattalionA092,/principally towed/);
assert.match(artilleryBattalionA092,/does not establish a universal count of artillery pieces/);
for (const source of [armourBattalionA092,artilleryBattalionA092]) assert.match(source,/\| \*\*Total companies\*\* \| \*\*5\*\* \|/);

// A09.2 conditional reference personnel establishments.
assert.equal(6*4+2*9,42);
assert.equal(24+3*42,150);
assert.equal(100+3*150+200,750);
assert.equal(24+3*36,132);
assert.equal(100+3*132+180,676);
assert.equal(3*1118+160+750+676,4940);
assert.equal(4*4940+600+2300,22660);
assert.match(await sourceArticle('archon-armoured-battalion'),/\*\*Reference battalion\*\* \| \*\*750\*\*/);
assert.match(await sourceArticle('archon-artillery-battalion'),/\*\*Reference battalion\*\* \| \*\*676\*\*/);
assert.match(await sourceArticle('archon-division'),/illustrative divisional strength of 22,660/);

// E01 A10 — common identity and established material culture.
const identityA10 = await sourceArticle('archon-military-identity-and-traditions');
assert.match(identityA10,/Browncoat veterans/);
assert.match(identityA10,/two crossed swords beneath a golden shield bearing an oak wreath and a central star/);
assert.match(identityA10,/No racial bars to entry/);
assert.match(identityA10,/Recognition of service, professional accomplishment and individual distinction/);
assert.match(await sourceArticle('archon-military-ranks-and-uniforms'),/Enlisted infantry field uniform \| Steel helmet/);
assert.match(await sourceArticle('archon-armed-forces'),/## Military identity and traditions/);

// E01 A11 — flagship consolidation and scope safeguards.
const flagshipA11 = await sourceArticle('archon-armed-forces');
for (const heading of ['History','Service branches','Constitutional authority','Central military administration','Land forces','Maritime forces','Aerial forces','Personnel and recruitment','Training and education','Military support institutions','Military administration and technology','Military identity and traditions']) assert.ok(flagshipA11.includes('## '+heading), 'Missing flagship section '+heading);
assert.match(flagshipA11,/\| Richvern Military Academy \| Five-year military service bond \|/);
assert.match(flagshipA11,/\| Field Army Headquarters \| 45 peacetime; 963 wartime \| General \|/);
assert.match(flagshipA11,/illustrative 22,660 military personnel/);
assert.match(flagshipA11,/Military Aux networks are isolated/);
assert.match(flagshipA11,/Vaelthirs/);
assert.match(flagshipA11,/receive the F designation/);
assert.match(flagshipA11,/neither national personnel totals nor universal equipment inventories/);

// AF02 — dedicated Land Forces flagship and approved editorial lead.
const landAF02=await sourceArticle('archon-land-forces');
assert.match(landAF02,/The \*\*Archon Land Forces\*\* are the land warfare branch/);
for (const h of ['History','Role and command','Organisation','Doctrine and military culture','Personnel and training','Equipment','Logistics and medical support']) assert.ok(landAF02.includes('## '+h));
assert.match(landAF02,/two vehicle teams of three vehicles each/);
assert.match(landAF02,/separate \[Divisional Support Regiment\]/);
assert.match(landAF02,/illustrative military strength of 4,940/);
assert.match(landAF02,/combined divisional strength of 22,660/);
assert.match(landAF02,/45 and a wartime establishment of 963/);
assert.match(await sourceArticle('archon-armed-forces'),/The \*\*Archon Armed Forces\*\* \(AAF\) are the national military forces/);
assert.match(await sourceArticle('archon-armed-forces'),/\[Land Forces\]\(\/Galatonia\/articles\/archon-land-forces\/\)/);

// AF03 — author-defined infantry-support armour tradition.
const armourAF03=await sourceArticle('archon-armoured-vehicles');
assert.match(armourAF03,/## Design tradition/);
assert.match(armourAF03,/Anti-personnel field guns predominate/);
assert.match(armourAF03,/short-barrelled and intended for relatively short-range work/);
assert.match(await sourceArticle('archon-land-forces'),/character of early industrial-war armour/);

// AF03 — author-defined Fa, Fc and Fx nomenclature.
const nomenclatureAF03 = await sourceArticle('archon-armoured-vehicles');
assert.match(nomenclatureAF03,/\| Fa \| Standard domestically produced tanks \|/);
assert.match(nomenclatureAF03,/\| Fc \| Tanks procured from other nations \|/);
assert.match(nomenclatureAF03,/\| Fx \| Experimental armoured vehicles not adopted on a widespread basis \|/);
assert.match(await sourceArticle('archon-armed-forces'),/core domestic Fa tanks, foreign-procured Fc tanks and limited-adoption experimental Fx vehicles/);

// AF03 — author-established domestic armoured catalogue.
const landshipAF03=await sourceArticle('fa-97-pattern-landship');
assert.match(landshipAF03,/first domestically produced tank/);
assert.match(landshipAF03,/Dr\. Levina Lorkurt/);
assert.match(landshipAF03,/Fornstein University of Science/);
assert.match(landshipAF03,/exposed at the rear/);
assert.match(await sourceArticle('fa-33-iron-hull'),/heavily shortened main cannon/);
assert.match(await sourceArticle('fa-42-boars'),/two machine guns on either side/);
assert.match(await sourceArticle('fa-97c'),/a longer cannon, a protected engine and accommodation for a Riflemen Team/);
assert.match(await sourceArticle('archon-sphere'),/"Capital": "Fornstein"/);
for (const id of ["fa-97-pattern-landship","fa-33-iron-hull","fa-42-boars","fa-97c"]) assert.ok((await sourceArticle('archon-armoured-vehicles')).includes('/Galatonia/articles/'+id+'/'));

// AF03 — expanded vehicle catalogue and documented production periods.
const expandedCatalogueAF03=await sourceArticle('archon-armoured-vehicles');
for (const id of ["fa-97-pattern-landship","fa-97a","fa-18-rampart","fa-97b","fa-33-iron-hull","fa-42-boars","fa-97c","fc-12-reed","fc-24-stoneback","fc-51-courier","fx-08-feather","fx-16-lantern","fx-21-atlas"]) {assert.ok(expandedCatalogueAF03.includes('/Galatonia/articles/'+id+'/')); assert.match(await sourceArticle(id),/Reference specifications|reference specifications/);}
assert.match(await sourceArticle('fa-97-pattern-landship'),/Production began in 1623 A\.Di\./);
assert.match(await sourceArticle('fa-97c'),/1744 A\.Di\./);
assert.match(expandedCatalogueAF03,/Model numbers are equipment identifiers rather than a chronological sequence/);

// AF04 — supplementary artillery, independent of organic infantry support.
const artilleryAF04=await sourceArticle('archon-artillery-battalion');
assert.match(artilleryAF04,/rather than treating a dedicated artillery battalion as a doctrinal necessity/);
for(const id of ["ka63-yukon-field-artillery-pattern-1608","ka81-tebetlin-heavy-field-gun","ka116-swindon-long-range-artillery-platform","ka204-stonebell"]) { assert.ok(artilleryAF04.includes('/Galatonia/articles/'+id+'/')); assert.match(await sourceArticle(id),/Dedicated artillery supplements the permanent mortar and field gun elements/); }
assert.match(await sourceArticle('archon-combat-support-company'),/remain permanent even where the parent regiment has no dedicated artillery battalion/);

// AF04 — author-approved model nomenclature.
assert.match(await sourceArticle('ka63-yukon-field-artillery-pattern-1608'),/Yukon \(defunct\)/);
assert.match(await sourceArticle('ka81-tebetlin-heavy-field-gun'),/Ka81 Tebetlin Heavy Field Gun/);
assert.match(await sourceArticle('ka116-swindon-long-range-artillery-platform'),/Ka116 Swindon Long Range Artillery Platform/);

// AF04.2 — manufacturer catalogue.
const manufacturerAF04=await sourceArticle('archon-military-manufacturers');
for(const id of ["yukon-artillery-works","rothschild-arms-company","tebetlin-engineering-company","rudinsger-precision-industries","swindon-mechanical-works","kesselmann-motor-works","varnholt-industrial-company"]) assert.ok(manufacturerAF04.includes('/Galatonia/articles/'+id+'/'));
assert.match(await sourceArticle('yukon-artillery-works'),/ceased trading in 1684 A\.Di\./);
assert.match(await sourceArticle('varnholt-industrial-company'),/Dr\. Levina Lorkurt/);

// AF05 — aircraft catalogue and aviation manufacturers.
const aircraftAF05=await sourceArticle('archon-military-aircraft');
assert.match(aircraftAF05,/Military aircraft receive the A designation/);
for(const id of ["a-06-larkspur","a-19-glasswing","a-38-morrow","a-44-stormglass","a-31-vigil","a-52-longwake","a-61-wayfarer"]) assert.ok(aircraftAF05.includes('/Galatonia/articles/'+id+'/'));
assert.match(await sourceArticle('a-61-wayfarer'),/sixteen passengers/);

// AF05.2 — reference flying formations and distinct air station administration.
const flyingAF05=await sourceArticle('archon-aerial-squadrons-and-flights');
assert.match(flyingAF05,/three aircraft per flight and three flights per squadron/);
assert.match(await sourceArticle('archon-aviation-groups'),/No universal personnel establishment or aircraft total/);
assert.match(await sourceArticle('archon-air-station-establishments'),/distinguished from an aviation group/);
assert.match(await sourceArticle('archon-aviation-training-establishments'),/A flying qualification does not itself confer commissioned rank/);

// AF06 — inland military watercraft catalogue.
const watercraftAF06=await sourceArticle('archon-military-watercraft');
assert.match(watercraftAF06,/Military watercraft receive the V designation/);
for(const id of ["v-04-waypost","v-17-lockward","v-26-watchreed","v-32-ferryhand","v-41-millback","v-45-loadmere","v-53-crosswell"]) assert.ok(watercraftAF06.includes('/Galatonia/articles/'+id+'/'));
assert.match(await sourceArticle('v-45-loadmere'),/no permanent onboard crew establishment/);

// AF06.2 — inland waterway administration.
assert.match(await sourceArticle('archon-maritime-flotillas-and-detachments'),/does not prescribe a universal number of vessels/);
assert.match(await sourceArticle('archon-waterway-commands'),/does not acquire civilian policing jurisdiction/);
assert.match(await sourceArticle('archon-river-stations'),/distinct from a flotilla/);
assert.match(await sourceArticle('archon-maritime-training-establishments'),/A watercraft qualification is distinct from military rank/);

// AF07 — commercial industrial supply.
const industryAF07=await sourceArticle('archon-industrial-supply');
for(const id of ["drevik-commercial-motors","orlenschau-optical-company","halden-and-rusk-electrical","miravell-inscription-laboratories","alderwick-energy-instruments","brannock-textile-cooperative"]) assert.ok(industryAF07.includes('/Galatonia/articles/'+id+'/'));
assert.match(await sourceArticle('alderwick-energy-instruments'),/Container manufacture does not create mana/);
assert.match(await sourceArticle('halden-and-rusk-electrical'),/Conventional radio remains distinct/);
assert.match(industryAF07,/Military Aux networks remain isolated/);

// AF08 — professional education and progression.
const enlistedAF08=await sourceArticle('archon-enlisted-career-progression');
assert.match(enlistedAF08,/initial five-year service contract/);
assert.match(enlistedAF08,/Neither qualification renewal nor completion of a service contract guarantees promotion/);
const officerAF08=await sourceArticle('archon-officer-career-development');
assert.match(officerAF08,/additional three years of bonded service/);
assert.match(officerAF08,/2LT, 1LT, LT, CPT/);
assert.match(officerAF08,/MAJ, LTC, COL/);
assert.match(officerAF08,/BGEN, MGEN, LTGEN, GEN/);
assert.match(await sourceArticle('archon-land-forces-training-establishments'),/rather than a universal school organisation or a prescribed course timetable/);

// AF09 — personal, service and collective honours.
const honoursAF09=await sourceArticle('archon-military-honours-and-decorations');
assert.match(honoursAF09,/Aureate Shield is the highest gallantry decoration/);
assert.match(honoursAF09,/A decoration confers neither military rank nor hereditary privilege/);
assert.match(await sourceArticle('archon-campaign-and-service-medals'),/honourable completion of an initial five-year service obligation/);
assert.match(await sourceArticle('archon-formation-honours'),/belong to the recognised formation rather than its commander alone/);

// AF10 — named formations and historical continuity.
const namedAF10=await sourceArticle('archon-named-military-formations');
for(const id of ["27th-assault-company","garuda-rifles","11th-rodrot-rifles","8th-colour-company","14th-kestrel-squadron","6th-lockkeepers-flotilla"]) assert.ok(namedAF10.includes('/Galatonia/articles/'+id+'/'));
assert.match(await sourceArticle('27th-assault-company'),/traces its lineage to the/);
assert.match(await sourceArticle('garuda-rifles'),/served with distinction against the Loreticians/);
assert.match(await sourceArticle('11th-rodrot-rifles'),/not assigned to a specific geographical locality/);
assert.match(await sourceArticle('8th-colour-company'),/not make it an exclusively ceremonial guard/);
assert.match(await sourceArticle('14th-kestrel-squadron'),/does not establish the Kestrels' actual aircraft allocation/);
assert.match(await sourceArticle('6th-lockkeepers-flotilla'),/no specific inventory is established/);

// AF10.2 — named higher formations.
const higherAF10=await sourceArticle('archon-named-military-formations');
for(const id of ["19th-valour-battalion","34th-alder-battalion","12th-ironbound-battalion","41st-thunderbell-battalion","7th-concord-regiment","23rd-thornwood-regiment","3rd-bastion-division","9th-embercrest-division","ii-crownshield-corps","5th-skylark-aviation-group","3rd-stillwater-command"]) assert.ok(higherAF10.includes('/Galatonia/articles/'+id+'/'));
for(const [id,parent] of [["27th-assault-company","19th-valour-battalion"],["8th-colour-company","19th-valour-battalion"],["11th-rodrot-rifles","34th-alder-battalion"],["19th-valour-battalion","7th-concord-regiment"],["12th-ironbound-battalion","7th-concord-regiment"],["41st-thunderbell-battalion","7th-concord-regiment"],["34th-alder-battalion","23rd-thornwood-regiment"],["7th-concord-regiment","3rd-bastion-division"],["23rd-thornwood-regiment","9th-embercrest-division"],["3rd-bastion-division","ii-crownshield-corps"],["9th-embercrest-division","ii-crownshield-corps"],["14th-kestrel-squadron","5th-skylark-aviation-group"],["6th-lockkeepers-flotilla","3rd-stillwater-command"]]) {assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+parent+'/'));assert.ok((await sourceArticle(parent)).includes('/Galatonia/articles/'+id+'/'));}
assert.match(await sourceArticle('ii-crownshield-corps'),/not establish an exhaustive corps composition/);

// AF11 — installation directory and distinct site administration.
const installationsAF11=await sourceArticle('archon-military-installations');
for(const id of ["fornstein-defence-house","valour-barracks","harrowmere-training-grounds","westmere-air-station","stillbank-river-station","keldran-central-stores"]) assert.ok(installationsAF11.includes('/Galatonia/articles/'+id+'/'));
assert.match(await sourceArticle('fornstein-defence-house'),/located in Fornstein/);
assert.match(await sourceArticle('westmere-air-station'),/Station administration is distinct/);
assert.match(await sourceArticle('stillbank-river-station'),/does not constitute a sovereign coastal port/);
assert.match(await sourceArticle('keldran-central-stores'),/complements rather than replaces organic formation logistics/);

// AF12 — historical campaigns and distinguished personnel.
const personnelAF12=await sourceArticle('archon-military-historical-figures');
for(const id of ["edric-veyr","maereth-voss","levina-lorkurt","celene-arkwright","dorren-feldrik","elara-renn","mira-dalen"]) assert.ok(personnelAF12.includes('/Galatonia/articles/'+id+'/'));
assert.match(await sourceArticle('first-loretician-archon-war'),/1274 to 1282 A\.Di\./);
assert.match(await sourceArticle('second-loretician-archon-war'),/1612 to 1620 A\.Di\./);
assert.match(await sourceArticle('levina-lorkurt'),/first domestically produced Archon tank/);
assert.match(await sourceArticle('elara-renn'),/received the Silver Lantern/);
assert.match(await sourceArticle('maereth-voss'),/not an official military rank/);

// AF12.2 — author-directed military personalities.
const addedPersonalitiesAF12=await sourceArticle('archon-military-historical-figures');
for(const id of ["lorraine-voltrune","samuel-tarson","ferida-korilane"]) assert.ok(addedPersonalitiesAF12.includes('/Galatonia/articles/'+id+'/'));
assert.match(await sourceArticle('lorraine-voltrune'),/first Grand Marshal of the Archon Sphere/);
assert.match(await sourceArticle('samuel-tarson'),/following the \[Second Loretician–Archon War\]/);
assert.match(await sourceArticle('ferida-korilane'),/standard Armoured Company command appointment remains Captain/);

// UX05: verify section references and preserve original related metadata.
const ux05Notes = JSON.parse(await readFile(new URL('../sources/editorial/phase-4-hatnotes.json', import.meta.url),'utf8'));
for (const [id, notes] of Object.entries(ux05Notes.articles)) {
  const source = await sourceArticle(id);
  const html = await readFile(new URL('articles/' + id + '/index.html', root), 'utf8');
  for (const note of notes) {
    const heading = source.split('\n').find(line => /^#{2,3} /.test(line) && line.replace(/^#{2,3} /,'') === note.heading);
    assert.ok(heading, id + ': missing heading ' + note.heading);
    assert.ok(html.includes('<em>' + note.label + ':'), id + ': missing rendered hatnote');
    const segment = source.split(heading + '\n\n')[1].split(/\n(?=#{2,3} )/)[0];
    for (const target of note.targets) {
      assert.ok(segment.includes('/Galatonia/articles/' + target + '/'), id + ': missing section reference ' + target);
      assert.ok(source.split('\n---\n')[0].split('\n').includes('  - ' + target), id + ': unregistered reference ' + target);
    }
  }
}

// UX06: verify that catalogue data removed from flagship pages remains verbatim in specialist entries.
const ux06 = JSON.parse(await readFile(new URL('../sources/editorial/phase-4-condensation.json', import.meta.url),'utf8'));
for (const [id, record] of Object.entries(ux06.articles)) {
  assert.ok(record.after < record.before, id + ': condensed');
  const current = await sourceArticle(id);
  for (const edit of record.edits) if (edit.destination) {
    const detail = await sourceArticle(edit.destination);
    for (const row of edit.rows) assert.ok(detail.includes(row), id + ': retained catalogue row');
  }
}

// UX07 — preserve stable headings and all existing distinct article and chronology links.
const ux07 = JSON.parse(await readFile(new URL('../sources/editorial/phase-4-repetition.json', import.meta.url),'utf8'));
for (const [id, record] of Object.entries(ux07.articles)) {
  const source = await sourceArticle(id);
  const articleBody = source.split(/^---$/m)[2];
  if (id === 'archon-armed-forces') {
    const migration = JSON.parse(await readFile(new URL('../sources/editorial/phase-5-aaf-structure.json', import.meta.url),'utf8'));
    assert.deepEqual(migration.legacyHeadings.map(item=>item.original),record.headings);
    assert.deepEqual(articleBody.split('\n').filter(line=>/^#{2,4} /.test(line)),migration.currentHeadings);
    const html=await readFile(new URL('articles/'+id+'/index.html',root),'utf8');
    for(const item of migration.legacyHeadings) {
      assert.ok(migration.currentHeadings.includes(item.current),'preserved heading '+item.original);
      assert.ok(html.includes('id="'+item.anchor+'"'),'legacy anchor '+item.anchor);
    }
    assert.deepEqual(articleBody.split('\n').filter(line=>line.startsWith('|')).sort(),migration.tableRows);
  } else assert.deepEqual(articleBody.split('\n').filter(line=>/^#{2,3} /.test(line)), record.headings);
  for (const link of record.links) assert.ok(articleBody.includes(link), id + ': preserved link ' + link);
  assert.ok(record.after < record.before);
  for (const edit of record.edits) for (const destination of edit.destinations) assert.ok((await sourceArticle(destination)).length > 0);
}

// LE03: historical narrative integrations must remain linked to the established sources.
const le03=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-aaf-history.json',import.meta.url),'utf8'));
const le03Article=await sourceArticle(le03.article);
for(const record of le03.records) {
  assert.ok(le03Article.includes(record.added),'Missing historical integration: '+record.placement);
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0,'Missing historical source: '+source);
}
for(const link of [...le03.originalLinks,...le03.newContextualLinks]) assert.ok(le03Article.includes(link),'Missing historical context link: '+link);

// LE04: preserve source-grounded culture and keep unapproved proposals out of public prose.
const le04=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-aaf-culture.json',import.meta.url),'utf8'));
const le04Article=await sourceArticle(le04.article);
for(const record of le04.records) {
  assert.ok(le04Article.includes(record.added),'Missing cultural integration: '+record.placement);
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0,'Missing cultural source: '+source);
}
for(const link of [...le04.originalLinks,...le04.newContextualLinks]) assert.ok(le04Article.includes(link),'Missing culture context link: '+link);
for(const phrase of ['Many Peoples, One Duty.','One Sphere, Common Service.','I pledge my service to the Archon Sphere','Common Service Day']) assert.ok(!le04Article.includes(phrase),'Unapproved cultural proposal in flagship: '+phrase);

// LE06: validate actual editorial figure assets, metadata and static placement.
const le06=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-visual-assets.json',import.meta.url),'utf8'));
for (const asset of le06.assets) {
  assert.ok(asset.path.startsWith('public/'),'Expected public asset path');
  const filename=asset.path.slice('public/'.length);
  const html=await readFile(new URL('articles/'+asset.article+'/index.html',root),'utf8');
  const original=await readFile(new URL('../'+asset.path,import.meta.url),'utf8');
  assert.equal(await readFile(new URL(filename,root),'utf8'),original);
  assert.ok(html.includes('id="'+asset.anchor+'"'));
  assert.ok(html.includes('src="'+base+filename+'"'));
  assert.ok(html.includes('alt="'+asset.alt+'"'));
  assert.ok(html.includes(visualCaption(base+filename,asset.caption)));
  assert.ok(original.includes('<title id="title">')&&original.includes('<desc id="desc">'));
  for(const source of asset.sources) assert.ok((await sourceArticle(source)).length>0);
}

// LE07: quote provenance, named works and rendered source destinations.
const le07=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-aaf-documents.json',import.meta.url),'utf8'));
const le07Article=await sourceArticle(le07.article);
const le07Html=await readFile(new URL('articles/'+le07.article+'/index.html',root),'utf8');
const le07Bio=await sourceArticle(le07.quote.source);
assert.ok(le07Bio.includes(le07.quote.text));
assert.ok(le07Article.includes(le07.quote.text));
assert.ok(le07Html.includes('id="quotation-voltrune-common-service"'));
assert.ok(le07Html.includes('href="'+le07.quote.citation+'"'));
assert.ok((await readFile(new URL('articles/'+le07.quote.source+'/index.html',root),'utf8')).includes('id="'+le07.quote.sourceSection+'"'));
assert.equal(le07.quote.date,null);
assert.equal(le07.quote.primaryDocument,null);
for(const record of le07.records) assert.ok(le07Article.includes(record.added));
for(const work of le07.works) {
  const source=await sourceArticle(work.author);
  const rendered=await readFile(new URL('articles/'+work.author+'/index.html',root),'utf8');
  assert.ok(rendered.includes('id="'+work.section+'"'));
  for(const title of work.titles) { assert.ok(source.includes('| *'+title+'* |')); assert.ok(le07Article.includes('*'+title+'*')); }
  assert.equal(work.publicationDates,null);
}
for(const link of le07.originalLinks) assert.ok(le07Article.includes(link));

// LE08.1: preserve national flagship heading labels, original destinations, and documented sources.
const le081=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-nations-archon.json',import.meta.url),'utf8'));
const le081Source=historicalSource('src/content/articles/'+le081.article+'.md');
const le081Actual=await sourceArticle(le081.article);
const stageBHistory=JSON.parse(await readFile(new URL('../sources/editorial/archon-flagship-stage-b.json',import.meta.url),'utf8'));
let le081Live=le081Actual;
// Preserve Phase V passage assertions against the exact pre-consolidation
// article after verifying each authorised Stage B change in reverse order.
// The actual full source is independently verified later against the entire
// exact Stage B delta and its protected unique link roster.
for(const edit of [...stageBHistory.edits].reverse())for(const change of [...edit.changes].reverse()){
 assert.equal(le081Live.split(change.after).length,2,edit.id+' exact revised passage');
 le081Live=le081Live.replace(change.after,change.before);
}
for(const link of [...le081.originalLinks,...le081.newContextualLinks])assert.ok(le081Actual.includes(link));

const le081Body=le081Source.split(/^---$/m)[2];
// EM03 author-approved single-source migration: retain the original exact heading gate on the archived source, and require the staged public heading sequence.
const em03Archive=await readFile(new URL('../phase-viii/archon-sphere-baseline.md',import.meta.url),'utf8');
const em03Draft=await readFile(new URL('../phase-viii/archon-sphere-reconstruction-draft.md',import.meta.url),'utf8');
const em03Map=JSON.parse(await readFile(new URL('../phase-viii/archon-sphere-passage-map.json',import.meta.url),'utf8'));
assert.deepEqual(em03Archive.split(/^---$/m)[2].split('\n').filter(l=>/^#{2,4} /.test(l)),le081.currentHeadings);
const em04Approved=await readFile(new URL('../phase-viii/em04-approved-article.md',import.meta.url),'utf8');
const em07Approved=await readFile(new URL('../phase-viii/em07-approved-article.md',import.meta.url),'utf8');
assert.equal(le081Source,em07Approved);
const em03Headings=em03Draft.split(/^---$/m)[2].split('\n').filter(l=>/^#{2,4} /.test(l));
const em04Headings=em04Approved.split(/^---$/m)[2].split('\n').filter(l=>/^#{2,4} /.test(l));
assert.equal(em04Headings.length,55);
const em07Headings=le081Body.split('\n').filter(l=>/^#{2,4} /.test(l));
assert.equal(em07Headings.length,58);
assert.deepEqual(em07Headings.filter(h=>em04Headings.includes(h)),em04Headings);
for(const h of em03Headings)assert.ok(em04Headings.includes(h),'EM03 heading retained '+h);
assert.deepEqual(em03Headings.map(l=>l.replace(/^#+ /,'')),em03Map.newHeadings);
assert.equal(em03Headings.length,45);
for(const h of le081.currentHeadings)assert.ok(em03Headings.some(l=>l.replace(/^#+ /,'')===h.replace(/^#+ /,'')),'legacy heading retained: '+h);
assert.deepEqual([...le081.currentHeadings].sort(),[...le081.originalHeadings].sort());
assert.deepEqual(le081Body.split('\n').filter(l=>l.startsWith('|')).sort(),le081.originalTableRows);
for(const link of [...le081.originalLinks,...le081.newContextualLinks]) {assert.ok(le081Source.includes(link));assert.ok(le081Live.includes(link));}
for(const record of [...le081.edits,...le081.integrations]) {
  assert.ok(le081Source.includes(record.replacement??record.added));
  assert.ok(le081Live.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
}

// LE08.2: preserve Loretician historical overview, source references and heading labels.
const le082=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-nations-loretician.json',import.meta.url),'utf8'));
const le082Source=await sourceArticle(le082.article);
const le082Body=le082Source.split(/^---$/m)[2];
assert.deepEqual(le082Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le082.currentHeadings);
assert.deepEqual([...le082.currentHeadings].sort(),[...le082.originalHeadings].sort());
assert.deepEqual(le082Body.split('\n').filter(l=>l.startsWith('|')).sort(),le082.originalTableRows);
for(const link of [...le082.originalLinks,...le082.newContextualLinks]) assert.ok(le082Source.includes(link));
for(const record of [...le082.edits,...le082.integrations]) {
  assert.ok(le082Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
}

// LE08.3: preserve Misan heading labels, source links and canonical chronology references.
const le083=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-nations-misan.json',import.meta.url),'utf8'));
const le083Source=await sourceArticle(le083.article);
const le083Body=le083Source.split(/^---$/m)[2];
assert.deepEqual(le083Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le083.currentHeadings);
assert.deepEqual([...le083.currentHeadings].sort(),[...le083.originalHeadings].sort());
assert.deepEqual(le083Body.split('\n').filter(l=>l.startsWith('|')).sort(),le083.originalTableRows);
for(const link of [...le083.originalLinks,...le083.newContextualLinks]) assert.ok(le083Source.includes(link));
const le083Timeline=JSON.parse(await readFile(new URL('../'+le083.chronologySource,import.meta.url),'utf8'));
const le083Events=Array.isArray(le083Timeline)?le083Timeline:le083Timeline.events;
for(const record of [...le083.edits,...le083.integrations]) {
  assert.ok(le083Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le083Events.some(e=>e.id===event));
}

// LE08.4: preserve Algonian headings, city table, historical links and source evidence.
const le084=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-nations-algonia.json',import.meta.url),'utf8'));
const le084Source=await sourceArticle(le084.article);
const le084Body=le084Source.split(/^---$/m)[2];
assert.deepEqual(le084Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le084.currentHeadings);
assert.deepEqual([...le084.currentHeadings].sort(),[...le084.originalHeadings].sort());
assert.deepEqual(le084Body.split('\n').filter(l=>l.startsWith('|')).sort(),le084.originalTableRows);
for(const link of [...le084.originalLinks,...le084.newContextualLinks]) assert.ok(le084Source.includes(link));
const le084Timeline=JSON.parse(await readFile(new URL('../'+le084.chronologySource,import.meta.url),'utf8'));
const le084Events=Array.isArray(le084Timeline)?le084Timeline:le084Timeline.events;
for(const record of [...le084.edits,...le084.integrations]) {
  assert.ok(le084Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le084Events.some(e=>e.id===event));
}

// LE08.5: preserve the Cradle Parliament's existing structure and canonical references.
const le085=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-nations-cradle.json',import.meta.url),'utf8'));
const le085Source=await sourceArticle(le085.article);
const le085Body=le085Source.split(/^---$/m)[2];
assert.deepEqual(le085Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le085.currentHeadings);
assert.deepEqual(le085.currentHeadings.filter(h=>!le085.addedHeadings.includes(h)),le085.originalHeadings);
assert.deepEqual(le085Body.split('\n').filter(l=>l.startsWith('|')).sort(),le085.originalTableRows);
for(const link of [...le085.originalLinks,...le085.newContextualLinks]) assert.ok(le085Source.includes(link));
const le085Timeline=JSON.parse(await readFile(new URL('../'+le085.chronologySource,import.meta.url),'utf8'));
const le085Events=Array.isArray(le085Timeline)?le085Timeline:le085Timeline.events;
for(const record of [...le085.edits,...le085.integrations]) {
  assert.ok(le085Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le085Events.some(e=>e.id===event));
}

// LE08.6: preserve Dwarven institutional distinctions, historical evidence and source references.
const le086=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-nations-dwarves.json',import.meta.url),'utf8'));
const le086Source=await sourceArticle(le086.article);
const le086Body=le086Source.split(/^---$/m)[2];
assert.deepEqual(le086Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le086.currentHeadings);
assert.deepEqual([...le086.currentHeadings].sort(),[...le086.originalHeadings].sort());
assert.deepEqual(le086Body.split('\n').filter(l=>l.startsWith('|')).sort(),le086.originalTableRows);
for(const link of [...le086.originalLinks,...le086.newContextualLinks]) assert.ok(le086Source.includes(link));
const le086Timeline=JSON.parse(await readFile(new URL('../'+le086.chronologySource,import.meta.url),'utf8'));
const le086Events=Array.isArray(le086Timeline)?le086Timeline:le086Timeline.events;
for(const record of [...le086.edits,...le086.integrations]) {
  assert.ok(le086Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le086Events.some(e=>e.id===event));
}
assert.ok(le086Source.includes('Attendance is voluntary, but affected city-states accept the resulting decision'));

// LE08.7: preserve Mesomaic political distinctions and chronology evidence.
const le087=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-nations-mesomaic.json',import.meta.url),'utf8'));
const le087Source=await sourceArticle(le087.article);
const le087Body=le087Source.split(/^---$/m)[2];
assert.deepEqual(le087Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le087.currentHeadings);
assert.deepEqual([...le087.currentHeadings].sort(),[...le087.originalHeadings].sort());
assert.deepEqual(le087Body.split('\n').filter(l=>l.startsWith('|')).sort(),le087.originalTableRows);
for(const link of [...le087.originalLinks,...le087.newContextualLinks]) assert.ok(le087Source.includes(link));
const le087Timeline=JSON.parse(await readFile(new URL('../'+le087.chronologySource,import.meta.url),'utf8'));
const le087Events=Array.isArray(le087Timeline)?le087Timeline:le087Timeline.events;
for(const record of [...le087.edits,...le087.integrations]) {
  assert.ok(le087Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le087Events.some(e=>e.id===event));
}

// LE08.8: preserve Thalassian autonomy, historical evidence and comparative table.
const le088=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-nations-thalassian.json',import.meta.url),'utf8'));
const le088Source=await sourceArticle(le088.article);
const le088Body=le088Source.split(/^---$/m)[2];
assert.deepEqual(le088Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le088.originalHeadings);
assert.deepEqual(le088Body.split('\n').filter(l=>l.startsWith('|')).sort(),le088.originalTableRows);
for(const link of [...le088.originalLinks,...le088.newContextualLinks]) assert.ok(le088Source.includes(link));
const le088Timeline=JSON.parse(await readFile(new URL('../'+le088.chronologySource,import.meta.url),'utf8'));
const le088Events=Array.isArray(le088Timeline)?le088Timeline:le088Timeline.events;
for(const record of [...le088.edits,...le088.integrations]) {
  assert.ok(le088Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le088Events.some(e=>e.id===event));
}

// LE09.1: preserve foundational cosmology, historical references and racial distinctions.
const le091=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-foundation-amalgamation.json',import.meta.url),'utf8'));
const le091Source=await sourceArticle(le091.article);
const le091Body=le091Source.split(/^---$/m)[2];
assert.deepEqual(le091Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le091.originalHeadings);
assert.deepEqual(le091Body.split('\n').filter(l=>l.startsWith('|')).sort(),le091.originalTableRows);
for(const link of [...le091.originalLinks,...le091.newContextualLinks]) assert.ok(le091Source.includes(link));
const le091Timeline=JSON.parse(await readFile(new URL('../'+le091.chronologySource,import.meta.url),'utf8'));
const le091Events=Array.isArray(le091Timeline)?le091Timeline:le091Timeline.events;
for(const record of [...le091.edits,...le091.integrations]) {
  assert.ok(le091Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le091Events.some(e=>e.id===event));
}
assert.ok(le091Source.includes('The cause of the Closing remains unknown.'));

// LE09.2: preserve Catastrophe chronology, original headings and historical evidence.
const le092=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-foundation-catastrophe.json',import.meta.url),'utf8'));
const le092Source=await sourceArticle(le092.article);
const le092Body=le092Source.split(/^---$/m)[2];
assert.deepEqual(le092Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le092.currentHeadings);
assert.deepEqual(le092.currentHeadings.filter(h=>!le092.addedHeadings.includes(h)),le092.originalHeadings);
assert.deepEqual(le092Body.split('\n').filter(l=>l.startsWith('|')).sort(),le092.originalTableRows);
for(const link of [...le092.originalLinks,...le092.newContextualLinks]) assert.ok(le092Source.includes(link));
const le092Timeline=JSON.parse(await readFile(new URL('../'+le092.chronologySource,import.meta.url),'utf8'));
const le092Events=Array.isArray(le092Timeline)?le092Timeline:le092Timeline.events;
for(const record of [...le092.edits,...le092.integrations]) {
  assert.ok(le092Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le092Events.some(e=>e.id===event));
}

// LE09.3: preserve relative geography, original headings, table, links and source evidence.
const le093=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-foundation-geography.json',import.meta.url),'utf8'));
const le093Source=await sourceArticle(le093.article);
const le093Body=le093Source.split(/^---$/m)[2];
assert.deepEqual(le093Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le093.originalHeadings);
assert.deepEqual(le093Body.split('\n').filter(l=>l.startsWith('|')).sort(),le093.originalTableRows);
for(const link of [...le093.originalLinks,...le093.newContextualLinks]) assert.ok(le093Source.includes(link));
const le093Timeline=JSON.parse(await readFile(new URL('../'+le093.chronologySource,import.meta.url),'utf8'));
const le093Events=Array.isArray(le093Timeline)?le093Timeline:le093Timeline.events;
for(const record of [...le093.edits,...le093.integrations]) {
  assert.ok(le093Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le093Events.some(e=>e.id===event));
}

// LE09.4: preserve religious classifications, source evidence and historical references.
const le094=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-foundation-religion.json',import.meta.url),'utf8'));
const le094Source=await sourceArticle(le094.article);
const le094Body=le094Source.split(/^---$/m)[2];
assert.deepEqual(le094Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le094.originalHeadings);
assert.deepEqual(le094Body.split('\n').filter(l=>l.startsWith('|')).sort(),le094.originalTableRows);
for(const link of [...le094.originalLinks,...le094.newContextualLinks]) assert.ok(le094Source.includes(link));
const le094Timeline=JSON.parse(await readFile(new URL('../'+le094.chronologySource,import.meta.url),'utf8'));
const le094Events=Array.isArray(le094Timeline)?le094Timeline:le094Timeline.events;
for(const record of [...le094.edits,...le094.integrations]) {
  assert.ok(le094Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le094Events.some(e=>e.id===event));
}

// LE09.5: preserve the four-discipline system, resource constraints and source evidence.
const le095=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-foundation-magic.json',import.meta.url),'utf8'));
const le095Source=await sourceArticle(le095.article);
const le095Body=le095Source.split(/^---$/m)[2];
assert.deepEqual(le095Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le095.originalHeadings);
assert.deepEqual(le095Body.split('\n').filter(l=>l.startsWith('|')).sort(),le095.originalTableRows);
for(const link of [...le095.originalLinks,...le095.newContextualLinks]) assert.ok(le095Source.includes(link));
const le095Timeline=JSON.parse(await readFile(new URL('../'+le095.chronologySource,import.meta.url),'utf8'));
const le095Events=Array.isArray(le095Timeline)?le095Timeline:le095Timeline.events;
for(const record of [...le095.edits,...le095.integrations]) {
  assert.ok(le095Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le095Events.some(e=>e.id===event));
}


// LE09.6: preserve technological traditions, historical links, catalogue and provenance.
const le096=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-foundation-technology.json',import.meta.url),'utf8'));
const le096Source=await sourceArticle(le096.article);
const le096Body=le096Source.split(/^---$/m)[2];
assert.deepEqual(le096Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le096.originalHeadings);
assert.deepEqual(le096Body.split('\n').filter(l=>l.startsWith('|')).sort(),le096.originalTableRows);
for(const link of [...le096.originalLinks,...le096.newContextualLinks]) assert.ok(le096Source.includes(link));
const le096Timeline=JSON.parse(await readFile(new URL('../'+le096.chronologySource,import.meta.url),'utf8'));
const le096Events=Array.isArray(le096Timeline)?le096Timeline:le096Timeline.events;
for(const record of [...le096.edits,...le096.integrations]) {
  assert.ok(le096Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le096Events.some(e=>e.id===event));
}


// LE09.7: preserve the contemporary geopolitical overview and chronology.
const le097=JSON.parse(await readFile(new URL('../sources/editorial/phase-5-foundation-present.json',import.meta.url),'utf8'));
const le097Source=await sourceArticle(le097.article);
const le097Body=le097Source.split(/^---$/m)[2];
assert.deepEqual(le097Body.split('\n').filter(l=>/^#{2,4} /.test(l)),le097.originalHeadings);
for(const link of [...le097.originalLinks,...le097.newContextualLinks]) assert.ok(le097Source.includes(link));
const le097Timeline=JSON.parse(await readFile(new URL('../'+le097.chronologySource,import.meta.url),'utf8'));
const le097Events=Array.isArray(le097Timeline)?le097Timeline:le097Timeline.events;
for(const record of [...le097.edits,...le097.integrations]) {
  assert.ok(le097Source.includes(record.replacement??record.added));
  for(const source of record.sources) assert.ok((await sourceArticle(source)).length>0);
  for(const event of record.events) assert.ok(le097Events.some(e=>e.id===event));
}


// AS02.1: author-approved regional history supplement; master chronology preserved.
const as021=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-arkos-foundations.json',import.meta.url),'utf8'));
assert.equal(as021.clans.length,12);
assert.equal(new Set(as021.clans).size,12);
const as021Clans=await sourceArticle('twelve-founding-clans');
for(const clan of as021.clans) assert.ok(as021Clans.includes('| Clan '+clan+' |'));
assert.ok(as021Clans.includes('Victorious House'));
for(const id of as021.newArticles) assert.match(await sourceArticle(id),/^status: canon$/m);
for(const event of as021.events) assert.ok(canonical.events.some(e=>e.id===event));
assert.match(await sourceArticle('veyrath-system'),/347 A\.Di\./);
assert.match(await sourceArticle('veyrath-system'),/not a mature Cradle Parliament/);
assert.match(await sourceArticle('pre-imperial-arkos'),/311–375 A\.Di\./);
assert.match(await sourceArticle('pre-imperial-arkos'),/Misantha societies/);

// AS02.2 — preserve the agreed constitutional distinction and naming.
const as022House=await sourceArticle('imperial-house-of-arkos');
const as022Gov=await sourceArticle('government-of-arkos');
assert.match(as022House,/female High Elven members of the Imperial House/);
assert.match(as022House,/unwritten political convention/);
assert.match(as022Gov,/declarations of war, significant changes to imperial taxation/);
assert.match(await sourceArticle('twelve-founding-clans'),/^title: "Twelve Great Clans of Arkos"$/m);

// AS02.3: distinguish initial mobility from later entrenched economic disparities.
const as023=await sourceArticle('veyrath-system');
for(const stage of ['Administrative stratification','Institutional stratification','Socioeconomic stratification','Entrenched racial inequality']) assert.ok(as023.includes(stage));
assert.match(as023,/not universally enslaved or bound to the land/);
assert.match(as023,/disparities produced by the system/);

// AS02.4 — noble recognition does not make public office hereditary.
const as024=await sourceArticle('arkosian-peerage');
assert.match(as024,/Ordinary Elves could obtain recognition/);
assert.match(as024,/not automatically inherited/);
assert.match(as024,/Certain entitlements could be hereditary/);
assert.match(as024,/rather than through a fixed allocation of offices/);

// AS02.4.1 — twelve approved Clan reputations, not exclusive portfolios.
const as0241=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-great-clan-reputations.json',import.meta.url),'utf8'));
const as0241Article=await sourceArticle('twelve-founding-clans');
assert.equal(Object.keys(as0241.profiles).length,12);
for(const [clan,reputation] of Object.entries(as0241.profiles)) assert.ok(as0241Article.split('\n').some(line=>line.startsWith('| Clan '+clan+' |')&&line.endsWith('| '+reputation+' |')));
assert.match(as0241Article,/not constitutionally assigned portfolios/);

// AS02.6–7: urban administration and socioeconomic interdependence.
const as0267=await sourceArticle('arkosian-settlements-and-urban-society');
assert.match(as0267,/governed by appointed officials/);
assert.match(as0267,/paid tribute to their governing Clans/);
assert.match(as0267,/multiracial centres of settlement and exchange/);
assert.match(as0267,/dependent on employment, income, exchange and the wider economy/);

// AS02.5.1 — distinguish the planned imperial capital from ancestral Clan seats.
const as0251=await sourceArticle('fornstein');
assert.match(as0251,/Founded by the Imperial House during the middle to later imperial period/);
assert.match(as0251,/distinct sphere of imperial influence/);
assert.match(as0251,/directly administered by the imperial establishment/);
assert.match(as0251,/Fornstein continued as the capital of the Archon Sphere/);
assert.match(as0251,/precise founding year/);

// AS02.8.1 — professional recruitment is not equality of opportunity.
const as0281=await sourceArticle('arkosian-imperial-civil-service');
assert.match(as0281,/examinations, qualifications and assessments of competence alongside existing patronage/);
assert.match(as0281,/shaped by generations of racial stigma/);
assert.match(as0281,/did not guarantee impartial assessment or equal access/);

// AS02.13.1 — distinguish the first war from the later revolution.
const as02131=await sourceArticle('first-arkos-civil-war');
assert.match(as02131,/376–430 A.Di./);
assert.match(as02131,/competing aristocratic and territorial interests/);
assert.match(as02131,/grievances unresolved/);

// AS02.13.2 — early settlement must remain distinct from the Great Settlement.
const as02132=await sourceArticle('arkosian-articles-of-settlement');
assert.match(as02132,/negotiated agreement of 430 A.Di./);
assert.match(as02132,/Retained the Veyrath System/);
assert.match(as02132,/distinct from the \[Great Settlement\]/);

// AS02.11.1 — standing professional service did not abolish inherited restrictions.
const as02111=await sourceArticle('arkosian-imperial-formations');
assert.match(as02111,/predominantly professional standing military/);
assert.match(as02111,/Territorial obligations, retainer service and voluntary remunerated enlistment/);
assert.match(as02111,/Purchased commissions were common/);

// AS02.11.2 — distinguish personal patronage from formal rank and early associations from revolution.
const as02112Service=await sourceArticle('arkosian-imperial-military-service');
const as02112Brown=await sourceArticle('browncoats');
assert.match(as02112Service,/without holding formal military rank/);
assert.match(as02112Service,/Veteran welfare was conditional/);
assert.match(as02112Brown,/rather than an explicitly revolutionary organisation/);
assert.match(as02112Brown,/professional recognition, improved welfare and protection of their rights/);

// AS02.13.3 — economic catalyst, chronology and preserved uncertainty.
const as02133=await sourceArticle('second-arkos-civil-war');
assert.match(as02133,/686–720 A.Di./);
assert.match(as02133,/Economic difficulty became the catalyst/);
assert.match(as02133,/imperial order survived/);

// AS02.13.4–5 — provenance, decentralised opposition and imperial retrenchment.
const as021345Affair=await sourceArticle('estates-affair');
const as021345Queen=await sourceArticle('queen-toura');
const as021345War=await sourceArticle('second-arkos-civil-war');
assert.match(as021345Affair,/If grain is so dear in the markets, let them draw upon their estates/);
assert.match(as021345Affair,/Record of the Municipal Petitions of 685 A.Di./);
assert.match(as021345Queen,/tighten her political circle and enforce greater insulation/);
assert.match(as021345War,/heavily decentralised/);

// AS02.13.6–7 — limited concessions and distinguish principal fiscal cause from contributing persecution.
const as021367Reforms=await sourceArticle('touran-reforms');
const as021367Inq=await sourceArticle('arkosian-inquisition');
const as021367War=await sourceArticle('third-arkos-civil-war');
assert.match(as021367Reforms,/first meaningful opening of commissioned military service to non-Elves/);
assert.match(as021367Inq,/root out political dissidents as traitors/);
assert.match(as021367War,/principal cause was the Imperial House's disproportionate increase in taxation across the racial strata/);

// AS02.13.8 — fiscal motivation and unequal representation without inventing seat allocations.
const as02138=await sourceArticle('arkosian-fiscal-crisis');
assert.match(as02138,/reluctant to antagonise the Great Clans/);
assert.match(as02138,/limited number of representative votes in comparison to their population size/);
assert.match(as02138,/Great Clans and Elven representatives held greater voting power/);

// AS02.13.9–10 — unequal Assembly, Walkout and Terio's distinct service roles.
const as02139Assembly=await sourceArticle('imperial-assembly-of-arkos');
const as021310Walk=await sourceArticle('great-walkout');
const as021310Terio=await sourceArticle('isabelle-terio');
assert.match(as02139Assembly,/institutional standing rather than population size/);
assert.match(as021310Walk,/842 A.Di./);
assert.match(as021310Terio,/Human Sergeant/);
assert.match(as021310Terio,/Garuda Imperial Formations/);

// AS02.13.11 — abstention and professional solidarity.
const as021311=await sourceArticle('garuda-abstention');
assert.match(as021311,/honour, camaraderie and the life of soldiering/);
assert.match(as021311,/determination of will to decide the fate of the Empire/);
assert.match(as021311,/precise day, venue and archival particulars/);

// AS02.13.12 — named speaker and source for Garuda declaration.
const as021312=await sourceArticle('aelandra-garuda');
assert.match(as021312,/Lady Aelandra Garuda, senior officer of the Garuda Imperial Formations, 843 A.Di., \*The Garuda Declaration of Abstention\*/);
assert.match(as021312,/Let the determination of will decide the fate of the Empire/);

// AS02.13.13 — preserve supplied wartime incidents without unsupported attributions.
const as021313Burn=await sourceArticle('burning-of-house-chantelle');
const as021313Mass=await sourceArticle('massacre-of-tavern-bosch');
const as021313Exec=await sourceArticle('public-execution-of-yulia-merenault');
assert.match(as021313Burn,/political House of Arkosian High Society/);
assert.match(as021313Mass,/Black Talvoss Guard/);
assert.match(as021313Mass,/Talvoss-raised Humans/);
assert.match(as021313Exec,/Civil Education Committee/);
assert.match(as021313Exec,/false promises/);

// AS02.13.14 — rival factions and military grievance without invented event attribution.
const as021314Battle=await sourceArticle('battle-of-the-dare-cliffs');
const as021314Spears=await sourceArticle('hawthorn-spears');
assert.match(as021314Battle,/incompetent Elven leadership/);
assert.match(as021314Battle,/dishonourably discharged/);
assert.match(as021314Spears,/killed Elves without distinction/);
assert.match(as021314Spears,/exterminated Human opposition groups/);

// AS02.13.15 — explicit attribution of the Tavern Bosch massacre.
const as021315Guard=await sourceArticle('black-talvoss-guard');
const as021315Mass=await sourceArticle('massacre-of-tavern-bosch');
assert.match(as021315Guard,/ended in a Browncoat defeat/);
assert.match(as021315Mass,/Survivors of the defeated Browncoat force subsequently perpetrated the retaliatory massacre/);
assert.match(as021315Mass,/command responsibility/);

// AS02.13.16–17 — distinguish confirmed political silence from possible private discipline; siege and council.
const as021317Siege=await sourceArticle('siege-of-rosenfeld');
const as021317Council=await sourceArticle('arkosian-revolutionary-council');
const as021316Bosch=await sourceArticle('massacre-of-tavern-bosch');
assert.match(as021317Siege,/approximately half the population had starved/);
assert.match(as021317Council,/civilian opposition leaders/);
assert.match(as021316Bosch,/politically ignored/);
assert.match(as021316Bosch,/their occurrence and nature are not established/);

// AS02.13.18 — negotiated transition, Tekan and preserved chronology.
const as021318Tekan=await sourceArticle('tekan');
const as021318Fracture=await sourceArticle('imperial-house-civil-war');
const as021318Settlement=await sourceArticle('great-settlement');
assert.match(as021318Tekan,/youngest daughter/);
assert.match(as021318Tekan,/first Archon/);
assert.match(as021318Fracture,/not a fourth Arkos Civil War/);
assert.match(as021318Settlement,/abolished formal racial caste privileges/);
assert.match(as021318Settlement,/852 A.Di./);

// AS02.14.1 — preserve author-delegated outcomes and distinguish family from former privileges.
const as02141=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-great-clan-outcomes.json',import.meta.url),'utf8'));
const as02141Article=await sourceArticle('postwar-fate-of-the-great-clans');
assert.equal(as02141.outcomes.length,12);
assert.equal(new Set(as02141.outcomes.map(x=>x.clan)).size,12);
assert.equal(as02141.outcomes.filter(x=>x.fate.startsWith('Survived')).length,6);
assert.equal(as02141.outcomes.filter(x=>x.fate==='Dissolved').length,6);
for(const x of as02141.outcomes) assert.ok(as02141Article.includes('| Clan '+x.clan+' | '+x.fate+' |'));
assert.match(as02141Article,/did not imply extermination/);

// AS02.14.2 — approved mixed representation and strict ratios; no proposed figures.
const as02142=await sourceArticle('matriarch-council');
assert.match(as02142,/mixed territorial and community representation/);
assert.match(as02142,/strict racial ratios/);
// Exact allocations subsequently approved under delegated authority (AS02.14.3).
assert.match(as02142,/120 ordinary voting councillors/);

// AS02.14.3 — validate exact allocations, thresholds and source agreement.
const as02143=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-electoral-system.json',import.meta.url),'utf8'));
const as02143Article=await sourceArticle('archonian-electoral-system');
assert.equal(as02143.allocation.reduce((s,r)=>s+r.total,0),120);
assert.equal(as02143.allocation.reduce((s,r)=>s+r.territorial,0),80);
assert.equal(as02143.allocation.reduce((s,r)=>s+r.community,0),40);
assert.equal(as02143.allocation.reduce((s,r)=>s+r.share,0),100);
for(const r of as02143.allocation){assert.equal(r.total,r.territorial+r.community);assert.equal(r.total*100/120,r.share);assert.equal(r.territorial*100/80,r.share);assert.equal(r.community*100/40,r.share);const row='| '+r.people+' | '+r.territorial+' | '+r.community+' | '+r.total+' | '+r.share+'% |';assert.ok(as02143Article.includes(row));assert.ok(as02142.includes(row));}
assert.match(as02142,/at least 61 affirmative votes/);
assert.match(as02142,/at least 80 affirmative votes/);
assert.match(as02142,/no ordinary vote, casting vote or unilateral legislative veto/);
assert.match(as02143Article,/No Great Clan or other family possesses hereditary representation/);

// AS02.14.4 — approved civilian structure and preserved military distinction.
const as02144=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-civilian-government.json',import.meta.url),'utf8'));
const as02144Gov=await sourceArticle('archonian-civilian-government');
const as02144Service=await sourceArticle('archonian-civil-service');
assert.equal(as02144.departments.length,11);
assert.equal(new Set(as02144.departments.map(x=>x.name)).size,11);
for(const d of as02144.departments)assert.ok(as02144Gov.includes('| '+d.name+' | '+d.responsibilities+' |'));
assert.match(as02144Gov,/no separate conventional Department of Defence/);
assert.match(as02144Gov,/not serving members of the Matriarch Council/);
assert.match(as02144Service,/no racial restrictions or hereditary entitlement/);

// AS02.14.6 — distinguish police representation objectives from binding electoral allocations.
const as02146=await sourceArticle('archonian-constabulary');
assert.match(as02146,/Since its inception/);
assert.match(as02146,/Humans constitute a substantial proportion/);
assert.match(as02146,/distributing personnel of different peoples across its establishments/);
assert.match(as02146,/No particular numerical target or achieved ratio/);

// AS02.14.7–9 — unified policing and distinct wartime civilian intelligence institution.
const as02149=await sourceArticle('directorate-of-state-intelligence');
assert.match(as02146,/unified national police institution with decentralised regional commands/);
assert.match(as02146,/Municipalities do not maintain independent police forces/);
assert.match(as02149,/1274–1282 A.Di./);
assert.match(as02149,/no ordinary arrest powers/);
assert.match(as02149,/No direct institutional or personnel succession/);
assert.match(as02149,/without a prescribed racial ratio/);

// AS02.15.1 — preserve the approved mixed territorial model without inventing subdivisions.
const as02151=await sourceArticle('archonian-territorial-government');
assert.match(as02151,/elected territorial assemblies with nationally appointed professional administrators/);
assert.match(as02151,/Regional assemblies do not possess independent sovereignty/);
assert.match(as02151,/number, names and boundaries of these subdivisions/);
assert.match(as02151,/\| Territories \|/);
assert.match(as02151,/\| Districts \|/);
assert.match(as02151,/\| Municipalities \|/);

// AS02.15.2–3 — regional safeguards and distinct capital administration.
assert.match(as02151,/guaranteeing minimum representation to qualifying minority communities/);
assert.match(as02151,/do not automatically reproduce the national Matriarch Council/);
assert.match(as02151,/National Capital Territory outside the ordinary territorial framework/);
const as02153=await sourceArticle('fornstein');
assert.match(as02153,/Fornstein constitutes the National Capital Territory/);
assert.match(as02153,/its own elected municipal council/);

// AS02.16.1 — independent unified judiciary and constitutional authority.
const as02161=await sourceArticle('archonian-judiciary');
const as02161Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-judiciary.json',import.meta.url),'utf8'));
assert.match(as02161,/independent unified national court system/);
for(const court of ['Supreme Court','Territorial Courts of Appeal','District Courts','Municipal Courts']) assert.ok(as02161.includes('| '+court+' |'));
assert.match(as02161,/reviews government action against constitutional requirements/);
assert.match(as02161,/does not exercise adjudicative authority/);
assert.equal(as02161Record.masterTimelineChanges,0);
assert.equal(as02161Record.atlasChanges,0);
for(const id of as02161Record.revisedArticles) assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/archonian-judiciary/'));

// AS02.16.2 — professional appointments, confirmation and independence.
const as02162Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-judicial-appointments.json',import.meta.url),'utf8'));
assert.match(as02161,/independent Judicial Appointments Commission assesses candidates/);
assert.match(as02161,/directly appoints judges of the Municipal Courts, District Courts and Territorial Courts of Appeal/);
assert.match(as02161,/nominated by the Commission and confirmed by the Matriarch Council/);
assert.match(as02161,/Neither the Archon nor the Matriarch Council may direct judges in individual cases/);
assert.match(as02161,/cannot be removed solely because their rulings are politically inconvenient/);
assert.match(as02161,/Judicial misconduct is subject to formal disciplinary proceedings/);
for(const id of as02162Record.revisedArticles)assert.match(await sourceArticle(id),/Judicial Appointments Commission/);
assert.equal(as02162Record.masterTimelineChanges,0);
assert.equal(as02162Record.atlasChanges,0);

// AS02.16.3 — mixed professional judicial tenure.
const as02163Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-judicial-tenure.json',import.meta.url),'utf8'));
for(const court of ['Municipal Courts','District Courts','Territorial Courts of Appeal']) assert.ok(as02161.includes('| '+court+' | Continuing professional appointment |'));
assert.ok(as02161.includes('| Supreme Court | Twelve-year non-renewable term |'));
assert.match(as02161,/single twelve-year non-renewable term regardless of race or natural lifespan/);
assert.match(as02161,/Former Supreme Court judges may return to subordinate judicial service, pursue legal scholarship or retire/);
for(const id of as02163Record.revisedArticles)assert.match(await sourceArticle(id),/twelve-year non-renewable term/);
assert.equal(as02163Record.masterTimelineChanges,0);
assert.equal(as02163Record.atlasChanges,0);

// AS02.16.4 — equal constitutional representation and professional merit.
const as02164Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-judicial-representation.json',import.meta.url),'utf8'));
assert.equal(as02164Record.supremeCourtSeats.length,5);
assert.equal(new Set(as02164Record.supremeCourtSeats.map(x=>x.community)).size,5);
assert.equal(as02164Record.supremeCourtSeats.reduce((n,x)=>n+x.seats,0),15);
for(const row of as02164Record.supremeCourtSeats){assert.equal(row.seats,3);assert.equal(row.share,20);assert.ok(as02161.includes('| '+row.community+' | 3 | 20% |'));}
assert.match(as02161,/equal judicial authority irrespective of ancestry/);
assert.match(as02161,/not delegates or political representatives of their racial communities/);
assert.match(as02161,/merit-based without mandatory numerical quotas/);
assert.match(as02161,/Judicial Appointments Commission must include all five recognised communities/);
for(const id of as02164Record.revisedArticles)assert.match(await sourceArticle(id),/fifteen judges|fifteen seats/);
assert.equal(as02164Record.masterTimelineChanges,0);
assert.equal(as02164Record.atlasChanges,0);

// AS02.16.5 — mixed professional Commission with concurrent equal community representation.
const as02165=await sourceArticle('judicial-appointments-commission');
const as02165Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-judicial-appointments-commission.json',import.meta.url),'utf8'));
assert.equal(as02165Record.professionalSeats.length,4);
assert.equal(as02165Record.professionalSeats.reduce((n,x)=>n+x.seats,0),15);
assert.deepEqual(as02165Record.professionalSeats.map(x=>x.seats),[5,5,3,2]);
for(const row of as02165Record.professionalSeats)assert.ok(as02165.includes('| '+row.category+' | '+row.seats+' |'));
assert.equal(as02165Record.communitySeats.length,5);
assert.equal(as02165Record.communitySeats.reduce((n,x)=>n+x.seats,0),15);
for(const row of as02165Record.communitySeats){assert.equal(row.seats,3);assert.equal(row.share,20);assert.ok(as02165.includes('| '+row.community+' | 3 | 20% |'));}
assert.equal(as02165Record.termYears,6);
assert.equal(as02165Record.renewable,false);
assert.match(as02165,/six-year non-renewable terms/);
assert.match(as02165,/refers serious cases to an independent disciplinary process/);
assert.match(as02165,/cannot concurrently serve as commissioners/);
assert.match(as02165,/cannot participate in decisions concerning their own judicial appointments/);
assert.match(as02165,/cannot direct court rulings, reverse judicial decisions or determine the outcome of individual cases/);
for(const id of as02165Record.revisedArticles)assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/judicial-appointments-commission/'));
assert.equal(as02165Record.masterTimelineChanges,0);
assert.equal(as02165Record.atlasChanges,0);

// AS02.16.6 — distributed nominations and constitutional confirmation.
const as02166Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-commissioner-appointments.json',import.meta.url),'utf8'));
assert.equal(as02166Record.nominatingAuthorities.length,4);
assert.deepEqual(as02166Record.nominatingAuthorities.map(x=>x.seats),[5,5,3,2]);
assert.equal(as02166Record.nominatingAuthorities.reduce((n,x)=>n+x.seats,0),15);
for(const row of as02166Record.nominatingAuthorities)assert.ok(as02165.includes('| '+row.authority+' | '+row.seats+' |'));
assert.equal(as02166Record.confirmationVotes,80);
assert.equal(as02166Record.authorisedCouncilSeats,120);
assert.match(as02165,/professional and racial allocations are satisfied concurrently/);
assert.match(as02165,/at least 80 affirmative votes from the 120 authorised voting seats/);
assert.match(as02165,/Council cannot substitute its own candidates/);
assert.match(as02165,/Rejected nominations are returned to the relevant nominating institutions/);
assert.match(as02165,/individual professional capacity/);
assert.match(as02165,/Neither the Council nor the nominating institutions may recall commissioners at discretion/);
for(const id of as02166Record.revisedArticles){const article=await sourceArticle(id);assert.match(article,/80/);assert.match(article,/120/);}
assert.equal(as02166Record.masterTimelineChanges,0);
assert.equal(as02166Record.atlasChanges,0);

// AS02.16.7 — internal elective leadership, fixed thresholds and inclusive quorum.
const as02167Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-commission-leadership.json',import.meta.url),'utf8'));
assert.equal(as02167Record.authorisedMembers,15);
assert.equal(as02167Record.leadershipTermYears,3);
assert.equal(as02167Record.underlyingMembershipTermYears,6);
assert.equal(as02167Record.leadershipDifferentCommunities,true);
assert.equal(as02167Record.votesPerMember,1);
assert.equal(as02167Record.castingVote,false);
assert.deepEqual(as02167Record.thresholds.map(x=>x.votes),[8,10,10,10,10]);
for(const row of as02167Record.thresholds)assert.ok(as02165.includes('| '+row.decision+' | '+row.votes+' of 15 |'));
assert.equal(as02167Record.quorum,10);
assert.equal(as02167Record.minimumEligiblePerCommunity,1);
assert.equal(as02167Record.thresholdsReducedByVacancyOrRecusal,false);
assert.equal(as02167Record.secretariatVoting,false);
assert.match(as02165,/elect a Chief Commissioner and Deputy Chief Commissioner from within their fifteen-member establishment/);
assert.match(as02165,/three-year leadership terms without extending their underlying six-year non-renewable membership/);
assert.match(as02165,/Chief and Deputy must belong to different recognised racial communities/);
assert.match(as02165,/Chief Commissioner has no casting vote/);
assert.match(as02165,/without unilateral judicial appointment authority/);
assert.match(as02165,/Quorum requires ten eligible commissioners, including at least one from each of the five recognised racial communities/);
assert.match(as02165,/Recusals and vacancies do not reduce the required affirmative voting thresholds/);
assert.match(as02165,/permanent non-voting Secretariat/);
for(const id of as02167Record.revisedArticles)assert.match(id===le081.article?le081Live:await sourceArticle(id),/three-year leadership terms/);
assert.equal(as02167Record.masterTimelineChanges,0);
assert.equal(as02167Record.atlasChanges,0);

// AS02.16.8 — flexible appellate panels and constitutional plenary.
const as02168Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-supreme-court-procedure.json',import.meta.url),'utf8'));
assert.equal(as02168Record.authorisedJudges,15);
assert.equal(as02168Record.leadershipElectionVotes,10);
assert.equal(as02168Record.leadershipTermYears,4);
assert.equal(as02168Record.underlyingJudicialTermYears,12);
assert.equal(as02168Record.leadershipDifferentCommunities,true);
assert.equal(as02168Record.castingVote,false);
assert.equal(as02168Record.ordinaryPanelSize,5);
assert.equal(as02168Record.judgesPerCommunityPerPanel,1);
assert.equal(as02168Record.ordinaryJudgmentVotes,3);
assert.equal(as02168Record.plenaryQuorum,10);
assert.equal(as02168Record.plenaryMinimumCommunities,5);
assert.equal(as02168Record.plenaryJudgmentVotes,8);
assert.equal(as02168Record.invalidationVotes,10);
assert.equal(as02168Record.permanentChambers,false);
for(const row of as02168Record.procedure)assert.ok(as02161.includes('| '+row.matter+' | '+row.rule+' |'));
assert.match(as02161,/elects a Chief Justice and Deputy Chief Justice from among its fifteen judges/);
assert.match(as02161,/at least ten affirmative votes of the fifteen judges/);
assert.match(as02161,/four-year leadership terms within their existing twelve-year judicial appointments/);
assert.match(as02161,/must belong to different recognised racial communities/);
assert.match(as02161,/Neither possesses greater judicial voting weight or a casting vote/);
assert.match(as02161,/rotating five-judge panels/);
assert.match(as02161,/rather than permanent appellate and constitutional chambers/);
assert.match(as02161,/majority, concurring and dissenting opinions/);
assert.match(as02161,/Neither the Chief Justice nor the Matriarch Council may dictate the content of another judge's ruling/);
for(const id of as02168Record.revisedArticles)assert.match(id===le081.article?le081Live:await sourceArticle(id),/four-year leadership terms/);
assert.equal(as02168Record.masterTimelineChanges,0);
assert.equal(as02168Record.atlasChanges,0);

// AS02.16.9 — independent disciplinary adjudication and confirmation/removal safeguards.
const as02169Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-judicial-discipline.json',import.meta.url),'utf8'));
assert.equal(as02169Record.commissionSeats,15);
assert.equal(as02169Record.nominationVotes,10);
assert.equal(as02169Record.referralVotes,10);
assert.equal(as02169Record.councilSeats,120);
assert.equal(as02169Record.confirmationVotes,80);
assert.equal(as02169Record.removalVotes,80);
assert.equal(as02169Record.tribunalPriorDeterminationAndRecommendation,true);
assert.equal(as02169Record.subordinateDecisionsBinding,true);
for(const ground of as02169Record.grounds)assert.ok(as02161.includes('| '+ground+' |'));
assert.match(as02161,/Nomination requires at least ten affirmative votes of the fifteen authorised commissioners; confirmation requires at least 80 affirmative votes/);
assert.match(as02161,/refers serious cases to the tribunal with at least ten affirmative votes/);
assert.match(as02161,/disciplinary decisions concerning subordinate judges are binding/);
assert.match(as02161,/Council cannot independently remove a Supreme Court judge without that prior determination and recommendation/);
assert.match(as02161,/An unpopular judgment, political disagreement or a ruling against the government does not constitute grounds for removal/);
for(const id of as02169Record.revisedArticles){const article=await sourceArticle(id);assert.match(article,/Independent Judicial Disciplinary Tribunal/);assert.match(id===le081.article?le081Live:article,/80 affirmative/);}
assert.equal(as02169Record.masterTimelineChanges,0);
assert.equal(as02169Record.atlasChanges,0);

// AS02.16.10 — permanent registry and convened disciplinary panels.
const as021610=await sourceArticle('independent-judicial-disciplinary-tribunal');
const as021610Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-disciplinary-tribunal.json',import.meta.url),'utf8'));
assert.equal(as021610Record.panelSize,5);
assert.equal(as021610Record.adjudicatorsPerCommunity,1);
assert.equal(as021610Record.randomSelection,true);
assert.equal(as021610Record.ordinaryDeterminationVotes,3);
assert.equal(as021610Record.removalVotes,4);
assert.equal(as021610Record.registryAdjudicative,false);
assert.match(as021610,/independent roster of qualified former judges and legal professionals/);
assert.match(as021610,/five adjudicators, one from each recognised racial community/);
assert.match(as021610,/selected randomly from eligible roster members, subject to conflicts of interest/);
assert.match(as021610,/Political officeholders, serving Judicial Commissioners and investigators involved in the case are ineligible/);
assert.match(as021610,/legal representation, examination of evidence and an opportunity to respond to allegations/);
assert.match(as021610,/Registry performs administrative functions only and cannot determine disciplinary outcomes/);
assert.ok(as021610.includes('| Ordinary disciplinary determination | 3 of 5 |'));
assert.ok(as021610.includes('| Removal or recommendation for removal | 4 of 5 |'));
assert.match(as021610,/at least 80 affirmative votes from the 120 authorised voting seats/);
for(const id of as021610Record.revisedArticles)assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/independent-judicial-disciplinary-tribunal/'));
assert.equal(as021610Record.masterTimelineChanges,0);
assert.equal(as021610Record.atlasChanges,0);

// AS02.17.1 — administratively situated and professionally independent public prosecution.
const as02171=await sourceArticle('archonian-public-prosecution-service');
const as02171Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-public-prosecution.json',import.meta.url),'utf8'));
assert.equal(as02171Record.administrativeDepartment,'Department of Justice');
assert.equal(as02171Record.professionalHead,'Director of Public Prosecutions');
assert.equal(as02171Record.professionalIndependence,true);
assert.equal(as02171Record.mandatoryRacialQuotas,false);
assert.equal(as02171Record.politicalCaseDirection,false);
assert.equal(as02171Record.offices.length,3);
for(const row of as02171Record.offices)assert.ok(as02171.includes('| '+row.office+' | '+row.role+' |'));
assert.match(as02171,/Administratively situated within the Department of Justice, it exercises professional independence in individual criminal proceedings/);
assert.match(as02171,/professional qualifications and merit/);
assert.match(as02171,/balanced racial representation without mandatory numerical quotas/);
assert.match(as02171,/cannot order the prosecution or discontinuation of an individual criminal case for political purposes/);
assert.match(as02171,/determines whether criminal charges are justified/);
assert.match(as02171,/Determines guilt and imposes lawful sentences/);
assert.match(as02171,/Administer sentences and rehabilitation/);
for(const id of as02171Record.revisedArticles)assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/archonian-public-prosecution-service/'));
assert.equal(as02171Record.masterTimelineChanges,0);
assert.equal(as02171Record.atlasChanges,0);

// AS02.17.2 — protected Director appointment and prosecutorial accountability.
const as02172Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-director-public-prosecutions.json',import.meta.url),'utf8'));
assert.equal(as02172Record.termYears,8);
assert.equal(as02172Record.renewable,false);
assert.equal(as02172Record.confirmationVotes,80);
assert.equal(as02172Record.authorisedCouncilSeats,120);
assert.equal(as02172Record.concurrentPoliticalOffice,false);
assert.equal(as02172Record.unilateralExecutiveDismissal,false);
assert.equal(as02172Record.politicalDisagreementGroundForRemoval,false);
assert.equal(as02172Record.judicialReview,true);
assert.match(as02171,/protected senior constitutional appointment within the civilian government, distinct from the judiciary/);
assert.match(as02171,/at least 80 affirmative votes from the 120 authorised voting seats/);
assert.ok(as02171.includes('| Term | Eight years, non-renewable |'));
assert.ok(as02171.includes('| Racial eligibility | All recognised racial communities |'));
assert.ok(as02171.includes('| Concurrent political office | Prohibited |'));
assert.ok(as02171.includes('| Grounds for removal | Established misconduct or permanent incapacity |'));
assert.match(as02171,/Archon and Secretary of Justice cannot unilaterally dismiss the Director/);
assert.match(as02171,/Political disagreement does not constitute grounds for removal/);
assert.match(as02171,/both incriminating and exculpatory evidence/);
assert.match(as02171,/must not be initiated solely on political instructions/);
assert.match(as02171,/subject to lawful judicial review/);
assert.match(as02171,/institutional performance and administrative reports to the Department of Justice and Matriarch Council/);
assert.match(as02171,/Neither institution may use its oversight authority to dictate the outcome of an individual criminal case/);
assert.ok((await sourceArticle('matriarch-council')).includes('/Galatonia/articles/archonian-public-prosecution-service/'));
assert.equal(as02172Record.masterTimelineChanges,0);
assert.equal(as02172Record.atlasChanges,0);

// AS02.17.3 — professional criminal adjudication and fundamental trial safeguards.
const as02173Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-criminal-trial-procedures.json',import.meta.url),'utf8'));
assert.equal(as02173Record.approvedOption,'A');
assert.equal(as02173Record.professionalJudicialAdjudication,true);
assert.equal(as02173Record.citizenJuries,false);
assert.equal(as02173Record.verdictAuthority,'Qualified judges');
assert.equal(as02173Record.sentencingAuthority,'Qualified judges');
assert.equal(as02173Record.burdenOfProof,'Beyond reasonable doubt');
assert.equal(as02173Record.safeguards.length,7);
for(const safeguard of as02173Record.safeguards)assert.ok(as02161.includes('- '+safeguard+'.'));
assert.match(as02161,/Qualified judges determine guilt and impose lawful sentences/);
assert.match(as02161,/does not employ citizen juries/);
assert.match(as02171,/professional judicial adjudication without citizen juries/);
assert.match(as02171,/burden of proving guilt beyond reasonable doubt/);
for(const id of as02173Record.revisedArticles)assert.match(await sourceArticle(id),/(?:without|does not employ) citizen juries/);
assert.equal(as02173Record.masterTimelineChanges,0);
assert.equal(as02173Record.atlasChanges,0);

// AS02.17.4 — uniform law with individualised sentencing.
const as02174Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-criminal-sentencing.json',import.meta.url),'utf8'));
assert.equal(as02174Record.approvedOption,'C');
assert.equal(as02174Record.uniformStatutoryFramework,true);
assert.equal(as02174Record.individualisedJudicialDiscretion,true);
assert.equal(as02174Record.raceAloneAggravatingOrMitigating,false);
assert.equal(as02174Record.raceBasedSentencingTables,false);
assert.equal(as02174Record.reasonedSentences,true);
assert.equal(as02174Record.appellateReview,true);
assert.equal(as02174Record.independentNonjudicialSentenceIncrease,false);
assert.equal(as02174Record.objectives.length,5);
assert.equal(as02174Record.sentences.length,7);
for(const row of [...as02174Record.objectives,...as02174Record.sentences])assert.ok(as02161.includes('| '+row.name+' | '+row.purpose+' |'));
assert.match(as02161,/Race alone cannot constitute an aggravating or mitigating circumstance/);
assert.match(as02161,/Separate race-based sentencing tables are not employed/);
assert.match(as02161,/Judges must provide reasons for their sentences/);
assert.match(as02161,/Neither prosecutors nor correctional authorities may independently increase a judicial sentence/);
for(const id of as02174Record.revisedArticles)assert.match(await sourceArticle(id),/uniform statutory sentencing framework applicable to all races/);
assert.equal(as02174Record.masterTimelineChanges,0);
assert.equal(as02174Record.atlasChanges,0);

// AS02.17.5 — differentiated national correctional establishment.
const as02175=await sourceArticle('archonian-correctional-service');
const as02175Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-correctional-service.json',import.meta.url),'utf8'));
assert.equal(as02175Record.approvedOption,'C');
assert.equal(as02175Record.administrativeAuthority,'Department of Justice');
assert.equal(as02175Record.head,'Commissioner of Corrections');
assert.equal(as02175Record.unifiedNationalInstitution,true);
assert.equal(as02175Record.judicialOversight,true);
assert.equal(as02175Record.functions.length,4);
assert.equal(as02175Record.classifications.length,5);
for(const row of [...as02175Record.functions,...as02175Record.classifications])assert.ok(as02175.includes('| '+row.name+' | '+row.purpose+' |'));
assert.equal(as02175Record.raceAloneOrdinarilyDeterminesSegregation,false);
assert.equal(as02175Record.physiologicalAccommodation,true);
assert.equal(as02175Record.remandOrdinarilySeparate,true);
assert.equal(as02175Record.independentSentenceExtension,false);
assert.equal(as02175Record.torturePermitted,false);
assert.equal(as02175Record.deliberateDeprivationOfEssentialMedicalCarePermitted,false);
assert.match(as02175,/ordinary departmental administrative authority/);
assert.match(as02175,/oversight of the lawfulness of detention and the execution of sentences/);
assert.match(as02175,/Prisoners are not ordinarily segregated by race alone/);
assert.match(as02175,/appropriate nutrition, accommodation, medical treatment and physical infrastructure/);
assert.match(as02175,/legally presumed innocent and are ordinarily accommodated separately from convicted prisoners/);
assert.match(as02175,/Correctional officers cannot independently extend judicial sentences/);
assert.match(as02175,/Torture and deliberate deprivation of essential medical care are prohibited/);
assert.match(as02175,/Education, vocational training and supervised work may form part of rehabilitation/);
assert.match(as02175,/Prisoners retain access to lawful judicial proceedings concerning their detention/);
assert.match(as02175,/recruited on professional merit, with a commitment towards balanced racial representation/);
for(const id of as02175Record.revisedArticles)assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/archonian-correctional-service/'));
assert.equal(as02175Record.masterTimelineChanges,0);
assert.equal(as02175Record.atlasChanges,0);

// AS02.17 consolidated checkpoint — judicially authorised conditional release.
const as02176Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-criminal-justice-consolidation.json',import.meta.url),'utf8'));
assert.equal(as02176Record.approvedParoleOption,'C');
assert.equal(as02176Record.courtFinalAuthority,true);
assert.equal(as02176Record.boardIndependentReleaseAuthority,false);
assert.equal(as02176Record.eligibilityGuaranteesRelease,false);
assert.equal(as02176Record.conditionalLiberty,true);
assert.equal(as02176Record.raceAloneDeterminesEligibility,false);
assert.equal(as02176Record.independentSentenceExtension,false);
assert.equal(as02176Record.considerations.length,6);
for(const row of as02176Record.considerations)assert.ok(as02175.includes('| '+row.join(' | ')+' |'));
assert.match(as02175,/Parole Review Board within the ACS assesses eligible prisoners and submits recommendations to the appropriate court/);
assert.match(as02175,/Board cannot independently release prisoners or alter judicial sentences/);
assert.match(as02175,/Eligibility does not guarantee release/);
assert.match(as02175,/Parole constitutes conditional liberty rather than cancellation of a sentence/);
assert.match(as02175,/lawful, proportionate and individually determined conditions/);
assert.match(as02175,/Race alone cannot determine parole eligibility/);
assert.match(as02175,/judiciary for determination and possible revocation/);
for(const id of as02176Record.revisedArticles)assert.match(await sourceArticle(id),/Parole Review Board/);
assert.equal(as02176Record.masterTimelineChanges,0);
assert.equal(as02176Record.atlasChanges,0);

// AS02.18 — consolidated constitutional rights, safeguards and remedies.
const as0218=await sourceArticle('constitutional-rights-of-the-archon-sphere');
const as0218Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-constitutional-rights.json',import.meta.url),'utf8'));
assert.equal(as0218Record.rights.length,12);
assert.equal(as0218Record.emergency.length,6);
for(const row of [...as0218Record.rights,...as0218Record.emergency])assert.ok(as0218.includes('| '+row.join(' | ')+' |'));
for(const p of as0218Record.prohibitions)assert.ok(as0218.toLowerCase().includes(p.toLowerCase()));
for(const remedy of as0218Record.remedies)assert.ok(as0218.toLowerCase().includes(remedy.toLowerCase()));
for(const key of ['individualLegalEquality','communalRepresentationPreserved','lawfulBasisRequired','legitimatePublicPurposeRequired','judicialReviewRequired','publicPropertyAcquisitionCompensation','emergencyJudicialOversight','existingSupremeCourtThresholdsPreserved'])assert.equal(as0218Record[key],true);
for(const key of ['criticismAloneSedition','religiousDifferencesAloneGroundForPersecution','permanentConstitutionalChangeByEmergencyPowers','capitalPunishmentPolicyResolved'])assert.equal(as0218Record[key],false);
assert.match(as0218,/individual legal equality from collective constitutional representation/);
assert.match(as0218,/Government criticism alone does not constitute sedition/);
assert.match(as0218,/Religious differences alone do not justify persecution/);
assert.match(as0218,/Torture, arbitrary execution, slavery and restoration of hereditary racial caste privileges remain prohibited even during emergencies/);
assert.match(as0218,/Supreme Court retains its established constitutional review powers and voting thresholds/);
for(const id of as0218Record.revisedArticles)assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/constitutional-rights-of-the-archon-sphere/'));
assert.equal(as0218Record.masterTimelineChanges,0);
assert.equal(as0218Record.atlasChanges,0);

// AS02.19 — integrated citizenship and civil registration.
const as0219=await sourceArticle('archonian-citizenship-and-legal-identity');
const as0219Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-citizenship.json',import.meta.url),'utf8'));
assert.equal(as0219Record.approvedOption,'C');
assert.equal(as0219Record.statuses.length,4);
assert.equal(as0219Record.routes.length,5);
assert.equal(as0219Record.records.length,6);
for(const row of [...as0219Record.statuses,...as0219Record.routes,...as0219Record.records])assert.ok(as0219.includes('| '+row.join(' | ')+' |'));
assert.equal(as0219Record.administrativeAuthority,'Department of Home Affairs');
for(const key of ['commonCitizenship','communalRepresentationPreserved','fundamentalRightsIndependentOfCitizenship','judicialReview'])assert.equal(as0219Record[key],true);
for(const key of ['automaticCitizenshipThroughMarriage','criminalConvictionAloneExtinguishesCitizenship','arbitraryRevocationPermitted'])assert.equal(as0219Record[key],false);
assert.match(as0219,/Nationality, race and ethnocultural identity are distinct/);
assert.match(as0219,/does not establish different grades of citizenship/);
assert.match(as0219,/Citizenship is not a prerequisite for protection against torture, arbitrary detention or slavery/);
assert.match(as0219,/Naturalisation does not require abandonment of racial identity, cultural traditions or religious beliefs/);
assert.match(as0219,/Citizenship cannot be arbitrarily revoked on racial, religious or political grounds/);
assert.match(as0219,/Marriage does not automatically confer or remove citizenship, and criminal conviction alone does not extinguish citizenship/);
assert.match(as0219,/Decisions concerning nationality and legal status remain subject to lawful judicial review/);
for(const id of as0219Record.revisedArticles)assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/archonian-citizenship-and-legal-identity/'));
assert.equal(as0219Record.masterTimelineChanges,0);
assert.equal(as0219Record.atlasChanges,0);

// AS02.20 — integrated military justice.
const as0220=await sourceArticle('archonian-military-justice');
const as0220Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-military-justice.json',import.meta.url),'utf8'));
assert.equal(as0220Record.approvedOption,'C');
assert.equal(as0220Record.jurisdiction.length,5);
assert.equal(as0220Record.sanctions.length,7);
for(const row of [...as0220Record.jurisdiction,...as0220Record.sanctions])assert.ok(as0220.includes('| '+row.join(' | ')+' |'));
for(const key of ['professionalMilitaryJudges','civilianAppellateOversight','constitutionalOversight','manifestlyUnlawfulOrdersMustBeRefused','wartimeConstitutionalProtections'])assert.equal(as0220Record[key],true);
for(const key of ['citizenJuries','commandCriminalImprisonment','commandVerdictDirection','ghqJudicialInterference','duplicateCriminalPunishment','rankConfersImmunity','capitalPunishmentPolicyResolved'])assert.equal(as0220Record[key],false);
assert.match(as0220,/Military service does not confer immunity from civilian criminal law/);
assert.match(as0220,/cannot direct verdicts, reverse lawful judgments or interfere with judicial proceedings/);
assert.match(as0220,/Commanders cannot independently impose criminal imprisonment or dictate the verdict of a military court/);
assert.match(as0220,/professionally qualified military judges rather than citizen juries/);
assert.match(as0220,/refuse manifestly unlawful orders/);
assert.match(as0220,/Military rank does not confer immunity from criminal responsibility/);
assert.match(as0220,/Torture, arbitrary execution and slavery remain prohibited during war/);
for(const id of as0220Record.revisedArticles)assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/archonian-military-justice/'));
assert.equal(as0220Record.masterTimelineChanges,0);
assert.equal(as0220Record.atlasChanges,0);

// AS02.21 — consolidated civilian institutions.
const as0221Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-civilian-institutions.json',import.meta.url),'utf8'));
assert.equal(as0221Record.newArticles.length,8);
assert.equal(as0221Record.institutions.length,8);
assert.equal(as0221Record.principalDepartments,11);
for(const key of ['councilBudgetAuthority','militaryCommandAndProcurementPreserved','mixedMarketEconomy'])assert.equal(as0221Record[key],true);
for(const key of ['capitalPunishmentPolicyResolved','prisonLabourPolicyResolved'])assert.equal(as0221Record[key],false);
for(const item of as0221Record.institutions){const article=await sourceArticle(item.id);assert.ok(article.includes('  "Department": "'+item.department+'"'));for(const check of item.checks)assert.ok(article.includes(check),item.id+': '+check);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'),item.id+' missing '+id);assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'),id+' missing '+item.id);}}
assert.equal(as0221Record.masterTimelineChanges,0);
assert.equal(as0221Record.atlasChanges,0);

// AS04.1 — approved descriptive regions, not new administrative borders.
const as0401=await sourceArticle('archon-territories');
const as0401Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-regional-geography.json',import.meta.url),'utf8'));
assert.equal(as0401Record.regions.length,5);
for(const row of as0401Record.regions)assert.ok(as0401.includes('| '+row.join(' | ')+' |'));
assert.equal(as0401Record.descriptiveRegionsNotAdministrativeTerritories,true);
assert.equal(as0401Record.fornsteinSeparateNationalCapitalTerritory,true);
assert.equal(as0401Record.settlementCategories.length,4);
assert.match(as0401,/descriptive regional identities rather than legally defined administrative territories/);
assert.match(as0401,/do not constitute a fixed number of administrative territories/);
assert.match(as0401,/no boundaries or settlement coordinates are assigned/);
assert.match(as0401,/Former Castle cities retain an historical relationship/);
assert.match(await sourceArticle('archonian-territorial-government'),/do not determine the number or boundaries of territorial subdivisions/);
assert.equal(as0401Record.masterTimelineChanges,0);
assert.equal(as0401Record.atlasChanges,0);

// AS04.2 — regional character and approved settlements.
const as0402Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-settlement-catalogue.json',import.meta.url),'utf8'));
assert.equal(as0402Record.regions.length,5);
assert.equal(as0402Record.settlements.length,11);
assert.equal(as0402Record.newArticles.length,10);
assert.equal(as0402Record.descriptiveNotGovernmental,true);
for(const row of as0402Record.regions)assert.ok(as0401.includes('| '+row.join(' | ')+' |'));
for(const item of as0402Record.settlements){assert.ok(as0401.includes('| ['+item.name+'](/Galatonia/articles/'+item.id+'/) | '+item.region+' | '+item.identity+' |'));const a=await sourceArticle(item.id);assert.ok(a.includes('title: "'+item.name+'"'));if(item.id!=='fornstein'){assert.ok(a.includes('  "Region": "'+item.region+'"'));assert.ok(a.includes('  "Principal identity": "'+item.identity+'"'));}if(item.association){assert.ok(a.includes('/Galatonia/articles/'+item.association+'/'));assert.ok((await sourceArticle(item.association)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.match(as0401,/not an additional layer of government/);
assert.equal(as0402Record.masterTimelineChanges,0);
assert.equal(as0402Record.atlasChanges,0);

// AS04.3 — consolidated urban identities.
const as0403Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-urban-development.json',import.meta.url),'utf8'));
const as0403Capital=await sourceArticle('fornstein');
assert.equal(as0403Record.districts.length,7);
assert.equal(as0403Record.architecturalLayers.length,3);
for(const row of [...as0403Record.districts,...as0403Record.architecturalLayers])assert.ok(as0403Capital.includes('| '+row.join(' | ')+' |'));
assert.equal(as0403Record.majorCities.length,5);
assert.equal(as0403Record.specialisedSettlements.length,5);
for(const item of [...as0403Record.majorCities,...as0403Record.specialisedSettlements])assert.ok((await sourceArticle(item.id)).includes(item.check));
assert.equal(as0403Record.districtsAutonomousGovernment,false);
assert.equal(as0403Record.legallyEnforcedRacialResidentialSegregation,false);
assert.equal(as0403Record.urbanSocioeconomicVariation,true);
assert.match(as0403Capital,/descriptive neighbourhoods, not additional autonomous governmental subdivisions/);
assert.match(as0401,/legally enforced racial residential segregation is inconsistent with the Sphere's constitutional foundation/);
assert.match(as0401,/socioeconomic problems persist/);
assert.equal(as0403Record.masterTimelineChanges,0);
assert.equal(as0403Record.atlasChanges,0);

// AS04.4 — consolidated civilian transportation networks.
const as0404Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-transportation-networks.json',import.meta.url),'utf8'));
const as0404=await sourceArticle('archonian-transportation-networks');
assert.equal(as0404Record.newArticles.length,4);
assert.equal(as0404Record.modes.length,4);
assert.equal(as0404Record.corridors.length,5);
assert.equal(as0404Record.ownership.length,6);
assert.equal(as0404Record.urban.length,4);
for(const row of [...as0404Record.modes,...as0404Record.corridors,...as0404Record.ownership,...as0404Record.urban])assert.ok(as0404.includes('| '+row.join(' | ')+' |'));
assert.equal(as0404Record.passengerCapacityApproximateUpperEnd,20);
assert.equal(as0404Record.functionalNotSurveyed,true);
assert.equal(as0404Record.militaryCivilianDistinct,true);
assert.equal(as0404Record.capitalExclusiveHub,false);
for(const item of as0404Record.institutions){const a=await sourceArticle(item.id);for(const check of item.checks)assert.ok(a.includes(check),item.id+': '+check);for(const id of item.related){assert.ok(a.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0404Record.masterTimelineChanges,0);
assert.equal(as0404Record.atlasChanges,0);

// AS05.1 — peoples and national identity.
const as0501Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-culture.json',import.meta.url),'utf8'));
assert.equal(as0501Record.model,'Option C — cultural convergence');
assert.equal(as0501Record.newArticles.length,4);
assert.equal(as0501Record.revisedArticles.length,5);
for(const n of as0501Record.communities)assert.ok((await sourceArticle('archonian-peoples')).includes('| '+n+' |'));
for(const n of as0501Record.principles)assert.ok((await sourceArticle('archonian-national-identity')).includes('| '+n+' |'));
for(const n of as0501Record.regions)assert.ok((await sourceArticle('archonian-regional-cultures')).includes('| '+n+' |'));
assert.ok((await sourceArticle('archonian-national-identity')).includes('does not establish different grades of citizenship'));
assert.ok((await sourceArticle('archonian-regional-cultures')).includes('not exclusive racial enclaves'));
for(const item of as0501Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0501Record.masterTimelineChanges,0);
assert.equal(as0501Record.atlasChanges,0);

// AS05.2 — languages and naming conventions.
const as0502Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-language.json',import.meta.url),'utf8'));
assert.equal(as0502Record.model,'Option C — Archonian common language');
assert.equal(as0502Record.newArticles.length,3);
assert.equal(as0502Record.revisedArticles.length,7);
const as0502Language=await sourceArticle('archonian-language');
const as0502Traditions=await sourceArticle('archonian-linguistic-traditions');
const as0502Naming=await sourceArticle('archonian-naming-conventions');
for(const n of as0502Record.categories)assert.ok(as0502Language.includes('| '+n+' |'));
for(const n of as0502Record.regions)assert.ok(as0502Traditions.includes('| '+n+' |'));
for(const n of as0502Record.naming)assert.ok(as0502Naming.includes('| '+n+' |'));
assert.ok(as0502Language.includes('Citizens remain free to maintain ancestral languages'));
assert.ok(as0502Naming.includes('not required to adopt Archonian-sounding names'));
assert.ok(as0502Record.editorialLanguageConvention.includes('does not establish English as an in-world language'));
for(const item of as0502Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0502Record.masterTimelineChanges,0);
assert.equal(as0502Record.atlasChanges,0);

// AS05.3 — religion, faith and civilian worship.
const as0503Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-religion.json',import.meta.url),'utf8'));
assert.equal(as0503Record.model,'Option C — religiously plural constitutional state');
assert.equal(as0503Record.officialStateReligion,false);
assert.equal(as0503Record.archonAutomaticReligiousLeader,false);
assert.equal(as0503Record.newArticles.length,3);
assert.equal(as0503Record.revisedArticles.length,8);
const as0503Religion=await sourceArticle('archonian-religion');
const as0503Worship=await sourceArticle('archonian-civilian-worship');
const as0503Institutions=await sourceArticle('archonian-religious-institutions');
for(const n of as0503Record.traditions)assert.ok(as0503Religion.includes('| '+n+' |'));
for(const n of as0503Record.civilianCooperation)assert.ok(as0503Institutions.includes('| '+n+' |'));
assert.ok(as0503Religion.includes('no official state religion'));
assert.ok(as0503Religion.includes('does not automatically confer religious leadership'));
assert.ok(as0503Religion.includes('does not establish Mermaids as a sixth constitutionally represented community'));
assert.ok(as0503Worship.includes('Worship and magical ability are distinct'));
assert.ok(as0503Institutions.includes('Independently seconded Faith Healers'));
for(const item of as0503Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0503Record.masterTimelineChanges,0);
assert.equal(as0503Record.atlasChanges,0);

// AS05.4 — family, households and community life.
const as0504Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-family.json',import.meta.url),'utf8'));
assert.equal(as0504Record.model,'Option C — common legal framework, diverse household traditions');
assert.equal(as0504Record.newArticles.length,4);
assert.equal(as0504Record.revisedArticles.length,8);
const as0504Family=await sourceArticle('archonian-family-and-household-life');
const as0504Marriage=await sourceArticle('archonian-marriage-and-adoption');
const as0504Generations=await sourceArticle('archonian-intergenerational-relations');
const as0504Community=await sourceArticle('archonian-community-institutions');
for(const n of as0504Record.households)assert.ok(as0504Family.includes('| '+n+' |'));
for(const n of as0504Record.marriage)assert.ok(as0504Marriage.includes('| '+n+' |'));
for(const n of as0504Record.intergenerational)assert.ok(as0504Generations.includes('| '+n+' |'));
for(const n of as0504Record.community)assert.ok(as0504Community.includes('| '+n+' |'));
assert.ok(as0504Marriage.includes('consenting, legally eligible adults regardless of race'));
assert.ok(as0504Marriage.includes('Not assumed to be biologically possible'));
assert.ok(as0504Marriage.includes('Marriage does not automatically confer or remove citizenship'));
assert.ok(as0504Family.includes('without restoring the former institutions or privileges'));
assert.ok(as0504Community.includes('rather than additional branches of government'));
for(const item of as0504Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0504Record.masterTimelineChanges,0);
assert.equal(as0504Record.atlasChanges,0);

// AS05.5 — everyday life and material culture.
const as0505Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-material-culture.json',import.meta.url),'utf8'));
assert.equal(as0505Record.model,'Option C — industrial civilisation with selective magical integration');
assert.equal(as0505Record.newArticles.length,5);
assert.equal(as0505Record.revisedArticles.length,9);
for(const [field,id] of [['housing','archonian-housing-and-domestic-life'],['technology','archonian-domestic-technology'],['clothing','archonian-civilian-clothing-and-fashion'],['cuisine','archonian-cuisine-and-dining-culture'],['routines','archonian-everyday-life']]){const article=await sourceArticle(id);for(const n of as0505Record[field])assert.ok(article.includes('| '+n+' |'));}
const as0505Life=await sourceArticle('archonian-everyday-life');
const as0505Tech=await sourceArticle('archonian-domestic-technology');
assert.ok(as0505Life.includes('Mana supply is limited'));
assert.ok(as0505Life.includes('civilian aviation remains expensive'));
assert.ok(as0505Tech.includes('written information and diagrams'));
assert.ok(as0505Tech.includes('rather than modern personal computers'));
assert.ok(as0505Tech.includes('do not imply unlimited household energy'));
for(const item of as0505Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0505Record.masterTimelineChanges,0);
assert.equal(as0505Record.atlasChanges,0);

// AS05.6 — national holidays and commemorations.
const as0506Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-observances.json',import.meta.url),'utf8'));
assert.equal(as0506Record.model,'Option C — integrated civic and cultural calendar');
assert.equal(as0506Record.newArticles.length,4);
assert.equal(as0506Record.revisedArticles.length,10);
assert.deepEqual(as0506Record.holidays.map(x=>[x.date,x.name]),[["1 Aurelis","First Dawn"],["18 Thalen","Day of the Great Settlement"],["12 Elaris","Day of Remembrance"],["1 Sylven","Day of the Working Hand"],["21 Lumeris","Founding Day"],["8 Avaris","Day of Advancement"],["15 Velaris","Day of Fellowship"],["31 Nivaris","Last Hearth"]]);
const as0506Holidays=await sourceArticle('archonian-national-holidays');
const as0506Civic=await sourceArticle('archonian-civic-celebrations');
const as0506Remembrance=await sourceArticle('archonian-remembrance-traditions');
const as0506Local=await sourceArticle('archonian-regional-and-institutional-observances');
for(const h of as0506Record.holidays)assert.ok(as0506Holidays.includes('| '+h.date+' | '+h.name+' | '+h.significance+' |'));
for(const n of as0506Record.regionalAndInstitutional)assert.ok(as0506Local.includes('| '+n+' |'));
assert.ok(as0506Holidays.includes('No exact historical event date is inferred'));
assert.ok(as0506Civic.includes('Fornstein hosts the principal national ceremonies'));
assert.ok(as0506Remembrance.includes('Civilian victims, military personnel'));
assert.ok(as0506Remembrance.includes('Rosenfeld possesses particular commemorative significance'));
assert.ok(as0506Remembrance.includes('rather than becoming a celebration of military victory'));
assert.ok(as0506Local.includes('do not automatically acquire nationwide public holiday status'));
for(const item of as0506Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0506Record.masterTimelineChanges,0);
assert.equal(as0506Record.atlasChanges,0);

// AS05.7 — arts, literature, media and sports.
const as0507Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-cultural-life.json',import.meta.url),'utf8'));
assert.equal(as0507Record.model,'Option C — layered cultural civilisation');
assert.equal(as0507Record.newArticles.length,6);
assert.equal(as0507Record.revisedArticles.length,10);
for(const [field,id] of [['arts','archonian-arts-and-artistic-traditions'],['culturalInstitutions','archonian-arts-and-artistic-traditions'],['music','archonian-music-and-performing-arts'],['literature','archonian-literature-and-publishing'],['media','archonian-mass-media-and-journalism'],['sports','archonian-sports-and-recreation'],['competition','archonian-sports-and-recreation']]){const article=await sourceArticle(id);for(const n of as0507Record[field])assert.ok(article.includes('| '+n+' |'));}
assert.ok((await sourceArticle('archonian-mass-media-and-journalism')).includes('does not possess an exclusive monopoly over civilian journalism'));
assert.ok((await sourceArticle('archonian-music-and-performing-arts')).includes('Aux communication does not transmit sound'));
assert.ok((await sourceArticle('archonian-sports-and-recreation')).includes('rather than universal racial segregation'));
for(const item of as0507Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0507Record.masterTimelineChanges,0);
assert.equal(as0507Record.atlasChanges,0);

// AS05.8 — social classes and contemporary tensions; AS05 consolidation.
const as0508Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-social-structure.json',import.meta.url),'utf8'));
assert.equal(as0508Record.model,'Option C — uneven but socially mobile industrial republic');
assert.equal(as0508Record.newArticles.length,5);
assert.equal(as0508Record.revisedArticles.length,11);
for(const [field,id] of [['classes','archonian-social-structure'],['mobility','archonian-social-mobility'],['tensions','archonian-contemporary-social-tensions'],['regions','archonian-contemporary-social-tensions'],['lifespan','archonian-wealth-and-class-relations'],['associations','archonian-civilian-associations']]){const article=await sourceArticle(id);for(const n of as0508Record[field])assert.ok(article.includes('| '+n+' |'));}
assert.ok((await sourceArticle('archonian-social-structure')).includes('not legal castes'));
assert.ok((await sourceArticle('archonian-wealth-and-class-relations')).includes('Private wealth does not confer guaranteed political representation'));
assert.ok((await sourceArticle('archonian-wealth-and-class-relations')).includes('Existing constitutional term limits and professional eligibility requirements remain unchanged'));
assert.ok((await sourceArticle('archonian-civilian-associations')).includes('without possessing independent governmental authority or guaranteed Council seats'));
for(const item of as0508Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
const as0508Ledger=JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8'));
assert.deepEqual(as0508Record.consolidation.packages.map(p=>p.id),Array.from({length:8},(_,i)=>'AS05.'+(i+1)));
assert.equal(as0508Record.consolidation.newArticleCount,34);
assert.equal(new Set(as0508Record.consolidation.packages.flatMap(p=>p.newArticles)).size,34);
for(const p of as0508Record.consolidation.packages){assert.deepEqual(p.newArticles,as0508Ledger.workPackages[p.id].newArticles);assert.deepEqual(p.revisedArticles,as0508Ledger.workPackages[p.id].revisedArticles);for(const id of p.newArticles)assert.match(await sourceArticle(id),/^status: canon$/m);}
assert.equal(as0508Record.masterTimelineChanges,0);
assert.equal(as0508Record.atlasChanges,0);

// AS06.1 — strategic mixed market economy.
const as0601Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-economy.json',import.meta.url),'utf8'));
assert.equal(as0601Record.model,'Option C — strategic mixed market economy');
assert.equal(as0601Record.newArticles.length,5);
assert.equal(as0601Record.revisedArticles.length,8);
for(const [field,id] of [['enterprise','archonian-economy'],['participation','archonian-economic-governance']]){const article=await sourceArticle(id);for(const n of as0601Record[field])assert.ok(article.includes('| '+n+' |'));}
assert.ok((await sourceArticle('archonian-economy')).includes('common commercial law rather than separate racial economic systems'));
assert.ok((await sourceArticle('archonian-economic-governance')).includes('Government procurement does not automatically transfer ownership or management'));
assert.ok((await sourceArticle('archonian-economic-governance')).includes('General Headquarters retains military procurement oversight'));
const as0601Supply=await sourceArticle('archon-industrial-supply');
for(const [name,year] of as0601Record.existingManufacturers)assert.ok(as0601Supply.includes('['+name+']')&&as0601Supply.includes(' | '+year+' |'));
for(const item of as0601Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0601Record.masterTimelineChanges,0);
assert.equal(as0601Record.atlasChanges,0);

// AS06.2 — currency, banking and public finance.
const as0602Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-finance.json',import.meta.url),'utf8'));
assert.equal(as0602Record.model,'Option C — managed national currency with diversified reserves');
assert.equal(as0602Record.newArticles.length,6);
assert.equal(as0602Record.revisedArticles.length,10);
assert.deepEqual(as0602Record.currency,{"name":"Archonian Crown","abbreviation":"AC","fraction":"Mark","marksPerCrown":100,"markCoins":[1,5,10,25,50],"crownCoins":[1,2],"crownNotes":[5,10,20,50,100,500]});
const as0602Crown=await sourceArticle('archonian-crown');
assert.ok(as0602Crown.includes('100 Marks = 1 Crown'));
for(const row of ['| Coinage | Marks | 1, 5, 10, 25 and 50 |','| Coinage | Crowns | 1 and 2 |','| Banknotes | Crowns | 5, 10, 20, 50, 100 and 500 |'])assert.ok(as0602Crown.includes(row));
for(const [field,id] of [['reserveResponsibilities','archonian-reserve-bank'],['financialInstitutions','archonian-banking-and-financial-institutions'],['payments','archonian-banking-and-financial-institutions'],['revenue','archonian-taxation-and-revenue']]){const article=await sourceArticle(id);for(const n of as0602Record[field])assert.ok(article.includes('| '+n+' |'));}
assert.ok((await sourceArticle('archonian-monetary-system')).includes('not subject to compulsory fixed-metal convertibility'));
assert.ok((await sourceArticle('archonian-monetary-system')).includes('rather than the direct monetary standard'));
assert.ok((await sourceArticle('archonian-banking-and-financial-institutions')).includes('Civilian Aux networks lack native encryption'));
assert.ok((await sourceArticle('archonian-reserve-bank')).includes('not a twelfth civilian government department'));
assert.ok((await sourceArticle('archonian-public-debt-and-expenditure')).includes('does not possess independent authority to appropriate government funds'));
for(const item of as0602Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0602Record.masterTimelineChanges,0);
assert.equal(as0602Record.atlasChanges,0);

// AS06.3 — civilian industry and manufacturing.
const as0603Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-industry.json',import.meta.url),'utf8'));
assert.equal(as0603Record.model,'Option C — civilian industrial development');
assert.equal(as0603Record.newArticles.length,3);
assert.equal(as0603Record.revisedArticles.length,13);
assert.deepEqual(as0603Record.manufacturers.map(x=>[x.id,x.founded,x.sector]),[["orlenschau-optical-company",1516,"Optical instruments and lenses"],["brannock-textile-cooperative",1547,"Clothing, canvas and personal equipment"],["drevik-commercial-motors",1604,"Utility vehicles and freight transport"],["halden-and-rusk-electrical",1638,"Radio and electrical equipment"],["alderwick-energy-instruments",1652,"Mana containers and industrial regulators"],["miravell-inscription-laboratories",1674,"Inked components and Aux equipment"]]);
const as0603Catalogue=await sourceArticle('archonian-manufacturing-enterprises');
for(const m of as0603Record.manufacturers){const article=await sourceArticle(m.id);assert.match(article,/^status: canon$/m);assert.ok(article.includes('"'+m.founded+' A.Di."'));assert.ok(article.includes('"'+m.sector+'"'));assert.ok(as0603Catalogue.includes('| ['+m.name+'](/Galatonia/articles/'+m.id+'/) | '+m.founded+' | '+m.sector+' | '+m.products+' |'));}
const as0603Production=await sourceArticle('archonian-industrial-production-and-research');
assert.ok(as0603Production.includes('Military Aux networks remain isolated'));
assert.ok(as0603Production.includes('Mana container manufacture does not create mana'));
assert.ok(as0603Production.includes('General Headquarters retains its established military procurement oversight'));
for(const item of as0603Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0603Record.masterTimelineChanges,0);
assert.equal(as0603Record.atlasChanges,0);

// AS06.4 — agriculture, forestry and natural resources.
const as0604Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-agriculture.json',import.meta.url),'utf8'));
assert.equal(as0604Record.model,'Option C — diversified mechanised agriculture and managed resources');
assert.equal(as0604Record.newArticles.length,6);
assert.equal(as0604Record.revisedArticles.length,10);
for(const [field,id] of [['sectors','archonian-agriculture'],['regions','archonian-agriculture'],['equipment','archonian-agricultural-mechanisation'],['magic','archonian-agricultural-mechanisation'],['resources','archonian-mining-and-mineral-resources'],['charging','archonian-natural-resource-management']]){const article=await sourceArticle(id);for(const n of as0604Record[field])assert.ok(article.includes('| '+n+' |'));}
assert.ok((await sourceArticle('archonian-agricultural-mechanisation')).includes('does not establish commercial-scale crop production through druidic magic'));
assert.ok((await sourceArticle('archonian-forestry')).includes('World Tree Branches are distinct from ordinary commercial timber resources'));
assert.ok((await sourceArticle('archonian-mining-and-mineral-resources')).includes('not proof that all occur domestically in sufficient quantities'));
const as0604Resources=await sourceArticle('archonian-natural-resource-management');
for(const text of ['Mana containers store mana rather than generating it','Ley lines accumulate mana over centuries','Re-seeding depleted deposits remains financially impractical','surveyed extraction rights, monitoring of available resources and conservation requirements'])assert.ok(as0604Resources.includes(text));
for(const item of as0604Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0604Record.masterTimelineChanges,0);
assert.equal(as0604Record.atlasChanges,0);

// AS06.5 — energy, mana and public utilities.
const as0605Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-energy.json',import.meta.url),'utf8'));
assert.equal(as0605Record.newArticles.length,6);
assert.equal(as0605Record.revisedArticles.length,10);
for(const item of as0605Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.ok((await sourceArticle('archonian-electrical-generation-and-distribution')).includes('A completely integrated national electrical grid is not established'));
assert.ok((await sourceArticle('archonian-mana-charging-and-distribution')).includes('no established nationwide mana distribution grid'));
assert.ok((await sourceArticle('archonian-commercial-mana-industry')).includes('Containers store mana rather than generating it'));
assert.ok((await sourceArticle('archonian-public-utilities')).includes('No additional principal government department is established'));
assert.equal(as0605Record.masterTimelineChanges,0);
assert.equal(as0605Record.atlasChanges,0);

// AS06.6 — labour, employment and welfare.
const as0606Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-labour.json',import.meta.url),'utf8'));
assert.equal(as0606Record.model,'Option C — regulated employment and contributory social welfare');
assert.equal(as0606Record.newArticles.length,8);
assert.equal(as0606Record.revisedArticles.length,12);
for(const [field,id,n] of [['occupations','archonian-labour-and-employment',8],['arrangements','archonian-labour-and-employment',7],['protections','archonian-employment-standards',9],['routes','archonian-professional-qualifications',6],['hazards','archonian-occupational-safety',7],['benefits','archonian-social-welfare',8],['pensions','archonian-retirement-and-pensions',3],['tensions','archonian-labour-and-employment',7],['responsibilities','archonian-social-welfare',7]]){assert.equal(as0606Record[field].length,n);const article=await sourceArticle(id);for(const row of as0606Record[field])assert.ok(article.includes('| '+row.join(' | ')+' |'));}
for(const item of as0606Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.ok((await sourceArticle('archonian-retirement-and-pensions')).includes('Equitable provision rather than identical chronological requirements'));
assert.ok((await sourceArticle('archonian-industrial-relations')).includes('Neither employers nor labour organisations receive guaranteed Matriarch Council representation'));
assert.ok((await sourceArticle('archonian-social-welfare')).includes('No additional principal department is established'));
assert.ok((await sourceArticle('archonian-social-insurance')).includes('institutionally distinct from public social assistance'));
assert.equal(as0606Record.masterTimelineChanges,0);
assert.equal(as0606Record.atlasChanges,0);

// AS06.7 — domestic and international commerce.
const as0607Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-commerce.json',import.meta.url),'utf8'));
assert.equal(as0607Record.model,'Option C — regulated open commerce');
assert.equal(as0607Record.newArticles.length,7);
assert.equal(as0607Record.revisedArticles.length,12);
for(const [field,id,n] of [['establishments','archonian-domestic-commerce',8],['centres','archonian-commercial-logistics',7],['partners','archonian-international-trade',6],['customs','archonian-customs-administration',7],['finance','archonian-international-commercial-finance',6],['restrictions','archonian-strategic-trade-regulation',6],['responsibilities','archonian-strategic-trade-regulation',7]]){assert.equal(as0607Record[field].length,n);const article=await sourceArticle(id);for(const row of as0607Record[field])assert.ok(article.includes('| '+row.join(' | ')+' |'));}
const as0607Trade=await sourceArticle('archonian-international-trade');
for(const field of ['imports','exports']){assert.equal(as0607Record[field].length,7);for(const term of as0607Record[field])assert.ok(as0607Trade.includes(term.toLowerCase()));}
assert.ok(as0607Trade.includes('No sovereign Archonian ocean ports, guaranteed access to Mesomaic waters'));
assert.ok(as0607Trade.includes('No new treaties, exclusive trading privileges or formal economic alliances are established'));
assert.ok((await sourceArticle('archonian-international-commercial-finance')).includes('ordinary civilian Aux networks lack native encryption'));
assert.ok((await sourceArticle('archonian-strategic-trade-regulation')).includes('No additional principal government department is established'));
for(const item of as0607Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0607Record.masterTimelineChanges,0);
assert.equal(as0607Record.atlasChanges,0);

// AS06.8 — communications and civilian infrastructure; AS06 consolidation.
const as0608Record=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-archonian-infrastructure.json',import.meta.url),'utf8'));
assert.equal(as0608Record.model,'Option C — nationally coordinated mixed-ownership infrastructure');
assert.equal(as0608Record.newArticles.length,8);
assert.equal(as0608Record.revisedArticles.length,12);
for(const [field,id,n] of [['modes','archonian-civilian-communications',6],['auxApps','archonian-civilian-aux-infrastructure',8],['auxLimits','archonian-civilian-aux-infrastructure',7],['postal','archonian-postal-and-courier-services',6],['radio','archonian-civilian-radio-services',6],['engineering','archonian-civil-engineering',8],['municipal','archonian-municipal-services',8],['settlements','archonian-urban-planning-and-development',4],['regions','archonian-urban-planning-and-development',6],['responsibilities','archonian-urban-planning-and-development',9]]){assert.equal(as0608Record[field].length,n);const article=await sourceArticle(id);for(const row of as0608Record[field])assert.ok(article.includes('| '+row.join(' | ')+' |'));}
assert.equal(as0608Record.resilience.length,6);for(const principle of as0608Record.resilience)assert.ok((await sourceArticle('archonian-civil-engineering')).includes('- '+principle+'.'));
for(const item of as0608Record.institutions){const article=await sourceArticle(item.id);assert.match(article,/^status: canon$/m);for(const id of item.related){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.ok((await sourceArticle('archonian-postal-and-courier-services')).includes('national postal service operates under Home Affairs'));
assert.ok((await sourceArticle('archonian-civilian-aux-infrastructure')).includes('Military Aux networks remain isolated'));
assert.ok((await sourceArticle('archonian-municipal-services')).includes('municipalities do not establish separate police forces'));
assert.ok((await sourceArticle('archonian-urban-planning-and-development')).includes('No twelfth principal civilian department is established'));
const as0608Ledger=JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8'));
assert.equal(as0608Record.consolidation.packages.length,8);
for(const p of as0608Record.consolidation.packages){assert.deepEqual(p.newArticles,as0608Ledger.workPackages[p.id].newArticles);assert.deepEqual(p.revisedArticles,as0608Ledger.workPackages[p.id].revisedArticles);for(const id of p.newArticles)assert.match(await sourceArticle(id),/^status: canon$/m);}
assert.equal(as0608Record.consolidation.newCodices,49);
assert.equal(as0608Record.consolidation.revisionOccurrences,87);
assert.equal(as0608Record.consolidation.packages.reduce((s,p)=>s+p.newArticles.length,0),49);
assert.equal(as0608Record.consolidation.packages.reduce((s,p)=>s+p.revisedArticles.length,0),87);
assert.equal(as0608Record.consolidation.uniqueRevisedArticles,new Set(as0608Record.consolidation.packages.flatMap(p=>p.revisedArticles)).size);
for(const id of as0608Record.consolidation.promotedManufacturers)assert.match(await sourceArticle(id),/^status: canon$/m);
assert.equal(as0608Record.masterTimelineChanges,0);
assert.equal(as0608Record.atlasChanges,0);

// AS07.1 — approved foreign policy expansion.
const as0701=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-1-foreign-policy.json',import.meta.url),'utf8'));
assert.equal(as0701.newArticles.length,4);assert.equal(as0701.revisedArticles.length,8);
const as0702=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-2-algonian-relations.json',import.meta.url),'utf8'));
const as0703=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-3-loretician-rivalry.json',import.meta.url),'utf8'));
const as0704=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-4-first-loretician-archon-war.json',import.meta.url),'utf8'));
const as0705=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-5-second-loretician-archon-war.json',import.meta.url),'utf8'));
const as0706=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-6-misan-gnomish-dwarven-relations.json',import.meta.url),'utf8'));
const as0707=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-7-mesomaic-relations.json',import.meta.url),'utf8'));
const as0708=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as07-8-contemporary-geopolitics.json',import.meta.url),'utf8'));
const as0801=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-1-military-doctrine.json',import.meta.url),'utf8'));
const as0802=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-2-recruitment-education.json',import.meta.url),'utf8'));
const as0803=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-3-land-forces-culture.json',import.meta.url),'utf8'));
const as0804=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-4-maritime-forces-culture.json',import.meta.url),'utf8'));
const as0805=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-5-aerial-forces-culture.json',import.meta.url),'utf8'));
const as0806=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-6-support-service-culture.json',import.meta.url),'utf8'));
const as0807=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-7-traditions-service-life.json',import.meta.url),'utf8'));
const as0808=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as08-8-veterans-civilian-relations.json',import.meta.url),'utf8'));
const as092=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-2-national-flag.json',import.meta.url),'utf8'));
const as093=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-3-institutional-heraldry.json',import.meta.url),'utf8'));
const as094=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-4-documentary-identity.json',import.meta.url),'utf8'));
const removal=JSON.parse(await readFile(new URL('../sources/editorial/as09-post-release-removal.json',import.meta.url),'utf8'));
const removedPlacement=removal.removedPlacement;
assert.equal(removedPlacement.id,'as094-d03-archon-sphere');
assert.equal(as094.expectedSources[removedPlacement.article].split(removedPlacement.figure).length,2);
as094.expectedSources[removedPlacement.article]=as094.expectedSources[removedPlacement.article].replace(removedPlacement.figure,'');
// Exact approved Stage A delta over the historical source after the one-figure removal.
const stageA=JSON.parse(await readFile(new URL('../sources/editorial/archon-flagship-stage-a.json',import.meta.url),'utf8'));
assert.equal(stageA.edits.length,16);
for(const edit of stageA.edits){
 assert.equal(as094.expectedSources['archon-sphere'].split(edit.before).length,2,edit.id);
 as094.expectedSources['archon-sphere']=as094.expectedSources['archon-sphere'].replace(edit.before,edit.after);
}
const stageB=JSON.parse(await readFile(new URL('../sources/editorial/archon-flagship-stage-b.json',import.meta.url),'utf8'));
assert.equal(stageB.edits.length,8);
for(const edit of stageB.edits)for(const change of edit.changes){
 assert.equal(as094.expectedSources['archon-sphere'].split(change.before).length,2,edit.id);
 as094.expectedSources['archon-sphere']=as094.expectedSources['archon-sphere'].replace(change.before,change.after);
}



const as095=JSON.parse(await readFile(new URL('../sources/editorial/phase-6-as09-5-civilian-visual-culture.json',import.meta.url),'utf8'));
for(const id of as0701.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??as0705.expectedSources[id]??as0704.expectedSources[id]??as0703.expectedSources[id]??as0702.expectedSources[id]??as0701.newSources[id]);}
for(const id of as0702.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??as0705.expectedSources[id]??as0704.expectedSources[id]??as0702.newSources[id]);}
for(const [id,source] of Object.entries(as0702.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??as0705.expectedSources[id]??as0704.expectedSources[id]??as0703.expectedSources[id]??source);}
for(const id of as0703.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??as0705.expectedSources[id]??as0704.expectedSources[id]??as0703.newSources[id]);}
for(const [id,source] of Object.entries(as0703.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??as0705.expectedSources[id]??as0704.expectedSources[id]??source);}
for(const id of as0704.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??as0705.expectedSources[id]??as0704.newSources[id]);}
for(const [id,source] of Object.entries(as0704.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??as0705.expectedSources[id]??source);}
for(const id of as0705.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??as0705.newSources[id]);}
for(const [id,source] of Object.entries(as0705.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.expectedSources[id]??source);}
for(const id of as0706.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??as0706.newSources[id]);}
for(const [id,source] of Object.entries(as0706.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.expectedSources[id]??source);}
for(const id of as0707.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??as0707.newSources[id]);}
for(const [id,source] of Object.entries(as0707.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.expectedSources[id]??source);}
for(const id of as0708.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??as0708.newSources[id]);}
for(const [id,source] of Object.entries(as0708.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.expectedSources[id]??source);}
for(const id of as0801.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??as0801.newSources[id]);}
for(const [id,source] of Object.entries(as0801.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.expectedSources[id]??source);}
for(const id of as0802.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??as0802.newSources[id]);}
for(const [id,source] of Object.entries(as0802.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.expectedSources[id]??source);}
for(const id of as0803.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??as0803.newSources[id]);}
for(const [id,source] of Object.entries(as0803.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.expectedSources[id]??source);}
assert.equal(as0803.newArticles.length,4);assert.equal(as0803.revisedArticles.length,12);
for(const id of as0804.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??as0804.newSources[id]);}
for(const [id,source] of Object.entries(as0804.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.expectedSources[id]??source);}
assert.equal(as0804.newArticles.length,3);assert.equal(as0804.revisedArticles.length,10);
for(const id of as0805.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??as0805.newSources[id]);}
for(const [id,source] of Object.entries(as0805.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.expectedSources[id]??source);}
assert.equal(as0805.newArticles.length,3);assert.equal(as0805.revisedArticles.length,10);
for(const id of as0806.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??as0806.newSources[id]);}
for(const [id,source] of Object.entries(as0806.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.expectedSources[id]??source);}
assert.equal(as0806.newArticles.length,4);assert.equal(as0806.revisedArticles.length,12);
for(const id of as0807.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??as0807.newSources[id]);}
for(const [id,source] of Object.entries(as0807.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.expectedSources[id]??source);}
assert.equal(as0807.newArticles.length,3);assert.equal(as0807.revisedArticles.length,10);
for(const id of as0808.newArticles){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as0808.newSources[id]);}
for(const [id,source] of Object.entries(as0808.expectedSources)){assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??source);}
for(const id of as092.newArticles)assert.equal(await sourceArticle(id),as092.newSources[id]);
for(const [id,source] of Object.entries(as092.expectedSources))assert.equal(await sourceArticle(id),as095.expectedSources[id]??as094.expectedSources[id]??source);
assert.equal(as092.newArticles.length,1);assert.equal(as092.revisedArticles.length,6);
assert.equal(as093.newArticles.length,0);assert.equal(as093.revisedArticles.length,6);
for(const [id,source] of Object.entries(as093.expectedSources))assert.equal(await sourceArticle(id),source);
assert.equal(as093.newArtworkPlacements.length,7);
assert.equal(as094.newArticles.length,0);assert.equal(as094.revisedArticles.length,4);
for(const [id,source] of Object.entries(as094.expectedSources))assert.equal(await sourceArticle(id),source);
assert.equal(as094.newArtworkPlacements.length,4);
for(const item of as094.newArtworkPlacements){
 const html=await readFile(new URL('articles/'+item.article+'/index.html',root),'utf8');
 const href=item.asset.replace(/^public\//,'');
 if(item.id===removedPlacement.id){
   assert.equal(html.includes('id="'+item.id+'"'),false);
   assert.equal(html.includes('src="/Galatonia/'+href+'"'),false);
   assert.equal(html.includes(item.caption),false);
   assert.deepEqual(await readFile(new URL(href,root)),await readFile(new URL('../'+item.asset,import.meta.url)),'retain exact archived documentary master');
   continue;
 }
 assert.equal(html.split('src="/Galatonia/'+href+'"').length-1,1,item.article+' exact documentary placement');
 assert.ok(html.includes('id="'+item.id+'"'));
 assert.ok(html.includes('alt="'+item.alt+'"'));
 assert.ok(html.includes('<figcaption>'+visualCaption(item.src??base+item.asset.replace(/^public\//,''),item.caption)+'</figcaption>'));
 assert.ok(html.includes('href="'+item.fullResolutionLink+'"'));
 assert.deepEqual(await readFile(new URL(href,root)),await readFile(new URL('../'+item.asset,import.meta.url)),'exact built documentary master '+href);
}
assert.equal(as095.newArticles.length,0);assert.equal(as095.revisedArticles.length,7);
for(const [id,source] of Object.entries(as095.expectedSources))assert.equal(await sourceArticle(id),source);
assert.equal(as095.newArtworkPlacements.length,5);assert.equal(as095.reusePlacements.length,2);
for(const item of [...as095.newArtworkPlacements,...as095.reusePlacements]){
 const html=await readFile(new URL('articles/'+item.article+'/index.html',root),'utf8');
 assert.equal(html.split('id="'+item.id+'"').length-1,1,item.article+' unique approved figure');
 assert.equal(html.split('src="'+item.src+'"').length-1,1,item.article+' exact artwork placement');
 assert.ok(html.includes('alt="'+item.alt+'"'));
 assert.ok(html.includes('<figcaption>'+visualCaption(item.src??base+item.asset.replace(/^public\//,''),item.caption)+'</figcaption>'));
 assert.ok(html.includes('href="'+item.fullResolutionLink+'"'));
 if(item.asset)assert.deepEqual(await readFile(new URL(item.src.replace('/Galatonia/',''),root)),await readFile(new URL('../'+item.asset,import.meta.url)),'exact built master '+item.proof);
 else for(const [path,expected] of Object.entries(item.derivatives))assert.equal(createHash('sha256').update(await readFile(new URL(path.replace('/Galatonia/',''),root))).digest('hex'),expected,'unchanged reused derivative '+path);
}
const verifiedHeraldry=new Set();
for(const item of as093.newArtworkPlacements){
 const html=await readFile(new URL('articles/'+item.article+'/index.html',root),'utf8');
 const href=item.asset.replace(/^public\//,'');
 assert.equal(html.split('src="/Galatonia/'+href+'"').length-1,1,item.article+' '+item.proof+' exact placement');
 assert.ok(html.includes('id="'+item.id+'"'));
 assert.ok(html.includes('alt="'+item.alt+'"'));
 assert.ok(html.includes('<figcaption>'+visualCaption(item.src??base+item.asset.replace(/^public\//,''),item.caption)+'</figcaption>'));
 verifiedHeraldry.add(href);
}
assert.equal(verifiedHeraldry.size,5);
for(const asset of verifiedHeraldry)assert.deepEqual(await readFile(new URL(asset,root)),await readFile(new URL('../public/'+asset,import.meta.url)),'exact built heraldry master '+asset);

for(const item of as092.newArtworkPlacements){
 const html=await readFile(new URL('articles/'+item.article+'/index.html',root),'utf8');
 assert.equal((html.match(/src="\/Galatonia\/images\/archon-national-flag\.png"/g)??[]).length,1,item.article+' exact new flag placement');
}
assert.deepEqual(await readFile(new URL('images/archon-national-flag.png',root)),await readFile(new URL('../public/images/archon-national-flag.png',import.meta.url)),'exact built flag bytes');
assert.equal(as0808.newArticles.length,3);assert.equal(as0808.revisedArticles.length,12);
assert.equal(as0802.newArticles.length,3);assert.equal(as0802.revisedArticles.length,11);
assert.equal(as0801.newArticles.length,2);assert.equal(as0801.revisedArticles.length,9);
assert.equal(as0708.newArticles.length,6);assert.equal(as0708.revisedArticles.length,15);
assert.equal(as0707.newArticles.length,5);assert.equal(as0707.revisedArticles.length,13);
assert.equal(as0706.newArticles.length,6);assert.equal(as0706.revisedArticles.length,12);
assert.equal(as0705.newArticles.length,6);assert.equal(as0705.revisedArticles.length,17);
assert.equal(as0704.newArticles.length,4);assert.equal(as0704.revisedArticles.length,13);
assert.equal(as0703.newArticles.length,4);assert.equal(as0703.revisedArticles.length,10);
assert.equal(as0702.newArticles.length,3);assert.equal(as0702.revisedArticles.length,9);
for(const item of as0701.edits){const article=await sourceArticle(item.id);for(const id of item.links){assert.ok(article.includes('/Galatonia/articles/'+id+'/'));assert.ok((await sourceArticle(id)).includes('/Galatonia/articles/'+item.id+'/'));}}
assert.equal(as0701.masterTimelineChanges,0);assert.equal(as0701.atlasChanges,0);assert.equal(as0701.artworkChanges,0);

await checkInWorldCaptions();
