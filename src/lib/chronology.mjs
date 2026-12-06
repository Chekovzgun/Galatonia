import { monthLength, validYear } from './calendar.mjs';

export function validateTimeline(timeline, calendar) {
  const { notation, eras, events } = timeline;
  if (!notation.label?.trim() || !['prefix', 'suffix'].includes(notation.position)) {
    throw new Error('Timeline notation needs a label and a prefix or suffix position.');
  }
  for (const records of [eras, events]) {
    const ids = new Set();
    for (const { id, title, order } of records) {
      if (!id?.trim() || !title?.trim() || !Number.isSafeInteger(order) || ids.has(id)) {
        throw new Error('Timeline records need unique IDs, titles and integer ordering.');
      }
      ids.add(id);
    }
  }
  for (const event of events) {
    if (!eras.some(era => era.id === event.era) || !event.description?.trim() || !event.category?.trim()) {
      throw new Error('Every event needs an existing era, description and category.');
    }
    const { date } = event;
    if (date.kind === 'pre-recorded') {
      if (date.year != null || date.month != null || date.day != null) {
        throw new Error('Pre-recorded dates cannot have numeric date parts.');
      }
      continue;
    }
    if (date.kind !== 'dated' || !validYear(calendar, date.year) ||
      (date.month != null && (!Number.isInteger(date.month) || date.month < 1 || date.month > 12)) ||
      (date.day != null && (date.month == null || !Number.isSafeInteger(date.day) || date.day < 1))) {
      throw new Error('Invalid fictional date.');
    }
    if (calendar.configured && date.day != null && date.day > monthLength(calendar, date.year, date.month)) {
      throw new Error('Event day exceeds the configured month length.');
    }
  }
}

export function formatDate(date, notation, calendar) {
  const approximate = date.approximate ? 'c. ' : '';
  if (date.kind === 'pre-recorded') return approximate + (date.label || 'Pre-recorded history');
  const year = notation.position === 'prefix' ? notation.label + ' ' + date.year : date.year + ' ' + notation.label;
  if (date.month == null) return approximate + year;
  const month = calendar.configured ? calendar.months[date.month - 1].name : 'Month ' + date.month;
  return approximate + (date.day == null ? '' : date.day + ' ') + month + ', ' + year;
}

export function groupEvents(timeline) {
  return [...timeline.eras].sort((a, b) => a.order - b.order).map(era => ({
    ...era,
    events: timeline.events.filter(event => event.era === era.id).sort((a, b) => a.order - b.order),
  }));
}

export function matchesFilters(event, filters) {
  return (!filters.race || (event.races ?? []).includes(filters.race)) &&
    (!filters.civilisation || (event.civilisations ?? []).includes(filters.civilisation)) &&
    (!filters.category || event.category === filters.category);
}


// Canonical year-based chronology. Keep the original date label, and use numeric
// bounds only for chronological sorting and overlap searches.
export function canonicalBounds(date) {
  if (!date || !['B.A.', 'A.Di.'].includes(date.notation)) throw new Error('Invalid date notation.');
  if (date.kind === 'before') {
    if (date.notation !== 'B.A.' || !Number.isSafeInteger(date.beforeYear) || date.beforeYear < 1 ||
        date.approximate || date.label !== 'Before ' + date.beforeYear + ' B.A.') {
      throw new Error('Invalid open-ended historical date.');
    }
    return [-Infinity, -date.beforeYear - 1];
  }
  if (!['year', 'range'].includes(date.kind) ||
      !Number.isSafeInteger(date.startYear) || !Number.isSafeInteger(date.endYear) ||
      date.startYear < 1 || date.endYear < 1) throw new Error('Invalid historical year.');
  const sign = date.notation === 'B.A.' ? -1 : 1;
  const start = sign * date.startYear, end = sign * date.endYear;
  if (start > end || (date.kind === 'year' && start !== end) || (date.kind === 'range' && start === end)) {
    throw new Error('Invalid historical date range.');
  }
  const label = (date.approximate ? 'c. ' : '') + date.startYear +
    (date.kind === 'range' ? '–' + date.endYear : '') + ' ' + date.notation;
  if (date.label !== label) throw new Error('Date label does not match its historical bounds.');
  return [start, end];
}

