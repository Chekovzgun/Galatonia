// R09: responsive layout and touch navigation at narrow viewport widths.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const routes = [
  ['home',''],['history','history/'],['geography','geography/'],['calendar','calendar/'],
  ['archives','archives/'],['search','search/'],['nation','articles/archon-sphere/'],
  ['lore','articles/world-tree/'],['formation','articles/archon-standard-infantry-platoon/'],
  ['chronology','articles/master-historical-chronology/'],['flagship','articles/archon-armed-forces/'],
];
const viewports=[{width:320,height:720},{width:390,height:844},{width:768,height:1024}];
export async function checkMobileLayout(browser,origin,base) {
  const directory=resolve('qa-mobile');
  await mkdir(directory,{recursive:true});
  const results=[],failures=[];
  for(const viewport of viewports) {
    const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:'dark'});
    const page=await context.newPage();
    try {
      for(const [name,path] of routes) {
        const prefix=viewport.width+'-'+name;
        const errors=[];
        const onError=error=>errors.push(error.message);
        page.on('pageerror',onError);
        try {
          const response=await page.goto(origin+base+path);
          assert.equal(response.status(),200,path);
          await page.locator('.theme').waitFor({state:'visible'});
          await page.evaluate(()=>document.fonts.ready);
          if(name==='history') await page.locator('.timeline-filters').waitFor({state:'visible'});
          if(name==='search') {
            await page.locator('.pagefind-ui__search-input').fill('World Tree');
            await page.locator('#search a[href*="/articles/world-tree/"]').first().waitFor({state:'visible'});
          }
          await page.screenshot({path:resolve(directory,prefix+'.png'),animations:'disabled'});
          const layout=await page.evaluate(()=>{
            const rect=selector=>{
              const node=document.querySelector(selector);
              if(!node)return null;
              const {left,right,top,bottom,width,height}=node.getBoundingClientRect();
              return {left,right,top,bottom,width,height};
            };
            return {
              width:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
              main:rect('main'),sidebar:rect('.sidebar'),header:rect('.masthead'),title:rect('h1'),
              lead:rect('.article-lead'),facts:rect('.article-side'),contents:rect('.article-contents'),prose:rect('.article-body'),
              navigationOpen:document.querySelector('#navigation').open,
              theme:document.documentElement.dataset.theme??'default',
              headings:document.querySelectorAll('h1').length,
              tableCount:document.querySelectorAll('.prose table').length,
              wrappedTables:document.querySelectorAll('.article-table-scroll > table').length,
              search:rect('.search-link'),toggle:rect('.theme'),navSummary:rect('#navigation summary'),
            };
          });
          results.push({name,path,viewport,layout,errors});
          assert.equal(layout.width,viewport.width,'viewport meta must prevent desktop-sized mobile layout');
          assert.equal(layout.headings,1);
          assert.ok(layout.title.width>0 && layout.title.height>0);
          assert.ok(layout.documentWidth<=viewport.width+2 && layout.bodyWidth<=viewport.width+2,'horizontal page overflow: '+JSON.stringify(layout));
          assert.ok(layout.main.left>=0 && layout.main.right<=viewport.width+1,'reading sheet outside viewport');
          assert.ok(layout.sidebar.bottom<=layout.main.top+1,'mobile navigation must precede reading sheet');
          assert.equal(layout.navigationOpen,false,'navigation collapsed at narrow widths');
          assert.equal(layout.theme,'default');
          for(const target of [layout.search,layout.toggle,layout.navSummary])assert.ok(target.height>=43,'undersized primary touch target');
          if(layout.facts&&layout.lead&&layout.prose) {
            assert.ok(layout.facts.top>=layout.lead.bottom-1,'fact panel precedes reading content');
            assert.ok(layout.prose.top>=layout.facts.bottom-1,'article text overlaps fact panel');
          }
          assert.equal(layout.wrappedTables,layout.tableCount);
          if(layout.prose) {
            const reading=await page.evaluate(()=>{
              const prose=document.querySelector('.article-body .prose'),style=getComputedStyle(prose);
              const main=document.querySelector('main'), title=document.querySelector('.article-top h1');
              const summaries=[...document.querySelectorAll('.article-section > summary')];
              return {font:parseFloat(style.fontSize),lineHeight:parseFloat(style.lineHeight),
                inset:main.getBoundingClientRect().left+parseFloat(getComputedStyle(main).paddingLeft),
                titleSize:parseFloat(getComputedStyle(title).fontSize),
                tapHeights:summaries.map(node=>node.getBoundingClientRect().height)};
            });
            assert.ok(reading.font>=16,'readable mobile prose');
            assert.ok(reading.lineHeight/reading.font>=1.55,'comfortable line spacing');
            assert.ok(reading.inset<=30,'excessive mobile reading gutters');
            assert.ok(reading.titleSize<=43,'oversized article heading');
            assert.ok(reading.tapHeights.every(height=>height>=43),'undersized section touch targets');
          }
          if(name==='flagship') {
            const panels=page.locator('.article-section');
            await page.locator('.prose[data-sections-ready="true"]').waitFor();
            assert.ok(await panels.count()>5);
            assert.equal(await panels.evaluateAll(nodes=>nodes.every(n=>!n.open)),true);
            const summary=panels.first().locator('summary');
            await summary.tap();
            assert.equal(await panels.first().evaluate(n=>n.open),true);
            await page.screenshot({path:resolve(directory,prefix+'-expanded.png'),animations:'disabled'});
            await summary.tap();
            assert.equal(await panels.first().evaluate(n=>n.open),false);
          }
          if(name==='home') {
            const nav=page.locator('#navigation');
            await nav.locator('summary').tap();
            assert.equal(await nav.evaluate(node=>node.open),true);
            await page.screenshot({path:resolve(directory,prefix+'-navigation.png'),animations:'disabled'});
            await nav.locator('a[href="'+base+'history/"]').tap();
            await page.waitForURL(origin+base+'history/');
            assert.match(await page.locator('h1').textContent(),/History and Chronology/);
            await page.locator('.theme').waitFor({state:'visible'});
            assert.equal(await page.locator('#navigation').evaluate(node=>node.open),false);
          }
          if(name==='formation') {
            const table=page.locator('.article-table-scroll').first();
            await table.evaluate(node=>{const panel=node.closest('details.article-section');if(panel)panel.open=true;});
            await table.scrollIntoViewIfNeeded();
            if(viewport.width<650) {
              const hint=page.locator('.article-table-hint').first();
              await hint.waitFor({state:'visible'});
              await hint.scrollIntoViewIfNeeded();
              assert.match(await hint.textContent(),/Scroll horizontally/);
              assert.equal(await table.getAttribute('role'),'region');
              assert.equal(await table.getAttribute('tabindex'),'0');
              assert.ok(await table.getAttribute('aria-label'));
              assert.ok(await table.evaluate(node=>node.scrollWidth>node.clientWidth+1),'wide table must scroll locally');
              assert.ok(await table.locator('table').evaluate(node=>node.getBoundingClientRect().width>=448),'readable table width');
              assert.equal(await table.locator('th').first().evaluate(node=>getComputedStyle(node).overflowWrap),'normal');
            }
            await page.screenshot({path:resolve(directory,prefix+'-table.png'),animations:'disabled'});
            assert.ok(await table.evaluate(node=>node.clientWidth>0 && node.getBoundingClientRect().right<=innerWidth+1),'table scroll region contained');
            if(viewport.width<650) {
              await table.evaluate(node=>node.scrollLeft=node.scrollWidth-node.clientWidth);
              assert.ok(await table.evaluate(node=>node.scrollLeft>0),'right-hand columns reachable');
              await page.screenshot({path:resolve(directory,prefix+'-table-right.png'),animations:'disabled'});
              assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'table scroll must not enlarge page');
            }
          }
          if(name==='history') {
            await page.locator('#timeline input[name="query"]').fill('Aux Letter Sender');
            assert.match(await page.locator('[data-results]').textContent(),/^[1-9]\d* of 200 historical records/);
            await page.locator('[data-reset]').tap();
            assert.equal(await page.locator('[data-event]:not([hidden])').count(),200);
          }
          assert.deepEqual(errors,[],'mobile page JavaScript errors');
          console.log('Mobile layout passed: '+prefix);
        } catch(error) {
          failures.push({name,viewport,message:error.message});
          await page.screenshot({path:resolve(directory,prefix+'-failure.png'),animations:'disabled'}).catch(()=>{});
          console.error('Mobile layout failed: '+prefix+' '+error.message);
        } finally {page.off('pageerror',onError);}
      }
    } finally {await context.close();}
  }
  await writeFile(resolve(directory,'layout-report.json'),JSON.stringify({results,failures},null,2)+'\n');
  assert.deepEqual(failures,[],'mobile layout checks');
  console.log('Verified 33 mobile/tablet layout configurations and touch navigation; captured screenshots for separate visual inspection.');
}
