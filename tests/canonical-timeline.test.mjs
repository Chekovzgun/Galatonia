import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { validateCanonicalTimeline, canonicalBounds, chronologicalEvents,
  groupCanonicalEvents, annotateCanonicalEvent, matchesCanonicalFilters } from '../src/lib/chronology.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const canonical = JSON.parse(read('sources/master-timeline/records.json'));
const timeline = JSON.parse(read('src/data/timeline.json'));
const find = title => canonical.events.find(event => event.title === title);

test('site data is the canonical source, with all eras and event types', () => {
  assert.deepEqual(timeline, canonical);
  assert.doesNotThrow(() => validateCanonicalTimeline(timeline));
  assert.equal(timeline.eras.length, 15);
  assert.equal(timeline.events.length, 200);
  assert.equal(timeline.events.filter(e => e.date.kind === 'range').length, 128);
  assert.equal(timeline.events.filter(e => e.date.kind === 'year').length, 71);
  assert.equal(timeline.events.filter(e => e.date.kind === 'before').length, 1);
  assert.deepEqual(timeline.events.filter(e => e.date.approximate).map(e => e.title), ['The Amalgamation']);
});

test('every event and era matches its stored source text, including paragraph breaks', () => {
  const full = canonical.sourceFiles.map(f => read(f.path).trimEnd()).join('\n\n') + '\n';
  const headings = [...full.matchAll(/^### (.+)$/gm)];
  let currentEra = null, eraIndex = 0, eventIndex = 0;
  for (let i = 0; i < headings.length; i++) {
    const heading = headings[i], text = heading[1];
    const body = full.slice(heading.index + heading[0].length,
      i+1 < headings.length ? headings[i+1].index : full.length).trim();
    const era = text.match(/^([IVXLCDM]+)\. (.+)$/);
    if (era) {
      currentEra = canonical.eras[eraIndex++];
      assert.equal(currentEra.number, era[1]);
      assert.equal(currentEra.title, era[2]);
      assert.equal(currentEra.period, body);
      continue;
    }
    const record = canonical.events[eventIndex++];
    const [label, ...title] = text.split(' — ');
    assert.equal(record.era, currentEra.id);
    assert.equal(record.date.label, label);
    assert.equal(record.title, title.join(' — '));
    assert.equal(record.description, body.split('\n\nEnd of the Consolidated Historical Timeline — 1762 A.Di.')[0]);
  }
  assert.equal(eraIndex, 15);
  assert.equal(eventIndex, 200);
});

test('canonical date validation rejects year zero, reversed ranges and changed labels', () => {
  const wall = find('The Construction of the Great Wall').date;
  assert.deepEqual(canonicalBounds(wall), [-25,-5]);
  assert.throws(() => canonicalBounds({...wall,startYear:0}), /year/);
  assert.throws(() => canonicalBounds({...wall,startYear:5,endYear:25}), /range/);
  assert.throws(() => canonicalBounds({...wall,label:'25–6 B.A.'}), /label/);
  assert.deepEqual(canonicalBounds(find('The Age of Separate Worlds').date), [-Infinity,-7001]);
});

test('global sorting preserves overlapping periods and the source era assignment', () => {
  const ordered = chronologicalEvents(canonical);
  assert.deepEqual(ordered.map(e=>e.id), canonical.chronologicalOrder);
  assert.equal(ordered[0].title, 'The Age of Separate Worlds');
  assert.equal(ordered.at(-1).title, 'The Beginning of the Storyline');
  const index = title => ordered.findIndex(e=>e.title===title);
  assert.ok(index('The Emergence of Gnomish Parties') < index('The Vote of Pursuance'));
  assert.ok(index('The Armed Peace') < index('The Mesomaic Coastal Defence Programme'));
  assert.ok(index('The Integration of Golems and Gunpowder') < index('The Expansion of Engine Power and Railways'));
  assert.equal(groupCanonicalEvents(canonical).flatMap(e=>e.events).length,200);
  const refugees=find('The Arrival of Paradisian Refugees in the Cradle');
  assert.equal(refugees.era,'era-02');
  assert.equal(refugees.date.label,'5000–4600 B.A.');
});

test('year filtering includes periods spanning the selected year, without year zero', () => {
  const wall=annotateCanonicalEvent(find('The Construction of the Great Wall'));
  assert.ok(matchesCanonicalFilters(wall,{year:'25',notation:'B.A.'}));
  assert.ok(matchesCanonicalFilters(wall,{year:'15',notation:'B.A.'}));
  assert.ok(matchesCanonicalFilters(wall,{year:'5',notation:'B.A.'}));
  assert.ok(!matchesCanonicalFilters(wall,{year:'4',notation:'B.A.'}));
  assert.ok(!matchesCanonicalFilters(wall,{year:'15',notation:'A.Di.'}));
  assert.ok(!matchesCanonicalFilters(wall,{year:'0',notation:'B.A.'}));
  const early=find('The Age of Separate Worlds');
  assert.ok(matchesCanonicalFilters(early,{year:'8000',notation:'B.A.'}));
  assert.ok(!matchesCanonicalFilters(early,{year:'7000',notation:'B.A.'}));
  assert.ok(matchesCanonicalFilters(wall,{query:'Lumos engineers',race:'Gnomes',kind:'range',era:wall.era}));
  assert.ok(!matchesCanonicalFilters(wall,{query:'automobile'}));
});
