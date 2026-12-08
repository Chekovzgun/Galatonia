import assert from 'node:assert/strict';
import test from 'node:test';
import { fitMap, zoomAt } from '../src/lib/atlas.mjs';
import { monthLength, validateCalendar, weekdayFor } from '../src/lib/calendar.mjs';
import { formatDate, groupEvents, matchesFilters, validateTimeline } from '../src/lib/chronology.mjs';

const calendar = {
  configured: true,
  months: Array.from({ length: 12 }, (_, index) => ({ name: 'Test month ' + (index + 1), days: 2 })),
  weekdays: ['Test A', 'Test B', 'Test C', 'Test D', 'Test E'],
  epoch: { year: 1, weekday: 0 },
  yearZero: false,
  leapRule: { every: 3, offset: 0, month: 12, extraDays: 1 },
};

test('calendar configuration requires twelve month slots and a valid epoch', () => {
  assert.doesNotThrow(() => validateCalendar(calendar));
  assert.throws(() => validateCalendar({ ...calendar, months: [] }), /twelve/);
  assert.throws(() => validateCalendar({ ...calendar, epoch: { year: 0, weekday: 0 } }), /epoch/);
  assert.throws(() => monthLength({ ...calendar, configured: false }, 1, 1), /pending/);
});

test('weekdays advance over leap, regular and negative years without year zero', () => {
  assert.equal(monthLength(calendar, 1, 12), 3);
  assert.equal(monthLength(calendar, 2, 12), 2);
  assert.equal(weekdayFor(calendar, 1, 1, 1), 'Test A');
  assert.equal(weekdayFor(calendar, 1, 2, 1), 'Test C');
  assert.equal(weekdayFor(calendar, 2, 1, 1), 'Test A');
  assert.equal(weekdayFor(calendar, 3, 1, 1), 'Test E');
  assert.equal(weekdayFor(calendar, -1, 1, 1), 'Test B');
  assert.throws(() => weekdayFor(calendar, 1, 12, 4), /day/);
  assert.throws(() => weekdayFor(calendar, 0, 1, 1), /year/);
});

test('formats pre-recorded, approximate, year-only and month/day dates', () => {
  const notation = { label: 'A.Di', position: 'suffix' };
  assert.equal(formatDate({ kind: 'pre-recorded' }, notation, calendar), 'Pre-recorded history');
  assert.equal(formatDate({ kind: 'dated', year: 1, approximate: true }, notation, calendar), 'c. 1 A.Di');
  assert.equal(formatDate({ kind: 'dated', year: 1, month: 12 }, notation, calendar), 'Test month 12, 1 A.Di');
  assert.equal(formatDate({ kind: 'dated', year: 1, month: 12, day: 3 }, notation, calendar), '3 Test month 12, 1 A.Di');
  assert.equal(formatDate({ kind: 'dated', year: 1 }, { ...notation, position: 'prefix' }, calendar), 'A.Di 1');
});

test('timeline validates partial dates, groups by editorial order and combines filters', () => {
  const event = {
    id: 'test', era: 'first', order: 2, title: 'Test event', description: 'Test only.',
    date: { kind: 'dated', year: 1 }, races: ['Race A'], civilisations: ['Civilisation A'], category: 'Category A',
  };
  const timeline = {
    notation: { label: 'A.Di', position: 'suffix' },
    eras: [{ id: 'second', title: 'Second', order: 2 }, { id: 'first', title: 'First', order: 1 }],
    events: [event, { ...event, id: 'earlier', order: 1, date: { kind: 'pre-recorded' } }],
  };
  assert.doesNotThrow(() => validateTimeline(timeline, calendar));
  assert.deepEqual(groupEvents(timeline).map(era => era.id), ['first', 'second']);
  assert.deepEqual(groupEvents(timeline)[0].events.map(entry => entry.id), ['earlier', 'test']);
  assert.throws(() => validateTimeline({ ...timeline, events: [{ ...event, date: { ...event.date, day: 1 } }] }, calendar), /date/);
  assert.throws(() => validateTimeline({ ...timeline, events: [{ ...event, date: { ...event.date, month: 1, day: 3 } }] }, calendar), /length/);
  assert.ok(matchesFilters(event, { race: 'Race A', civilisation: 'Civilisation A', category: 'Category A' }));
  assert.ok(!matchesFilters(event, { race: 'Race A', civilisation: 'Civilisation B', category: 'Category A' }));
});

test('atlas fits an image and preserves the zoom anchor', () => {
  const view = fitMap(400, 300, 800, 400);
  assert.deepEqual(view, { scale: 0.5, x: 0, y: 50 });
  assert.deepEqual(zoomAt(view, 1, 200, 150), { scale: 1, x: -200, y: -50 });
});

test('author-approved calendar computes A.Di. leap years without inventing epoch weekdays or B.A. rules', async () => {
  const { readFile } = await import('node:fs/promises');
  const approved = JSON.parse(await readFile(new URL('../src/data/calendar.json', import.meta.url),'utf8'));
  assert.doesNotThrow(() => validateCalendar(approved));
  for (const [year,expected] of [[1,365],[4,366],[100,365],[400,366],[1700,365],[1760,366],[1762,365],[2000,366]]) {
    assert.equal(approved.months.reduce((sum,_,i)=>sum+monthLength(approved,year,i+1),0),expected);
    assert.equal(monthLength(approved,year,2),expected===366?29:28);
  }
  assert.throws(()=>monthLength(approved,0,1),/year/);
  assert.throws(()=>monthLength(approved,-1,2),/B\.A\./);
  assert.throws(()=>weekdayFor(approved,1,1,1),/weekday/);
});