export function chronologicalEvents(timeline) {
  return [...timeline.events].sort((a, b) => {
    const x = canonicalBounds(a.date)[0], y = canonicalBounds(b.date)[0];
    return (x < y ? -1 : x > y ? 1 : 0) || a.sourceOrder - b.sourceOrder;
  });
}

export function validateCanonicalTimeline(timeline) {
  const { notation, eras, events, chronologicalOrder } = timeline;
  if (notation.before !== 'B.A.' || notation.after !== 'A.Di.' || notation.yearZero !== false) {
    throw new Error('Invalid canonical year notation.');
  }
  for (const records of [eras, events]) {
    const ids = new Set(), orders = new Set();
    for (const { id, title, sourceOrder } of records) {
      if (!id?.trim() || !title?.trim() || !Number.isSafeInteger(sourceOrder) ||
          sourceOrder < 1 || sourceOrder > records.length || ids.has(id) || orders.has(sourceOrder)) {
        throw new Error('Duplicate or invalid canonical record.');
      }
      ids.add(id); orders.add(sourceOrder);
    }
  }
  for (const era of eras) {
    if (!era.number?.trim() || !era.period?.trim()) throw new Error('Missing era period.');
  }
  for (const event of events) {
    if (!eras.some(era => era.id === event.era) || !event.description?.trim()) {
      throw new Error('Missing event source description or era.');
    }
    canonicalBounds(event.date);
  }
  const expected = chronologicalEvents(timeline).map(e => e.id);
  if (!Array.isArray(chronologicalOrder) || chronologicalOrder.length !== expected.length ||
      expected.some((id, i) => chronologicalOrder[i] !== id)) throw new Error('Invalid chronological index.');
}

export function groupCanonicalEvents(timeline) {
  const ordered = chronologicalEvents(timeline);
  return [...timeline.eras].sort((a, b) => a.sourceOrder - b.sourceOrder).map(era => ({
    ...era, events: ordered.filter(event => event.era === era.id),
  }));
}

