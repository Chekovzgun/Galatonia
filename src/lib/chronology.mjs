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
