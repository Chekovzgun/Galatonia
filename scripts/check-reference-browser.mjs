// R09: verify the reference tools in the actual generated site.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { annotateCanonicalEvent, matchesCanonicalFilters } from '../src/lib/chronology.mjs';
import { presentHistoricalEvent } from '../src/lib/history-presentation.mjs';

const data = async name => JSON.parse(await readFile(new URL('../src/data/'+name+'.json', import.meta.url),'utf8'));

export async function checkReferenceTools(browser, origin, base) {
  const [timeline, calendar, atlas, gallery, collections] = await Promise.all(
    ['timeline','calendar','atlas','gallery','visual-collections'].map(data));
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const go = async path => {
    const response = await page.goto(origin+base+path);
    assert.equal(response.status(),200,path);
  };
  const articleUrl = id => base+'articles/'+id+'/';
  const links = async selector => page.locator(selector).evaluateAll(nodes => nodes.map(node => new URL(node.href).pathname));
  const records = timeline.events.map(event => presentHistoricalEvent(annotateCanonicalEvent(event)));
  const visibleIds = () => page.locator('[data-event]:not([hidden])').evaluateAll(nodes => nodes.map(node => node.id).sort());
  const control = name => page.locator('#timeline [name="'+name+'"]');
  const checkFilter = async filters => {
    await page.locator('[data-reset]').click();
    for (const [name,value] of Object.entries(filters)) {
      if (['query','year'].includes(name)) await control(name).fill(String(value));
      else await control(name).selectOption(value);
    }
    const expected = records.filter(event => matchesCanonicalFilters(event,{notation:'A.Di.',...filters})).map(event => event.id).sort();
    assert.deepEqual(await visibleIds(),expected,JSON.stringify(filters));
    assert.match(await page.locator('[data-results]').textContent(),new RegExp('^'+expected.length+' of 200 historical records'));
    return expected.length;
  };
  try {
    await go('history/');
    await page.locator('.timeline-filters').waitFor({state:'visible'});
    assert.equal(await page.locator('[data-event]').count(),200);
    assert.deepEqual(await visibleIds(),timeline.events.map(event=>event.id).sort());
    assert.equal(await page.locator('[data-era]').count(),15);
    assert.deepEqual(await page.locator('.timeline-era-nav a').evaluateAll(nodes=>nodes.map(node=>node.hash.slice(1))),timeline.eras.map(era=>era.id));
    for (const filters of [{query:'Aux Letter Sender'},{era:'era-05'},{year:'719'},{year:'7000',notation:'B.A.'},{race:'Gnomes'},{civilisation:'Archon Sphere'},{topic:'Technology and industry'},{kind:'range'},{race:'Elves',kind:'year'}]) {
      const count = await checkFilter(filters);
      assert.ok(count>0 && count<200,'nontrivial filter: '+JSON.stringify(filters));
    }
    assert.equal(await checkFilter({query:'zzqxvjknonexistent'}),0);
    assert.match(await page.locator('[data-results]').textContent(),/no matching events/i);
    assert.equal(await checkFilter({year:'0'}),0);
    await page.locator('[data-reset]').click();
    assert.equal((await visibleIds()).length,200);
    assert.equal(await control('notation').inputValue(),'A.Di.');
    await control('view').selectOption('chronological');
    assert.deepEqual(await page.locator('[data-chronological-view] [data-event]').evaluateAll(nodes=>nodes.map(node=>node.id)),timeline.chronologicalOrder);
    assert.equal(await page.locator('[data-era-view]').isVisible(),false);
    await page.locator('[data-expand]').click();
    assert.equal(await page.locator('[data-event][open]').count(),200);
    await page.locator('[data-collapse]').click();
    assert.equal(await page.locator('[data-event][open]').count(),0);
    await page.locator('[data-reset]').click();
    assert.equal(await page.locator('[data-era-view] [data-event]').count(),200);
    console.log('Verified all 200 timeline records, 15 eras, nine filter combinations, invalid-year handling, canonical ordering, expansion and reset.');
    // A same-document fragment navigation returns no HTTP response. Leave the
    // history page first to test a fresh direct link, including startup behaviour.
    await page.goto('about:blank');
    await go('history/#event-200');
    await page.locator('.timeline-filters').waitFor({state:'visible'});
    assert.equal(new URL(page.url()).hash,'#event-200');
    assert.equal(await page.locator('#event-200').evaluate(node=>node.open && node.closest('[data-era]').open),true);
    assert.match(await page.locator('#event-200 summary').textContent(),/Known World in 1762/);
    await checkFilter({query:'zzqxvjknonexistent'});
    await page.evaluate(()=>location.hash='event-001');
    await page.waitForFunction(()=>document.getElementById('event-001').open && !document.getElementById('event-001').hidden);
    assert.equal((await visibleIds()).length,200);
    console.log('Verified all 200 timeline records, 15 eras, nine nontrivial filter combinations, empty/invalid year handling, ordering, expansion, reset and direct event links.');

    await go('geography/');
    assert.equal(atlas.map,null,'interactive map needs separate QA when configured');
    assert.equal(atlas.markers.length,0);
    assert.equal(await page.locator('#atlas .atlas-viewport').count(),0);
    const atlasIds=['atlas-of-the-known-world','geography-of-the-known-world'];
    assert.deepEqual(await links('#atlas a'),atlasIds.map(articleUrl));
    for (const id of atlasIds) {
      await page.locator('#atlas a[href="'+articleUrl(id)+'"]').click();
      assert.equal(new URL(page.url()).pathname,articleUrl(id));
      assert.ok((await page.locator('h1').textContent()).trim());
      await go('geography/');
    }
    console.log('Verified atlas reference links and unconfigured-map fallback.');

    await go('calendar/');
    assert.equal(calendar.configured,false,'configured calendar needs separate calculator QA');
    assert.equal(calendar.epoch,null);
    assert.equal(calendar.leapRule,null);
    assert.equal(calendar.yearZero,false);
    assert.equal(await page.locator('#calendar [data-calendar]').count(),0);
    assert.equal(calendar.months.length,12);
    assert.equal(calendar.weekdays.length,7);
    const rows=await page.locator('#calendar tbody tr').evaluateAll(nodes=>nodes.map(node=>Array.from(node.cells,cell=>cell.textContent.trim())));
    assert.deepEqual(rows,calendar.months.map(month=>[month.name,String(month.days)]));
    assert.equal(calendar.months.reduce((sum,month)=>sum+month.days,0),365);
    assert.ok((await page.locator('#calendar [data-calendar-reference]').textContent()).includes(calendar.weekdays.join(', ')));
    assert.match(await page.locator('#calendar [data-calendar-reference]').textContent(),/Ordinary year: 365 days/);
    const calendarIds=['concordant-calendar','dating-conventions','months-of-the-year','days-of-the-week'];
    assert.deepEqual(await links('#calendar a'),calendarIds.map(articleUrl));
    for(const id of calendarIds) {
      await page.locator('#calendar a[href="'+articleUrl(id)+'"]').click();
      assert.equal(new URL(page.url()).pathname,articleUrl(id));
      await go('calendar/');
    }
    console.log('Verified 12 approved months, seven weekdays, 365-day ordinary year, four calendar reference links and unconfigured calculator fallback.');

    await go('archives/');
    assert.equal(gallery.length,0,'recovered artwork requires separate visual validation');
    assert.equal(await page.locator('#gallery figure').count(),0);
    assert.equal(collections.length,5);
    assert.equal(collections.reduce((sum,c)=>sum+c.articles.length,0),17);
    assert.equal(await page.locator('#gallery section[id^="collection-"]').count(),5);
    for (const collection of collections) {
      const selector='#collection-'+collection.id;
      assert.deepEqual(await links(selector+' a'),collection.articles.map(articleUrl));
      for (const id of collection.articles) {
        await page.locator(selector+' a[href="'+articleUrl(id)+'"]').click();
        assert.equal(new URL(page.url()).pathname,articleUrl(id));
        const back=page.locator('a[href="'+base+'archives/#collection-'+collection.id+'"]').first();
        await back.click();
        assert.equal(new URL(page.url()).pathname,base+'archives/');
        assert.equal(new URL(page.url()).hash,'#collection-'+collection.id);
        assert.equal(await page.locator(selector).isVisible(),true);
      }
    }
    assert.deepEqual(errors,[],'reference tool browser errors');
    console.log('Verified five archive collections, all 17 reciprocal article associations and no reference-tool JavaScript errors.');
  } finally {
    await page.close();
  }
}
