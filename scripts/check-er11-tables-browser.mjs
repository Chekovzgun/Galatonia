// ER11.1: additive browser checks for table semantics and readable local scrolling.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const routes = [
  ['manufacturing', 'archonian-manufacturing-enterprises'],
  ['banking', 'archonian-banking-and-financial-institutions'],
  ['ranks', 'archon-military-ranks-and-uniforms'],
];
const viewports = [{width:320,height:720},{width:390,height:844},{width:768,height:1024}];
const semanticTables = page => page.locator('.prose table').evaluateAll(tables => tables.map(table => ({
  caption: table.caption?.textContent ?? null,
  rows: Array.from(table.rows, row => Array.from(row.cells, cell => ({
    tag: cell.tagName, text: cell.textContent, colSpan: cell.colSpan, rowSpan: cell.rowSpan,
    scope: cell.getAttribute('scope'),
    links: Array.from(cell.querySelectorAll('a'), link => [link.textContent, link.getAttribute('href')]),
  }))),
})));

export async function checkER11Tables(browser, origin, base) {
  const directory = resolve('qa-mobile', 'er11-tables');
  await mkdir(directory, {recursive:true});
  const baseline = new Map();
  const nojs = await browser.newContext({javaScriptEnabled:false,viewport:viewports[0]});
  try {
    const page = await nojs.newPage();
    for (const [name,id] of routes) {
      const response = await page.goto(origin+base+'articles/'+id+'/');
      assert.equal(response.status(),200);
      const tables = await semanticTables(page);
      assert.ok(tables.length > 0, name+' no-JS table content');
      baseline.set(name,tables);
    }
  } finally { await nojs.close(); }

  const results = [];
  for (const viewport of viewports) for (const theme of ['light','dark']) {
    const context = await browser.newContext({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:1,colorScheme:theme});
    await context.addInitScript(value=>localStorage.setItem('galatonia-theme',value),theme);
    try {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error=>errors.push(error.message));
      for (const [name,id] of routes) {
        const prefix = viewport.width+'-'+theme+'-'+name;
        errors.length = 0;
        const response = await page.goto(origin+base+'articles/'+id+'/');
        assert.equal(response.status(),200,prefix);
        await page.locator('.article-layout[data-references-ready="true"]').waitFor();
        await page.evaluate(()=>document.fonts.ready);
        await page.locator('details.article-section, details.article-long-table').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
        assert.deepEqual(await semanticTables(page),baseline.get(name),prefix+' semantic table cells or links changed');
        assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme);
        await page.waitForFunction(()=>Array.from(document.querySelectorAll('.article-table-scroll')).every(n=>{
          const wide = n.scrollWidth > n.clientWidth+1;
          return n.clientWidth>0 && (n.getAttribute('tabindex')==='0')===wide;
        }));
        const metrics = await page.locator('.article-table-scroll').evaluateAll(nodes=>nodes.map(n=>{
          const table=n.querySelector('table');
          const hint=n.previousElementSibling;
          const rect=n.getBoundingClientRect();
          return {client:n.clientWidth,scroll:n.scrollWidth,left:rect.left,right:rect.right,
            tableWidth:table.getBoundingClientRect().width,
            columns:Math.max(...Array.from(table.rows,row=>row.cells.length)),
            wrap:Array.from(table.querySelectorAll('th,td'),cell=>[getComputedStyle(cell).overflowWrap,getComputedStyle(cell).wordBreak]),
            hintVisible:hint?.classList.contains('article-table-hint')&&!hint.hidden,
            role:n.getAttribute('role'),label:n.getAttribute('aria-label')};
        }));
        assert.equal(metrics.length,baseline.get(name).length,prefix+' wrapper count');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2&&document.body.scrollWidth<=innerWidth+2),prefix+' page overflow');
        for (const m of metrics) {
          assert.ok(m.client>0&&m.left>=-1&&m.right<=viewport.width+1,prefix+' contained wrapper');
          assert.ok(m.wrap.every(([wrap,word])=>wrap==='normal'&&word==='normal'),prefix+' natural cell word wrapping');
          const wide=m.scroll>m.client+1;
          assert.equal(m.hintVisible,wide,prefix+' scroll hint');
          if(wide) assert.ok(m.role==='region'&&m.label,prefix+' accessible scroll region');
          else assert.equal(m.role,null,prefix+' fitting table must not add a region');
        }
        const first=page.locator('.article-table-scroll').first();
        if(name==='manufacturing') {
          assert.equal(metrics[0].columns,4);
          assert.ok(metrics[0].tableWidth>=672-1,prefix+' readable four-column minimum width');
          if(viewport.width<650) {
            assert.ok(metrics[0].scroll>metrics[0].client+1,prefix+' catalogue scrolls locally');
            await first.scrollIntoViewIfNeeded();
            await first.evaluate(n=>n.scrollLeft=0);
            await first.screenshot({path:resolve(directory,prefix+'-left.png'),animations:'disabled'});
            await first.focus();
            await page.keyboard.press('ArrowRight');
            await page.waitForFunction(()=>document.querySelector('.article-table-scroll').scrollLeft>0);
            await first.evaluate(n=>n.scrollLeft=n.scrollWidth-n.clientWidth);
            await page.waitForFunction(()=>{const n=document.querySelector('.article-table-scroll');return n.scrollLeft>=n.scrollWidth-n.clientWidth-2;});
            await first.screenshot({path:resolve(directory,prefix+'-right.png'),animations:'disabled'});
            assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),prefix+' scroll does not move the page');
          } else {
            await first.screenshot({path:resolve(directory,prefix+'-table.png'),animations:'disabled'});
          }
        }
        if(name==='banking') {
          assert.ok(metrics.every(m=>m.columns===2),prefix+' two-column tables');
          if(viewport.width===768) assert.ok(metrics.every(m=>m.scroll<=m.client+1),prefix+' two-column tables fit tablet');
          await first.screenshot({path:resolve(directory,prefix+'-table.png'),animations:'disabled'});
        }
        if(name==='ranks') await first.screenshot({path:resolve(directory,prefix+'-table.png'),animations:'disabled'});
        assert.deepEqual(errors,[],prefix+' browser errors');
        results.push({name,viewport,theme,metrics:metrics.map(({wrap,...m})=>m),semanticMatch:true});
      }
    } finally { await context.close(); }
  }
  await writeFile(resolve(directory,'report.json'),JSON.stringify({results,semanticChecks:'passed'},null,2)+'\n');
  console.log('ER11.1: 18 table configurations; semantic equivalence, natural wrapping, local scroll, keyboard and theme checks passed.');
}