// These are editorial search aids, not additional claims of participation.
// Match literal mentions in the source text, without inferring racial membership.
const peoplePatterns = [
  ['Elves', /\b(?:Elves|Elven|Elf)\b/i],
  ['Humans', /\b(?:Humans?|Humanity|Lumos|Paradisians?|Sofogos)\b/i],
  ['Gnomes', /\b(?:Gnomes?|Gnomish)\b/i],
  ['Dwarves', /\b(?:Dwarves|Dwarven|Dwarf)\b/i],
  ['Mermaids', /\bMermaids?\b/i],
];
const civilisationPatterns = [
  ['Daelilai', /\bDaelilai\b/i],
  ['Lorelei Conclaves', /\bLorelei\b/i],
  ['Loretician Empire', /\b(?:Loretician|Loreticia)\b/i],
  ['Arkos Empire', /\bArkos\b/i],
  ['Archon Sphere', /\b(?:Archon Sphere|Archonal)\b/i],
  ['Misan Republic / settlements', /\b(?:Misan|Misanese|Misantha)\b/i],
  ['Cradle / Parliament', /\bCradle\b/i],
  ['League of Principalities', /\b(?:League of Principalities|Sofogos League)\b/i],
  ['Algonia', /\bAlgoni(?:a|an)\b/i],
  ['Dwarven city-states', /\bDwarven city-states\b/i],
  ['Mesomaic Matriarchy', /\bMesomaic\b/i],
  ['Thalassian Concord', /\b(?:Thalassian|Confluence Assembly)\b/i],
];
const topicPatterns = [
  ['Conflict and security', /\b(?:war(?:s|fare)?|battle(?:s)?|campaign(?:s)?|conflict(?:s)?|military|armament(?:s)?|defen[cs]e|incursion(?:s)?|arms race|skirmish(?:es)?|security|armistice)\b/i],
  ['Government and institutions', /\b(?:political|government|council|parliament|institution(?:s)?|authority|constitution(?:al)?|succession|reform(?:s)?|party|parties|hierarch(?:y|ies))\b/i],
  ['Trade and diplomacy', /\b(?:trade|commerce|commercial|diplomac(?:y|tic)|agreement(?:s)?|negotiat(?:e|ion|ions)|allianc(?:e|es)|treat(?:y|ies)|peace)\b/i],
  ['Technology and industry', /\b(?:technolog(?:y|ies|ical)|engineer(?:s|ing)?|industrial|industry|manufactur(?:e|ing)|railway(?:s)?|automobile(?:s)?|golem(?:s)?|gunpowder|aviation|machinery|husbandry)\b/i],
  ['Society and migration', /\b(?:migration|displacement|refuge(?:e|es|s)?|diaspora|identity|communities|population(?:s)?|servitude|labour|social)\b/i],
  ['Religion and culture', /\b(?:religion|religious|worship|deit(?:y|ies)|pantheon|faith|cultural|culture|Selemina|Gorgos|World Tree)\b/i],
];
const relatedArticles = {
  'The Amalgamation': 'the-amalgamation',
  'The Great Dwarven Emergence': 'dwarves',
  'The Beginning of the Age of Catastrophe': 'age-of-catastrophe',
  "The Formation of Aurora's Alliance": 'aurora',
  'The Construction of the Great Wall': 'the-wall',
  'The Defeat of the Demonic Threat': 'age-of-catastrophe',
  'The Great Peace': 'age-of-catastrophe',
  "Aurora's Disappearance": 'beginning-of-recorded-history',
  'The Formation of Daelilai': 'daelilai',
  'The Formation of the Arkos Empire': 'arkos-empire',
  'The Foundation of the Mesomaic Matriarchy': 'mesomaic-matriarchy',
  'The Institutionalisation of the Cradle Parliament': 'cradle-parliament',
  'The Foundation of the Loretician Empire': 'loretician-empire',
  'The War of the Seas': 'league-of-principalities',
  'The Dissolution of the League and Foundation of Algonia': 'algonian-tri-city-kingdom',
  'The Second Demonic Incursion': 'misan-republic',
  'The Foundation of the Misan Republic': 'misan-republic',
  'The Foundation of the Archon Sphere': 'archon-sphere',
  'The Invention of Gunpowder': 'age-of-gunpowder',
  'The First Powered Underground Railways': 'dwarven-city-states',
  'The First Practical Dwarven Automobile': 'dwarven-city-states',
  'The Beginning of the Storyline': 'galatonia-in-1762',
};
export function annotateCanonicalEvent(event) {
  const text = event.title + '\n' + event.description;
  const matching = patterns => patterns.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
  return { ...event, races: matching(peoplePatterns), civilisations: matching(civilisationPatterns),
    topics: matching(topicPatterns), article: relatedArticles[event.title] };
}

export function matchesCanonicalFilters(event, filters = {}) {
  if (filters.era && event.era !== filters.era) return false;
  if (filters.race && !(event.races ?? []).includes(filters.race)) return false;
  if (filters.civilisation && !(event.civilisations ?? []).includes(filters.civilisation)) return false;
  if (filters.topic && !(event.topics ?? []).includes(filters.topic)) return false;
  if (filters.kind && event.date.kind !== filters.kind) return false;
  if (filters.year !== '' && filters.year != null) {
    const year = Number(filters.year);
    if (!Number.isSafeInteger(year) || year < 1 || !['B.A.', 'A.Di.'].includes(filters.notation)) return false;
    const signed = filters.notation === 'B.A.' ? -year : year;
    const [start, end] = canonicalBounds(event.date);
    if (signed < start || signed > end) return false;
  }
  const query = (filters.query ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = [event.title, event.date.label, event.description,
    ...(event.races ?? []), ...(event.civilisations ?? []), ...(event.topics ?? [])].join(' ').toLowerCase();
  return query.every(word => haystack.includes(word));
}
