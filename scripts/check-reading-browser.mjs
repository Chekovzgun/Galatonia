import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
export async function checkReadingModes(browser,origin,base) {
  const directory=resolve('qa-reading');
  await mkdir(directory,{recursive:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000},colorScheme:'dark'});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const go=async path=>{
    assert.equal((await page.goto(origin+base+path)).status(),200);
    await page.locator('.theme').waitFor({state:'visible'});
  };
  const theme=()=>page.locator('html').getAttribute('data-theme');
  const toggle=page.locator('.theme');
  const results=[];
  try {
    await go('');
    assert.equal(await theme(),null);
    assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('.skip').evaluate(n=>n===document.activeElement),true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#main').evaluate(n=>n===document.activeElement),true);
    await toggle.focus();
    await page.keyboard.press('Space');
    assert.equal(await theme(),'dark');
    assert.equal(await toggle.getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(()=>localStorage.getItem('galatonia-theme')),'dark');
    for(const [name,path] of [['home',''],['history','history/'],['article','articles/archon-sphere/'],['formation','articles/archon-standard-infantry-platoon/'],['calendar','calendar/'],['search','search/']]) {
      await go(path);
      assert.equal(await theme(),'dark');
      assert.equal(await toggle.getAttribute('aria-pressed'),'true');
      if(name==='search'){
        await page.locator('.pagefind-ui__search-input').fill('World Tree');
        await page.locator('#search a[href*="/articles/world-tree/"]').first().waitFor({state:'visible'});
      }
      const palette=await page.evaluate(()=>{
        const main=document.querySelector('main'),style=getComputedStyle(main);
        return {background:style.backgroundColor,foreground:style.color,lang:document.documentElement.lang,mainCount:document.querySelectorAll('main').length};
      });
      assert.equal(palette.lang,'en');
      assert.equal(palette.mainCount,1);
      assert.notEqual(palette.background,'rgb(252, 243, 220)');
      results.push({name,palette});
      await page.screenshot({path:resolve(directory,'dark-'+name+'.png'),animations:'disabled'});
    }
    await page.reload();
    await toggle.waitFor({state:'visible'});
    assert.equal(await theme(),'dark');
    await toggle.focus();
    await page.keyboard.press('Enter');
    assert.equal(await theme(),'light');
    assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    await go('articles/archon-armed-forces/');
    await page.locator('.prose[data-sections-ready="true"]').waitFor();
    assert.ok(await page.locator('.article-section').count()>2);
    assert.equal(await page.locator('.article-section').evaluateAll(nodes=>nodes.every(n=>n.open)),true);
    await go('articles/master-historical-chronology/');
    assert.equal(await theme(),'light');
    const toc=page.locator('.article-contents details');
    assert.equal(await toc.evaluate(n=>n.open),false);
    await toc.locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await toc.evaluate(n=>n.open),true);
    await page.keyboard.press('Space');
    assert.equal(await toc.evaluate(n=>n.open),false);
    await page.setViewportSize({width:390,height:844});
    await go('articles/archon-armed-forces/');
    await page.locator('.prose[data-sections-ready="true"]').waitFor();
    const panels=page.locator('.prose details.article-section');
    assert.ok(await panels.count()>2);
    assert.equal(await panels.evaluateAll(nodes=>nodes.every(n=>!n.open)),true);
    const first=panels.first();
    await first.locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await first.evaluate(n=>n.open),true);
    await page.keyboard.press('Space');
    assert.equal(await first.evaluate(n=>n.open),false);
    await page.getByRole('button',{name:'Expand all sections'}).click();
    assert.equal(await panels.evaluateAll(nodes=>nodes.every(n=>n.open)),true);
    await page.getByRole('button',{name:'Collapse all sections'}).click();
    assert.equal(await panels.evaluateAll(nodes=>nodes.every(n=>!n.open)),true);
    const nested=page.locator('.article-section h3[id]').first();
    const hash=await nested.getAttribute('id');
    assert.ok(hash);
    await page.evaluate(id=>location.hash=id,hash);
    await nested.waitFor({state:'visible'});
    assert.equal(await nested.evaluate(n=>n.closest('details.article-section').open),true);
    await page.screenshot({path:resolve(directory,'mobile-collapsible-article.png'),animations:'disabled'});
    await page.goto(origin+base+'articles/archon-armed-forces/#'+hash);
    await nested.waitFor({state:'visible'});
    assert.equal(await nested.evaluate(n=>n.closest('details.article-section').open),true);
    await go('articles/archon-standard-infantry-platoon/');
    const nav=page.locator('#navigation');
    assert.equal(await nav.evaluate(n=>n.open),false);
    await nav.locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await nav.evaluate(n=>n.open),true);
    await page.keyboard.press('Enter');
    assert.equal(await nav.evaluate(n=>n.open),false);
    const table=page.locator('.article-table-scroll').first();
    await table.evaluate(node=>{const panel=node.closest('details.article-section');if(panel)panel.open=true;});
    await page.waitForFunction(()=>document.querySelector('.article-table-scroll')?.getAttribute('tabindex')==='0');
    await table.focus();
    assert.equal(await table.evaluate(n=>n===document.activeElement),true);
    assert.ok(await table.evaluate(n=>n.scrollWidth>n.clientWidth));
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(()=>document.querySelector('.article-table-scroll').scrollLeft>0);
    await toggle.focus();
    await page.keyboard.press('Space');
    assert.equal(await theme(),'dark');
    await page.screenshot({path:resolve(directory,'dark-mobile-formation.png'),animations:'disabled'});
    assert.deepEqual(errors,[]);
    await writeFile(resolve(directory,'reading-report.json'),JSON.stringify({results,errors},null,2));
    console.log('Verified keyboard skip link, theme toggle and persistence, native disclosures, keyboard table scrolling and dark reading mode across six routes.');
  } finally {await context.close();}
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  try {
    const p=await nojs.newPage();
    assert.equal((await p.goto(origin+base+'articles/archon-sphere/')).status(),200);
    assert.equal(await p.locator('#navigation').evaluate(n=>n.open),true);
    assert.equal(await p.locator('.theme').isVisible(),false);
    assert.ok(await p.locator('.article-body').isVisible());
    await p.screenshot({path:resolve(directory,'no-js-mobile.png')});
    console.log('Verified readable article and native navigation fallback without JavaScript.');
  } finally {await nojs.close();}
}
