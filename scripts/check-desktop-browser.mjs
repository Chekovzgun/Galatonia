// R09: desktop rendered-layout checks and reproducible visual review evidence.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const routes = [
  ['home',''], ['history','history/'], ['geography','geography/'],
  ['calendar','calendar/'], ['archives','archives/'], ['search','search/'],
  ['nation','articles/archon-sphere/'], ['lore','articles/world-tree/'],
  ['formation','articles/archon-standard-infantry-platoon/'],
  ['chronology','articles/master-historical-chronology/'],
];
const viewports = [{width:1440,height:1000},{width:1024,height:768}];
export async function checkDesktopLayout(browser, origin, base) {
  const directory = resolve('qa-desktop');
  await mkdir(directory,{recursive:true});
  const results = [], failures = [];
  for (const viewport of viewports) {
    // Verify that parchment remains the default even with a dark OS preference.
    const context = await browser.newContext({viewport,colorScheme:'dark',deviceScaleFactor:1});
    const page = await context.newPage();
    try {
      for (const [name,path] of routes) {
        const prefix = viewport.width+'-'+name;
        const errors = [];
        const recordError = error => errors.push(error.message);
        page.on('pageerror',recordError);
        try {
          const response = await page.goto(origin+base+path);
          assert.equal(response.status(),200,path);
          await page.locator('.theme').waitFor({state:'visible'});
          await page.evaluate(()=>document.fonts.ready);
          if (name === 'search') {
            await page.locator('.pagefind-ui__search-input').fill('World Tree');
            await page.locator('#search a[href*="/articles/world-tree/"]').first().waitFor({state:'visible'});
          }
          if (name === 'history') await page.locator('.timeline-filters').waitFor({state:'visible'});
          await page.screenshot({path:resolve(directory,prefix+'.png'),animations:'disabled'});
          const layout = await page.evaluate(()=>{
            const rect = selector => {
              const element = document.querySelector(selector);
              if (!element) return null;
              const {left,right,top,bottom,width,height}=element.getBoundingClientRect();
              return {left,right,top,bottom,width,height};
            };
            return {
              viewport:innerWidth, documentWidth:document.documentElement.scrollWidth,
              bodyWidth:document.body.scrollWidth,
              main:rect('main'), sidebar:rect('.sidebar'), header:rect('.masthead'),
              title:rect('h1'), lead:rect('.article-lead'), contents:rect('.article-contents'),
              facts:rect('.article-side'), prose:rect('.article-body'),
              navigationOpen:document.querySelector('#navigation').open,
              surface:getComputedStyle(document.querySelector('main')).backgroundColor,
              binding:getComputedStyle(document.querySelector('.masthead')).backgroundColor,
              theme:document.documentElement.dataset.theme ?? 'default',
              headings:document.querySelectorAll('h1').length,
              tableCount:document.querySelectorAll('.prose table').length,
              wrappedTables:document.querySelectorAll('.article-table-scroll > table').length,
              subjectCount:document.querySelectorAll('.subject').length,
              portalCount:document.querySelectorAll('.portal-panel').length,
            };
          });
          results.push({name,path,viewport,layout,errors});
          assert.equal(layout.headings,1,'single page heading');
          assert.ok(layout.title.width>0 && layout.title.height>0,'visible title');
          assert.ok(layout.navigationOpen,'desktop navigation open');
          assert.ok(layout.documentWidth<=viewport.width+2 && layout.bodyWidth<=viewport.width+2,'horizontal page overflow: '+JSON.stringify(layout));
          assert.ok(layout.sidebar.right<=layout.main.left+1,'sidebar overlaps reading sheet');
          assert.ok(layout.main.right<=viewport.width+1 && layout.main.left>=0,'reading sheet outside viewport');
          assert.equal(layout.theme,'default','default theme should not follow OS');
          assert.equal(layout.surface,'rgb(252, 243, 220)','parchment reading surface');
          assert.equal(layout.binding,'rgb(78, 54, 39)','binding masthead');
          if (name==='home') {
            assert.equal(layout.portalCount,4);
            assert.equal(layout.subjectCount,10);
          }
          if (layout.facts && layout.lead && layout.prose) {
            if(viewport.width>=1100) {
              assert.ok(layout.facts.left>=layout.lead.right-1,'fact panel overlaps article lead');
              assert.ok(layout.facts.left>=layout.prose.right-1,'fact panel overlaps article text');
            } else {
              assert.ok(layout.facts.top>=layout.lead.bottom-1,'stacked fact panel overlaps lead');
              assert.ok(layout.prose.top>=layout.facts.bottom-1,'stacked article body overlaps fact panel');
            }
          }
          const toc = page.locator('.article-contents details');
          if (await toc.count()) {
            const links = toc.locator('a');
            const count = await links.count();
            assert.equal(await toc.evaluate(node=>node.open),count<=12,'long contents collapsed, short contents open');
            assert.match(await toc.locator('summary').textContent(),new RegExp('Contents \\('+count+'\\)'));
            const headingIds = await page.locator(page.url().includes('/articles/archon-armed-forces/') ? '.prose h2[id], .prose h3[id], .prose h4[id]' : '.prose h2[id], .prose h3[id]').evaluateAll(nodes=>nodes.map(node=>'#'+node.id));
            assert.deepEqual(await links.evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href'))),headingIds,'all heading links retained');
            if (count>12) {
              await toc.locator('summary').click();
              assert.equal(await toc.evaluate(node=>node.open),true);
              await links.last().click();
              assert.equal(new URL(page.url()).hash,await links.last().getAttribute('href'));
              await toc.locator('summary').click();
              assert.equal(await toc.evaluate(node=>node.open),false);
            }
          }
          assert.equal(layout.wrappedTables,layout.tableCount,'article tables must retain scroll wrappers');
          if(name==='formation') {
            assert.ok(layout.tableCount>0,'formation table sample');
            await page.locator('.article-table-scroll').first().evaluate(node=>{const panel=node.closest('details.article-section');if(panel)panel.open=true;});
            await page.locator('.article-table-scroll').first().scrollIntoViewIfNeeded();
            await page.screenshot({path:resolve(directory,prefix+'-table.png'),animations:'disabled'});
          }
          assert.deepEqual(errors,[],'page JavaScript errors');
          console.log('Desktop layout passed: '+prefix);
        } catch(error) {
          failures.push({name,viewport,message:error.message});
          await page.screenshot({path:resolve(directory,prefix+'-failure.png'),animations:'disabled'}).catch(()=>{});
          console.error('Desktop layout failed: '+prefix+' '+error.message);
        } finally { page.off('pageerror',recordError); }
      }
    } finally { await context.close(); }
  }
  await writeFile(resolve(directory,'layout-report.json'),JSON.stringify({results,failures},null,2)+'\n');
  assert.deepEqual(failures,[],'desktop layout checks');
  console.log('Verified desktop layout at 1440 and 1024 pixels across ten representative routes; screenshots captured for separate visual inspection.');
}
